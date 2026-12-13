import re

PHONE_RE = re.compile(r"^1[3-9]\d{9}$")
ID_CARD_RE = re.compile(r"^\d{17}[\dXx]$")


def is_valid_kyc_format(phone: str, id_card: str) -> bool:
    return bool(PHONE_RE.fullmatch(phone) and ID_CARD_RE.fullmatch(id_card))
