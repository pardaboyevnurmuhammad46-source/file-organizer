from django.shortcuts import render

# Create your views here.
from rest_framework import generics
from .models import UploadedFile
from .serializers import UploadedFileSerializer

from .parsers import read_lines
from .cleaner import clean_lines
from .tasks import process_file

class FileListCreateView(generics.ListCreateAPIView):
    queryset = UploadedFile.objects.all()
    serializer_class = UploadedFileSerializer

    def perform_create(self, serializer):
        uploaded = self.request.FILES["file"]
    #     serializer.save(original_name=uploaded.name)
        obj = serializer.save(original_name=uploaded.name)
        # try:
        #     lines = read_lines(obj.file.path, obj.original_name)
        #     columns, rows = clean_lines(lines)
        #     obj.raw_lines = lines
        #     obj.columns = columns
        #     obj.rows = rows
        #     obj.status = UploadedFile.Status.DONE
        # except Exception as e:
        #     obj.status = UploadedFile.Status.ERROR
        #     obj.error_message = str(e)
        # obj.save()
        process_file.delay(obj.id)


class FileDetailView(generics.RetrieveAPIView):
    queryset = UploadedFile.objects.all()
    serializer_class = UploadedFileSerializer

