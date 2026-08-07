from rest_framework import serializers
from django.utils import timezone
from datetime import timedelta
from apps.tasks.models import Task

class TaskSerializer(serializers.ModelSerializer):
    created_by_username = serializers.ReadOnlyField(source='created_by.username')
    assigned_to_username = serializers.ReadOnlyField(source='assigned_to.username')
    is_upcoming = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'status', 'due_date',
            'created_at', 'updated_at', 'created_by', 'created_by_username',
            'assigned_to', 'assigned_to_username', 'is_deleted', 'deleted_at',
            'is_upcoming'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'deleted_at']

    def get_is_upcoming(self, obj):
        if not obj.due_date or obj.status == 'completada' or obj.is_deleted:
            return False
        now = timezone.now()
        threshold = now + timedelta(hours=48)
        return now <= obj.due_date <= threshold