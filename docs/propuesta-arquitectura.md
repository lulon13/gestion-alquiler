# Propuesta de Arquitectura — Sistema de Gestión de Alquiler de Vehículos

**Unidad #3 — Despliegue e integración con Backend · Semana 12**

## 1. Elección del lenguaje de backend: Python (Flask)

Se evaluaron dos opciones: **Python con Flask** y **C# con ASP.NET Core**.
Se eligió **Flask** por las siguientes razones:

| Criterio | Flask (elegido) | ASP.NET Core |
|---|---|---|
| Curva de aprendizaje | Muy baja: microframework minimalista | Media-alta: mucho tooling y convenciones |
| Velocidad de desarrollo del MVP | Alta: pocas líneas para una API REST | Media: más scaffolding inicial |
| Integración con Supabase | Cliente oficial `supabase-py` | Vía REST/Postgres, sin cliente oficial maduro |
| Ecosistema del equipo | Ya se domina Python | Requeriría aprender C# en paralelo |
| Despliegue | Sencillo (Render, Railway, Fly.io) | Sencillo también, pero imágenes más pesadas |

Flask permite concentrar el esfuerzo en la lógica de negocio y la integración,
que es el objetivo de la unidad, en lugar de en la configuración del framework.

## 2. Arquitectura general

```
┌─────────────────┐        HTTPS/JSON        ┌──────────────────┐        ┌───────────────┐
│  React (Vite)    │ ───────────────────────▶ │  Flask API        │ ─────▶ │  Supabase      │
│  Frontend SPA     │ ◀─────────────────────── │  (REST, Python)   │ ◀───── │  Postgres+Auth │
└─────────────────┘                          └──────────────────┘        └───────────────┘
        │                                                                        ▲
        └───────────────────── Supabase Auth (JS client, login/signup) ─────────┘
```

**Tres capas:**

1. **Frontend (React + Vite):** SPA con tres superficies — landing pública con el
   catálogo, panel de cliente y panel de administrador. Se comunica con la API por
   HTTPS/JSON y habla directamente con Supabase Auth para login/signup.
2. **Backend (Flask):** API REST que concentra la lógica de negocio (validación de
   fechas, cálculo de precios, transiciones de estado de los alquileres, control de
   roles). Valida el JWT de Supabase en cada petición protegida.
3. **Datos (Supabase):** Postgres gestionado con Row Level Security + servicio de
   autenticación (email/password, emisión de JWT).

## 3. Autenticación y autorización

- El **frontend** hace `signUp`/`signInWithPassword` directamente contra Supabase
  Auth y guarda la sesión. Un trigger en la base de datos crea automáticamente la
  fila en `profiles` con rol `cliente`.
- En cada llamada a la API, el frontend adjunta el `access_token` (JWT) en el
  header `Authorization: Bearer <token>`.
- El **backend** valida el token contra Supabase (`auth.get_user`) y consulta la
  tabla `profiles` para resolver el rol (`admin` | `cliente`). Dos decoradores
  (`@login_required`, `@admin_required`) protegen las rutas.
- **Defensa en profundidad:** además del control en la API, las tablas tienen RLS,
  de modo que un acceso directo con la `anon key` solo puede leer/escribir lo que
  las políticas permiten. La `service_role key` (que bypassa RLS) existe únicamente
  en el entorno del backend.

## 4. Modelo de datos

Tres tablas principales:

- **profiles** — extiende `auth.users`; guarda nombre y rol (`admin`/`cliente`).
- **vehicles** — catálogo: marca, modelo, año, placa única, precio por día,
  imagen y estado (`available`/`rented`/`maintenance`).
- **rentals** — solicitudes de alquiler: vehículo, cliente, rango de fechas,
  precio total calculado y estado (`pending` → `approved`/`rejected` →
  `active` → `closed`).

## 5. Endpoints principales

| Método | Ruta | Rol |
|---|---|---|
| GET | `/api/vehicles` | público |
| POST/PUT/DELETE | `/api/vehicles[...]` | admin |
| GET | `/api/rentals/me` · POST `/api/rentals` | cliente |
| GET | `/api/rentals` · PATCH `/api/rentals/<id>/status` | admin |
| GET | `/api/profiles/me` | autenticado |

## 6. Alcance del MVP

Incluye: catálogo público, registro/login, reserva por cliente, gestión de flota y
aprobación de alquileres por admin. **Fuera de alcance:** pagos reales, 2FA,
notificaciones, app móvil.

## 7. Referencias

- Supabase: https://supabase.com/docs · Auth: https://supabase.com/docs/guides/auth
- Flask: https://flask.palletsprojects.com/
- Alternativa evaluada (ASP.NET Core): https://learn.microsoft.com/aspnet/core/
