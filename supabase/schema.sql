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
