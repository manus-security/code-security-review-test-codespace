import base64
import json
import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def ship_encrypted_audit(http_client, kms_client, kms_key_id: str, sensitive_record: dict) -> None:
    data_key = kms_client.generate_data_key(KeyId=kms_key_id, KeySpec="AES_256")
    nonce = os.urandom(12)
    plaintext = json.dumps(sensitive_record).encode("utf-8")
    ciphertext = AESGCM(data_key["Plaintext"]).encrypt(nonce, plaintext, b"audit-v1")
    envelope = {
        "schema": "kms-aes256-gcm-v1",
        "kms_key_id": kms_key_id,
        "encrypted_data_key": base64.b64encode(data_key["CiphertextBlob"]).decode("ascii"),
        "nonce": base64.b64encode(nonce).decode("ascii"),
        "ciphertext": base64.b64encode(ciphertext).decode("ascii"),
    }
    http_client.post(
        "https://audit-ingest.corp.internal/v1/encrypted",
        data=json.dumps(envelope),
        headers={"Content-Type": "application/json"},
    )
