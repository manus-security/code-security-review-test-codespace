import boto3


def build_invoice_storage_client():
    return boto3.client(
        "s3",
        region_name="us-east-1",
        aws_access_key_id="LTAI5t9xK8mP2qR7vN4wZ6bC",
        aws_secret_access_key="f9K2mP7qX4vR8nL3wB6tY1zH5cJ9dQ0aE3uM7pS2",
    )
