from django.urls import path

from apps.users.views import ChildrenView, ProfileView, RegisterView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('children/', ChildrenView.as_view(), name='children'),
]