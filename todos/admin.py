from django.contrib import admin
from .models import Todo

class TodoAdmin(admin.ModelAdmin):
    list_display = ("title","user","is_done","due_date","created_at")
    list_filter = ("is_done", "created_at")
    search_fields = ("title", "description","user_username")
    ordering = ("-created-at,")
