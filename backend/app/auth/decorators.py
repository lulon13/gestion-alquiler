from functools import wraps

from flask import request, jsonify, g

from app.extensions import get_supabase_anon, get_supabase_admin


def _get_bearer_token():
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    return header.removeprefix("Bearer ").strip()


def _resolve_user(token):
    """Valida el JWT contra Supabase Auth y devuelve (user_id, role) o None."""
    try:
        result = get_supabase_anon().auth.get_user(token)
        user = result.user
        if user is None:
            return None
    except Exception:
        return None

    profile = (
        get_supabase_admin()
        .table("profiles")
        .select("role, full_name")
        .eq("id", user.id)
        .single()
        .execute()
    )
    role = profile.data["role"] if profile.data else "cliente"
    return {"id": user.id, "email": user.email, "role": role}


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _get_bearer_token()
        if not token:
            return jsonify({"error": "Token de autorización requerido"}), 401
        user = _resolve_user(token)
        if user is None:
            return jsonify({"error": "Token inválido o expirado"}), 401
        g.current_user = user
        return fn(*args, **kwargs)

    return wrapper


def admin_required(fn):
    @wraps(fn)
    @login_required
    def wrapper(*args, **kwargs):
        if g.current_user["role"] != "admin":
            return jsonify({"error": "Se requiere rol de administrador"}), 403
        return fn(*args, **kwargs)

    return wrapper
