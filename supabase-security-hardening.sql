-- Vikingos Classic: endurecimiento de RLS y Storage.
-- Ejecutar en Supabase > SQL Editor después de revisar los nombres de columnas.
-- La página pública solo registra atletas; la gestión queda para jueces autenticados.

begin;

alter table public.competidores enable row level security;

-- Retirar TODAS las políticas previas en public.competidores (incluyendo políticas antiguas con cualquier nombre)
-- para evitar duplicados ("Multiple Permissive Policies") y reglas permisivas ("RLS Policy Always True").
do $$
declare
  pol record;
begin
  for pol in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'competidores'
  loop
    execute format('drop policy if exists %I on public.competidores', pol.policyname);
  end loop;
end
$$;

revoke all on table public.competidores from public, anon, authenticated;
grant insert on table public.competidores to anon;
grant select, insert, update, delete on table public.competidores to authenticated;

-- Si id usa una secuencia SERIAL, anon necesita permiso para generar su valor.
do $$
declare
  seq_name text;
begin
  seq_name := pg_get_serial_sequence('public.competidores', 'id');
  if seq_name is not null then
    execute format('grant usage, select on sequence %s to anon', seq_name);
    execute format('grant usage, select on sequence %s to authenticated', seq_name);
  end if;
end
$$;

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

drop policy if exists "jueces_lectura_competidores" on public.competidores;
create policy "jueces_lectura_competidores"
on public.competidores for select to authenticated
using (public.es_juez());

drop policy if exists "jueces_inscripcion_competidores" on public.competidores;
create policy "jueces_inscripcion_competidores"
on public.competidores for insert to authenticated
with check (public.es_juez());

drop policy if exists "jueces_actualizacion_competidores" on public.competidores;
create policy "jueces_actualizacion_competidores"
on public.competidores for update to authenticated
using (public.es_juez())
with check (public.es_juez());

drop policy if exists "jueces_eliminacion_competidores" on public.competidores;
create policy "jueces_eliminacion_competidores"
on public.competidores for delete to authenticated
using (public.es_juez());

-- Los comprobantes/música dejan de ser públicos. Los jueces podrán generar URLs firmadas.
update storage.buckets
set public = false,
    file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'audio/mpeg']::text[]
where id = 'inscripciones';

-- Conservar la política existente de INSERT para inscripciones; cambiar el bucket a privado
-- no impide subir por API cuando esa política y el permiso INSERT siguen activos.
drop policy if exists "jueces_lectura_archivos_inscripcion" on storage.objects;
create policy "jueces_lectura_archivos_inscripcion"
on storage.objects for select to authenticated
using (bucket_id = 'inscripciones' and public.es_juez());

-- Evitar política duplicada en SELECT sobre config_evento
do $$
begin
  if to_regclass('public.config_evento') is not null then
    execute 'drop policy if exists "jueces_actualizan_config_evento" on public.config_evento';
    execute 'drop policy if exists "jueces_insertan_config_evento" on public.config_evento';
    execute 'create policy "jueces_insertan_config_evento" on public.config_evento for insert to authenticated with check (public.es_juez())';
    execute 'drop policy if exists "jueces_modifican_config_evento" on public.config_evento';
    execute 'create policy "jueces_modifican_config_evento" on public.config_evento for update to authenticated using (public.es_juez()) with check (public.es_juez())';
    execute 'drop policy if exists "jueces_eliminan_config_evento" on public.config_evento';
    execute 'create policy "jueces_eliminan_config_evento" on public.config_evento for delete to authenticated using (public.es_juez())';
  end if;
end
$$;

commit;
