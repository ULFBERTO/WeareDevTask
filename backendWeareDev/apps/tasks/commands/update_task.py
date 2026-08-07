from django.db import transaction
from apps.tasks.models import Task
from apps.common.middleware.retry import with_db_retry


class UpdateTaskCommand:
    @staticmethod
    @with_db_retry()
    @transaction.atomic
    def execute(task_id, validated_data):
        task = Task.objects.get(id=task_id, is_deleted=False)
        for field, value in validated_data.items():
            setattr(task, field, value)
        task.save()
        return task