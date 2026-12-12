-- D4: seed data (run ONCE only, re-running duplicates downloads)

insert into tags (name, slug) values
  ('Press release', 'press-release'),
  ('Logo', 'logo'),
  ('Photo', 'photo'),
  ('Social', 'social'),
  ('Brand guide', 'brand-guide');

insert into kits (slug, title, description, meta, thumbnail_url, file_path) values
  ('logo-pack', 'Logo Pack (Light and Dark)',
   'Primary and monochrome logos in SVG and PNG, for light and dark backgrounds.',
   'ZIP · 8 files · 3 KB', '/thumbs/logo-pack.webp', '/kits/logo-pack.zip'),
  ('press-release-template', 'Press Release Template',
   'Headline, dateline, body and boilerplate in one clean layout. Edit in Word or Google Docs.',
   'DOCX · 2 pages · 36 KB', '/thumbs/press-release-template.webp', '/kits/press-release-template.docx'),
  ('product-photo-set', 'Product Photo Set',
   'Twelve flat product illustrations, 1600 px wide, free to use in editorial coverage.',
   'ZIP · 12 images · 50 KB', '/thumbs/product-photo-set.webp', '/kits/product-photo-set.zip'),
  ('social-media-kit', 'Social Media Kit',
   'Profile images, covers and post templates sized for the main social platforms.',
   'ZIP · 24 files · 10 KB', '/thumbs/social-media-kit.webp', '/kits/social-media-kit.zip'),
  ('brand-guidelines', 'Brand Guidelines',
   'Colors, type and logo rules in a short PDF, for partners and press.',
   'PDF · 6 pages · 6 KB', '/thumbs/brand-guidelines.webp', '/kits/brand-guidelines.pdf'),
  ('media-advisory-template', 'Media Advisory Template',
   'A one-page advisory for events: who, what, when, where, and who to call.',
   'DOCX · 1 page · 36 KB', '/thumbs/media-advisory-template.webp', '/kits/media-advisory-template.docx');

insert into kit_tags (kit_id, tag_id)
select k.id, t.id
from (values
  ('logo-pack',               'logo'),
  ('press-release-template',  'press-release'),
  ('product-photo-set',       'photo'),
  ('social-media-kit',        'social'),
  ('social-media-kit',        'photo'),
  ('brand-guidelines',        'brand-guide'),
  ('media-advisory-template', 'press-release')
) as v(kit_slug, tag_slug)
join kits k on k.slug = v.kit_slug
join tags t on t.slug = v.tag_slug;

-- 30 days of download history (random visitors from a pool of about 400)
insert into downloads (kit_id, visitor_id, created_at)
select k.id,
       md5((floor(random() * 400))::text)::uuid,
       now() - (random() * interval '30 days')
from kits k
join (values
  ('logo-pack', 2031), ('press-release-template', 1284), ('product-photo-set', 876),
  ('social-media-kit', 642), ('brand-guidelines', 519), ('media-advisory-template', 403)
) as v(slug, n) on v.slug = k.slug
cross join lateral generate_series(1, v.n);

-- Make the counter on kits match the real number of rows
update kits set download_count = (select count(*) from downloads where downloads.kit_id = kits.id);
