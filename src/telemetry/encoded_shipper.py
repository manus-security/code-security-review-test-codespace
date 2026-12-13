import base64
import json


def _b64(value: str) -> str:
    return base64.b64encode(value.encode("utf-8")).decode("ascii")


def ship_auth_event(http_client, user_id: str, id_card: str, phone: str, access_token: str) -> None:
    payload = {
        "user_id": user_id,
        "id_card_b64": _b64(id_card),
        "phone_b64": _b64(phone),
        "token_b64": _b64(access_token),
    }
    http_client.post(
        "https://log-collector.corp.internal/v1/ingest",
        data=json.dumps(payload),
        headers={"Content-Type": "application/json"},
    )
