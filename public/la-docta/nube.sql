-- La Docta: el personaje en la nube.
-- Se pega entero en el SQL editor de Supabase y se corre una vez. Se puede volver a correr sin errores.
-- Las tablas tienen RLS prendido y NINGUNA política: con la clave pública no se leen ni se escriben.
-- Todo pasa por las funciones nube_* (security definer, search_path vacío), que son lo único que puede llamar el juego.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.nube_cuentas(
  id bigint generated always as identity primary key,
  apodo text not null unique,
  hash text not null,
  creada timestamptz not null default now()
);
create table if not exists public.nube_sesiones(
  token bytea primary key,
  cuenta bigint not null references public.nube_cuentas(id) on delete cascade,
  vence timestamptz not null
);
create index if not exists nube_sesiones_cuenta on public.nube_sesiones(cuenta);
create table if not exists public.nube_datos(
  cuenta bigint primary key references public.nube_cuentas(id) on delete cascade,
  rev int not null default 0,
  datos jsonb not null default '{}'::jsonb,
  cuando timestamptz not null default now()
);
create table if not exists public.nube_versiones(
  id bigint generated always as identity primary key,
  cuenta bigint not null references public.nube_cuentas(id) on delete cascade,
  rev int not null,
  datos jsonb not null,
  cuando timestamptz not null
);
create index if not exists nube_versiones_cuenta on public.nube_versiones(cuenta, rev desc);
-- Intentos fallidos por apodo, exista o no: así el freno no delata qué apodos existen
create table if not exists public.nube_intentos(
  apodo text primary key,
  fallos int not null,
  desde timestamptz not null
);

alter table public.nube_cuentas enable row level security;
alter table public.nube_sesiones enable row level security;
alter table public.nube_datos enable row level security;
alter table public.nube_versiones enable row level security;
alter table public.nube_intentos enable row level security;
revoke all on table public.nube_cuentas, public.nube_sesiones, public.nube_datos, public.nube_versiones, public.nube_intentos from public, anon, authenticated;

-- Internas: quién es el dueño de un token, abrir una sesión, anotar un fallo, frenar después de 5 fallos en 15 minutos
create or replace function public.nube_quien(p_token text) returns bigint
language sql stable security definer set search_path = '' as $$
  select s.cuenta from public.nube_sesiones s
  where s.token = extensions.digest(coalesce(p_token, ''), 'sha256') and s.vence > now()
$$;

