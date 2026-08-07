from django.db import transaction
from django.utils import timezone
from apps.tasks.models import Task
from apps.common.middleware.retry import with_db_retry

class DeleteTaskCommand:
    @staticmethod
    @with_db_retry()
    @transaction.atomic
    def execute(task_id):
        task = Task.objects.get(id=task_id, is_deleted=False)
        task.is_deleted = True
        task.deleted_at = timezone.now()
        task.save()
        return task