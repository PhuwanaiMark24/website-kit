-- D2: grants + Row Level Security

-- Table privileges (new Supabase projects do not grant them automatically; without them you get 42501 permission denied)
grant select, insert, update, delete on kits, tags, kit_tags, downloads to service_role;
grant usage, select on all sequences in schema public to service_role;
grant select on kits, tags, kit_tags to anon;  -- anon can read these 3 tables only, never downloads

alter table kits      enable row level security;
alter table tags      enable row level security;
alter table kit_tags  enable row level security;
alter table downloads enable row level security;

create policy "public read kits"     on kits     for select to anon using (true);
create policy "public read tags"     on tags     for select to anon using (true);
create policy "public read kit_tags" on kit_tags for select to anon using (true);
-- downloads: no policy, so anon cannot read it at all
