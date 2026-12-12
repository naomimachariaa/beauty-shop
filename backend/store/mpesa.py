import base64
import uuid
from datetime import datetime
import requests
from django.conf import settings


def normalize_kenyan_phone(phone: str) -> str:
    """Convert 07XXXXXXXX, 01XXXXXXXX, or +2547XXXXXXXX into 2547XXXXXXXX."""
    cleaned = ''.join(ch for ch in str(phone).strip() if ch.isdigit())
    if cleaned.startswith('0') and len(cleaned) == 10:
        return '254' + cleaned[1:]
    if cleaned.startswith('254') and len(cleaned) == 12:
        return cleaned
    if len(cleaned) == 9 and (cleaned.startswith('7') or cleaned.startswith('1')):
        return '254' + cleaned
    raise ValueError("Enter a valid Kenyan M-Pesa number (e.g. 0712345678 or 254712345678).")


def get_daraja_base_url() -> str:
    if getattr(settings, 'MPESA_ENV', 'sandbox') == 'production':
        return 'https://api.safaricom.co.ke'
    return 'https://sandbox.safaricom.co.ke'


def get_access_token() -> str:
    base_url = get_daraja_base_url()
    url = f"{base_url}/oauth/v1/generate?grant_type=client_credentials"
    res = requests.get(
        url,
        auth=(settings.MPESA_CONSUMER_KEY, settings.MPESA_CONSUMER_SECRET),
        timeout=15
    )
    res.raise_for_status()
    return res.json()['access_token']


def initiate_stk_push(phone_number: str, amount: float, account_reference: str, description: str = "Beauty Shop Order") -> dict:
    """
    Triggers Safaricom Daraja Lipa Na M-Pesa STK Push.
    If sandbox placeholder keys are still set, returns a simulated STK push response
    so local testing works smoothly without ngrok.
    """
    normalized_phone = normalize_kenyan_phone(phone_number)
    int_amount = max(1, int(round(float(amount))))

    # Local dev / placeholder fallback when real Daraja keys aren't configured yet
    if settings.MPESA_CONSUMER_KEY in ('', 'your_daraja_consumer_key'):
        fake_checkout_id = f"ws_CO_{uuid.uuid4().hex[:18]}"
        return {
            "mode": "SIMULATED",
            "MerchantRequestID": f"sim-{uuid.uuid4().hex[:10]}",
            "CheckoutRequestID": fake_checkout_id,
            "ResponseCode": "0",
            "ResponseDescription": "Success. Simulated STK Push initiated.",
            "CustomerMessage": f"Simulated M-Pesa prompt sent to {normalized_phone} for KES {int_amount}.",
        }

    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    raw_password = f"{settings.MPESA_SHORTCODE}{settings.MPESA_PASSKEY}{timestamp}"
    password = base64.b64encode(raw_password.encode('utf-8')).decode('utf-8')

    token = get_access_token()
    base_url = get_daraja_base_url()
    stk_url = f"{base_url}/mpesa/stkpush/v1/processrequest"

    payload = {
        "BusinessShortCode": settings.MPESA_SHORTCODE,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int_amount,
        "PartyA": normalized_phone,
        "PartyB": settings.MPESA_SHORTCODE,
        "PhoneNumber": normalized_phone,
        "CallBackURL": settings.MPESA_CALLBACK_URL,
        "AccountReference": account_reference[:12],
        "TransactionDesc": description[:13],
    }

    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }

    response = requests.post(stk_url, json=payload, headers=headers, timeout=20)
    data = response.json()
    data["mode"] = "DARAJA"
    return data