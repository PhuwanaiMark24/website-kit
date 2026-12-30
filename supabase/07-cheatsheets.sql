-- Replace the press kits with cheat sheets (run ONCE)

-- 1. Remove the old data (kit_tags and downloads are removed by cascade)
delete from kits;
delete from tags;

-- 2. Tags
insert into tags (name, slug) values
  ('Frontend', 'frontend'),
  ('Backend', 'backend'),
  ('Database', 'database'),
  ('Design', 'design'),
  ('Full-stack', 'full-stack');

-- 3. Sheets
insert into kits (slug, title, description, meta, thumbnail_url, file_path) values
  ('typescript-react', 'TypeScript and React',
   'Types, generics, props, hooks, data fetching and Redux.',
   'PDF · 28 pages · 3.7 MB',
   '/thumbs/typescript-react.webp', '/cheatsheet/typescript-react.pdf'),
  ('nextjs', 'Next.js App Router',
   'Routing, layouts, data fetching, forms and error handling.',
   'PDF · 27 pages · 3.1 MB',
   '/thumbs/nextjs.webp', '/cheatsheet/nextjs.pdf'),
  ('nodejs', 'Node.js and Express',
   'Servers, middleware, routing, MVC and a REST API with MongoDB.',
   'PDF · 18 pages · 2.0 MB',
   '/thumbs/nodejs.webp', '/cheatsheet/nodejs.pdf'),
  ('postgresql', 'PostgreSQL',
   'Core queries, schema design, indexes, query tuning and CTEs.',
   'PDF · 30 pages · 0.6 MB',
   '/thumbs/postgresql.webp', '/cheatsheet/postgresql.pdf'),
  ('mark-bike', 'Mark Bike full-stack project',
   'Notes from building a bike shop: auth, search, API routes and checkout.',
   'PDF · 30 pages · 4.3 MB',
   '/thumbs/mark-bike.webp', '/cheatsheet/mark-bike.pdf'),
  ('figma', 'Figma design for Mark Bike',
   'Color palette, type styles and screen mockups for a bike shop.',
   'PDF · 9 pages · 8.1 MB',
   '/thumbs/figma.webp', '/cheatsheet/figma.pdf');

-- 4. Pair sheets with tags
    insert into kit_tags(kit_id, tag_id)
    select k.id, t.id
    from(values
        ('typescript-react', 'frontend'),
        ('nextjs', 'frontend'),
        ('nextjs', 'full-stack'),
        ('nodejs', 'backend'),
        ('nodejs', 'full-stack'),
        ('postgresql', 'database'),
        ('postgresql', 'full-stack'),
        ('mark-bike', 'full-stack'),
        ('figma', 'design')
    ) as v(kit_slug, tag_slug)

    join kits k on k.slug = v.kit_slug
    join tags t on t.slug = v.tag_slug;

-- 5. Demo downloads (random data, one row per download)
    insert into downloads (kit_id, visitor_id, created_at)
    select k.id,
        md5((floor(random() * 400))::text)::uuid,
        now() - (random() * interval '30 days')
    from kits k
    join (values
        ('typescript-react', 10),
        ('nextjs', 14),
        ('nodejs', 8),
        ('postgresql', 15),
        ('mark-bike', 12),
        ('figma', 22)
    ) as v(slug, n) on v.slug = k.slug
    cross join lateral generate_series(1, v.n);

    -- Make the counter on kits match the real number of rows
    update kits set download_count =
    (select count(*) from downloads where downloads.kit_id = kits.id);
