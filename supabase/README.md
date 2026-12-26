# Base de datos de Hora Libre

`migrations/` tiene las tablas, los permisos y las funciones. Por ahora: cuentas, escuelas, hijos y cantina.

## Crear la base

1. En Supabase, abrí **SQL Editor**.
2. Pegá el contenido de `migrations/20261225220000_cuentas_y_escuelas.sql` y ejecutalo una sola vez.
3. Cargá la primera escuela:

```sql
insert into public.escuelas (nombre, localidad, telefono, alias)
values ('Nombre de la escuela', 'Localidad', 'Teléfono', 'alias.de.la.cantina');
```

`tests/` es solo para probar en una base local. No lo ejecutes en Supabase.

## Conectar la app

`npm install @supabase/supabase-js`, y en un archivo `.env.local` (no se sube a GitHub):

```
VITE_SUPABASE_URL=https://....supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

La clave *secret* nunca va en la app ni en una variable que empiece con `VITE_`.

```ts
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
```

## Qué llama cada pantalla

| Pantalla | Llamada |
|---|---|
| Iniciar sesión | `supabase.auth.signInWithPassword({ email, password })` |
| Buscar escuela | `supabase.from('escuelas').select('id, nombre, localidad').ilike('nombre', '%' + texto + '%')` |
| La escuela no está | `supabase.from('escuelas_pedidas').insert({ nombre, localidad, email })` |
| Crear cuenta | `supabase.auth.signUp({ email, password })` |
| Confirmar el mail | `supabase.auth.verifyOtp({ email, token, type: 'email' })` |
| ¡Ya casi! | `supabase.rpc('completar_perfil', { p_nombre_completo, p_telefono, p_acepta_terminos, p_acepta_aviso_no_banco, p_escuela_inicial_id })` |
| Agregar hijo/a | `supabase.rpc('agregar_hijo', { p_escuela_id, p_nombre, p_apellido, p_fecha_nacimiento, p_grado, p_avatar, p_alergias })` |
| Mis hijos | `supabase.from('tutores_hijos').select('hijos(*, escuelas(nombre))')` |
| Trabajo en una cantina | `supabase.rpc('aceptar_invitacion', { p_codigo })` |

En `escuelas`, pedí siempre las columnas por nombre: antes de iniciar sesión, `select('*')` da error de permisos.

## Confirmar el mail

- **Mientras desarrollás:** desactivá **Confirm email** en la configuración de Auth de Supabase. El servicio de mails incluido solo escribe a miembros del equipo.
- **Antes de abrirla a familias:** configurá un SMTP propio, volvé a activar **Confirm email** y usá `{{ .Token }}` en la plantilla **Confirm signup**, para que llegue un código de 6 números. Sin esto, cualquiera podría registrarse con el mail de otra persona, y las invitaciones de la cantina dependen de que el mail esté confirmado.

Los proyectos gratis nuevos no pueden editar las plantillas [hasta tener un SMTP propio](https://supabase.com/docs/guides/auth/auth-email-templates).

## A dónde va cada cuenta

Después de iniciar sesión, la app decide a dónde ir:

1. Si tiene una fila en `personal_escuela`, es de la cantina.
2. Si `perfiles.terminos_aceptados_en` está vacío, falta la pantalla "¡Ya casi!".
3. Si no, va al Inicio.

## Invitar a alguien de la cantina

Desde el SQL Editor. Devuelve el código una sola vez, vence a los 7 días y solo sirve con ese mail:

```sql
select private.invitar_cantina('id-de-la-escuela', 'persona@mail.com');
```
