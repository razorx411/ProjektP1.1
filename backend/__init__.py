"""
backend/__init__.py — Application Factory untuk Flask 3D Book Portfolio.
"""

from flask import Flask, send_from_directory

from backend.config import BASE_DIR, IS_VERCEL, SECRET_KEY
from backend.db import init_db
from backend.routes_api import api_bp
from backend.routes_pages import pages_bp


def create_app() -> Flask:
    flask_app = Flask(
        __name__,
        static_folder=None,
        template_folder=str(BASE_DIR / "templates"),
    )
    flask_app.secret_key = SECRET_KEY
    flask_app.config.update(
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=IS_VERCEL,
    )

    init_db()

    flask_app.register_blueprint(api_bp)
    flask_app.register_blueprint(pages_bp)

    @flask_app.errorhandler(404)
    def page_not_found(_error):
        return send_from_directory(BASE_DIR, "404.html"), 404

    return flask_app
