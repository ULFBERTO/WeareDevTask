from django.conf import settings
from django.db import models


class UserProfile(models.Model):
    """
    Perfil extendido del usuario para soportar el modelo familia:

    - is_parent  : True si el usuario es "padre" (crea la cuenta y comparte su código).
    - parent_code: UUID único del padre, compartible via URL/QR al registrar hijos.
    - parent     : Usuario padre al que pertenece un hijo (null para padres).
    """
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='profile',
    )
    is_parent = models.BooleanField(default=False)
    parent_code = models.UUIDField(unique=True, null=True, blank=True)
    parent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='children',
    )

    def __str__(self):
        return f"{self.user.username} | parent={self.is_parent}"