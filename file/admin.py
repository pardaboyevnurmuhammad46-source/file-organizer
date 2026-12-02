from django.contrib import admin
from .models import UploadedFile
# Register your models here.

@admin.register(UploadedFile)
class UploadedFileAdmin(admin.ModelAdmin):
    list_display = ("id", "created_at")
    readonly_fields = ("created_at",)
    # list_display = ("original_name", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("original_name",)
    # readonly_fields = ("created_at", "updated_at")