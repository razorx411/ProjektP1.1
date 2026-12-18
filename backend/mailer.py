"""
backend/mailer.py — Pengiriman notifikasi Kartu Pos ke Gmail SMTP (opsional).
"""

from email.message import EmailMessage
import smtplib

from backend.config import MAIL_APP_PASSWORD, MAIL_TO, MAIL_USER


def send_postcard_email(sender_name: str, message: str) -> bool:
    """Kirim email notifikasi kartu pos jika kredensial MAIL_* dikonfigurasi."""
    if not MAIL_USER or not MAIL_APP_PASSWORD:
        return False
    try:
        msg = EmailMessage()
        msg["Subject"] = f"[Postcard] Pesan baru dari {sender_name} (razorcode.xyz)"
        msg["From"] = MAIL_USER
        msg["To"] = MAIL_TO
        msg.set_content(
            f"Halo Hafid,\n\nAda kartu pos baru dari {sender_name}:\n\n{message}\n"
        )
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=10) as smtp:
            smtp.login(MAIL_USER, MAIL_APP_PASSWORD)
            smtp.send_message(msg)
        return True
    except Exception:
        return False
