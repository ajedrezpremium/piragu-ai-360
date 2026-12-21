-- PIRAGU AI 360 - Esquema base (Supabase / PostgreSQL)
-- Demo v2.0 - Fegapiraguismo / BFSport
-- Incluye módulos V1 (rendimiento, clubes, seguridad, inventario, turismo)
-- y V2.0 (directorio, galería, balizas GPS + zonas peligrosas).

create extension if not exists "uuid-ossp";

-- Perfiles (extiende auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text check (role in ('deportista','entrenador','club_admin','federacion','turista')) default 'deportista',
  club_id uuid,
  locale text default 'gl',
  created_at timestamptz default now()
);

-- Clubes
create table if not exists public.clubs (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  location text,
  contact_email text,
  created_at timestamptz default now()
);

-- Licencias
create table if not exists public.licenses (
  id uuid primary key default uuid_generate_v4(),
  athlete_name text not null,
  club_id uuid references public.clubs(id) on delete set null,
  type text check (type in ('Absoluta','Menor','Técnico','Turística')) not null,
  status text check (status in ('Activa','Pendiente','Caducada')) default 'Pendiente',
  expires_on date,
  created_at timestamptz default now()
);

-- Material / flota
create table if not exists public.fleet_items (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  name text not null,
  type text not null,
  club_id uuid references public.clubs(id) on delete set null,
  status text check (status in ('Operativo','En uso','En revisión','En reparación')) default 'Operativo',
  last_maintenance date,
  usage_hours numeric default 0,
  notes text,
  created_at timestamptz default now()
);

-- Incidencias de material
create table if not exists public.fleet_incidents (
  id uuid primary key default uuid_generate_v4(),
  fleet_item_id uuid references public.fleet_items(id) on delete cascade,
  reported_by uuid references auth.users(id),
  severity text check (severity in ('leve','media','critica')) default 'leve',
  description text not null,
  status text check (status in ('abierta','en_proceso','cerrada')) default 'abierta',
  created_at timestamptz default now()
);

-- Control de salidas al agua
create table if not exists public.water_checkins (
  id uuid primary key default uuid_generate_v4(),
  athlete_name text not null,
  club_id uuid references public.clubs(id) on delete set null,
  fleet_item_id uuid references public.fleet_items(id) on delete set null,
  zone text not null,
  departure_at timestamptz not null default now(),
  eta_return_at timestamptz,
  checkin_at timestamptz,
  checkout_at timestamptz,
  status text check (status in ('en_agua','retraso','regresado','sos')) default 'en_agua',
  notes text
);

-- Sesiones de rendimiento
create table if not exists public.training_sessions (
  id uuid primary key default uuid_generate_v4(),
  athlete_id uuid references auth.users(id) on delete set null,
  athlete_name text,
  boat_type text,
  session_date date not null default current_date,
  distance_km numeric,
  duration_min numeric,
  cadence_spm numeric,
  stroke_length_m numeric,
  symmetry_pct numeric,
  avg_speed_kmh numeric,
  avg_hr numeric,
  max_hr numeric,
  gpx_path text,
  video_path text,
  ai_feedback text,
  created_at timestamptz default now()
);

-- Rutas turísticas
create table if not exists public.tour_routes (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  zone text not null,
  difficulty text check (difficulty in ('Iniciación','Intermedio','Avanzado')) not null,
  duration_text text,
  distance_km numeric,
  tide_recommendation text,
  price_eur numeric,
  club_id uuid references public.clubs(id) on delete set null,
  description text,
  active boolean default true
);

-- Reservas turismo
create table if not exists public.tour_bookings (
  id uuid primary key default uuid_generate_v4(),
  route_id uuid references public.tour_routes(id) on delete cascade,
  customer_name text not null,
  customer_phone text,
  people_count int default 1,
  preferred_date date,
  status text check (status in ('solicitada','confirmada','cancelada')) default 'solicitada',
  created_at timestamptz default now()
);

-- Mensajes del agente (auditoría / mejora)
create table if not exists public.agent_messages (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete set null,
  agent_id text,
  role text check (role in ('user','assistant','system')),
  content text,
  provider text,
  model text,
  created_at timestamptz default now()
);

