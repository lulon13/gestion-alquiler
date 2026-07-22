-- ============================================================
-- Sistema de Gestión de Alquiler de Vehículos — Esquema Supabase
-- Ejecutar en: Supabase Dashboard → SQL Editor
-- ============================================================

-- Perfiles de usuario, extiende auth.users de Supabase
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'cliente' check (role in ('admin', 'cliente')),
  created_at timestamptz default now()
);

-- Catálogo de vehículos
create table vehicles (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  year int not null,
  plate text unique not null,
  daily_price numeric(10,2) not null,
  image_url text,
  status text not null default 'available' check (status in ('available', 'rented', 'maintenance')),
  created_at timestamptz default now()
);

-- Alquileres
create table rentals (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references vehicles(id) not null,
  client_id uuid references profiles(id) not null,
  start_date date not null,
  end_date date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'active', 'closed')),
  total_price numeric(10,2),
  created_at timestamptz default now()
);

-- ============================================================
-- Trigger: crear fila en profiles automáticamente al registrarse.
-- El full_name viene en raw_user_meta_data (lo envía el frontend en signUp).
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    'cliente'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- Row Level Security
-- El backend Flask usa la service_role key (bypassa RLS) para
-- operaciones administrativas. Estas políticas protegen el acceso
-- directo desde el frontend con la anon key.
-- ============================================================
alter table profiles enable row level security;
alter table vehicles enable row level security;
alter table rentals  enable row level security;

-- Helper: ¿el usuario autenticado es admin?
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- vehicles: lectura pública, escritura solo admin
create policy "vehicles_select_public" on vehicles
  for select using (true);

create policy "vehicles_insert_admin" on vehicles
  for insert with check (public.is_admin());

create policy "vehicles_update_admin" on vehicles
  for update using (public.is_admin());

create policy "vehicles_delete_admin" on vehicles
  for delete using (public.is_admin());

-- rentals: el cliente solo ve/crea las suyas; admin ve y actualiza todas
create policy "rentals_select_own_or_admin" on rentals
  for select using (client_id = auth.uid() or public.is_admin());

create policy "rentals_insert_own" on rentals
  for insert with check (client_id = auth.uid());

create policy "rentals_update_admin" on rentals
  for update using (public.is_admin());

-- profiles: cada usuario lee/edita su propio registro; admin lee todos
create policy "profiles_select_own_or_admin" on profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own" on profiles
  for update using (id = auth.uid());

-- ============================================================
-- Datos de ejemplo (opcional)
-- ============================================================
insert into vehicles (brand, model, year, plate, daily_price, image_url, status) values
  ('Toyota',    'Corolla',  2023, 'A123456', 45.00, 'https://images.unsplash.com/photo-1623869675781-80aa31012a5a?w=800', 'available'),
  ('Hyundai',   'Tucson',   2024, 'B234567', 70.00, null, 'available'),
  ('Kia',       'Rio',      2022, 'C345678', 38.00, null, 'available'),
  ('Honda',     'CR-V',     2023, 'D456789', 75.00, null, 'available'),
  ('Chevrolet', 'Onix',     2024, 'E567890', 40.00, null, 'maintenance');

-- ============================================================
-- Para convertir un usuario en admin (después de que se registre):
-- update profiles set role = 'admin' where id = '<uuid-del-usuario>';
-- ============================================================
