-- Prueba los permisos de la migración de cuentas y escuelas. Corre en una base local:
--   createdb hl && psql -v ON_ERROR_STOP=1 -d hl -f supabase/tests/preparar_local.sql \
--     -f supabase/migrations/20261225220000_cuentas_y_escuelas.sql -f supabase/tests/permisos.sql
\set ON_ERROR_STOP 1
begin;

create function pg_temp.es(p_que text, p_ok boolean) returns void language plpgsql as $$
begin
  if p_ok is not true then raise exception 'FALLA: %', p_que; end if;
  raise notice 'ok: %', p_que;
end $$;
-- Espera que p_sql falle con un error que contenga p_error.
create function pg_temp.falla(p_que text, p_sql text, p_error text) returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlerrm like '%' || p_error || '%' then raise notice 'ok: %', p_que; return; end if;
    raise exception 'FALLA: % (error inesperado: %)', p_que, sqlerrm;
  end;
  raise exception 'FALLA: % (no dio error)', p_que;
end $$;

insert into escuelas (id, nombre, localidad, alias, activa) values
  ('00000000-0000-0000-0000-00000000000a', 'Escuela A', 'Alta Gracia', 'alias.a', true),
  ('00000000-0000-0000-0000-00000000000b', 'Escuela B', 'Córdoba', 'alias.b', true),
  ('00000000-0000-0000-0000-00000000000c', 'Escuela C', 'Córdoba', 'alias.c', false);
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-0000-0000-000000000001', 'ana@x.com', now(), '{"full_name":"Ana Paz"}'),
  ('00000000-0000-0000-0000-000000000002', 'beto@x.com', now(), '{}'),
  ('00000000-0000-0000-0000-000000000003', 'Caro@x.com', now(), '{}');
select pg_temp.es('el perfil se crea solo, con el nombre de Google',
  (select count(*) = 3 and bool_or(nombre_completo = 'Ana Paz') from perfiles));

select private.invitar_cantina('00000000-0000-0000-0000-00000000000a', ' Caro@X.com ') as codigo \gset
select private.invitar_cantina('00000000-0000-0000-0000-00000000000b', 'caro@x.com') as vencido \gset
update invitaciones set vence_en = now() - interval '1 minute'
  where escuela_id = '00000000-0000-0000-0000-00000000000b';

-- Sin cuenta
set local role anon;
select pg_temp.es('sin cuenta ve solo escuelas activas', (select count(*) = 2 from (select id, nombre from escuelas) e));
select pg_temp.falla('sin cuenta no ve el alias', 'select alias from escuelas', 'permission denied');
insert into escuelas_pedidas (nombre, email) values ('Primario El Anglo', 'z@x.com');
select pg_temp.falla('sin cuenta no lee pedidos', 'select * from escuelas_pedidas', 'permission denied');
select pg_temp.falla('sin cuenta no ve hijos', 'select * from hijos', 'permission denied');
select pg_temp.falla('sin cuenta no agrega hijos',
  $$select agregar_hijo('00000000-0000-0000-0000-00000000000a','P','L')$$, 'permission denied');
reset role;

-- Ana, madre
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
select pg_temp.falla('no agrega hijos sin completar el perfil',
  $$select agregar_hijo('00000000-0000-0000-0000-00000000000a','P','L')$$, 'perfil_incompleto');
select pg_temp.falla('hay que aceptar las dos casillas',
  $$select completar_perfil('Ana Paz','+54 3547 621234',true,false)$$, 'faltan_aceptaciones');
select pg_temp.falla('no puede marcarse los términos a mano',
  'update perfiles set terminos_aceptados_en = now()', 'permission denied');
select completar_perfil('Ana Paz','+54 3547 621234',true,true,'00000000-0000-0000-0000-00000000000a');
select agregar_hijo('00000000-0000-0000-0000-00000000000a','Paula','Paz');
select agregar_hijo('00000000-0000-0000-0000-00000000000b','Santi','Paz');
select pg_temp.falla('no agrega hijos en una escuela inactiva',
  $$select agregar_hijo('00000000-0000-0000-0000-00000000000c','P','L')$$, 'escuela_no_disponible');
insert into escuelas_pedidas (nombre) values ('Otra escuela');
select pg_temp.es('Ana ve a sus dos hijos, en escuelas distintas', (select count(distinct escuela_id) = 2 from hijos));
select pg_temp.es('Ana ve solo su perfil', (select count(*) = 1 from perfiles));
update hijos set alergias = 'Maní' where nombre = 'Paula';
select pg_temp.es('Ana edita a su hija', (select alergias = 'Maní' from hijos where nombre = 'Paula'));
select pg_temp.falla('no cambia la escuela de un hijo',
  $$update hijos set escuela_id = '00000000-0000-0000-0000-00000000000b'$$, 'permission denied');
select pg_temp.falla('no se vincula a un hijo a mano',
  'insert into tutores_hijos select perfil_id, hijo_id from tutores_hijos', 'permission denied');
select pg_temp.falla('no se suma sola a una cantina',
  $$insert into personal_escuela (perfil_id, escuela_id) values (auth.uid(), '00000000-0000-0000-0000-00000000000a')$$, 'permission denied');
select pg_temp.falla('no puede crear invitaciones',
  $$select private.invitar_cantina('00000000-0000-0000-0000-00000000000a','ana@x.com')$$, 'permission denied');
select pg_temp.falla('no usa la invitación de otra persona',
  format('select aceptar_invitacion(%L)', :'codigo'), 'invitacion_invalida');

-- Beto, otro padre
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
select pg_temp.es('Beto no ve a los hijos de Ana', (select count(*) = 0 from hijos));
update hijos set nombre = 'X';
reset role;
select pg_temp.es('Beto no pudo editarlos', (select count(*) = 0 from hijos where nombre = 'X'));
select pg_temp.es('el pedido queda atado a la cuenta de Ana',
  (select perfil_id = '00000000-0000-0000-0000-000000000001' from escuelas_pedidas where nombre = 'Otra escuela'));

-- Caro, cantina de la escuela A
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000003';
select pg_temp.es('Caro no ve a nadie antes de la invitación', (select count(*) = 0 from hijos));
select pg_temp.falla('un código vencido no sirve', format('select aceptar_invitacion(%L)', :'vencido'), 'invitacion_invalida');
select aceptar_invitacion(lower(:'codigo'));
select pg_temp.falla('un código no se usa dos veces', format('select aceptar_invitacion(%L)', :'codigo'), 'invitacion_invalida');
select pg_temp.es('Caro ve solo a los chicos de su escuela', (select count(*) = 1 and min(nombre) = 'Paula' from hijos));
update hijos set nombre = 'X';
select pg_temp.es('Caro no los puede editar', (select min(nombre) = 'Paula' from hijos));
select pg_temp.es('Caro no ve quiénes son los padres', (select count(*) = 0 from tutores_hijos));
reset role;
select pg_temp.es('todas las tablas tienen RLS',
  (select bool_and(relrowsecurity) from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'));
rollback;
