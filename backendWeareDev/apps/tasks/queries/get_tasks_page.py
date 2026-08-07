from apps.tasks.models import Task


class GetTasksPageQuery:
    @staticmethod
    def execute(status_filter=None, assigned_to_id=None):
        
        queryset = Task.objects.filter(is_deleted=False).select_related('created_by', 'assigned_to')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        if assigned_to_id:
            queryset = queryset.filter(assigned_to_id=assigned_to_id)
        return queryset