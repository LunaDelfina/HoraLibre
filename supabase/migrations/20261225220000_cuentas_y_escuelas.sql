-- Hora Libre: cuentas, escuelas, hijos y cantina.
-- Productos, pedidos y saldos van en migraciones aparte.
--
-- Reglas generales:
--   * Todas las tablas tienen RLS. Sin una política que lo permita, no se ve nada.
--   * El rol no es un campo editable: sale de tutores_hijos o de personal_escuela.
--   * Lo que toca varias tablas o necesita validarse pasa por una función.

-- ---------------------------------------------------------------- Tablas

create table public.escuelas (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null check (char_length(trim(nombre)) between 2 and 120),
  localidad  text not null check (char_length(trim(localidad)) between 2 and 120),
  telefono   text,
  alias      text,
  activa     boolean not null default true,
  creado_en  timestamptz not null default now(),
  unique (nombre, localidad)
);
comment on column public.escuelas.alias is 'Alias al que las familias transfieren el saldo.';

-- Escuelas que las familias buscaron y todavía no usan Hora Libre.
create table public.escuelas_pedidas (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null check (char_length(trim(nombre)) between 2 and 120),
  localidad  text check (char_length(localidad) <= 120),
  email      text check (char_length(email) <= 254 and email like '%_@_%'),
  perfil_id  uuid default auth.uid() references auth.users (id) on delete set null,
  creado_en  timestamptz not null default now()
);

-- Una fila por cuenta. La crea el trigger de más abajo.
create table public.perfiles (
  id                      uuid primary key references auth.users (id) on delete cascade,
  nombre_completo         text check (char_length(nombre_completo) <= 120),
  telefono                text check (char_length(telefono) <= 30),
  escuela_inicial_id      uuid references public.escuelas (id) on delete set null,
  terminos_aceptados_en   timestamptz,
  aviso_no_banco_en       timestamptz,
  creado_en               timestamptz not null default now()
);
comment on column public.perfiles.escuela_inicial_id is
  'La escuela elegida al registrarse. Solo sirve para dejarla puesta al agregar un hijo.';
comment on column public.perfiles.aviso_no_banco_en is
  'Cuándo aceptó que Hora Libre no es una entidad bancaria.';

create table public.hijos (
  id                uuid primary key default gen_random_uuid(),
  escuela_id        uuid not null references public.escuelas (id),
  nombre            text not null check (char_length(trim(nombre)) between 1 and 60),
  apellido          text not null check (char_length(trim(apellido)) between 1 and 60),
  fecha_nacimiento  date,
  grado             text check (char_length(grado) <= 60),
  avatar            text not null default 'Naranja' check (avatar in
    ('Durazno', 'Frutilla', 'Limon', 'Manzana', 'Naranja', 'Pera', 'Sandia', 'Uva')),
  alergias          text check (char_length(alergias) <= 300),
  creado_en         timestamptz not null default now()
);
create index on public.hijos (escuela_id);

create table public.tutores_hijos (
  perfil_id  uuid not null references public.perfiles (id) on delete cascade,
  hijo_id    uuid not null references public.hijos (id) on delete cascade,
  creado_en  timestamptz not null default now(),
  primary key (perfil_id, hijo_id)
);
create index on public.tutores_hijos (hijo_id);

create table public.personal_escuela (
  perfil_id   uuid not null references public.perfiles (id) on delete cascade,
  escuela_id  uuid not null references public.escuelas (id) on delete cascade,
  rol         text not null default 'cantina' check (rol in ('cantina')),
  creado_en   timestamptz not null default now(),
  primary key (perfil_id, escuela_id)
);
create index on public.personal_escuela (escuela_id);

-- Se guarda el hash del código, nunca el código.
create table public.invitaciones (
  id           uuid primary key default gen_random_uuid(),
  escuela_id   uuid not null references public.escuelas (id) on delete cascade,
  email        text not null check (email = lower(trim(email)) and email like '%_@_%'),
  codigo_hash  bytea not null unique,
  vence_en     timestamptz not null default now() + interval '7 days',
  usada_en     timestamptz,
  usada_por    uuid references public.perfiles (id) on delete set null,
  creado_en    timestamptz not null default now()
);
create index on public.invitaciones (escuela_id);

