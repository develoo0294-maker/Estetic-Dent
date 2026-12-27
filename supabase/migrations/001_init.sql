create extension if not exists pgcrypto;
create table treatments (id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, description text not null, sort_order int not null default 0);
create table dentists (id uuid primary key default gen_random_uuid(), name text not null, specialty text not null default 'Por confirmar', photo_url text);
create table appointments (id uuid primary key default gen_random_uuid(), dentist_id uuid references dentists(id),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  appointment_date date not null check (extract(dow from appointment_date) <> 0), time_slot time not null,
  patient_name text not null, patient_phone text not null, notes text, created_at timestamptz not null default now());
create index on appointments (appointment_date, time_slot);
create table reviews (id uuid primary key default gen_random_uuid(), author_name text not null, rating int not null check (rating between 1 and 5), comment text not null, is_approved boolean not null default false, created_at timestamptz not null default now());
create table contact_messages (id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 2 and 80), phone text not null check (char_length(phone) <= 20), message text not null check (char_length(message) <= 1000), created_at timestamptz not null default now());

-- Evita doble reserva, incluso con solicitudes simultáneas
create function check_slot() returns trigger language plpgsql set search_path = public as $$
declare taken int; cap int;
begin
  if new.status = 'cancelled' then return new; end if;
  perform pg_advisory_xact_lock(hashtext(new.appointment_date::text || new.time_slot::text));
  select greatest(count(*),1) into cap from dentists;
  select count(*) into taken from appointments where appointment_date = new.appointment_date and time_slot = new.time_slot and status <> 'cancelled' and id <> new.id;
  if taken >= cap or exists (select 1 from appointments where appointment_date = new.appointment_date and time_slot = new.time_slot and status <> 'cancelled' and id <> new.id and dentist_id = new.dentist_id)
  then raise exception 'slot ocupado' using errcode = '23505'; end if;
  return new;
end $$;
create trigger appointments_slot before insert or update on appointments for each row execute function check_slot();

alter table treatments enable row level security;
alter table dentists enable row level security;
alter table appointments enable row level security; -- sin políticas: solo el servidor (service role)
alter table reviews enable row level security;
alter table contact_messages enable row level security;
create policy "leer tratamientos" on treatments for select using (true);
create policy "leer dentistas" on dentists for select using (true);
create policy "leer aprobadas" on reviews for select using (is_approved);
create policy "enviar mensaje" on contact_messages for insert to anon with check (true);

insert into treatments (slug,name,description,sort_order) values
('limpieza','Revisión y limpieza','Evaluación de dientes y encías y retiro de sarro para prevenir problemas.',1),
('aclaramiento','Aclaramiento dental','Aclara el tono de tus dientes, previa evaluación del esmalte.',2),
('implantes','Implantes dentales','Reemplazo de piezas perdidas con una raíz de titanio y una corona.',3),
('ortodoncia','Ortodoncia y alineadores','Corrige la posición de los dientes y la mordida.',4),
('endodoncia','Endodoncia','Tratamiento del conducto para conservar un diente con la pulpa dañada.',5),
('odontopediatria','Odontopediatría','Atención dental para niñas y niños, con paciencia y a su ritmo.',6);
