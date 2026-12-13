import os
import boto3


def build_invoice_storage_client():
    region = os.environ["AWS_REGION"]
    access_key = os.environ["STORAGE_ACCESS_KEY_ID"]
    secret_key = os.environ["STORAGE_SECRET_ACCESS_KEY"]
    return boto3.client(
        "s3",
        region_name=region,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
    )