-- RLS básico (activar y ajustar en producción)
alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.licenses enable row level security;
alter table public.fleet_items enable row level security;
alter table public.fleet_incidents enable row level security;
alter table public.water_checkins enable row level security;
alter table public.training_sessions enable row level security;
alter table public.tour_routes enable row level security;
alter table public.tour_bookings enable row level security;
alter table public.agent_messages enable row level security;

-- Políticas demo (lectura pública de catálogo; ajustar en producción)
create policy "public read clubs" on public.clubs for select using (true);
create policy "public read routes" on public.tour_routes for select using (true);
create policy "public insert bookings" on public.tour_bookings for insert with check (true);

-- ============================================================================
-- V2.0 · Directorio de entidades, galería y balizas GPS con zonas peligrosas
-- ============================================================================

-- Directorio de organismos, federaciones, clubes, escuelas e instituciones
create table if not exists public.directory_entities (
  id text primary key,
  name text not null,
  type text check (type in ('Federación','Organismo','Club','Escuela','Institución')) not null,
  scope text check (scope in ('Galicia','España','Internacional')) not null,
  city text not null,
  province text,
  country text not null default 'España',
  description_gl text,
  description_es text,
  description_en text,
  website text,
  email text,
  phone text,
  verified boolean not null default false,
  tags text[] not null default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists directory_entities_scope_idx on public.directory_entities(scope);
create index if not exists directory_entities_type_idx on public.directory_entities(type);
create index if not exists directory_entities_tags_idx on public.directory_entities using gin(tags);

-- Sugerencias de alta/corrección de entidades desde la web
create table if not exists public.directory_suggestions (
  id uuid primary key default uuid_generate_v4(),
  entity_name text not null,
  entity_type text,
  scope text,
  city text,
  website text,
  contact_email text,
  message text,
  status text check (status in ('nueva','revisada','aceptada','rechazada')) default 'nueva',
  created_at timestamptz default now()
);

-- Galería visual (metadatos; las ilustraciones SVG viven en /public/galeria)
create table if not exists public.gallery_items (
  id text primary key,
  src text not null,
  category text check (category in ('sprint','mar','naturaleza','slalom','clubes','eventos')) not null,
  title_gl text not null,
  title_es text not null,
  title_en text not null,
  description_gl text,
  description_es text,
  description_en text,
  alt_gl text,
  alt_es text,
  alt_en text,
  location text,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz default now()
);

-- Zonas peligrosas de referencia (viento, oleaje, corriente, rocas, reserva, tráfico)
create table if not exists public.hazard_zones (
  id text primary key,
  name_gl text not null,
  name_es text not null,
  name_en text not null,
  kind text check (kind in ('viento','oleaje','corriente','rocas','reserva','trafico')) not null,
  level text check (level in ('alto','medio')) not null,
  center_lat double precision not null,
  center_lon double precision not null,
  radius_km numeric not null check (radius_km > 0),
  recommendation_gl text,
  recommendation_es text,
  recommendation_en text,
  active boolean not null default true,
  updated_at timestamptz default now()
);

-- Balizas GPS embarcadas (una por piragua / dispositivo)
create table if not exists public.gps_beacons (
  id text primary key,
  boat_name text not null,
  athlete_name text not null,
  club_id uuid references public.clubs(id) on delete set null,
  club_name text,
  boat_type text,
  activity text check (activity in ('entrenamiento','ocio','competicion')) not null default 'ocio',
  status text check (status in ('normal','atencion','sos','sin_senal')) not null default 'normal',
  last_lat double precision,
  last_lon double precision,
  heading_deg numeric,
  speed_knots numeric,
  battery_pct int check (battery_pct between 0 and 100),
  last_seen_at timestamptz,
  zone_label text,
  created_at timestamptz default now()
);
create index if not exists gps_beacons_activity_idx on public.gps_beacons(activity);
create index if not exists gps_beacons_status_idx on public.gps_beacons(status);

-- Histórico de posiciones (telemetría de las balizas)
create table if not exists public.beacon_positions (
  id bigserial primary key,
  beacon_id text not null references public.gps_beacons(id) on delete cascade,
  lat double precision not null,
  lon double precision not null,
  heading_deg numeric,
  speed_knots numeric,
  battery_pct int check (battery_pct between 0 and 100),
  recorded_at timestamptz not null default now()
);
create index if not exists beacon_positions_beacon_time_idx on public.beacon_positions(beacon_id, recorded_at desc);

-- Alertas de proximidad / intrusión en zonas peligrosas y eventos SOS
create table if not exists public.beacon_alerts (
  id uuid primary key default uuid_generate_v4(),
  beacon_id text not null references public.gps_beacons(id) on delete cascade,
  hazard_zone_id text references public.hazard_zones(id) on delete set null,
  level text check (level in ('critico','atencion','vigilancia')) not null,
  distance_km numeric,
  inside boolean not null default false,
  message text,
  acknowledged_by uuid references auth.users(id) on delete set null,
  acknowledged_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists beacon_alerts_beacon_time_idx on public.beacon_alerts(beacon_id, created_at desc);

-- Turismo y acceso a la práctica (V2.0 · Módulo 5): operadores, oferta y reservas rápidas
create table if not exists public.tourism_operators (
  id text primary key,
  directory_entity_id text references public.directory_entities(id) on delete set null,
  name text not null,
  kind text check (kind in ('Club','Escuela','Operador')) not null,
  zone text not null,
  city text,
  description_gl text,
  description_es text,
  description_en text,
  web text,
  email text,
  phone text,
  verified boolean not null default false,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.tourism_offers (
  id text primary key,
  operator_id text not null references public.tourism_operators(id) on delete cascade,
  name text not null,
  segment text check (segment in ('puntual','regular')) not null,
  category text check (category in ('ruta','travesia','alquiler','curso','entrenamiento','grupo')) not null,
  zone text not null,
  level text check (level in ('iniciacion','intermedio','avanzado')) not null,
  duration_min int not null,
  distance_km numeric,
  frequency_gl text,
  frequency_es text,
  frequency_en text,
  price numeric(8,2) not null,
  price_unit text check (price_unit in ('persona','mes','hora')) not null,
  places_per_slot int not null default 8,
  slots jsonb not null default '[]'::jsonb,
  description_gl text,
  description_es text,
  description_en text,
  tags text[] not null default '{}',
  featured boolean not null default false,
  is_new boolean not null default false,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create index if not exists tourism_offers_segment_idx on public.tourism_offers(segment);
create index if not exists tourism_offers_operator_idx on public.tourism_offers(operator_id);
create index if not exists tourism_offers_zone_idx on public.tourism_offers(zone);

-- Reservas rápidas (visitantes) y solicitudes de plaza en programas regulares (residentes)
create table if not exists public.tourism_bookings (
  id uuid primary key default uuid_generate_v4(),
  reference text unique not null,
  offer_id text references public.tourism_offers(id) on delete set null,
  offer_name text not null,
  operator_id text references public.tourism_operators(id) on delete set null,
  operator_name text,
  segment text check (segment in ('puntual','regular')) not null,
  booking_date date not null,
  slot text,
  people int not null check (people between 1 and 40),
  estimated_total numeric(10,2),
  price_unit text check (price_unit in ('persona','mes','hora')),
  customer_name text not null,
  customer_phone text not null,
  locale text check (locale in ('gl','es','en')) default 'gl',
  status text check (status in ('solicitada','confirmada','cancelada')) not null default 'solicitada',
  created_at timestamptz not null default now()
);
create index if not exists tourism_bookings_operator_date_idx on public.tourism_bookings(operator_id, booking_date);
create index if not exists tourism_bookings_created_idx on public.tourism_bookings(created_at desc);

-- Columnas V2 en la auditoría del agente
alter table public.agent_messages add column if not exists version text default '2.0.0';
alter table public.agent_messages add column if not exists context_v2 text[] default '{}';
alter table public.agent_messages add column if not exists latency_ms int;

-- RLS de tablas V2.0
alter table public.directory_entities enable row level security;
alter table public.directory_suggestions enable row level security;
alter table public.gallery_items enable row level security;
alter table public.hazard_zones enable row level security;
alter table public.gps_beacons enable row level security;
alter table public.beacon_positions enable row level security;
alter table public.beacon_alerts enable row level security;
alter table public.tourism_operators enable row level security;
alter table public.tourism_offers enable row level security;
alter table public.tourism_bookings enable row level security;

-- Políticas demo V2.0 (lectura pública de catálogos; inserción de sugerencias y telemetría)
drop policy if exists "public read directory" on public.directory_entities;
create policy "public read directory" on public.directory_entities for select using (true);
drop policy if exists "public insert directory suggestions" on public.directory_suggestions;
create policy "public insert directory suggestions" on public.directory_suggestions for insert with check (true);
drop policy if exists "public read gallery" on public.gallery_items;
create policy "public read gallery" on public.gallery_items for select using (true);
drop policy if exists "public read hazard zones" on public.hazard_zones;
create policy "public read hazard zones" on public.hazard_zones for select using (true);
drop policy if exists "public read beacons" on public.gps_beacons;
create policy "public read beacons" on public.gps_beacons for select using (true);
drop policy if exists "public insert beacon positions" on public.beacon_positions;
create policy "public insert beacon positions" on public.beacon_positions for insert with check (true);
drop policy if exists "public read alerts" on public.beacon_alerts;
create policy "public read alerts" on public.beacon_alerts for select using (true);
drop policy if exists "public read tourism operators" on public.tourism_operators;
create policy "public read tourism operators" on public.tourism_operators for select using (true);
drop policy if exists "public read tourism offers" on public.tourism_offers;
create policy "public read tourism offers" on public.tourism_offers for select using (true);
drop policy if exists "public insert tourism bookings" on public.tourism_bookings;
create policy "public insert tourism bookings" on public.tourism_bookings for insert with check (true);

-- Nota: para la demo no se fuerzan políticas estrictas en todas las tablas.
-- En producción, vincular filas a auth.uid() y roles de club/federación,
-- y restringir la lectura de posiciones/alertas a personal autorizado.


-- ============================================================================
-- PIRAGU AI 360 · v3.0 · bloque 1 (incluido desde supabase/migrations/202612210000_v3_block1.sql)
-- Tablas V2 que faltaban + persistencia real (check-in/out, SOS, reservas,
-- anulaciones IPS, analítica) + roles, RLS por club/operador y auditoría.
-- ============================================================================
-- ============================================================================
-- PIRAGU AI 360 · v3.0 bloque 1 · Migración 202612210000
-- · Tablas V2.0 que faltaban en producción (directorio, galería, zonas, turismo)
-- · Persistencia real de check-in/out, SOS, reservas y anulaciones del IPS
-- · Autenticación con roles + RLS por club/operador + auditoría
-- Idempotente: se puede ejecutar varias veces sin efectos secundarios.
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- 1. Perfiles: roles y helpers de autorización
-- ---------------------------------------------------------------------------
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('deportista','entrenador','club_admin','operador','federacion','admin','turista'));
alter table public.profiles alter column role set default 'deportista';

create or replace function public.managed_club_id()
returns uuid language sql stable security definer set search_path = public as $$
  select club_id from public.profiles
  where id = auth.uid() and role in ('club_admin','entrenador')
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  )
$$;

revoke all on function public.managed_club_id() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.managed_club_id() to authenticated, service_role;
grant execute on function public.is_admin() to authenticated, service_role;

-- Alta automática de perfil al registrarse (nunca permite auto-asignarse rol admin)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, locale, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    case when new.raw_user_meta_data->>'locale' in ('gl','es','en')
         then new.raw_user_meta_data->>'locale' else 'gl' end,
    'deportista'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Los usuarios solo pueden editar su nombre e idioma (no su rol ni su club)
revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, locale) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Columnas nuevas en tablas V1
-- ---------------------------------------------------------------------------
alter table public.water_checkins add column if not exists boat_name text;
alter table public.water_checkins add column if not exists boat_type text;
alter table public.water_checkins add column if not exists close_token text;
alter table public.water_checkins add column if not exists emergency_contact text;
alter table public.water_checkins add column if not exists source text default 'web';
alter table public.water_checkins add column if not exists created_at timestamptz default now();
create index if not exists water_checkins_status_idx on public.water_checkins(status, departure_at desc);

alter table public.agent_messages add column if not exists version text default '3.0.0';
alter table public.agent_messages add column if not exists context_v2 text[] default '{}';
alter table public.agent_messages add column if not exists latency_ms int;

-- ---------------------------------------------------------------------------
-- 3. Tablas V2.0
-- ---------------------------------------------------------------------------
create table if not exists public.directory_entities (
  id text primary key,
  name text not null,
  type text check (type in ('Federación','Organismo','Club','Escuela','Institución')) not null,
  scope text check (scope in ('Galicia','España','Internacional')) not null,
  city text not null,
  province text,
  country text not null default 'España',
  description_gl text,
  description_es text,
  description_en text,
  website text,
  email text,
  phone text,
  verified boolean not null default false,
  tags text[] not null default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists directory_entities_scope_idx on public.directory_entities(scope);
create index if not exists directory_entities_type_idx on public.directory_entities(type);
create index if not exists directory_entities_tags_idx on public.directory_entities using gin(tags);

create table if not exists public.directory_suggestions (
  id uuid primary key default uuid_generate_v4(),
  entity_name text not null,
  entity_type text,
  scope text,
  city text,
  website text,
  contact_email text,
  message text,
  status text check (status in ('nueva','revisada','aceptada','rechazada')) default 'nueva',
  created_at timestamptz default now()
);

create table if not exists public.gallery_items (
  id text primary key,
  src text not null,
  category text check (category in ('sprint','mar','naturaleza','slalom','clubes','eventos')) not null,
  title_gl text not null,
  title_es text not null,
  title_en text not null,
  description_gl text,
  description_es text,
  description_en text,
  alt_gl text,
  alt_es text,
  alt_en text,
  location text,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists public.hazard_zones (
  id text primary key,
  name_gl text not null,
  name_es text not null,
  name_en text not null,
  kind text check (kind in ('viento','oleaje','corriente','rocas','reserva','trafico')) not null,
  level text check (level in ('alto','medio')) not null,
  center_lat double precision not null,
  center_lon double precision not null,
  radius_km numeric not null check (radius_km > 0),
  recommendation_gl text,
  recommendation_es text,
  recommendation_en text,
  active boolean not null default true,
  updated_at timestamptz default now()
);

create table if not exists public.gps_beacons (
  id text primary key,
  boat_name text not null,
  athlete_name text not null,
  club_id uuid references public.clubs(id) on delete set null,
  club_name text,
  boat_type text,
  activity text check (activity in ('entrenamiento','ocio','competicion')) not null default 'ocio',
  status text check (status in ('normal','atencion','sos','sin_senal')) not null default 'normal',
  last_lat double precision,
  last_lon double precision,
  heading_deg numeric,
  speed_knots numeric,
  battery_pct int check (battery_pct between 0 and 100),
  last_seen_at timestamptz,
  zone_label text,
  created_at timestamptz default now()
);
create index if not exists gps_beacons_activity_idx on public.gps_beacons(activity);
create index if not exists gps_beacons_status_idx on public.gps_beacons(status);

create table if not exists public.beacon_positions (
  id bigserial primary key,
  beacon_id text not null references public.gps_beacons(id) on delete cascade,
  lat double precision not null,
  lon double precision not null,
  heading_deg numeric,
  speed_knots numeric,
  battery_pct int check (battery_pct between 0 and 100),
  recorded_at timestamptz not null default now()
);
create index if not exists beacon_positions_beacon_time_idx on public.beacon_positions(beacon_id, recorded_at desc);

create table if not exists public.beacon_alerts (
  id uuid primary key default uuid_generate_v4(),
  beacon_id text not null references public.gps_beacons(id) on delete cascade,
  hazard_zone_id text references public.hazard_zones(id) on delete set null,
  level text check (level in ('critico','atencion','vigilancia')) not null,
  distance_km numeric,
  inside boolean not null default false,
  message text,
  acknowledged_by uuid references auth.users(id) on delete set null,
  acknowledged_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists beacon_alerts_beacon_time_idx on public.beacon_alerts(beacon_id, created_at desc);

create table if not exists public.tourism_operators (
  id text primary key,
  directory_entity_id text references public.directory_entities(id) on delete set null,
  owner_user_id uuid references auth.users(id) on delete set null,
  name text not null,
  kind text check (kind in ('Club','Escuela','Operador')) not null,
  zone text not null,
  city text,
  description_gl text,
  description_es text,
  description_en text,
  web text,
  email text,
  phone text,
  verified boolean not null default false,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.tourism_operators add column if not exists owner_user_id uuid references auth.users(id) on delete set null;

create table if not exists public.tourism_offers (
  id text primary key,
  operator_id text not null references public.tourism_operators(id) on delete cascade,
  name text not null,
  segment text check (segment in ('puntual','regular')) not null,
  category text check (category in ('ruta','travesia','alquiler','curso','entrenamiento','grupo')) not null,
  zone text not null,
  level text check (level in ('iniciacion','intermedio','avanzado')) not null,
  duration_min int not null,
  distance_km numeric,
  frequency_gl text,
  frequency_es text,
  frequency_en text,
  price numeric(8,2) not null,
  price_unit text check (price_unit in ('persona','mes','hora')) not null,
  places_per_slot int not null default 8,
  slots jsonb not null default '[]'::jsonb,
  description_gl text,
  description_es text,
  description_en text,
  tags text[] not null default '{}',
  featured boolean not null default false,
  is_new boolean not null default false,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create index if not exists tourism_offers_segment_idx on public.tourism_offers(segment);
create index if not exists tourism_offers_operator_idx on public.tourism_offers(operator_id);
create index if not exists tourism_offers_zone_idx on public.tourism_offers(zone);

-- Reservas: offer_id/operator_id sin FK para no depender de seed del catálogo TS
create table if not exists public.tourism_bookings (
  id uuid primary key default uuid_generate_v4(),
  reference text unique not null,
  offer_id text,
  offer_name text not null,
  operator_id text,
  operator_name text,
  segment text check (segment in ('puntual','regular')) not null,
  booking_date date not null,
  slot text,
  people int not null check (people between 1 and 40),
  estimated_total numeric(10,2),
  price_unit text check (price_unit in ('persona','mes','hora')),
  customer_name text not null,
  customer_phone text not null,
  locale text check (locale in ('gl','es','en')) default 'gl',
  status text check (status in ('solicitada','confirmada','cancelada')) not null default 'solicitada',
  payment_status text check (payment_status in ('no_requerido','pendiente','pagado','reembolsado')) not null default 'no_requerido',
  payment_provider text,
  payment_session_id text,
  cancel_token text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists tourism_bookings_operator_date_idx on public.tourism_bookings(operator_id, booking_date);
create index if not exists tourism_bookings_created_idx on public.tourism_bookings(created_at desc);

-- ---------------------------------------------------------------------------
-- 4. Tablas nuevas v3.0: SOS, anulaciones IPS y analítica agregada
-- ---------------------------------------------------------------------------
create table if not exists public.safety_sos_events (
  id uuid primary key default uuid_generate_v4(),
  athlete_name text,
  boat_name text,
  zone text,
  lat double precision check (lat between -90 and 90),
  lon double precision check (lon between -180 and 180),
  accuracy_m numeric,
  contact_phone text,
  message text,
  status text check (status in ('activo','cancelado','resuelto')) not null default 'activo',
  cancel_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists safety_sos_events_status_idx on public.safety_sos_events(status, created_at desc);

create table if not exists public.safety_overrides (
  id uuid primary key default uuid_generate_v4(),
  zone_id text not null,
  level int not null check (level between 1 and 3),
  reason text not null check (char_length(reason) between 5 and 500),
  created_by text not null default 'guardian',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists safety_overrides_zone_active_idx on public.safety_overrides(zone_id, active, expires_at desc);

create table if not exists public.page_views (
  id bigserial primary key,
  path text not null,
  created_at timestamptz not null default now()
);
create index if not exists page_views_created_idx on public.page_views(created_at desc);

-- ---------------------------------------------------------------------------
-- 5. RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.licenses enable row level security;
alter table public.fleet_items enable row level security;
alter table public.fleet_incidents enable row level security;
alter table public.water_checkins enable row level security;
alter table public.training_sessions enable row level security;
alter table public.tour_routes enable row level security;
alter table public.tour_bookings enable row level security;
alter table public.agent_messages enable row level security;
alter table public.directory_entities enable row level security;
alter table public.directory_suggestions enable row level security;
alter table public.gallery_items enable row level security;
alter table public.hazard_zones enable row level security;
alter table public.gps_beacons enable row level security;
alter table public.beacon_positions enable row level security;
alter table public.beacon_alerts enable row level security;
alter table public.tourism_operators enable row level security;
alter table public.tourism_offers enable row level security;
alter table public.tourism_bookings enable row level security;
alter table public.safety_sos_events enable row level security;
alter table public.safety_overrides enable row level security;
alter table public.page_views enable row level security;

-- Limpieza de políticas demo permisivas
drop policy if exists "public insert bookings" on public.tour_bookings;
drop policy if exists "public insert directory suggestions" on public.directory_suggestions;
drop policy if exists "public read beacons" on public.gps_beacons;
drop policy if exists "public insert beacon positions" on public.beacon_positions;
drop policy if exists "public read alerts" on public.beacon_alerts;
drop policy if exists "public insert tourism bookings" on public.tourism_bookings;

-- profiles
drop policy if exists "profiles select own or admin" on public.profiles;
create policy "profiles select own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "profiles admin manage" on public.profiles;
create policy "profiles admin manage" on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- clubs (lectura pública de directorio; gestión por club_admin y admin)
drop policy if exists "public read clubs" on public.clubs;
create policy "public read clubs" on public.clubs for select to anon, authenticated using (true);
drop policy if exists "clubs manage own" on public.clubs;
create policy "clubs manage own" on public.clubs for update to authenticated
  using (id = public.managed_club_id() or public.is_admin())
  with check (id = public.managed_club_id() or public.is_admin());
drop policy if exists "clubs admin insert" on public.clubs;
create policy "clubs admin insert" on public.clubs for insert to authenticated with check (public.is_admin());
drop policy if exists "clubs admin delete" on public.clubs;
create policy "clubs admin delete" on public.clubs for delete to authenticated using (public.is_admin());

-- licenses
drop policy if exists "licenses club manage" on public.licenses;
create policy "licenses club manage" on public.licenses for all to authenticated
  using (club_id = public.managed_club_id() or public.is_admin())
  with check (club_id = public.managed_club_id() or public.is_admin());

-- fleet_items
drop policy if exists "fleet_items club manage" on public.fleet_items;
create policy "fleet_items club manage" on public.fleet_items for all to authenticated
  using (club_id = public.managed_club_id() or public.is_admin())
  with check (club_id = public.managed_club_id() or public.is_admin());

-- fleet_incidents (a través del material del club)
drop policy if exists "fleet_incidents club manage" on public.fleet_incidents;
create policy "fleet_incidents club manage" on public.fleet_incidents for all to authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.fleet_items f
      where f.id = fleet_item_id and f.club_id = public.managed_club_id()
    )
  )
  with check (
    public.is_admin() or exists (
      select 1 from public.fleet_items f
      where f.id = fleet_item_id and f.club_id = public.managed_club_id()
    )
  );

-- water_checkins (personal del club; las altas públicas entran por API con service_role)
drop policy if exists "water_checkins club manage" on public.water_checkins;
create policy "water_checkins club manage" on public.water_checkins for all to authenticated
  using (club_id = public.managed_club_id() or public.is_admin())
  with check (club_id = public.managed_club_id() or public.is_admin());

-- training_sessions
drop policy if exists "training_sessions own" on public.training_sessions;
create policy "training_sessions own" on public.training_sessions for all to authenticated
  using (athlete_id = auth.uid() or public.is_admin())
  with check (athlete_id = auth.uid() or public.is_admin());

-- tour_routes (catálogo público; escritura admin)
drop policy if exists "public read routes" on public.tour_routes;
create policy "public read routes" on public.tour_routes for select to anon, authenticated using (true);
drop policy if exists "tour_routes admin manage" on public.tour_routes;
create policy "tour_routes admin manage" on public.tour_routes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- tour_bookings (sin inserción anónima directa)
drop policy if exists "tour_bookings admin manage" on public.tour_bookings;
create policy "tour_bookings admin manage" on public.tour_bookings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- agent_messages
drop policy if exists "agent_messages own" on public.agent_messages;
create policy "agent_messages own" on public.agent_messages for all to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- catálogos públicos V2/V3 (lectura anónima; gestión admin)
drop policy if exists "public read directory" on public.directory_entities;
create policy "public read directory" on public.directory_entities for select to anon, authenticated using (true);
drop policy if exists "directory admin manage" on public.directory_entities;
create policy "directory admin manage" on public.directory_entities for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read gallery" on public.gallery_items;
create policy "public read gallery" on public.gallery_items for select to anon, authenticated using (true);
drop policy if exists "gallery admin manage" on public.gallery_items;
create policy "gallery admin manage" on public.gallery_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read hazard zones" on public.hazard_zones;
create policy "public read hazard zones" on public.hazard_zones for select to anon, authenticated using (true);
drop policy if exists "hazard zones admin manage" on public.hazard_zones;
create policy "hazard zones admin manage" on public.hazard_zones for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read tourism operators" on public.tourism_operators;
create policy "public read tourism operators" on public.tourism_operators for select to anon, authenticated using (true);
drop policy if exists "tourism operators admin manage" on public.tourism_operators;
create policy "tourism operators admin manage" on public.tourism_operators for all to authenticated
  using (public.is_admin() or owner_user_id = auth.uid())
  with check (public.is_admin() or owner_user_id = auth.uid());

drop policy if exists "public read tourism offers" on public.tourism_offers;
create policy "public read tourism offers" on public.tourism_offers for select to anon, authenticated using (true);
drop policy if exists "tourism offers admin manage" on public.tourism_offers;
create policy "tourism offers admin manage" on public.tourism_offers for all to authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.tourism_operators o
      where o.id = operator_id and o.owner_user_id = auth.uid()
    )
  )
  with check (
    public.is_admin() or exists (
      select 1 from public.tourism_operators o
      where o.id = operator_id and o.owner_user_id = auth.uid()
    )
  );

-- turismo: reservas visibles para admin y para el operador propietario
drop policy if exists "tourism_bookings staff read" on public.tourism_bookings;
create policy "tourism_bookings staff read" on public.tourism_bookings for select to authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.tourism_operators o
      where o.id = operator_id and o.owner_user_id = auth.uid()
    )
  );
drop policy if exists "tourism_bookings operator update" on public.tourism_bookings;
create policy "tourism_bookings operator update" on public.tourism_bookings for update to authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.tourism_operators o
      where o.id = operator_id and o.owner_user_id = auth.uid()
    )
  )
  with check (
    public.is_admin() or exists (
      select 1 from public.tourism_operators o
      where o.id = operator_id and o.owner_user_id = auth.uid()
    )
  );

-- balizas: solo personal del club y admin (posiciones y alertas vía servicio)
drop policy if exists "beacons club read" on public.gps_beacons;
create policy "beacons club read" on public.gps_beacons for select to authenticated
  using (club_id = public.managed_club_id() or public.is_admin());
drop policy if exists "beacons club manage" on public.gps_beacons;
create policy "beacons club manage" on public.gps_beacons for all to authenticated
  using (club_id = public.managed_club_id() or public.is_admin())
  with check (club_id = public.managed_club_id() or public.is_admin());
drop policy if exists "beacon positions staff read" on public.beacon_positions;
create policy "beacon positions staff read" on public.beacon_positions for select to authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.gps_beacons b
      where b.id = beacon_id and b.club_id = public.managed_club_id()
    )
  );
