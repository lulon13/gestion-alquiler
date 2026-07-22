from pathlib import Path

from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# .env vive en backend/, un nivel arriba de este archivo
ENV_PATH = Path(__file__).resolve().parent.parent / ".env"


def create_app():
    load_dotenv(ENV_PATH)

    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    from app.routes.vehicles import vehicles_bp
    from app.routes.rentals import rentals_bp
    from app.routes.profiles import profiles_bp

    app.register_blueprint(vehicles_bp, url_prefix="/api/vehicles")
    app.register_blueprint(rentals_bp, url_prefix="/api/rentals")
    app.register_blueprint(profiles_bp, url_prefix="/api/profiles")

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"})

    @app.errorhandler(404)
    def not_found(_e):
        return jsonify({"error": "Recurso no encontrado"}), 404

    @app.errorhandler(500)
    def server_error(_e):
        return jsonify({"error": "Error interno del servidor"}), 500

    return app
