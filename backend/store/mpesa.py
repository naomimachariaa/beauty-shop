import base64
import uuid
from datetime import datetime
import requests
from django.conf import settings


def normalize_kenyan_phone(phone: str) -> str:
    cleaned = ''.join(ch for ch in str(phone).strip() if ch.isdigit())
    if cleaned.startswith('0') and len(cleaned) == 10:
        return '254' + cleaned[1:]
    if cleaned.startswith('7') and len(cleaned) == 9:
        return '254' + cleaned
    if cleaned.startswith('1') and len(cleaned) == 9:
        return '254' + cleaned
    if cleaned.startswith('254') and len(cleaned) == 12:
        return cleaned
    raise ValueError("Enter a valid Kenyan phone number (e.g. 0712345678 or 254712345678).")


def get_daraja_base_url() -> str:
    if getattr(settings, 'MPESA_ENV', 'sandbox') == 'production':
        return 'https://api.safaricom.co.ke'
    return 'https://sandbox.safaricom.co.ke'


def get_access_token() -> str:
    base_url = get_daraja_base_url()
    res = requests.get(
        f"{base_url}/oauth/v1/generate?grant_type=client_credentials",
        auth=(settings.MPESA_CONSUMER_KEY, settings.MPESA_CONSUMER_SECRET),
        timeout=15,
    )
    res.raise_for_status()
    return res.json()['access_token']


def initiate_stk_push(
    phone_number: str,
    amount: float,
    account_reference: str,
    description: str = "BeautyShop"
) -> dict:
    if getattr(settings, 'MPESA_CONSUMER_KEY', '') in ('', 'your_daraja_consumer_key'):
        return {
            "MerchantRequestID": f"SIM-M-{uuid.uuid4().hex[:8]}",
            "CheckoutRequestID": f"ws_CO_{uuid.uuid4().hex[:12]}",
            "ResponseCode": "0",
            "ResponseDescription": "Success. Request accepted for processing",
            "CustomerMessage": "Sandbox simulation active. Click 'Simulate M-Pesa PIN Confirmed' below.",
            "mode": "SIMULATED",
        }

    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    raw_password = f"{settings.MPESA_SHORTCODE}{settings.MPESA_PASSKEY}{timestamp}"
    password = base64.b64encode(raw_password.encode('utf-8')).decode('utf-8')

    token = get_access_token()
    base_url = get_daraja_base_url()

    payload = {
        "BusinessShortCode": settings.MPESA_SHORTCODE,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": max(1, int(round(amount))),
        "PartyA": phone_number,
        "PartyB": settings.MPESA_SHORTCODE,
        "PhoneNumber": phone_number,
        "CallBackURL": settings.MPESA_CALLBACK_URL,
        "AccountReference": account_reference[:12],
        "TransactionDesc": description[:13],
    }
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }

    res = requests.post(
        f"{base_url}/mpesa/stkpush/v1/processrequest",
        json=payload,
        headers=headers,
        timeout=20,
    )
    data = res.json()
    data["mode"] = "DARAJA"
    return data


def query_stk_status(checkout_request_id: str) -> dict:
    """Queries Safaricom Daraja directly for the status of an STK Push transaction."""
    if getattr(settings, 'MPESA_CONSUMER_KEY', '') in ('', 'your_daraja_consumer_key'):
        return {}

    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    raw_password = f"{settings.MPESA_SHORTCODE}{settings.MPESA_PASSKEY}{timestamp}"
    password = base64.b64encode(raw_password.encode('utf-8')).decode('utf-8')

    token = get_access_token()
    base_url = get_daraja_base_url()

    payload = {
        "BusinessShortCode": settings.MPESA_SHORTCODE,
        "Password": password,
        "Timestamp": timestamp,
        "CheckoutRequestID": checkout_request_id,
    }
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }

    res = requests.post(
        f"{base_url}/mpesa/stkpushquery/v1/query",
        json=payload,
        headers=headers,
        timeout=15,
    )
    return res.json()