-- ------------------------------------------- Funciones internas (sin API)

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create function private.es_tutor(p_hijo uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tutores_hijos t
    where t.hijo_id = p_hijo and t.perfil_id = (select auth.uid())
  );
$$;

create function private.trabaja_en(p_escuela uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.personal_escuela p
    where p.escuela_id = p_escuela and p.perfil_id = (select auth.uid())
  );
$$;

create function private.hash_codigo(p_codigo text) returns bytea
language sql immutable set search_path = '' as $$
  select sha256(convert_to(upper(regexp_replace(p_codigo, '[^0-9A-Za-z]', '', 'g')), 'UTF8'));
$$;

-- Crea el perfil con la cuenta, tanto con mail como con Google.
create function private.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre_completo)
  values (new.id, nullif(left(trim(coalesce(
    new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')), 120), ''));
  return new;
end;
$$;

create trigger crear_perfil_al_registrarse
  after insert on auth.users
  for each row execute function private.crear_perfil();

-- Para usar desde el SQL Editor de Supabase. Devuelve el código una única vez:
--   select private.invitar_cantina('<id de la escuela>', 'persona@mail.com');
create function private.invitar_cantina(p_escuela uuid, p_email text) returns text
language plpgsql set search_path = '' as $$
declare
  v_codigo text := upper(left(replace(gen_random_uuid()::text, '-', ''), 8));
begin
  insert into public.invitaciones (escuela_id, email, codigo_hash)
  values (p_escuela, lower(trim(p_email)), private.hash_codigo(v_codigo));
  return left(v_codigo, 4) || '-' || right(v_codigo, 4);
end;
$$;

revoke all on all functions in schema private from public;
grant execute on function private.es_tutor(uuid), private.trabaja_en(uuid) to authenticated;

-- -------------------------------------------- Funciones que llama la app

-- Pantalla "¡Ya casi!". Las fechas de aceptación las pone el servidor.
create function public.completar_perfil(
  p_nombre_completo text,
  p_telefono text,
  p_acepta_terminos boolean,
  p_acepta_aviso_no_banco boolean,
  p_escuela_inicial_id uuid default null
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'sin_sesion';
  end if;
  if p_acepta_terminos is not true or p_acepta_aviso_no_banco is not true then
    raise exception 'faltan_aceptaciones';
  end if;
  if char_length(trim(coalesce(p_nombre_completo, ''))) < 2 then
    raise exception 'nombre_invalido';
  end if;
  if char_length(regexp_replace(coalesce(p_telefono, ''), '\D', '', 'g')) not between 8 and 15 then
    raise exception 'telefono_invalido';
  end if;

  update public.perfiles set
    nombre_completo = trim(p_nombre_completo),
    telefono = trim(p_telefono),
    escuela_inicial_id = coalesce(p_escuela_inicial_id, escuela_inicial_id),
    terminos_aceptados_en = coalesce(terminos_aceptados_en, now()),
    aviso_no_banco_en = coalesce(aviso_no_banco_en, now())
  where id = auth.uid();
end;
$$;

-- Crea al hijo y su vínculo juntos, para que nunca quede un chico sin adulto.
create function public.agregar_hijo(
  p_escuela_id uuid,
  p_nombre text,
  p_apellido text,
  p_fecha_nacimiento date default null,
  p_grado text default null,
  p_avatar text default 'Naranja',
  p_alergias text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_hijo uuid;
begin
  if not exists (
    select 1 from public.perfiles
    where id = auth.uid() and terminos_aceptados_en is not null
  ) then
    raise exception 'perfil_incompleto';
  end if;
  if not exists (select 1 from public.escuelas where id = p_escuela_id and activa) then
    raise exception 'escuela_no_disponible';
  end if;

  insert into public.hijos
    (escuela_id, nombre, apellido, fecha_nacimiento, grado, avatar, alergias)
  values
    (p_escuela_id, trim(p_nombre), trim(p_apellido), p_fecha_nacimiento,
     nullif(trim(p_grado), ''), p_avatar, nullif(trim(p_alergias), ''))
  returning id into v_hijo;

  insert into public.tutores_hijos (perfil_id, hijo_id) values (auth.uid(), v_hijo);
  return v_hijo;
end;
$$;

-- El código sirve una vez, antes de vencer y solo con el mail invitado y confirmado.
create function public.aceptar_invitacion(p_codigo text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_escuela uuid;
begin
  update public.invitaciones i set usada_en = now(), usada_por = auth.uid()
  from auth.users u
  where u.id = auth.uid()
    and u.email_confirmed_at is not null
    and lower(u.email) = i.email
    and i.codigo_hash = private.hash_codigo(p_codigo)
    and i.usada_en is null
    and i.vence_en > now()
  returning i.escuela_id into v_escuela;

  if v_escuela is null then
    raise exception 'invitacion_invalida';
  end if;

  insert into public.personal_escuela (perfil_id, escuela_id)
  values (auth.uid(), v_escuela)
  on conflict do nothing;
  return v_escuela;
end;
$$;

revoke all on function
  public.completar_perfil(text, text, boolean, boolean, uuid),
  public.agregar_hijo(uuid, text, text, date, text, text, text),
  public.aceptar_invitacion(text)
from public, anon;
grant execute on function
  public.completar_perfil(text, text, boolean, boolean, uuid),
  public.agregar_hijo(uuid, text, text, date, text, text, text),
  public.aceptar_invitacion(text)
to authenticated;

-- -------------------------------------------------------------- Permisos

alter table public.escuelas         enable row level security;
alter table public.escuelas_pedidas enable row level security;
alter table public.perfiles         enable row level security;
alter table public.hijos            enable row level security;
alter table public.tutores_hijos    enable row level security;
alter table public.personal_escuela enable row level security;
alter table public.invitaciones     enable row level security;

-- Supabase da permisos amplios por defecto: se sacan y se da solo lo necesario.
revoke all on
  public.escuelas, public.escuelas_pedidas, public.perfiles, public.hijos,
  public.tutores_hijos, public.personal_escuela, public.invitaciones
from anon, authenticated;

-- El buscador de escuelas funciona antes de tener cuenta, sin mostrar teléfono ni alias.
grant select (id, nombre, localidad, activa) on public.escuelas to anon;
grant select on public.escuelas to authenticated;
create policy "ver escuelas activas" on public.escuelas
  for select to anon, authenticated using (activa);
create policy "ver mis escuelas" on public.escuelas
  for select to authenticated using (private.trabaja_en(id));

-- Se puede pedir una escuela con o sin cuenta, pero nadie lee los pedidos desde la app.
grant insert (nombre, localidad, email) on public.escuelas_pedidas to anon, authenticated;
create policy "pedir una escuela" on public.escuelas_pedidas
  for insert to anon, authenticated
  with check (perfil_id is not distinct from (select auth.uid()));

grant select on public.perfiles to authenticated;
grant update (nombre_completo, telefono, escuela_inicial_id) on public.perfiles to authenticated;
create policy "ver mi perfil" on public.perfiles
  for select to authenticated using (id = (select auth.uid()));
create policy "editar mi perfil" on public.perfiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- escuela_id queda afuera: cambiar de escuela no es una edición más.
grant select on public.hijos to authenticated;
grant update (nombre, apellido, fecha_nacimiento, grado, avatar, alergias)
  on public.hijos to authenticated;
create policy "ver a mis hijos" on public.hijos
  for select to authenticated using (private.es_tutor(id));
create policy "la cantina ve a los de su escuela" on public.hijos
  for select to authenticated using (private.trabaja_en(escuela_id));
create policy "editar a mis hijos" on public.hijos
  for update to authenticated
  using (private.es_tutor(id)) with check (private.es_tutor(id));

grant select on public.tutores_hijos to authenticated;
create policy "ver mis vinculos" on public.tutores_hijos
  for select to authenticated using (perfil_id = (select auth.uid()));

grant select on public.personal_escuela to authenticated;
create policy "ver donde trabajo" on public.personal_escuela
  for select to authenticated using (perfil_id = (select auth.uid()));

-- invitaciones: sin permisos ni políticas. Solo se usa a través de aceptar_invitacion().
