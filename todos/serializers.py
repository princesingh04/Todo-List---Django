from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Todo

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ("id","username","email","password")

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email"),
            password=validated_data["password"],
        )

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id","username","email")

class TodoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Todo
        fields =(
            "id","title","description","is_done","due_date","created_at","updated_at"
        )        
        read_only_fields = ("id","is_done","created_at","updated_at")