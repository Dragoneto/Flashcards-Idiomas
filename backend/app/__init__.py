from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
import os

db = SQLAlchemy()
jwt = JWTManager()


def create_app():
    app = Flask(__name__)

    url = os.getenv("DATABASE_URL", "sqlite:///flashcards.db")
    if url.startswith("postgres://"):  # Render/Heroku usam esse prefixo; o SQLAlchemy exige postgresql://
        url = "postgresql://" + url[len("postgres://"):]
    app.config["SQLALCHEMY_DATABASE_URI"] = url
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {"pool_pre_ping": True}
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "dev-secret-change-in-prod")

    db.init_app(app)
    jwt.init_app(app)
    CORS(app)

    from app.auth import auth_bp
    from app.decks import decks_bp
    from app.cards import cards_bp
    from app.translate import translate_bp
    from app.study import study_bp

    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(decks_bp, url_prefix="/decks")
    app.register_blueprint(cards_bp)
    app.register_blueprint(translate_bp, url_prefix="/translate")
    app.register_blueprint(study_bp, url_prefix="/study")

    @app.get("/health")
    def health():
        """Sem banco nem JWT: serve para acordar o Render e para pingers de keep-alive."""
        return {"status": "ok"}, 200

    with app.app_context():
        db.create_all()
        _migrate()

    return app


def _migrate():
    """Safe migration: add missing columns only if the table exists."""
    from sqlalchemy import inspect, text
    engine = db.engine
    inspector = inspect(engine)

    tabelas = inspector.get_table_names()
    # Coluna da meta diária em bancos criados antes da versão 2.0
    if "user" in tabelas and "meta_diaria" not in [c["name"] for c in inspector.get_columns("user")]:
        with engine.connect() as conn:
            conn.execute(text('ALTER TABLE "user" ADD COLUMN meta_diaria INTEGER NOT NULL DEFAULT 10'))
            conn.commit()

    # Guard: table might not exist yet on first run (db.create_all handles it)
    if "card" not in tabelas:
        return

    existing = [c["name"] for c in inspector.get_columns("card")]
    new_cols = {
        "romanization":   "VARCHAR(500)",
        "syllable_guide": "VARCHAR(500)",
    }
    with engine.connect() as conn:
        for col, col_type in new_cols.items():
            if col not in existing:
                conn.execute(text(f"ALTER TABLE card ADD COLUMN {col} {col_type}"))
        conn.commit()
