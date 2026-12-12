-- D1: schema (kits, tags, kit_tags, downloads)

create table kits (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,
  title          text not null,
  description    text not null,
  meta           text not null default '',
  thumbnail_url  text not null,
  file_path      text not null,
  download_count integer not null default 0 check (download_count >= 0),
  created_at     timestamptz not null default now()
);

create table tags (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table kit_tags (
  kit_id uuid not null references kits(id) on delete cascade,
  tag_id uuid not null references tags(id) on delete cascade,
  primary key (kit_id, tag_id)
);

create table downloads (
  id         bigint generated always as identity primary key,
  kit_id     uuid not null references kits(id) on delete cascade,
  visitor_id uuid not null,
  created_at timestamptz not null default now()
);

create index downloads_kit_visitor_idx on downloads (kit_id, visitor_id, created_at desc);
create index downloads_created_idx on downloads (created_at);
