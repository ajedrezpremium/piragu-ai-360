-- PIRAGU AI 360 - Esquema base (Supabase / PostgreSQL)
-- Demo v1.0 - Fegapiraguismo / BFSport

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

-- Nota: para la demo no se fuerzan políticas estrictas en todas las tablas.
-- En producción, vincular filas a auth.uid() y roles de club/federación.
