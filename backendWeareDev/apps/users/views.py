import uuid

from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.models import UserProfile
from apps.users.serializers import UserProfileSerializer


class RegisterView(APIView):
    """
    Registro via API.

    Padre (por defecto):
        { "username", "password", "email"?, "name"? }  -> is_parent=True, genera parent_code (UUID)

    Hijo:
        { "username", "password", "email"?, "name"?, "is_parent": false, "parent_code": "<UUID del padre>" }
    """
    permission_classes = [AllowAny]

    def _error(self, message, code):
        return Response({"error": message}, status=code)

    def post(self, request):
        username = (request.data.get('username') or '').strip()
        password = request.data.get('password') or ''
        email = (request.data.get('email') or '').strip()
        name = (request.data.get('name') or '').strip() or username
        is_parent = bool(request.data.get('is_parent', True))
        parent_code = request.data.get('parent_code') or None

        if not username or not password:
            return self._error('username y password son obligatorios', status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return self._error(f"El usuario '{username}' ya existe", status.HTTP_409_CONFLICT)

        with transaction.atomic():
            parent_user = None
            if not is_parent:
                if not parent_code:
                    return self._error('parent_code es requerido para registrar un hijo', status.HTTP_400_BAD_REQUEST)
                parent_profile = UserProfile.objects.filter(parent_code=parent_code, is_parent=True).first()
                if not parent_profile:
                    return self._error('Código de familia inválido', status.HTTP_400_BAD_REQUEST)
                parent_user = parent_profile.user

            user = User.objects.create_user(
                username=username,
                password=password,
                email=email,
                first_name=name,
            )
            profile = UserProfile.objects.create(
                user=user,
                is_parent=is_parent,
                parent=parent_user,
            )
            if is_parent:
                profile.parent_code = uuid.uuid4()
                profile.save(update_fields=['parent_code'])

        return Response(UserProfileSerializer(profile).data, status=status.HTTP_201_CREATED)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = UserProfile.objects.get_or_create(
            user=request.user,
            defaults={'is_parent': True},
        )
        return Response(UserProfileSerializer(profile).data)


class ChildrenView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = UserProfile.objects.filter(user=request.user).first()
        if not profile or not profile.is_parent:
            return Response(
                {"error": "Solo un usuario padre puede listar hijos"},
                status=status.HTTP_403_FORBIDDEN,
            )
        children = (
            UserProfile.objects.filter(parent=request.user)
            .select_related('user')
            .order_by('user__username')
        )
        return Response(
            [{"id": p.user.id, "username": p.user.username} for p in children]
        )