drop policy if exists "beacon alerts staff read" on public.beacon_alerts;
create policy "beacon alerts staff read" on public.beacon_alerts for select to authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.gps_beacons b
      where b.id = beacon_id and b.club_id = public.managed_club_id()
    )
  );

-- SOS: solo admin lectura/gestión; los eventos entran por API con service_role
drop policy if exists "sos admin manage" on public.safety_sos_events;
create policy "sos admin manage" on public.safety_sos_events for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- anulaciones IPS: lectura pública (la aplica el servidor), escritura admin
drop policy if exists "public read safety overrides" on public.safety_overrides;
create policy "public read safety overrides" on public.safety_overrides for select to anon, authenticated using (true);
drop policy if exists "safety overrides admin manage" on public.safety_overrides;
create policy "safety overrides admin manage" on public.safety_overrides for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- analítica agregada: sin acceso directo desde el cliente (solo API)
-- page_views / directory_suggestions quedan con RLS y sin políticas públicas.

-- ---------------------------------------------------------------------------
-- 6. Privilegios
-- ---------------------------------------------------------------------------
grant select on public.directory_entities, public.gallery_items, public.hazard_zones,
  public.tourism_operators, public.tourism_offers, public.safety_overrides,
  public.clubs, public.tour_routes to anon, authenticated;
grant select, insert, update, delete on public.tourism_operators, public.tourism_offers,
  public.directory_entities, public.gallery_items, public.hazard_zones,
  public.safety_overrides, public.clubs, public.tour_routes to authenticated;
grant select, insert, update, delete on public.licenses, public.fleet_items, public.fleet_incidents,
  public.water_checkins, public.training_sessions, public.tourism_bookings,
  public.gps_beacons, public.beacon_positions, public.beacon_alerts, public.agent_messages,
  public.tour_bookings to authenticated;

-- Nota: las escrituras públicas (check-in/out, SOS, reservas, vistas) se hacen
-- exclusivamente a través de las API routes del servidor con service_role,
-- que valida, limita tasa y nunca devuelve datos personales de más.
