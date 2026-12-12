
create or replace function get_stats()
returns json
language sql
stable
security definer
set search_path = public
as $$
  with today as (
    select (now() at time zone 'Asia/Bangkok')::date as d
  ),
  dl as (
    select id, kit_id, visitor_id, created_at,
           (created_at at time zone 'Asia/Bangkok')::date as day
    from downloads
  )
  select json_build_object(
    'total',          (select count(*) from dl),
    'today',          (select count(*) from dl, today where dl.day = today.d),
    'visitors_today', (select count(distinct visitor_id) from dl, today where dl.day = today.d),
    'by_tag', (
      select coalesce(json_agg(r order by r.downloads desc, r.name), '[]'::json)
      from (
        select t.name, t.slug,
               count(dl.id)::int as downloads,
               count(distinct dl.visitor_id)::int as visitors
        from tags t
        left join kit_tags kt on kt.tag_id = t.id
        left join dl on dl.kit_id = kt.kit_id and dl.day = (select d from today)
        group by t.id, t.name, t.slug
      ) r
    ),
    'recent', (
      select coalesce(json_agg(r), '[]'::json)
      from (
        select k.title, left(dl.visitor_id::text, 6) as visitor, dl.created_at
        from dl join kits k on k.id = dl.kit_id
        order by dl.created_at desc
        limit 6
      ) r
    ),
    'last7', (
      select json_agg(x order by x.day)
      from (
        select g.day::date as day, count(dl.id)::int as downloads
        from generate_series((select d from today) - 6, (select d from today), interval '1 day') as g(day)
        left join dl on dl.day = g.day::date
        group by g.day
      ) x
    ),
    'top_kits', (
      select coalesce(json_agg(k), '[]'::json)
      from (select title, slug, download_count from kits order by download_count desc limit 5) k
    )
  );
$$;

revoke execute on function get_stats() from public, anon, authenticated;
grant  execute on function get_stats() to service_role;
