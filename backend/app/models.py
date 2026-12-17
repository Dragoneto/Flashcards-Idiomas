from app import db
from datetime import datetime


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    meta_diaria = db.Column(db.Integer, nullable=False, default=10, server_default="10")
    decks = db.relationship("Deck", backref="owner", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {"id": self.id, "username": self.username}


class Deck(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    language = db.Column(db.String(10), nullable=False, default="ko")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    cards = db.relationship("Card", backref="deck", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "language": self.language,
            "card_count": len(self.cards),
            "created_at": self.created_at.isoformat(),
        }


class Card(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    front = db.Column(db.String(500), nullable=False)
    back = db.Column(db.String(500), nullable=False)
    romanization   = db.Column(db.String(500), nullable=True)
    syllable_guide = db.Column(db.String(500), nullable=True)
    created_at     = db.Column(db.DateTime, default=datetime.utcnow)
    deck_id        = db.Column(db.Integer, db.ForeignKey("deck.id"), nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "front": self.front,
            "back": self.back,
            "romanization": self.romanization,
            "syllable_guide": self.syllable_guide,
            "created_at": self.created_at.isoformat(),
        }


class Revisao(db.Model):
    """Estado de repetição espaçada (SM-2) de um card para um usuário.

    `chave` identifica o card: "ko:<categoria>:<coreano>" nos decks prontos ou "card:<id>" nos decks do usuário.
    """
    __tablename__ = "revisao"
    __table_args__ = (db.UniqueConstraint("user_id", "chave", name="uq_revisao_user_chave"),)
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False, index=True)
    chave = db.Column(db.String(200), nullable=False)
    ease = db.Column(db.Float, nullable=False, default=2.5)
    intervalo = db.Column(db.Integer, nullable=False, default=0)   # dias
    reps = db.Column(db.Integer, nullable=False, default=0)
    proxima = db.Column(db.String(10), nullable=False)              # YYYY-MM-DD
    t = db.Column(db.BigInteger, nullable=False, default=0)          # ms; quem tem t maior vence no merge


class Atividade(db.Model):
    """Quantos cards o usuário revisou em um dia (para meta diária e sequência)."""
    __tablename__ = "atividade"
    __table_args__ = (db.UniqueConstraint("user_id", "dia", name="uq_atividade_user_dia"),)
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False, index=True)
    dia = db.Column(db.String(10), nullable=False)
    rev = db.Column(db.Integer, nullable=False, default=0)
    ac = db.Column(db.Integer, nullable=False, default=0)
