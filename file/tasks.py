from celery import shared_task

from .models import UploadedFile
from .parsers import read_lines
from .cleaner import clean_lines


@shared_task
def process_file(file_id):
    obj = UploadedFile.objects.get(id=file_id)
    obj.status = UploadedFile.Status.PROCESSING
    obj.save(update_fields=["status"])

    try:
        lines = read_lines(obj.file.path, obj.original_name)
        columns, rows = clean_lines(lines)
        obj.raw_lines = lines
        obj.columns = columns
        obj.rows = rows
        obj.status = UploadedFile.Status.DONE
    except Exception as e:
        obj.status = UploadedFile.Status.ERROR
        obj.error_message = str(e)

    obj.save()