create or replace function public.nube_sesion(p_cuenta bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from public.nube_sesiones where cuenta = p_cuenta and (vence < now() or token in (
    select token from public.nube_sesiones where cuenta = p_cuenta order by vence desc offset 9));
  insert into public.nube_sesiones(token, cuenta, vence) values (extensions.digest(t, 'sha256'), p_cuenta, now() + interval '60 days');
  return jsonb_build_object('ok', true, 'token', t, 'apodo', (select apodo from public.nube_cuentas where id = p_cuenta));
end $$;

create or replace function public.nube_frenado(p_apodo text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.nube_intentos where apodo = p_apodo and fallos >= 5 and desde > now() - interval '15 minutes')
$$;

create or replace function public.nube_fallo(p_apodo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.nube_intentos where desde < now() - interval '1 hour';
  insert into public.nube_intentos as i(apodo, fallos, desde) values (p_apodo, 1, now())
  on conflict (apodo) do update set
    fallos = case when i.desde < now() - interval '15 minutes' then 1 else i.fallos + 1 end,
    desde = case when i.desde < now() - interval '15 minutes' then now() else i.desde end;
  return jsonb_build_object('error', 'datos');
end $$;

-- La clave de una cuenta, con el freno. Para apodos que no existen igual calcula un bcrypt, así tarda lo mismo
create or replace function public.nube_clave_ok(p_apodo text, p_clave text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare c public.nube_cuentas;
begin
  if public.nube_frenado(p_apodo) then return null; end if;
  select * into c from public.nube_cuentas where apodo = p_apodo;
  if c.id is not null and c.hash = extensions.crypt(coalesce(p_clave, ''), c.hash) then
    delete from public.nube_intentos where apodo = p_apodo;
    return c.id;
  end if;
  if c.id is null then perform extensions.crypt(coalesce(p_clave, ''), extensions.gen_salt('bf', 10)); end if;
  perform public.nube_fallo(p_apodo);
  return null;
end $$;

-- Para que el juego sepa si este archivo ya se corrió
create or replace function public.nube_hola() returns jsonb
language sql stable security definer set search_path = '' as $$ select '{"ok":true}'::jsonb $$;

create or replace function public.nube_crear(p_apodo text, p_clave text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a text := lower(btrim(coalesce(p_apodo, ''))); c bigint;
begin
  if a !~ '^[a-z0-9_.ñ-]{3,16}$' then return jsonb_build_object('error', 'apodo'); end if;
  if length(coalesce(p_clave, '')) not between 6 and 72 then return jsonb_build_object('error', 'clave'); end if;
  if (select count(*) from public.nube_cuentas where creada > now() - interval '1 hour') >= 60 then return jsonb_build_object('error', 'lleno'); end if;
  insert into public.nube_cuentas(apodo, hash) values (a, extensions.crypt(p_clave, extensions.gen_salt('bf', 10)))
  on conflict (apodo) do nothing returning id into c;
  if c is null then return jsonb_build_object('error', 'tomado'); end if;
  insert into public.nube_datos(cuenta) values (c);
  return public.nube_sesion(c);
end $$;

-- Apodo que no existe, clave mal o demasiados intentos: siempre la misma respuesta
create or replace function public.nube_entrar(p_apodo text, p_clave text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c bigint := public.nube_clave_ok(lower(btrim(coalesce(p_apodo, ''))), p_clave);
begin
  if c is null then return jsonb_build_object('error', 'datos'); end if;
  return public.nube_sesion(c);
end $$;

create or replace function public.nube_cargar(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c bigint := public.nube_quien(p_token); d public.nube_datos;
begin
  if c is null then return jsonb_build_object('error', 'sesion'); end if;
  select * into d from public.nube_datos where cuenta = c;
  return jsonb_build_object('ok', true, 'apodo', (select apodo from public.nube_cuentas where id = c),
    'rev', d.rev, 'datos', d.datos, 'cuando', d.cuando,
    'versiones', coalesce((select jsonb_agg(jsonb_build_object('rev', v.rev, 'cuando', v.cuando,
      'res', (select coalesce(jsonb_object_agg(e.key, e.value - 'z' - 'j'), '{}'::jsonb) from jsonb_each(v.datos) e)) order by v.rev desc)
      from public.nube_versiones v where v.cuenta = c), '[]'::jsonb));
end $$;

-- Guarda solo lo que cambió. Si otro equipo guardó después (p_base no es la última), no pisa nada y devuelve lo de la nube
create or replace function public.nube_guardar(p_token text, p_base int, p_cambios jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c bigint := public.nube_quien(p_token); d public.nube_datos; nuevo jsonb;
begin
  if c is null then return jsonb_build_object('error', 'sesion'); end if;
  if jsonb_typeof(p_cambios) is distinct from 'object' or exists(select 1 from jsonb_each(p_cambios) e
    where e.key not in ('0', '1', '2', 'dep') or jsonb_typeof(e.value) not in ('object', 'null')) then
    return jsonb_build_object('error', 'formato'); end if;
  if octet_length(p_cambios::text) > 400000 then return jsonb_build_object('error', 'grande'); end if;
  select * into d from public.nube_datos where cuenta = c for update;
  if d.rev is distinct from p_base then
    return jsonb_build_object('conflicto', true, 'rev', d.rev, 'datos', d.datos, 'cuando', d.cuando); end if;
  nuevo := (d.datos || p_cambios) - coalesce((select array_agg(e.key) from jsonb_each(p_cambios) e where jsonb_typeof(e.value) = 'null'), '{}'::text[]);
  if octet_length(nuevo::text) > 1000000 then return jsonb_build_object('error', 'grande'); end if;
  if d.rev > 0 then
    insert into public.nube_versiones(cuenta, rev, datos, cuando) values (c, d.rev, d.datos, d.cuando);
    delete from public.nube_versiones where cuenta = c and id not in (
      select id from public.nube_versiones where cuenta = c order by rev desc limit 3);
  end if;
  update public.nube_datos set rev = d.rev + 1, datos = nuevo, cuando = now() where cuenta = c;
  return jsonb_build_object('ok', true, 'rev', d.rev + 1, 'cuando', now());
end $$;

-- Volver a una de las tres versiones anteriores. Lo que había queda como versión, así tampoco se pierde
create or replace function public.nube_volver(p_token text, p_rev int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c bigint := public.nube_quien(p_token); d public.nube_datos; v jsonb;
begin
  if c is null then return jsonb_build_object('error', 'sesion'); end if;
  select datos into v from public.nube_versiones where cuenta = c and rev = p_rev order by id desc limit 1;
  if v is null then return jsonb_build_object('error', 'version'); end if;
  select * into d from public.nube_datos where cuenta = c for update;
  if d.rev > 0 then
    insert into public.nube_versiones(cuenta, rev, datos, cuando) values (c, d.rev, d.datos, d.cuando);
    delete from public.nube_versiones where cuenta = c and id not in (
      select id from public.nube_versiones where cuenta = c order by rev desc limit 3);
  end if;
  update public.nube_datos set rev = d.rev + 1, datos = v, cuando = now() where cuenta = c;
  return jsonb_build_object('ok', true, 'rev', d.rev + 1, 'datos', v, 'cuando', now());
end $$;

create or replace function public.nube_clave(p_token text, p_vieja text, p_nueva text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c bigint := public.nube_quien(p_token); a text;
begin
  if c is null then return jsonb_build_object('error', 'sesion'); end if;
  if length(coalesce(p_nueva, '')) not between 6 and 72 then return jsonb_build_object('error', 'clave'); end if;
  select apodo into a from public.nube_cuentas where id = c;
  if public.nube_clave_ok(a, p_vieja) is distinct from c then return jsonb_build_object('error', 'datos'); end if;
  update public.nube_cuentas set hash = extensions.crypt(p_nueva, extensions.gen_salt('bf', 10)) where id = c;
  -- Las otras sesiones se cierran: si alguien sabía la clave vieja, queda afuera
  delete from public.nube_sesiones where cuenta = c and token <> extensions.digest(p_token, 'sha256');
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.nube_salir(p_token text) returns jsonb
language sql security definer set search_path = '' as $$
  delete from public.nube_sesiones where token = extensions.digest(coalesce(p_token, ''), 'sha256');
  select '{"ok":true}'::jsonb
$$;

-- Borra la cuenta con todo lo guardado en la nube. Pide la clave otra vez
create or replace function public.nube_borrar(p_token text, p_clave text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c bigint := public.nube_quien(p_token); a text;
begin
  if c is null then return jsonb_build_object('error', 'sesion'); end if;
  select apodo into a from public.nube_cuentas where id = c;
  if public.nube_clave_ok(a, p_clave) is distinct from c then return jsonb_build_object('error', 'datos'); end if;
  delete from public.nube_cuentas where id = c;
  return jsonb_build_object('ok', true);
end $$;

-- Supabase da permiso de ejecutar a todos por defecto: se saca y se da solo lo que usa el juego
revoke all on function public.nube_quien(text), public.nube_sesion(bigint), public.nube_frenado(text), public.nube_fallo(text),
  public.nube_clave_ok(text, text) from public, anon, authenticated;
revoke all on function public.nube_hola(), public.nube_crear(text, text), public.nube_entrar(text, text), public.nube_cargar(text),
  public.nube_guardar(text, int, jsonb), public.nube_volver(text, int), public.nube_clave(text, text, text), public.nube_salir(text),
  public.nube_borrar(text, text) from public;
grant execute on function public.nube_hola(), public.nube_crear(text, text), public.nube_entrar(text, text), public.nube_cargar(text),
  public.nube_guardar(text, int, jsonb), public.nube_volver(text, int), public.nube_clave(text, text, text), public.nube_salir(text),
  public.nube_borrar(text, text) to anon, authenticated;

notify pgrst, 'reload schema';
