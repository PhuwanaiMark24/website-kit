-- D3: track_download(kit_slug, visitor)

create or replace function track_download(kit_slug text, visitor uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kit_id uuid;
  v_path   text;
begin
  select id, file_path into v_kit_id, v_path from kits where slug = kit_slug;
  if v_kit_id is null then
    return null;
  end if;

  if not exists (
    select 1 from downloads
    where kit_id = v_kit_id
      and visitor_id = visitor
      and created_at > now() - interval '1 minute'
  ) then
    insert into downloads (kit_id, visitor_id) values (v_kit_id, visitor);
    update kits set download_count = download_count + 1 where id = v_kit_id;
  end if;

  return v_path;
end;
$$;

-- Callable from the server only (service_role), never from the browser
revoke execute on function track_download(text, uuid) from public, anon, authenticated;
grant  execute on function track_download(text, uuid) to service_role;
