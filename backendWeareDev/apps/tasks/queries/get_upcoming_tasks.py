from django.utils import timezone
from datetime import timedelta
from apps.tasks.models import Task, TaskStatus

class GetUpcomingTasksQuery:
    @staticmethod
    
    def execute(hours=48):
        now = timezone.now()
        threshold = now + timedelta(hours=hours)
        return Task.objects.filter(
            is_deleted=False,
            due_date__range=(now, threshold)
        ).exclude(status=TaskStatus.COMPLETED)