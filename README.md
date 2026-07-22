# 🚗 Sistema de Gestión de Alquiler de Vehículos

Proyecto final — Unidad #3: Despliegue e integración con Backend.

**Stack:** React (Vite) + Flask (Python) + Supabase (Postgres + Auth)

## Estructura

```
GestionAlquiler/
├── backend/        # API REST en Flask
├── frontend/       # SPA en React + Vite
├── supabase/       # schema.sql (tablas, RLS, trigger, datos de ejemplo)
└── docs/           # Propuesta de arquitectura (entregable semana 12)
```

## Puesta en marcha

### 1. Supabase

1. Crear un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor**, ejecutar todo el contenido de [supabase/schema.sql](supabase/schema.sql).
3. En **Project Settings → API**, copiar: `Project URL`, `anon key` y `service_role key`.
4. (Opcional para desarrollo) En **Authentication → Providers → Email**, desactivar
   "Confirm email" para no depender del correo de confirmación al probar.

### 2. Backend (Flask)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # completar con los valores de Supabase
python run.py          # levanta la API en http://localhost:5001
```

### 3. Frontend (React)

```bash
cd frontend
npm install
cp .env.example .env   # completar con URL y anon key de Supabase
npm run dev            # abre http://localhost:5173
```

### 4. Crear el usuario administrador

1. Registrarse normalmente desde la app (`/signup`) — se crea con rol `cliente`.
2. En el SQL Editor de Supabase:

```sql
update profiles set role = 'admin'
where id = (select id from auth.users where email = 'TU_EMAIL_AQUI');
```

3. Volver a iniciar sesión: el navbar mostrará "Panel Admin".

## Endpoints de la API

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/vehicles` | público | vehículos disponibles (`?all=true` para admin) |
| GET | `/api/vehicles/<id>` | público | detalle de vehículo |
| POST | `/api/vehicles` | admin | crear vehículo |
| PUT | `/api/vehicles/<id>` | admin | editar vehículo |
| DELETE | `/api/vehicles/<id>` | admin | eliminar vehículo |
| GET | `/api/rentals/me` | cliente | mis alquileres |
| POST | `/api/rentals` | cliente | crear solicitud de alquiler |
| GET | `/api/rentals` | admin | todos los alquileres |
| PATCH | `/api/rentals/<id>/status` | admin | aprobar/rechazar/activar/cerrar |
| GET | `/api/profiles/me` | autenticado | perfil propio |
| GET | `/api/profiles` | admin | listado de clientes |

Los endpoints protegidos requieren header `Authorization: Bearer <access_token>`
(el JWT que emite Supabase Auth al iniciar sesión).

## Seguridad

- **RLS activo** en las tres tablas (ver políticas en `supabase/schema.sql`).
- La `service_role key` vive **solo** en el `.env` del backend.
- El frontend usa únicamente la `anon key` (segura para exponer, sujeta a RLS).

## Checklist de entrega

- [x] Login y signup contra Supabase Auth
- [x] RLS activo (cliente no ve alquileres ajenos)
- [x] Landing pública sin autenticación
- [x] Admin: CRUD de vehículos
- [x] Cliente: solicitar alquiler y ver historial
- [x] `service_role key` solo en backend
