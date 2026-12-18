-- Vikingos Classic: soporte de ediciones por año (ej. 2026-1, 2027-1)
-- y bloqueo de división Semi-novatos para atletas que ya participaron antes.
-- Ejecutar en Supabase > SQL Editor.

begin;

-- 1) Columna de edición en competidores: los registros existentes quedan en '2026-1'
alter table public.competidores
  add column if not exists edicion text not null default '2026-1';

alter table public.competidores
  alter column edicion set default '2027-1';

create index if not exists idx_competidores_edicion on public.competidores (edicion);
create index if not exists idx_competidores_cedula_edicion on public.competidores (btrim(cedula), edicion);

-- 2) Configuración global del evento (edición activa actual)
create table if not exists public.config_evento (
  id integer primary key default 1 check (id = 1),
  edicion_activa text not null default '2027-1',
  updated_at timestamptz not null default now()
);

insert into public.config_evento (id, edicion_activa)
values (1, '2027-1')
on conflict (id) do nothing;

alter table public.config_evento enable row level security;

drop policy if exists "lectura_publica_config_evento" on public.config_evento;
create policy "lectura_publica_config_evento"
on public.config_evento for select to anon, authenticated
using (true);

drop policy if exists "jueces_actualizan_config_evento" on public.config_evento;
drop policy if exists "jueces_insertan_config_evento" on public.config_evento;
create policy "jueces_insertan_config_evento"
on public.config_evento for insert to authenticated
with check (public.es_juez());

drop policy if exists "jueces_modifican_config_evento" on public.config_evento;
create policy "jueces_modifican_config_evento"
on public.config_evento for update to authenticated
using (public.es_juez())
with check (public.es_juez());

drop policy if exists "jueces_eliminan_config_evento" on public.config_evento;
create policy "jueces_eliminan_config_evento"
on public.config_evento for delete to authenticated
using (public.es_juez());

grant select on table public.config_evento to anon, authenticated;
grant insert, update on table public.config_evento to authenticated;

-- 3) Función pública segura para validar si una cédula ya participó en ediciones anteriores
create or replace function public.verificar_participacion_previa(
  p_cedula text,
  p_edicion_actual text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ced text := btrim(coalesce(p_cedula, ''));
  v_edicion text := nullif(btrim(coalesce(p_edicion_actual, '')), '');
  v_ultima text;
begin
  if v_ced = '' then
    return jsonb_build_object('ya_participo', false, 'ultima_edicion', null);
  end if;

  if v_edicion is null then
    select edicion_activa into v_edicion from public.config_evento where id = 1;
  end if;

  select c.edicion
    into v_ultima
  from public.competidores c
  where btrim(c.cedula) = v_ced
    and (v_edicion is null or c.edicion <> v_edicion)
  order by c.edicion desc, c.id desc
  limit 1;

  return jsonb_build_object(
    'ya_participo', v_ultima is not null,
    'ultima_edicion', v_ultima
  );
end;
$$;

grant execute on function public.verificar_participacion_previa(text, text) to anon, authenticated;

-- 4) Helper para reforzar en RLS que Semi-novatos sea solo primera vez
create or replace function public.puede_inscribir_semi_novato(
  p_cedula text,
  p_edicion text
)
returns boolean
language sql
security definer
set search_path = public
as $$
  select not exists (
    select 1
    from public.competidores c
    where btrim(c.cedula) = btrim(coalesce(p_cedula, ''))
      and c.edicion <> btrim(coalesce(p_edicion, ''))
  );
$$;

grant execute on function public.puede_inscribir_semi_novato(text, text) to anon, authenticated;

-- 5) Actualizar política de inscripción pública para exigir edición y validar Semi-novatos
drop policy if exists "inscripcion_publica_validada" on public.competidores;
create policy "inscripcion_publica_validada"
on public.competidores
for insert
to anon
with check (
  nullif(btrim(nombre), '') is not null
  and nullif(btrim(cedula), '') is not null
  and nullif(btrim(correo), '') is not null
  and nullif(btrim(celular), '') is not null
  and nullif(btrim(ciudad), '') is not null
  and nullif(btrim(edicion), '') is not null
  and categoria in (
    'fit_model', 'bikini', 'wellness', 'figure', 'womans_physique',
    'classic_physique', 'mens_physique', 'bodybuilding', 'wheelchair'
  )
  and division in ('Prejuvenil', 'Juvenil', 'Semi-novatos', 'Novato', 'Avanzado', 'Master', 'Natural')
  and (division <> 'Semi-novatos' or public.puede_inscribir_semi_novato(cedula, edicion))
  and pago = 'Pendiente'
  and asistencia = 'Pendiente'
  and numero is null
  and peso is null
  and estatura is null
  and subdivision = 'Pendiente de pesaje'
  and "comprobanteUrl" like 'sb://inscripciones/%'
  and nullif(btrim("comprobanteNombre"), '') is not null
);

commit;
