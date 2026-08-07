from django.db import transaction
from apps.tasks.models import Task
from apps.common.middleware.retry import with_db_retry


class ChangeStatusCommand:
    @staticmethod
    @with_db_retry()
    @transaction.atomic
    def execute(task_id, status, due_date=None):
        task = Task.objects.get(id=task_id, is_deleted=False)
        task.status = status
        if due_date is not None:
            task.due_date = due_date
        task.save()
        return task