"""Sincronização do estudo (repetição espaçada, metas e sequência) com a conta do usuário.

O cálculo do SM-2 roda no navegador (funciona também sem login); aqui só guardamos e fazemos o merge.
"""
import re
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User, Revisao, Atividade

study_bp = Blueprint("study", __name__)

DIA = re.compile(r"^\d{4}-\d{2}-\d{2}$")
MAX_ITENS = 5000


def _estado(user):
    revs = Revisao.query.filter_by(user_id=user.id).all()
    ats = Atividade.query.filter_by(user_id=user.id).all()
    return {
        "revisoes": {r.chave: {"ease": r.ease, "int": r.intervalo, "reps": r.reps, "due": r.proxima, "t": r.t} for r in revs},
        "atividade": {a.dia: {"rev": a.rev, "ac": a.ac} for a in ats},
        "meta": user.meta_diaria,
    }


@study_bp.route("/sync", methods=["GET"])
@jwt_required()
def get_sync():
    user = db.session.get(User, int(get_jwt_identity()))
    if not user:
        return jsonify({"error": "Usuário não encontrado"}), 404
    return jsonify(_estado(user)), 200


@study_bp.route("/sync", methods=["POST"])
@jwt_required()
def post_sync():
    """Recebe o que o navegador tem, faz o merge e devolve o estado completo."""
    user = db.session.get(User, int(get_jwt_identity()))
    if not user:
        return jsonify({"error": "Usuário não encontrado"}), 404
    data = request.get_json(silent=True) or {}
    revisoes = data.get("revisoes") if isinstance(data.get("revisoes"), dict) else {}
    atividade = data.get("atividade") if isinstance(data.get("atividade"), dict) else {}
    if len(revisoes) > MAX_ITENS or len(atividade) > 1000:
        return jsonify({"error": "Dados demais para sincronizar"}), 413

    existentes = {r.chave: r for r in Revisao.query.filter_by(user_id=user.id).all()}
    for chave, v in revisoes.items():
        try:
            if not isinstance(chave, str) or not chave or len(chave) > 200 or not DIA.match(str(v["due"])):
                continue
            ease = min(max(float(v["ease"]), 1.3), 4.0)
            inter = min(max(int(v["int"]), 0), 3650)
            reps = min(max(int(v["reps"]), 0), 1000)
            t = int(v["t"])
        except (KeyError, TypeError, ValueError):
            continue
        r = existentes.get(chave)
        if r is None:
            db.session.add(Revisao(user_id=user.id, chave=chave, ease=ease, intervalo=inter, reps=reps, proxima=v["due"], t=t))
        elif t > r.t:
            r.ease, r.intervalo, r.reps, r.proxima, r.t = ease, inter, reps, v["due"], t

    ats = {a.dia: a for a in Atividade.query.filter_by(user_id=user.id).all()}
    for dia, v in atividade.items():
        try:
            if not DIA.match(str(dia)):
                continue
            rev, ac = max(int(v["rev"]), 0), max(int(v["ac"]), 0)
        except (KeyError, TypeError, ValueError):
            continue
        a = ats.get(dia)
        if a is None:
            db.session.add(Atividade(user_id=user.id, dia=dia, rev=rev, ac=min(ac, rev)))
        else:
            a.rev = max(a.rev, rev)
            a.ac = min(max(a.ac, ac), a.rev)

    meta = data.get("meta")
    if isinstance(meta, int) and not isinstance(meta, bool) and 1 <= meta <= 500:
        user.meta_diaria = meta

    db.session.commit()
    return jsonify(_estado(user)), 200
