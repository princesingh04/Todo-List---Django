from rest_framework import status, viewsets, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.generics import CreateAPIView, RetrieveAPIView
from django.contrib.auth.models import User

from .models import Todo
from .serializers import RegisterSerializer, UserSerializer, TodoSerializer

# ---- Auth Views ----
class RegisterView(CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

class MeView(RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_object(self):
        return self.request.user

# ---- Todo Views ----
class IsOwner(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return getattr(obj, "user_id", None) == request.user.id

class TodoViewSet(viewsets.ModelViewSet):
    """
    Endpoints:
      GET    /api/todos/           -> list current user's todos
      POST   /api/todos/           -> create todo (auto-assign user)
      GET    /api/todos/{id}/      -> retrieve (optional)
      PATCH  /api/todos/{id}/      -> update fields (optional)
      DELETE /api/todos/{id}/      -> delete

      PATCH  /api/todos/{id}/done/ -> mark done/undo { "is_done": true|false }
    """
    serializer_class = TodoSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwner]

    def get_queryset(self):
        qs = Todo.objects.filter(user=self.request.user).order_by("-created_at")
        is_done = self.request.query_params.get("is_done")
        if is_done in ("true", "false"):
            qs = qs.filter(is_done=(is_done == "true"))
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["patch"])
    def done(self, request, pk=None):
        todo = self.get_object()
        is_done = request.data.get("is_done")
        if isinstance(is_done, bool) is False:
            # accept string "true"/"false" too
            if isinstance(is_done, str) and is_done.lower() in ("true", "false"):
                is_done = is_done.lower() == "true"
            else:
                return Response({"detail": "is_done must be true/false"}, status=400)
        todo.is_done = is_done
        todo.save(update_fields=["is_done", "updated_at"])
        return Response(self.get_serializer(todo).data, status=200)
