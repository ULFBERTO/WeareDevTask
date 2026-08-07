from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated

from apps.tasks.models import Task
from apps.tasks.serializers import TaskSerializer
from apps.tasks.queries.get_tasks_page import GetTasksPageQuery
from apps.tasks.queries.get_upcoming_tasks import GetUpcomingTasksQuery
from apps.tasks.commands.create_task import CreateTaskCommand
from apps.tasks.commands.update_task import UpdateTaskCommand
from apps.tasks.commands.delete_task import DeleteTaskCommand
from apps.tasks.commands.change_status import ChangeStatusCommand
from apps.users.models import UserProfile


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        status_param = self.request.query_params.get('status')
        family = self.request.query_params.get('family') in ('1', 'true', 'True')
        assigned_to_param = None if family else self.request.query_params.get('assigned_to')
        queryset = GetTasksPageQuery.execute(status_filter=status_param, assigned_to_id=assigned_to_param)

        if family:
            profile = UserProfile.objects.filter(user=self.request.user).first()
            if profile and profile.is_parent:
                children_ids = list(
                    UserProfile.objects.filter(parent=self.request.user).values_list('user_id', flat=True)
                )
                queryset = queryset.filter(assigned_to_id__in=[self.request.user.id, *children_ids])

        return queryset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        CreateTaskCommand.execute(serializer.validated_data, user=request.user)

        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer_page = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer_page.data)

        return Response(self.get_serializer(queryset, many=True).data)

    def update(self, request, pk=None, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        serializer = self.get_serializer(self.get_object(), data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)

        task = UpdateTaskCommand.execute(
            task_id=pk,
            validated_data=serializer.validated_data,
        )
        return Response(self.get_serializer(task).data)

    def partial_update(self, request, pk=None, *args, **kwargs):
        serializer = self.get_serializer(self.get_object(), data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        validated_data = serializer.validated_data
        if 'status' in validated_data:
            task = ChangeStatusCommand.execute(
                task_id=pk,
                status=validated_data['status'],
                due_date=validated_data.get('due_date'),
            )
        else:
            task = UpdateTaskCommand.execute(
                task_id=pk,
                validated_data=validated_data,
            )
        return Response(self.get_serializer(task).data)

    def destroy(self, request, pk=None, *args, **kwargs):
        try:
            DeleteTaskCommand.execute(task_id=pk)
        except Task.DoesNotExist:
            return Response(
                {"error": "Tarea no encontrada"},
                status=status.HTTP_404_NOT_FOUND,
            )

        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer_page = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer_page.data)

        return Response(self.get_serializer(queryset, many=True).data)

    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        queryset = GetUpcomingTasksQuery.execute()
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)