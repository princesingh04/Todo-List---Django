import uuid
from django.db import models
from django.contrib.auth.models import User
class Todo(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable= False)
    user = models.ForeignKey(User,on_delete=models.CASCADE,related_name="todos")

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, null = True)

    is_done = models.BooleanField(default=False)
    due_date = models.DateTimeField(blank=True, null = True)

    created_at = models.DateTimeField(auto_now_add = True)
    updated_at = models.DateTimeField(auto_now = True)

    class Meta:
        ordering=["-created_at"]
        indexes =[
            models.Index(fields=["user","is_done"]),
            models.Index(fields=["due_date"]),
        ]

    def __str__(self):
        return f"{self.title} ({'done' if self.is_done else 'pending'})"
