from flask import Blueprint, jsonify, request

from app.auth.decorators import admin_required
from app.extensions import get_supabase_admin

vehicles_bp = Blueprint("vehicles", __name__)

VEHICLE_FIELDS = {"brand", "model", "year", "plate", "daily_price", "image_url", "status"}
REQUIRED_FIELDS = {"brand", "model", "year", "plate", "daily_price"}
VALID_STATUSES = {"available", "rented", "maintenance"}


def _clean_payload(data, require_all=False):
    payload = {k: v for k, v in (data or {}).items() if k in VEHICLE_FIELDS}
    if require_all:
        missing = REQUIRED_FIELDS - payload.keys()
        if missing:
            return None, f"Faltan campos requeridos: {', '.join(sorted(missing))}"
    if "status" in payload and payload["status"] not in VALID_STATUSES:
        return None, f"Estado inválido. Debe ser uno de: {', '.join(sorted(VALID_STATUSES))}"
    return payload, None


@vehicles_bp.get("")
def list_vehicles():
    """Público: lista el catálogo. ?all=true incluye no disponibles (para admin)."""
    query = get_supabase_admin().table("vehicles").select("*").order("created_at", desc=True)
    if request.args.get("all") != "true":
        query = query.eq("status", "available")
    result = query.execute()
    return jsonify(result.data)


@vehicles_bp.get("/<vehicle_id>")
def get_vehicle(vehicle_id):
    result = (
        get_supabase_admin()
        .table("vehicles")
        .select("*")
        .eq("id", vehicle_id)
        .maybe_single()
        .execute()
    )
    if not result or not result.data:
        return jsonify({"error": "Vehículo no encontrado"}), 404
    return jsonify(result.data)


@vehicles_bp.post("")
@admin_required
def create_vehicle():
    payload, error = _clean_payload(request.get_json(silent=True), require_all=True)
    if error:
        return jsonify({"error": error}), 400
    try:
        result = get_supabase_admin().table("vehicles").insert(payload).execute()
    except Exception as e:
        return jsonify({"error": f"No se pudo crear el vehículo: {e}"}), 400
    return jsonify(result.data[0]), 201


@vehicles_bp.put("/<vehicle_id>")
@admin_required
def update_vehicle(vehicle_id):
    payload, error = _clean_payload(request.get_json(silent=True))
    if error:
        return jsonify({"error": error}), 400
    if not payload:
        return jsonify({"error": "Nada que actualizar"}), 400
    result = (
        get_supabase_admin().table("vehicles").update(payload).eq("id", vehicle_id).execute()
    )
    if not result.data:
        return jsonify({"error": "Vehículo no encontrado"}), 404
    return jsonify(result.data[0])


@vehicles_bp.delete("/<vehicle_id>")
@admin_required
def delete_vehicle(vehicle_id):
    supabase = get_supabase_admin()
    rentals = (
        supabase.table("rentals").select("id").eq("vehicle_id", vehicle_id).limit(1).execute()
    )
    if rentals.data:
        return (
            jsonify({"error": "No se puede eliminar: el vehículo tiene alquileres asociados"}),
            409,
        )
    result = supabase.table("vehicles").delete().eq("id", vehicle_id).execute()
    if not result.data:
        return jsonify({"error": "Vehículo no encontrado"}), 404
    return jsonify({"deleted": True})
