from datetime import date

from flask import Blueprint, jsonify, request, g

from app.auth.decorators import login_required, admin_required
from app.extensions import get_supabase_admin

rentals_bp = Blueprint("rentals", __name__)

VALID_STATUSES = {"pending", "approved", "rejected", "active", "closed"}

RENTAL_SELECT = "*, vehicles(brand, model, year, plate, daily_price, image_url), profiles(full_name)"


@rentals_bp.get("/me")
@login_required
def my_rentals():
    result = (
        get_supabase_admin()
        .table("rentals")
        .select(RENTAL_SELECT)
        .eq("client_id", g.current_user["id"])
        .order("created_at", desc=True)
        .execute()
    )
    return jsonify(result.data)


@rentals_bp.post("")
@login_required
def create_rental():
    data = request.get_json(silent=True) or {}
    vehicle_id = data.get("vehicle_id")
    start_date = data.get("start_date")
    end_date = data.get("end_date")

    if not all([vehicle_id, start_date, end_date]):
        return jsonify({"error": "vehicle_id, start_date y end_date son requeridos"}), 400

    try:
        start = date.fromisoformat(start_date)
        end = date.fromisoformat(end_date)
    except ValueError:
        return jsonify({"error": "Fechas inválidas, usar formato YYYY-MM-DD"}), 400

    if start < date.today():
        return jsonify({"error": "La fecha de inicio no puede ser en el pasado"}), 400
    if end <= start:
        return jsonify({"error": "La fecha de fin debe ser posterior a la de inicio"}), 400

    supabase = get_supabase_admin()
    vehicle = (
        supabase.table("vehicles").select("*").eq("id", vehicle_id).maybe_single().execute()
    )
    if not vehicle or not vehicle.data:
        return jsonify({"error": "Vehículo no encontrado"}), 404
    if vehicle.data["status"] != "available":
        return jsonify({"error": "El vehículo no está disponible"}), 409

    days = (end - start).days
    total_price = round(days * float(vehicle.data["daily_price"]), 2)

    result = (
        supabase.table("rentals")
        .insert(
            {
                "vehicle_id": vehicle_id,
                "client_id": g.current_user["id"],
                "start_date": start_date,
                "end_date": end_date,
                "status": "pending",
                "total_price": total_price,
            }
        )
        .execute()
    )
    return jsonify(result.data[0]), 201


@rentals_bp.get("")
@admin_required
def list_rentals():
    result = (
        get_supabase_admin()
        .table("rentals")
        .select(RENTAL_SELECT)
        .order("created_at", desc=True)
        .execute()
    )
    return jsonify(result.data)


@rentals_bp.patch("/<rental_id>/status")
@admin_required
def update_rental_status(rental_id):
    data = request.get_json(silent=True) or {}
    new_status = data.get("status")
    if new_status not in VALID_STATUSES:
        return (
            jsonify({"error": f"Estado inválido. Debe ser uno de: {', '.join(sorted(VALID_STATUSES))}"}),
            400,
        )

    supabase = get_supabase_admin()
    rental = (
        supabase.table("rentals").select("*").eq("id", rental_id).maybe_single().execute()
    )
    if not rental or not rental.data:
        return jsonify({"error": "Alquiler no encontrado"}), 404

    result = (
        supabase.table("rentals").update({"status": new_status}).eq("id", rental_id).execute()
    )

    # Mantener el estado del vehículo sincronizado con el del alquiler
    vehicle_id = rental.data["vehicle_id"]
    if new_status in ("approved", "active"):
        supabase.table("vehicles").update({"status": "rented"}).eq("id", vehicle_id).execute()
    elif new_status in ("closed", "rejected"):
        supabase.table("vehicles").update({"status": "available"}).eq("id", vehicle_id).execute()

    return jsonify(result.data[0])
