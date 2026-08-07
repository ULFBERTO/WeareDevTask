from django.db import transaction
from apps.tasks.models import Task
from apps.common.middleware.retry import with_db_retry

class CreateTaskCommand:
    @staticmethod
    @with_db_retry()
    @transaction.atomic
    def execute(validated_data, user=None):
        task = Task.objects.create(
            title=validated_data['title'],
            description=validated_data.get('description', ''),
            status=validated_data.get('status', 'pendiente'),
            due_date=validated_data['due_date'],
            created_by=user,
            assigned_to=validated_data.get('assigned_to', user)
        )
        return task