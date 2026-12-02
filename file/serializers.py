from rest_framework import serializers
from .models import UploadedFile

class UploadedFileSerializer(serializers.ModelSerializer):
    raw = serializers.JSONField(source="raw_lines", read_only=True)

    class Meta:
        model = UploadedFile

        fields = [
            "id", "file", "original_name", "status",
            "raw", "columns", "rows", "error_message", "created_at",
        ]

        read_only_fields = [
            "original_name", "status", "columns", "rows",
            "error_message", "created_at",
        ]

