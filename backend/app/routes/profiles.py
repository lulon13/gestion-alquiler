from flask import Blueprint, jsonify, g

from app.auth.decorators import login_required, admin_required
from app.extensions import get_supabase_admin

profiles_bp = Blueprint("profiles", __name__)


@profiles_bp.get("/me")
@login_required
def my_profile():
    result = (
        get_supabase_admin()
        .table("profiles")
        .select("*")
        .eq("id", g.current_user["id"])
        .maybe_single()
        .execute()
    )
    if not result or not result.data:
        return jsonify({"error": "Perfil no encontrado"}), 404
    profile = result.data
    profile["email"] = g.current_user["email"]
    return jsonify(profile)


@profiles_bp.get("")
@admin_required
def list_profiles():
    result = (
        get_supabase_admin()
        .table("profiles")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )
    return jsonify(result.data)
