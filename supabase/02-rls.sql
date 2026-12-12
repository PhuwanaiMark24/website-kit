-- D2: grants + Row Level Security

-- สิทธิ์ระดับตาราง (โปรเจกต์ Supabase ใหม่ไม่แจกให้อัตโนมัติ ไม่มีจะขึ้น 42501 permission denied)
grant select, insert, update, delete on kits, tags, kit_tags, downloads to service_role;
grant usage, select on all sequences in schema public to service_role;
grant select on kits, tags, kit_tags to anon;  -- anon อ่านได้เฉพาะ 3 ตาราง ไม่ให้แตะ downloads

alter table kits      enable row level security;
alter table tags      enable row level security;
alter table kit_tags  enable row level security;
alter table downloads enable row level security;

create policy "public read kits"     on kits     for select to anon using (true);
create policy "public read tags"     on tags     for select to anon using (true);
create policy "public read kit_tags" on kit_tags for select to anon using (true);
-- downloads: ไม่มี policy = anon อ่านไม่ได้เลย
