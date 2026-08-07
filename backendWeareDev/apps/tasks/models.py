from django.db import models
from django.contrib.auth.models import User


class TaskStatus(models.TextChoices):
    PENDING = 'pendiente', 'Pendiente'
    COMPLETED = 'completada', 'Completada'
    POSTPONED = 'pospuesta', 'Pospuesta'

class Task(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=TaskStatus.choices, default=TaskStatus.PENDING)
    due_date = models.DateTimeField()
    
    # Auditoría
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_tasks')
    assigned_to = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='assigned_tasks')
    
    # Borrado Lógico (Soft Delete)
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
            db_table = 'tasks'
            ordering = ['-created_at']