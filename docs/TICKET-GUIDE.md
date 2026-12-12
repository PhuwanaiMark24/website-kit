# TICKET GUIDE — คู่มือทำทีละ ticket (F1 → R4)

ไฟล์นี้คือ "สมุดคู่มือ" ของทั้งโปรเจกต์ ใช้คู่กับ `README.md` (README = ภาพรวม/แผน, ไฟล์นี้ = วิธีทำทีละขั้น)
กด Ctrl+F ค้นรหัส ticket ได้เลย เช่น `C5` หรือ `D3`

## วิธีใช้ (ลูปเดียวกันทุก ticket)

1. อ่านหัวข้อ **ไอเดีย** สั้นๆ ก่อน
2. เขียนโค้ดตามโครงที่มี `TODO` เติมเอง (ผมให้ส่วนที่ยากหรือเสี่ยงผิดมาเต็ม ส่วนที่เหลือเป็น TODO)
3. เช็ก **เสร็จเมื่อ** ให้ครบ
4. `npm run lint; npm run build` (ไม่มี CI เรารันเอง)
5. commit ตามข้อความที่แนะนำ แล้ว `git push`
6. **อธิบายกลับ** 2–3 ประโยคด้วยคำของตัวเอง ถ้าอธิบายไม่ได้ = ยังไม่จบ ticket

ตอบผมได้ทุกเมื่อ: แปะโค้ด/error มา ผมตรวจให้

### ตารางสรุป

| Branch | Ticket | เวลา |
|---|---|---|
| `feat/foundation` | F1 deploy · F2 tokens · F3 layout · F4 ข้อมูลแบรนด์ · F5 Supabase+env | 09:15–11:00 |
| `feat/database` | D1 schema · D2 RLS · D3 track_download · D4 seed · D5 realtime+types | 11:00–12:15 |
| `feat/catalog` | C1 list · C2 row UI · C3 search/filter · C4 /dl · C5 live · C6 preview · C7 states · C8 merge | 13:00–16:00 |
| `feat/dashboard` | S1 stats · S2 layout · S3 recent+bars · S4 live · S5 CSV (stretch) | 16:00–17:30 |
| `feat/tags-admin` | A1 passcode · A2 gate · A3 tag CRUD · A4 assign kits · A5 sign out | 18:15–19:45 |
| `chore/release` | R1 metadata · R2 responsive · R3 prod test · R4 README | 19:45–21:00 |

### ทุก branch: เริ่มและจบ

```powershell
# เริ่ม
git switch main
git pull
git switch -c <ชื่อ-branch>

# ระหว่างทาง: ทุก ticket = 1 commit + push
git add .
git status          # เช็กทุกครั้ง ต้องไม่มี .env.local
git commit -m "<ข้อความ>"
git push -u origin <ชื่อ-branch>      # ครั้งแรกใช้ -u หลังจากนั้นพิมพ์ git push

# จบ
# 1) GitHub → Compare & pull request → ใส่ ticket เป็น checklist
# 2) เปิดลิงก์ Vercel preview ทดสอบ  3) อ่าน Files changed เอง
# 4) Create a merge commit → Delete branch
git switch main
git pull
```

---

## กฎสำคัญของโปรเจกต์นี้: Cache Components (อ่านก่อนทำ F5 เป็นต้นไป)

`next.config.ts` ของเราเปิด `cacheComponents: true` (ค่าเริ่มต้นของ Next.js 16) ผลคือกติกาเปลี่ยนจากที่หลายบทเรียนสอน:

1. **ห้ามเขียน `export const dynamic = "force-dynamic"`** (และ `revalidate`, `fetchCache` ฯลฯ) ใน page/layout จะ build ไม่ผ่าน (error: *Route segment config "dynamic" is not compatible with `nextConfig.cacheComponents`*)
2. **การอ่านข้อมูล (เรียก Supabase) หรือ runtime API (`cookies()`, `searchParams`, `params`) ต้องทำใน component ที่ห่อด้วย `<Suspense>`** ไม่ใช่ที่ระดับบนสุดของ `page.tsx` ไม่งั้น build ขึ้น *blocking route / Uncached data was accessed outside of `<Suspense>`*
3. **รูปแบบมาตรฐานที่เราใช้ทุกหน้า:** `page.tsx` เป็นฟังก์ชันธรรมดา (ไม่ `async`) ที่วางโครงหน้า + `<Suspense fallback=...>` แล้วย้ายส่วนที่ดึงข้อมูลไปไว้ใน component `async` ด้านใน
```tsx
export default function Page({ searchParams }: { searchParams: Promise<...> }) {
  return (
    <main>
      <h1>...</h1>                                  {/* ส่วนนี้ไม่รอข้อมูล ขึ้นทันที */}
      <Suspense fallback={<p>Loading…</p>}>
        <Content searchParams={searchParams} />     {/* ส่ง Promise ลงไป ยังไม่ await ที่นี่ */}
      </Suspense>
    </main>
  );
}

async function Content({ searchParams }: { searchParams: Promise<...> }) {
  const sp = await searchParams;                    {/* await ข้างใน Suspense */}
  const data = await getSomething();
  return <>...</>;
}
```
4. **Route Handler `GET` ที่ query ฐานข้อมูล** (เช่น `/dl/[slug]`, `/api/stats`) เป็น dynamic อัตโนมัติ ไม่ต้องทำอะไรเพิ่ม และลิงก์ไปหาต้องใช้ `<a>` ไม่ใช่ `<Link>`
5. Server Action (`"use server"`) ใช้ได้ตามปกติ

ในคู่มือนี้ รหัสของหน้า (F5 test, C1, C3, S2, A2) เขียนตามรูปแบบนี้แล้ว

---

# BRANCH 1 — `feat/foundation`

## F1 · Deploy หน้าเปล่า ✅ ทำแล้ว
push `main` ขึ้น GitHub, เชื่อม Vercel, แตก `feat/foundation` แล้ว

## F2 · Design tokens ✅ ทำแล้ว
- `app/layout.tsx`: โหลด `Funnel_Display` / `Funnel_Sans` ด้วย `next/font/google`, ใส่ตัวแปรใน `<html className={`${...}`}>` (ใช้ปีกกา ไม่ใช่เครื่องหมายคำพูด)
- `app/globals.css`: `:root` เก็บค่าจริงของสี, `@theme inline` ผูกชื่อให้ Tailwind, `--radius: 0`, `--signal: #FF4F1F`
- จำง่าย: **`:root` = กล่องสี, `@theme inline` = ป้ายชื่อให้ Tailwind หยิบ** สีส้มใช้ `bg-signal` เสมอ ห้ามเขียน hex ตรงๆ ในโค้ด

## F3 · Layout shell ✅ เกือบเสร็จ
ที่ต้องมีครบ: `components/navbar.tsx` (ชื่อไฟล์ห้ามมีอักษรไทยนำหน้า) · `footer.tsx` · `press-contact.tsx` (ปุ่มแสดง `{copied ? "Copied" : "Copy email"}`) · `app/layout.tsx` ใส่ `<Navbar /> <div className="flex-1">{children}</div> <Footer />` และ `description` เป็นประโยคจริง · หน้าเปล่า `app/dashboard/page.tsx`, `app/tags/page.tsx` · `<PressContact />` วางท้าย `<main>` ของ `app/page.tsx`
Commit: `fix(foundation): load Funnel fonts in layout` แล้ว `feat(foundation): add navbar, footer and press contact`

หมายเหตุ: Press contact อยู่เฉพาะหน้า `/` และ `/dashboard` (ไม่อยู่ที่ `/tags`) ตาม Figma ต่อไปหน้า `/dashboard` ต้องวาง `<PressContact />` เองด้วย

---

## F4 · ข้อมูลแบรนด์ (kit + รูป + ไฟล์)

**ไอเดีย:** ก่อนมีโค้ด ต้องมี "ของ" ให้แสดง: ข้อความ, รูป thumbnail, ไฟล์ที่โหลดได้จริง ทุกอย่างสมมติทั้งหมด

**ตารางข้อมูลที่ใช้ (6 kit, 5 tag):**

| slug | ชื่อ | tag | meta (แก้ให้ตรงกับไฟล์จริง) |
|---|---|---|---|
| `logo-pack` | Logo Pack (Light and Dark) | logo | ZIP · 8 files · 3 KB |
| `press-release-template` | Press Release Template | press-release | DOCX · 2 pages · 36 KB |
| `product-photo-set` | Product Photo Set | photo | ZIP · 12 images · 50 KB |
| `social-media-kit` | Social Media Kit | social, photo | ZIP · 24 files · 10 KB |
| `brand-guidelines` | Brand Guidelines | brand-guide | PDF · 6 pages · 6 KB |
| `media-advisory-template` | Media Advisory Template | press-release | DOCX · 1 page · 36 KB |

tag ทั้ง 5: `press-release`, `logo`, `photo`, `social`, `brand-guide`

**ขั้นตอน**
1. **ไฟล์ให้โหลดและ thumbnail: ✅ Claude สร้างให้แล้ว** (สร้างเองด้วยโค้ด ไม่ใช่รูปถ่าย ทุกอย่างสมมติ): `public/kits/` 6 ไฟล์ และ `public/thumbs/` 6 รูป (WebP 1200×900) ค่า `meta` ในตารางด้านบนตรงกับขนาดจริงแล้ว ชุดนี้เป็นภาพประกอบแนวกราฟิก ไม่ใช่ภาพถ่าย เลยแก้คำอธิบาย Product Photo Set เป็น "flat product illustrations" ตามจริง
2. เปิดดูไฟล์ทุกอัน: thumbnail ทั้ง 6, แตก `logo-pack.zip`, เปิด `.docx` ทั้งสอง และ `brand-guidelines.pdf` ว่าไม่มีอะไรที่คุณไม่อยากให้ขึ้นเว็บ (อยากเปลี่ยนก็ทับไฟล์เดิมชื่อเดิมได้เลย)
3. **`lib/brand.ts`**
```ts
export const BRAND = {
  name: "KitHub",
  email: "press@kithub.example",
  boilerplate:
    "About KitHub. KitHub is a fictional library of press and brand kits, made as a portfolio demo.",
};
// TODO: ให้ components/press-contact.tsx ใช้ BRAND.email แทนค่า EMAIL เดิม
```

**เสร็จเมื่อ:** มีไฟล์ใน `public/kits/` ครบ 6 และ `public/thumbs/` ครบ 6 ชื่อตรง slug, เปิด `http://localhost:3000/kits/logo-pack.zip` แล้วโหลดได้ และ `lib/brand.ts` เขียนเสร็จ (ส่วนที่คุณเขียนเองใน ticket นี้)
**Commit:** `feat(foundation): add brand data, kit files and thumbnails`
**อธิบายกลับ:** ทำไมไฟล์ใน `public/` เปิดผ่าน URL ได้ตรงๆ (และข้อเสียคืออะไรกับการนับดาวน์โหลด)

## F5 · Supabase และ env

**ไอเดีย:** Supabase คือ Postgres บนคลาวด์ + API เราคุยกับมันด้วย 2 กุญแจ:
- **anon/publishable key** → เปิดเผยในเบราว์เซอร์ได้ (ปลอดภัยเพราะมี RLS ใน D2)
- **service_role/secret key** → ข้ามกฎทุกอย่าง **อยู่บนเซิร์ฟเวอร์เท่านั้น** ห้ามมี `NEXT_PUBLIC_` นำหน้า ห้าม commit ห้ามวางในแชต

**ขั้นตอน**
1. supabase.com → New project ตั้งชื่อ `kithub`, Region = **Southeast Asia (Singapore)**, ตั้งรหัสผ่าน DB เป็น **ตัวอักษร+ตัวเลขล้วน** (กันปัญหาเครื่องหมายพิเศษ) เก็บรหัสไว้ในที่ปลอดภัย
2. Project Settings → **API Keys** (หรือ Data API): คัดลอก Project URL, anon/publishable key, service_role/secret key
3. สร้าง `.env.local` ที่รากโปรเจกต์ (`.gitignore` กันไว้แล้ว)
```
NEXT_PUBLIC1=https://xxxx.supabase.co
NEXT_PUBLIC2=...
SUPABASE_SERVICE=...
ADMIN_PASSCODE=ตั้งเองยาวๆ
COOKIE_SECRET=สุ่มยาวๆ
```
สุ่ม `COOKIE_SECRET`: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. ใส่ **ทั้ง 5 ตัว** ใน Vercel: Project → Settings → Environment Variables แล้ว **Redeploy** (env ใหม่ไม่ทำงานจนกว่าจะ redeploy)
5. `lib/supabase/server.ts`
```ts
import { createClient } from "@supabase/supabase-js";

// Server only. Uses the service role key: never import this in a "use client" file.
export function getServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC1!,
    process.env.SUPABASE_SERVICE!,
    { auth: { persistSession: false } },
  );
}
```
6. `lib/supabase/browser.ts`
```ts
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// Browser: anon key only. Reuses one client for the whole page.
export function getBrowserClient() {
  // TODO: ถ้า client ยังเป็น null ให้ createClient(url, anonKey) แล้วเก็บไว้ใน client
  // TODO: return client
}
```
7. หน้าทดสอบชั่วคราว `app/test/page.tsx` (ตามกฎ Cache Components: อ่านข้อมูลใน `<Suspense>`)
```tsx
import { Suspense } from "react";
import { getServerClient } from "@/lib/supabase/server";

async function Result() {
  const supabase = getServerClient();
  const { data, error } = await supabase.from("kits").select("id").limit(1);
  return <pre className="p-12">{JSON.stringify({ data, error }, null, 2)}</pre>;
}

export default function TestPage() {
  return (
    <Suspense fallback={<p className="p-12">Loading…</p>}>
      <Result />
    </Suspense>
  );
}
```

**เสร็จเมื่อ:** เปิด `/test` แล้วเห็น `error.code` เป็น `PGRST205` (หา table `kits` ไม่เจอ = ต่อ Supabase ได้แล้ว เพราะเรายังไม่สร้างตาราง) ถ้าเห็น `Invalid API key` แปลว่าคัดลอกกุญแจผิด และต้อง **restart `npm run dev`** ทุกครั้งที่แก้ `.env.local`
**Commit:** `feat(foundation): add supabase clients and env setup`
**จบ branch 1:** push → PR → ดู preview → merge → `git switch main; git pull` (อย่าลืมลบ `app/test` ใน D1)
**อธิบายกลับ:** ทำไมกุญแจ service_role ห้ามอยู่ในเบราว์เซอร์ และ `NEXT_PUBLIC_` ทำให้ตัวแปรกลายเป็นอะไร

---

# BRANCH 2 — `feat/database`

เริ่ม: `git switch main; git pull; git switch -c feat/database`
SQL ทั้งหมดเก็บใน `db/schema.sql` (ต่อท้ายทีละ ticket) แล้วคัดลอกไปรันใน Supabase → **SQL Editor** ทีละก้อน

## D1 · Schema (ตาราง)

**ไอเดีย:** ตาราง = สมุดบัญชี `kits` เก็บของ, `tags` เก็บป้าย, `kit_tags` เชื่อม "kit นี้มี tag ไหน" (many-to-many), `downloads` เก็บทุกครั้งที่มีคนโหลด

```sql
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
```
เพิ่มจากแผนเดิม: คอลัมน์ `meta` (ข้อความ "ZIP · 8 files · 1.2 MB" ที่แสดงใต้ชื่อ kit)

**เสร็จเมื่อ:** Table Editor เห็น 4 ตารางใน Supabase และเปิด `/test` แล้วได้ `data: []` ไม่มี error (ยังเก็บ `app/test` ไว้ได้จนจบ D4 แล้วค่อยลบ)
**Commit:** `feat(database): add schema`
**อธิบายกลับ:** `kit_tags` มีไว้ทำไม แทนที่จะใส่ `tag` เป็นคอลัมน์เดียวใน `kits`

## D2 · Row Level Security (RLS)

**ไอเดีย:** RLS คือ "ยามหน้าประตูระดับแถว" เมื่อเปิดแล้ว ถ้าไม่มี policy อนุญาต แถวนั้นจะมองไม่เห็นสำหรับเบราว์เซอร์ (anon) ส่วน service_role ผ่านได้เสมอ เรารัน `/dl` และสถิติฝั่งเซิร์ฟเวอร์ด้วย service_role ส่วนเบราว์เซอร์ต้องอ่านแค่ kits/tags (เพื่อ Realtime)

```sql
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
```
**ทดสอบ** ใน SQL Editor รันทีละบล็อก (ผลที่ถูกต้องต่างกัน):
```sql
set role anon;
select count(*) from kits;
```
ต้องได้ตัวเลข (ตอนนี้ 0 หลัง D4 = 6) แล้วรัน:
```sql
select count(*) from downloads;
```
ต้อง **ขึ้น `permission denied for table downloads`** = ถูกต้อง แปลว่า anon (เบราว์เซอร์) อ่านบันทึกการดาวน์โหลดไม่ได้ จบแล้วรัน:
```sql
reset role;
```
(ถ้า error ค้าง ให้รัน `reset role;` ก่อนทำอย่างอื่น)

**เสร็จเมื่อ:** Table Editor ไม่ขึ้นป้ายเตือน "RLS disabled" ที่ตารางไหน, anon อ่าน `kits` ได้, anon อ่าน `downloads` ไม่ได้ (permission denied)
**Commit:** `feat(database): enable RLS with public read on kits, tags, kit_tags`
**อธิบายกลับ:** ทำไม `downloads` ไม่มี policy เลย

## D3 · ฟังก์ชัน `track_download`

**ไอเดีย:** ทุกครั้งที่กดโหลดต้องทำ 2 อย่างพร้อมกัน: บันทึกแถวใน `downloads` และ +1 ที่ `kits.download_count` ฟังก์ชัน SQL ทำให้เป็น "ก้อนเดียว" (transaction) ไม่มีทางที่ตัวเลขกับบันทึกจะไม่ตรงกัน และกันนับซ้ำถ้า visitor เดิมโหลด kit เดิมภายใน 1 นาที ฟังก์ชันคืนค่า `file_path` เพื่อให้เซิร์ฟเวอร์ redirect

```sql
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

-- เรียกได้เฉพาะฝั่งเซิร์ฟเวอร์ (service_role) ไม่ใช่เบราว์เซอร์
revoke execute on function track_download(text, uuid) from public, anon, authenticated;
grant  execute on function track_download(text, uuid) to service_role;
```
**ทดสอบด้วยแถวชั่วคราว** (ยังไม่ต้องมี seed):
```sql
insert into kits (slug, title, description, thumbnail_url, file_path)
values ('zz-test', 'Test', 't', '/x', '/x');

select track_download('zz-test', '11111111-1111-1111-1111-111111111111');
select track_download('zz-test', '11111111-1111-1111-1111-111111111111');  -- ซ้ำใน 1 นาที
select download_count from kits where slug = 'zz-test';                     -- ต้องได้ 1

delete from kits where slug = 'zz-test';
```
**เสร็จเมื่อ:** เรียกสองครั้งติดกันแล้ว `download_count` = 1 (ครั้งที่สองไม่นับ) และ `select count(*) from downloads` ที่เกี่ยวข้องเท่ากัน
**Commit:** `feat(database): add track_download function`
**อธิบายกลับ:** ทำไมต้องทำ insert กับ +1 ในฟังก์ชันเดียว ไม่ทำแยกสองคำสั่งจากโค้ด Next.js (ใบ้: ถ้าคำสั่งที่สองล้มเหลว?)

## D4 · Seed (ข้อมูลตั้งต้น)

**ไอเดีย:** ใส่ข้อมูลตัวอย่างให้เว็บมีหน้าตาและแดชบอร์ดมีประวัติ 30 วัน (ใช้ `generate_series` สร้างแถวดาวน์โหลดสมมติ) ไฟล์ `db/seed.sql` ต้องปรับ `meta` ให้ตรงกับไฟล์จริงจาก F4

```sql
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

-- TODO: เติม kit_tags ให้ตรงตารางใน F4 (kit ละ 1 tag ยกเว้น social-media-kit มี social + photo)
-- รูปแบบ:
-- insert into kit_tags (kit_id, tag_id)
-- select k.id, t.id from kits k, tags t where k.slug = 'logo-pack' and t.slug = 'logo';

-- ประวัติดาวน์โหลด 30 วัน (visitor สุ่มจากกลุ่ม ~400 คน)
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

-- ทำให้ตัวนับบน kits ตรงกับจำนวนแถวจริง
update kits set download_count = (select count(*) from downloads where downloads.kit_id = kits.id);
```
**เสร็จเมื่อ:** `select count(*) from kits` = 6, `tags` = 5, `kit_tags` = 7, และ `select sum(download_count) from kits` = 5,755 (เท่ากับ `select count(*) from downloads`) ลบ `app/test` ถ้ายังไม่ลบ
**Commit:** `feat(database): add seed data`
**อธิบายกลับ:** ทำไมต้อง `update kits set download_count = ...` ท้ายไฟล์ seed

## D5 · Realtime และ types

**ไอเดีย:** Realtime ของ Supabase "ฟัง" การเปลี่ยนแถวในตาราง แล้วส่ง event ไปเบราว์เซอร์ที่ subscribe ไว้ ต้องเพิ่มตารางเข้า publication ก่อน (และมี policy `select` สำหรับ anon ซึ่งทำใน D2 แล้ว)

```sql
alter publication supabase_realtime add table kits;
```
ตรวจ: `select * from pg_publication_tables where pubname = 'supabase_realtime';` ต้องเห็น `kits`

`lib/types.ts`
```ts
export type Tag = { id: string; name: string; slug: string };

export type Kit = {
  id: string;
  slug: string;
  title: string;
  description: string;
  meta: string;
  thumbnail_url: string;
  file_path: string;
  download_count: number;
  created_at: string;
  tags: Tag[];
};

// TODO (ทำใน S1): export type Stats = { ... } ตามผลของ get_stats()
```
**เสร็จเมื่อ:** query ข้างบนเห็นแถว `kits` และ `npm run build` ผ่าน
**Commit:** `feat(database): enable realtime on kits and add types`
**จบ branch 2:** push → PR → merge → `git switch main; git pull`
**อธิบายกลับ:** Realtime ต้องมี 2 เงื่อนไขอะไรบ้างถึงจะส่ง event ถึงเบราว์เซอร์ (ใบ้: publication + policy)

---

# BRANCH 3 — `feat/catalog`

เริ่ม: `git switch main; git pull; git switch -c feat/catalog`
**กับดัก 3 ข้อของ branch นี้** (อ่านก่อน):
- ปุ่ม Download ต้องเป็น `<a href>` ธรรมดา **ห้ามใช้ `<Link>`** เพราะ `<Link>` โหลดล่วงหน้า (prefetch) แล้วจะนับดาวน์โหลดโดยที่ไม่มีใครกด
- ใน Next.js 16 `params` และ `searchParams` เป็น **Promise** ต้อง `await`
- เราเปิด Cache Components: ดึงข้อมูล/อ่าน `searchParams` ได้เฉพาะใน component ที่อยู่ใต้ `<Suspense>` (ดูกฎด้านบนของไฟล์)

## C1 · ดึง kit จากฐานข้อมูล

**ไอเดีย:** `app/page.tsx` เป็น Server Component ใส่ `async` ได้ และคุยกับฐานข้อมูลได้ตรงๆ ไม่ต้องมี API กลาง ผลลัพธ์ HTML ถูกส่งมาพร้อมข้อมูล

`lib/kits.ts`
```ts
import { getServerClient } from "@/lib/supabase/server";
import type { Kit, Tag } from "@/lib/types";

type KitRow = Omit<Kit, "tags"> & { kit_tags: { tags: Tag }[] };

export async function getKits(): Promise<Kit[]> {
  const supabase = getServerClient();
  const { data, error } = await supabase
    .from("kits")
    .select("*, kit_tags(tags(id, name, slug))")
    .order("download_count", { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as KitRow[]).map(({ kit_tags, ...kit }) => ({
    ...kit,
    // TODO: tags = kit_tags แต่ละอันเอา .tags ออกมา (ใช้ .map)
    tags: [],
  }));
}
```
`app/page.tsx` (ขั้นนี้ยังไม่ต้องสวย แต่ต้องตามกฎ Cache Components)
```tsx
import { Suspense } from "react";
import { getKits } from "@/lib/kits";
import { PressContact } from "@/components/press-contact";

export default function Home() {
  return (
    <main>
      <Suspense fallback={<p className="px-12 py-6">Loading kits…</p>}>
        <KitList />
      </Suspense>
      <PressContact />
    </main>
  );
}

async function KitList() {
  const kits = await getKits();
  return (
    <ul className="px-12 py-6">
      {kits.map((k) => (
        <li key={k.id}>{k.title} — {k.download_count}</li>
      ))}
    </ul>
  );
}
```
ทำไมแยกเป็น 2 ฟังก์ชัน: `Home` ไม่ต้องรอข้อมูลเลยจึงแสดงโครงหน้าได้ทันที ส่วน `KitList` รอฐานข้อมูลอยู่ภายใต้ `<Suspense>` (ดูกฎ Cache Components ด้านบน)

**เสร็จเมื่อ:** เห็น 6 kit จากฐานข้อมูลจริง เรียงยอดโหลดมากไปน้อย
**Commit:** `feat(catalog): load kits with tags from supabase`
**อธิบายกลับ:** ทำไมเรียก Supabase ในหน้านี้ได้โดยตรง และทำไมกุญแจ service_role ไม่หลุดไปเบราว์เซอร์ (ใบ้: Server Component)

## C2 · หน้าตาแถว kit (KitRow)

**ไอเดีย:** ตาม Figma หน้า 1: ตารางเส้นแบ่ง (index) แต่ละแถวเป็น grid 12 คอลัมน์: 1 (เลข) | 3 (รูป) | 5 (ข้อความ) | 3 (ตัวเลข+ปุ่ม)

`components/kit-row.tsx`
```tsx
import Image from "next/image";
import { Button } from "@/components/ui/button";
import type { Kit } from "@/lib/types";
// import { LiveCounter } from "@/components/live-counter";        // ทำใน C5
// import { PreviewDialog } from "@/components/preview-dialog";    // ทำใน C6

export function KitRow({ kit, index }: { kit: Kit; index: number }) {
  return (
    <article className="grid grid-cols-12 gap-6 border-b border-foreground px-12 py-6">
      <p className="col-span-1 text-sm font-medium">
        {String(index + 1).padStart(2, "0")}
      </p>

      <div className="relative col-span-3 aspect-[4/3] bg-muted">
        <Image src={kit.thumbnail_url} alt="" fill sizes="318px" className="object-cover" />
      </div>

      <div className="col-span-5">
        {/* TODO: ชื่อ tag ของ kit เป็นตัวพิมพ์ใหญ่เล็ก (text-[11px] uppercase tracking-[0.08em]) คั่นด้วยช่องว่าง */}
        {/* TODO: <h2> ชื่อ kit: font-display text-3xl font-bold tracking-[-0.02em] */}
        {/* TODO: <p> คำอธิบาย text-sm text-muted-foreground */}
        {/* TODO: <p> kit.meta ตัวพิมพ์ใหญ่ text-[11px] uppercase */}
      </div>

      <div className="col-span-3 flex flex-col justify-between">
        {/* ชั่วคราว: <p className="font-display text-6xl font-bold">{kit.download_count}</p> */}
        <div className="flex gap-3">
          <Button asChild size="lg">
            <a href={`/dl/${kit.slug}`}>Download</a>
          </Button>
          {/* ใส่ PreviewDialog ใน C6 */}
        </div>
      </div>
    </article>
  );
}
```
แล้วใน `app/page.tsx` ใส่ hero (หัวข้อ `Website Kit Template` ตัวใหญ่ + คำโปรย), แล้ว `kits.map((k, i) => <KitRow key={k.id} kit={k} index={i} />)`
**เสร็จเมื่อ:** หน้าตาใกล้เคียง Figma เฟรม 1 (ไม่ต้องเป๊ะ) และรูปแสดงครบ
**Commit:** `feat(catalog): add kit row layout`
**อธิบายกลับ:** `key={k.id}` ใน `.map` ทำไมต้องมี และ `grid-cols-12` กับ `col-span-3` ทำงานยังไง

## C3 · ค้นหา กรอง tag เรียง (เก็บใน URL)

**ไอเดีย:** เก็บตัวเลือกไว้ใน URL (`?tag=logo&q=press&sort=newest`) แทนการเก็บใน state ข้อดี: ส่งลิงก์ที่กรองแล้วให้คนอื่นได้ และเขียนง่าย (ไม่ต้องมี JS ฝั่งเบราว์เซอร์เลย: ใช้ลิงก์และฟอร์ม GET) การกรองทำในโค้ด (6–12 kit เล็กมาก) ถ้ามี kit เป็นพันค่อยย้ายไปกรองใน SQL

`lib/url.ts`
```ts
export type CatalogParams = { q?: string; tag?: string; sort?: string };

export function catalogHref(p: CatalogParams) {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.tag) sp.set("tag", p.tag);
  if (p.sort && p.sort !== "downloads") sp.set("sort", p.sort);
  const s = sp.toString();
  return s ? `/?${s}` : "/";
}
```
`app/page.tsx` เปลี่ยนเป็น (ส่ง `searchParams` ลงไปให้ component ข้างใน Suspense ค่อย `await`)
```tsx
import { Suspense } from "react";

type SearchParams = Promise<{ q?: string; tag?: string; sort?: string }>;

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main>
      {/* hero: หัวข้อ "Website Kit Template" + คำโปรย (ไม่ต้องรอข้อมูล) */}
      <Suspense fallback={<p className="px-12 py-6">Loading kits…</p>}>
        <Catalog searchParams={searchParams} />
      </Suspense>
      <PressContact />
    </main>
  );
}

async function Catalog({ searchParams }: { searchParams: SearchParams }) {
  const { q = "", tag = "", sort = "downloads" } = await searchParams;
  const all = await getKits();

  let list = all;
  // TODO: ถ้ามี tag ให้เหลือ kit ที่ k.tags.some((t) => t.slug === tag)
  // TODO: ถ้ามี q ให้เหลือ kit ที่ title หรือ description (ตัวพิมพ์เล็ก) มี q (ตัวพิมพ์เล็ก)
  // TODO: sort === "newest" → เรียงตาม created_at ใหม่สุดก่อน (ไม่งั้นเรียงตาม download_count มากไปน้อย)
  //       ใช้ [...list].sort(...) เพื่อไม่แก้ array เดิม

  // จำนวนต่อ tag สำหรับแถบตัวกรอง (นับจาก all ไม่ใช่ list)
  // TODO: สร้าง array ของ { slug, name, count } จาก all

  return (
    <>
      {/* <FilterBar ... /> */}
      {/* TODO: list.length === 0 → ข้อความว่าง (C7) ไม่งั้น list.map((k, i) => <KitRow key={k.id} kit={k} index={i} />) */}
    </>
  );
}
```

`components/filter-bar.tsx` (Server Component ไม่มี state)
```tsx
import Link from "next/link";
import { catalogHref } from "@/lib/url";

type Props = {
  q: string; tag: string; sort: string;
  total: number;
  tags: { slug: string; name: string; count: number }[];
};

export function FilterBar({ q, tag, sort, total, tags }: Props) {
  return (
    <div className="flex border-y-2 border-foreground">
      {/* ช่องค้นหา: ฟอร์ม GET ไปที่ "/" กด Enter เพื่อค้น */}
      <form action="/" method="get" className="flex-1 px-12 py-3">
        <input name="q" defaultValue={q} placeholder="Search kits" className="w-full bg-transparent outline-none" />
        {tag && <input type="hidden" name="tag" value={tag} />}
        {sort !== "downloads" && <input type="hidden" name="sort" value={sort} />}
      </form>

      {/* ปุ่ม ALL + ปุ่ม tag แต่ละอัน เป็น <Link href={catalogHref({ q, tag: ..., sort })}> */}
      {/* ปุ่มที่ active ให้พื้นสีหมึก (bg-foreground text-background) */}
      {/* TODO */}

      {/* เรียง: Most downloaded | Newest (สองลิงก์) */}
      {/* TODO */}
    </div>
  );
}
```
**เสร็จเมื่อ:** กดแต่ละ tag แล้วรายการเปลี่ยน และ URL เปลี่ยนตาม, พิมพ์ค้นหาแล้ว Enter ได้ผล, ก๊อปลิงก์ไปเปิดแท็บใหม่ได้หน้าเดิมที่กรอง, และตัวเลขหลังชื่อ tag ถูกต้อง
**Commit:** `feat(catalog): add search, tag filter and sort via URL`
**อธิบายกลับ:** ข้อดีของการเก็บตัวกรองใน URL แทน `useState` คืออะไร

## C4 · Route Handler `/dl/[slug]` (หัวใจของโปรเจกต์)

**ไอเดีย:** กดปุ่ม → เบราว์เซอร์ไปที่ `/dl/logo-pack` → เซิร์ฟเวอร์เรียก `track_download` → ตอบ redirect ไปที่ไฟล์จริง การนับเกิดฝั่งเซิร์ฟเวอร์ ปลอมจากเบราว์เซอร์ไม่ได้ visitor ระบุด้วย cookie `visitor_id` (UUID สุ่ม ไม่มีชื่อ/อีเมล/IP)

`app/dl/[slug]/route.ts`
```ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const cookieStore = await cookies();
  const existing = cookieStore.get("visitor_id")?.value;
  const visitorId = existing && UUID.test(existing) ? existing : crypto.randomUUID();
  const isNew = visitorId !== existing;

  const supabase = getServerClient();
  const { data: filePath, error } = await supabase.rpc("track_download", {
    kit_slug: slug,
    visitor: visitorId,
  });

  // TODO: ถ้า error หรือ filePath เป็น null → return new NextResponse("Not found", { status: 404 })

  const res = NextResponse.redirect(new URL(filePath, request.url));

  if (isNew) {
    // TODO: res.cookies.set("visitor_id", visitorId, { httpOnly: true, sameSite: "lax",
    //   secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365, path: "/" });
  }
  return res;
}
```
**เสร็จเมื่อ:** กดปุ่ม Download แล้วไฟล์ถูกโหลด · ใน Supabase Table Editor ตาราง `downloads` มีแถวใหม่ · `kits.download_count` +1 · กดซ้ำทันทีไม่เพิ่ม (กฎ 1 นาที) · `/dl/ไม่มีอยู่จริง` ได้ 404
**Commit:** `feat(catalog): add download route with counting`
**อธิบายกลับ:** เล่าเส้นทางตั้งแต่กดปุ่มจนตัวเลขใน DB เพิ่ม 5 ขั้นตอน (ปุ่ม → ... → redirect)

## C5 · ตัวเลข live

**ไอเดีย:** เบราว์เซอร์ "สมัครรับ" event จาก Supabase Realtime: เมื่อแถวใน `kits` เปลี่ยน ตัวเลขบนหน้าเปลี่ยนเองโดยไม่ต้องรีเฟรช ต้องเป็น client component (`useEffect` ผูกตอนแสดง, ถอดตอนหายไป)

`components/live-counter.tsx`
```tsx
"use client";

import { useEffect, useId, useState } from "react";
import { getBrowserClient } from "@/lib/supabase/browser";

export function LiveCounter({ kitId, initial }: { kitId: string; initial: number }) {
  const [count, setCount] = useState(initial);
  const [bumped, setBumped] = useState(false);
  const uid = useId(); // ให้ชื่อ channel ไม่ซ้ำเมื่อมี counter ของ kit เดียวกันหลายที่

  useEffect(() => {
    const supabase = getBrowserClient();
    const channel = supabase
      .channel(`kit-${kitId}-${uid}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "kits", filter: `id=eq.${kitId}` },
        (payload) => {
          // TODO: setCount(payload.new.download_count as number)
          // TODO: setBumped(true) แล้ว setTimeout(() => setBumped(false), 3000)
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel); // cleanup เมื่อ component หายไป
    };
  }, [kitId, uid]);

  return (
    <div>
      <span className="font-display text-6xl font-bold tracking-[-0.02em]">
        {count.toLocaleString("en-US")}
      </span>
      {bumped && <span className="ml-2 bg-signal px-1 text-xs">+1</span>}
      <p className="text-[11px] uppercase tracking-[0.08em]">Downloads</p>
    </div>
  );
}
```
แล้วใน `kit-row.tsx` แทนที่ `<p>` ชั่วคราวด้วย `<LiveCounter kitId={kit.id} initial={kit.download_count} />`

**ยอดรวมบน hero (ตัวเลือก ทำถ้าไม่ติดขัด)** `components/live-total.tsx` รับ `counts: Record<string, number>` (id → ยอดตอนโหลดหน้า) subscribe `UPDATE` ของ `kits` ทุกแถว, เมื่อมี event ให้คำนวณผลต่างจาก `useRef` ที่เก็บยอดล่าสุดของ kit นั้น แล้วบวกเข้า total
```tsx
// โครง: const known = useRef({ ...counts }); const [total, setTotal] = useState(sum)
// ใน callback: const id = payload.new.id; const next = payload.new.download_count;
//   const diff = next - (known.current[id] ?? next); known.current[id] = next;
//   if (diff !== 0) setTotal((t) => t + diff);
```
**เสร็จเมื่อ:** เปิดหน้า `/` สองแท็บ กดโหลดในแท็บ A แท็บ B ตัวเลขเพิ่มเองและมี `+1` ขึ้นสามวินาที ถ้าไม่ขึ้น: เช็ก D5 (publication), D2 (policy anon select), และกุญแจ anon ใน env (restart dev server)
**Commit:** `feat(catalog): add live download counters with realtime`
**อธิบายกลับ:** `return () => { removeChannel }` ใน `useEffect` มีไว้ทำไม (ถ้าไม่มีจะเกิดอะไรเมื่อสลับหน้าไปมา)

## C6 · Preview modal

**ไอเดีย:** กดปุ่ม Preview เปิดหน้าต่างซ้อน (Dialog ของ shadcn จัดการ focus, ปุ่ม Esc, พื้นหลังมืดให้เอง) ตาม Figma เฟรม 1a

`components/preview-dialog.tsx`
```tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { LiveCounter } from "@/components/live-counter";
import { BRAND } from "@/lib/brand";
import type { Kit } from "@/lib/types";

export function PreviewDialog({ kit }: { kit: Kit }) {
  const [copied, setCopied] = useState(false);

  async function copyBoilerplate() {
    // TODO: เหมือน handleCopy ใน press-contact แต่ copy BRAND.boilerplate
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg">Preview</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-bold tracking-[-0.02em]">
            {kit.title}
          </DialogTitle>
          <DialogDescription>{kit.description}</DialogDescription>
        </DialogHeader>
        {/* TODO: รูปซ้าย (4:3 ใช้ Image fill) + ขวา: tag, kit.meta, <LiveCounter .../> */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={copyBoilerplate}>
            {copied ? "Copied" : "Copy boilerplate"}
          </Button>
          <Button asChild>
            <a href={`/dl/${kit.slug}`}>Download</a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```
แล้ววาง `<PreviewDialog kit={kit} />` ข้างปุ่ม Download ใน `kit-row.tsx`
**เสร็จเมื่อ:** กด Preview เปิด, Esc ปิด, ปุ่มปิด/คลิกพื้นหลังปิด, ปุ่ม Download ในหน้าต่างนับดาวน์โหลดได้, ตัวเลข live ในหน้าต่างขยับ
**Commit:** `feat(catalog): add quick preview dialog`
**อธิบายกลับ:** ทำไม `PreviewDialog` ต้อง `"use client"` ขณะที่ `KitRow` ไม่ต้อง

## C7 · สถานะว่างและ error

**ไอเดีย:** เว็บที่ดีต้องบอกผู้ใช้เมื่อไม่มีผลหรือมีอะไรพัง ไม่ใช่หน้าขาวเงียบๆ

- ใน `app/page.tsx` ถ้า `list.length === 0` แสดงข้อความ `No kits match "..."` พร้อมลิงก์ "Clear filters" ไปที่ `/`
- `app/error.tsx` (ตัวจับ error ของทั้งเว็บ ต้องเป็น client component)
```tsx
"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="px-12 py-12">
      <h1 className="font-display text-5xl font-bold tracking-[-0.02em]">Something went wrong.</h1>
      <p className="mt-4 text-muted-foreground">The kit list could not be loaded. Try again in a moment.</p>
      <Button className="mt-6" onClick={reset}>Try again</Button>
    </main>
  );
}
```
- `app/not-found.tsx`: หน้า 404 ที่ข้อความสไตล์เดียวกัน (server component ได้)

**เสร็จเมื่อ:** ค้นคำมั่วๆ แล้วเห็นข้อความว่าง + ลิงก์ล้างตัวกรอง และเปิด `/ไม่มีหน้านี้` เห็น 404 ของเรา
**Commit:** `feat(catalog): add empty, error and not-found states`
**อธิบายกลับ:** `error.tsx` ทำไมต้องเป็น client component (ใบ้: ปุ่ม `reset`)

## C8 · ตรวจก่อน merge

ไม่มีโค้ดใหม่ ตรวจเอง: `npm run lint; npm run build` → push → เปิด Pull Request → ในลิงก์ Vercel preview ทดสอบ: ค้นหา/กรอง/เรียง, Preview, Download (+ แถวเข้า DB), สองแท็บ live → อ่าน Files changed ทุกไฟล์ → merge → `git switch main; git pull`
**จบ branch 3** (ต้องใส่ env ทั้ง 5 ตัวใน Vercel แล้ว มิฉะนั้น preview จะขึ้น error)

---

# BRANCH 4 — `feat/dashboard`

เริ่ม: `git switch main; git pull; git switch -c feat/dashboard`
**กับดัก:** อย่าใส่ `export const dynamic = "force-dynamic"` (ใช้ไม่ได้กับ Cache Components) ให้ดึงข้อมูลใน component ที่ห่อด้วย `<Suspense>` ตามกฎด้านบน ข้อมูลจะถูกดึงตอนมีคนเปิดหน้า ไม่ค้างของตอน build

## S1 · สถิติจาก SQL

**ไอเดีย:** ให้ฐานข้อมูลคำนวณทั้งหมดในฟังก์ชันเดียวส่ง JSON กลับ เร็วและโค้ดฝั่ง Next สั้น "วันนี้" นับตามเวลาไทย (`Asia/Bangkok`) ไม่ใช่ UTC

ต่อท้าย `db/schema.sql` แล้วรัน
```sql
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
```
ทดสอบ: `select get_stats();` ได้ JSON

`lib/types.ts` เพิ่ม
```ts
export type Stats = {
  total: number;
  today: number;
  visitors_today: number;
  by_tag: { name: string; slug: string; downloads: number; visitors: number }[];
  recent: { title: string; visitor: string; created_at: string }[];
  last7: { day: string; downloads: number }[];
  top_kits: { title: string; slug: string; download_count: number }[];
};
```
`lib/stats.ts`
```ts
import { getServerClient } from "@/lib/supabase/server";
import type { Stats } from "@/lib/types";

export async function getStats(): Promise<Stats> {
  // TODO: เรียก supabase.rpc("get_stats"); ถ้า error ให้ throw new Error(error.message); คืน data as Stats
}
```
`app/api/stats/route.ts`
```ts
import { NextResponse } from "next/server";
import { getStats } from "@/lib/stats";

export async function GET() {
  const stats = await getStats();
  return NextResponse.json(stats, { headers: { "Cache-Control": "no-store" } });
}
```
**เสร็จเมื่อ:** เปิด `http://localhost:3000/api/stats` เห็น JSON ที่ `total` = 5755 (ตรงกับ seed) และ `last7` มี 7 วัน
**Commit:** `feat(dashboard): add get_stats function and stats API`
**อธิบายกลับ:** ทำไมคำนวณใน SQL แทนดึงทุกแถว `downloads` มาบวกใน JavaScript

## S2 · หน้าตา Dashboard

**ไอเดีย:** หน้าแยกสองส่วน: เซิร์ฟเวอร์ดึงข้อมูลเริ่มต้น (เร็ว, มี SEO) → ส่งให้ client component ที่รับ event live (S4) และวาดหน้าตา ตาม Figma เฟรม 2: ไม่มีการ์ด ใช้เส้นแบ่ง; แถว KPI 4 ช่อง; ล่างแบ่ง 8 + 4 คอลัมน์

`app/dashboard/page.tsx`
```tsx
import { Suspense } from "react";
import { getStats } from "@/lib/stats";
import { StatsView } from "@/components/stats-view";
import { PressContact } from "@/components/press-contact";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <main>
      <Suspense fallback={<p className="px-12 py-12">Loading stats…</p>}>
        <DashboardData />
      </Suspense>
      <PressContact />
    </main>
  );
}

async function DashboardData() {
  const initial = await getStats();
  return <StatsView initial={initial} />;
}
```
`lib/format.ts`
```ts
export const fmt = (n: number) => n.toLocaleString("en-US");

// เวลาไทย แบบ HH:mm — ผลเหมือนกันทั้งเซิร์ฟเวอร์และเบราว์เซอร์ (กัน hydration error)
export const timeTH = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", {
    timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit",
  });
```
`components/stats-view.tsx` (ขั้นนี้ยังไม่ต้อง live)
```tsx
"use client";

import { useState } from "react";
import { fmt } from "@/lib/format";
import type { Stats } from "@/lib/types";

export function StatsView({ initial }: { initial: Stats }) {
  const [stats, setStats] = useState(initial);

  return (
    <div className="px-12 py-12">
      <h1 className="font-display text-[96px] font-bold leading-none tracking-[-0.02em]">Dashboard</h1>

      {/* แถว KPI 4 ช่อง: Total downloads · Downloads today · Unique visitors today · Top tag today */}
      <div className="mt-12 grid grid-cols-4 gap-6">
        {/* TODO: แต่ละช่อง: label ตัวพิมพ์ใหญ่เล็ก + ตัวเลขใหญ่ font-display text-7xl font-bold
            ช่อง Top tag: stats.by_tag[0]?.name (ระวังกรณีวันนี้ยังไม่มีใครโหลด ให้แสดง "—") */}
      </div>

      <div className="mt-12 grid grid-cols-12 gap-6">
        <section className="col-span-8">
          <p className="text-[11px] uppercase tracking-[0.08em]">(A) Downloads by tag · today</p>
          {/* TODO: ตารางจาก stats.by_tag: คอลัมน์ Tag | Downloads | Unique visitors | แถบสัดส่วน
              แถบ: <div className="h-2 bg-foreground" style={{ width: `${(t.downloads / max) * 100}%` }} />
              ใต้ตาราง: หมายเหตุ "A kit with several tags counts toward each tag, so tag totals can add up to more than today's total." */}
        </section>
        <section className="col-span-4">{/* (B) Recent activity: S3 */}</section>
      </div>
    </div>
  );
}
```
**เสร็จเมื่อ:** ตัวเลข KPI และตารางต่อ tag แสดงค่าจริง (ตรงกับ JSON ของ S1) หน้าตาใกล้ Figma เฟรม 2
**Commit:** `feat(dashboard): add KPI row and per-tag table`
**อธิบายกลับ:** ทำไม page.tsx เป็น server component แต่ StatsView เป็น client component

## S3 · กิจกรรมล่าสุด กราฟ 7 วัน และ Top kits

**ไอเดีย:** กราฟแท่งทำด้วย `<div>` ธรรมดา ความสูงเป็นเปอร์เซ็นต์ ไม่ต้องใช้ไลบรารีกราฟ (ลดความเสี่ยง) วันนี้เป็นแท่งส้ม (สีเดียวที่เน้น)

เติมใน `stats-view.tsx`
```tsx
{/* (B) Recent activity */}
<ul>
  {stats.recent.map((r, i) => (
    <li key={i} className="flex justify-between border-b border-border py-3">
      {/* TODO: ซ้าย: ชื่อ kit + "Visitor #{r.visitor}" ตัวเล็ก ขวา: timeTH(r.created_at) */}
    </li>
  ))}
</ul>

{/* (C) Downloads, last 7 days */}
{(() => {
  const max = Math.max(...stats.last7.map((d) => d.downloads), 1);
  return (
    <div className="flex h-64 items-end gap-6">
      {stats.last7.map((d, i) => {
        const isToday = i === stats.last7.length - 1;
        return (
          <div key={d.day} className="flex flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-sm font-medium">{d.downloads}</span>
            {/* TODO: แท่ง <div style={{ height: `${(d.downloads / max) * 100}%` }}
                className={isToday ? "w-full bg-signal" : "w-full bg-foreground"} /> */}
            <span className="mt-2 text-[11px] uppercase">{isToday ? "Today" : d.day.slice(5)}</span>
          </div>
        );
      })}
    </div>
  );
})()}

{/* (D) Top kits: stats.top_kits เป็นรายการลำดับ 01–05 พร้อม fmt(download_count) */}
```
**เสร็จเมื่อ:** เห็น 6 กิจกรรมล่าสุด, แท่ง 7 แท่งสัดส่วนถูกต้อง (แท่งวันนี้สีส้ม), และ Top 5 kit เรียงถูก
**Commit:** `feat(dashboard): add recent activity, 7-day bars and top kits`
**อธิบายกลับ:** ทำไม `key={d.day}` ปลอดภัยกว่า `key={i}` กับรายการที่เปลี่ยนได้ (ใบ้: ลำดับขยับ)

## S4 · Live บน Dashboard

**ไอเดีย:** event จาก Realtime บอกแค่ "มีอะไรเปลี่ยน" เราใช้เป็น "กริ่ง" แล้วดึง `/api/stats` ใหม่ (ง่ายกว่าคำนวณสถิติเองในเบราว์เซอร์) กันยิงถี่เกินไปด้วยการดึงทีละรอบ

เติมใน `StatsView`
```tsx
import { useEffect, useRef } from "react";
import { getBrowserClient } from "@/lib/supabase/browser";

// ในฟังก์ชัน StatsView:
const fetching = useRef(false);
const [updated, setUpdated] = useState<Date | null>(null);

useEffect(() => {
  async function refetch() {
    if (fetching.current) return;
    fetching.current = true;
    try {
      const res = await fetch("/api/stats", { cache: "no-store" });
      // TODO: ถ้า res.ok → setStats(await res.json()) แล้ว setUpdated(new Date())
    } finally {
      fetching.current = false;
    }
  }

  const supabase = getBrowserClient();
  const channel = supabase
    .channel("dashboard-stats")
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "kits" }, () => {
      refetch();
    })
    .subscribe();

  return () => { supabase.removeChannel(channel); };
}, []);
```
เพิ่มจุดสีส้ม `Live` และข้อความ `updated HH:mm:ss` ใกล้หัวข้อ
**เสร็จเมื่อ:** เปิด `/dashboard` ในแท็บ A, กดโหลดในแท็บ B (หน้า `/`) → ตัวเลขแท็บ A เปลี่ยนใน 1–2 วินาที ถ้าไม่ได้: เช็กเหมือน C5
**Commit:** `feat(dashboard): refetch stats on realtime events`
**อธิบายกลับ:** ทำไมใช้ event เป็นกริ่งแล้ว fetch ใหม่ แทนที่จะเอาค่าใน event มาบวกเอง

## S5 · Export CSV และเลือกช่วงเวลา (stretch)

**ทำเมื่อ branch นี้ไม่เกินเวลา** ถ้าข้าม ให้เอาปุ่ม Export CSV ออกจาก dashboard (อย่าทิ้งปุ่มที่ไม่ทำงาน)

**ไอเดีย:** CSV รวมเป็น "วัน, kit, จำนวน" (ไม่มี visitor id จึงปลอดภัยแม้ลิงก์เป็นสาธารณะ) ช่วง `7`, `30`, `all`
```ts
// app/api/export/route.ts
import { getServerClient } from "@/lib/supabase/server";

const cell = (s: string) => `"${s.replaceAll('"', '""')}"`;

export async function GET(request: Request) {
  const range = new URL(request.url).searchParams.get("range") ?? "7";
  const days = range === "30" ? 30 : range === "all" ? null : 7;

  const supabase = getServerClient();
  let query = supabase.from("downloads").select("created_at, kits(title)").limit(10000);
  if (days) {
    // TODO: query = query.gte("created_at", new Date(Date.now() - days * 86_400_000).toISOString());
  }
  const { data, error } = await query;
  if (error) return new Response(error.message, { status: 500 });

  // TODO: รวมนับด้วย Map คีย์ `${day}|${title}` โดย day =
  //   new Date(row.created_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Bangkok" })  // ได้รูป YYYY-MM-DD
  // TODO: สร้างบรรทัด "date,kit,downloads" (ใช้ cell() ครอบชื่อ kit) ต่อกันด้วย "\n" เริ่มด้วยหัวคอลัมน์

  const csv = "date,kit,downloads\n";  // TODO: ต่อด้วยแถวที่รวมแล้ว
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="downloads-${range}.csv"`,
    },
  });
}
```
UI: ใน `StatsView` ตัวเลือกช่วง 3 ปุ่ม (`useState<"7"|"30"|"all">`) และปุ่ม `<Button asChild><a href={`/api/export?range=${range}`}>Export CSV</a></Button>` หมายเหตุ: Supabase ส่งสูงสุด 1,000 แถวต่อคำขอ โดยปริยาย ถ้าข้อมูลเกิน ข้อมูลจะถูกตัด (ข้อจำกัดที่รับได้สำหรับเดโม)
**เสร็จเมื่อ:** กด Export แล้วได้ไฟล์ CSV เปิดใน Excel/Sheets ถูกต้อง และผลต่างกันตามช่วง
**Commit:** `feat(dashboard): add CSV export with date range`
**จบ branch 4:** push → PR → preview → merge → `git switch main; git pull`

---

# BRANCH 5 — `feat/tags-admin`

เริ่ม: `git switch main; git pull; git switch -c feat/tags-admin`
**หลักความปลอดภัย (จำไว้ทั้ง branch):**
- ตรวจรหัสผ่านที่ **เซิร์ฟเวอร์** เท่านั้น ห้ามเช็กในเบราว์เซอร์
- **ทุก Server Action ต้องเรียก `requireAdmin()` เป็นบรรทัดแรก** เพราะใครก็เรียก action ตรงๆ ได้ ไม่ต้องผ่านหน้าเว็บ
- ไม่ดึงข้อมูล tag เลยถ้ายังไม่ได้ล็อกอิน
- รหัสอยู่ใน env เท่านั้น ห้ามพิมพ์ลงโค้ด/แชต

## A1 · ตรวจรหัสผ่านและ session cookie

**ไอเดีย:** ถ้าใส่รหัสถูก เซิร์ฟเวอร์ออก cookie ที่ **เซ็นลายเซ็น** (HMAC ด้วย `COOKIE_SECRET`) เบราว์เซอร์แก้ค่า cookie เองไม่ได้ เพราะลายเซ็นจะไม่ตรง cookie เป็น `HttpOnly` (JavaScript ในหน้าอ่านไม่ได้) และหมดอายุใน 8 ชั่วโมง

`lib/admin.ts`
```ts
import { cookies } from "next/headers";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "admin_session";
const MAX_AGE_S = 60 * 60 * 8;

function sign(value: string) {
  return createHmac("sha256", process.env.COOKIE_SECRET!).update(value).digest("hex");
}

// เทียบแบบเวลาคงที่ (กันการเดาจากความเร็วตอบ)
function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPasscode(input: string) {
  return safeEqual(input, process.env.ADMIN_PASSCODE ?? "");
}

export async function createAdminSession() {
  const issued = Date.now().toString();
  const token = `${issued}.${sign(issued)}`;
  const store = await cookies();
  // TODO: store.set(COOKIE, token, { httpOnly: true, sameSite: "lax",
  //   secure: process.env.NODE_ENV === "production", maxAge: MAX_AGE_S, path: "/" });
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return false;

  const [issued, signature] = token.split(".");
  if (!issued || !signature) return false;
  // TODO: ถ้า !safeEqual(signature, sign(issued)) → return false
  // TODO: ถ้าอายุเกิน (Date.now() - Number(issued) > MAX_AGE_S * 1000) → return false
  return true;
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Unauthorized");
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(COOKIE);
}
```
**เสร็จเมื่อ:** `npm run build` ผ่าน (ทดสอบจริงใน A2) และคุณอธิบายได้ว่า cookie หน้าตาเป็นอย่างไร (`เวลา.ลายเซ็น`)
**Commit:** `feat(tags-admin): add passcode check and signed session cookie`
**อธิบายกลับ:** ถ้าผู้ใช้แก้ตัวเลขเวลาใน cookie ให้ยาวขึ้น จะเกิดอะไร (ใบ้: ลายเซ็น)

## A2 · หน้ากรอกรหัส (gate)

**ไอเดีย:** `/tags` ตรวจ `isAdmin()` ก่อน ถ้ายังไม่ผ่าน แสดงแค่ฟอร์มรหัส ไม่ดึงข้อมูล tag เลย ฟอร์มใช้ Server Action + `useActionState` แสดงข้อความผิดพลาดได้ ตามด้วยหน่วง 1 วินาทีเมื่อรหัสผิด

`app/tags/actions.ts`
```ts
"use server";

import { redirect } from "next/navigation";
import { checkPasscode, clearAdminSession, createAdminSession } from "@/lib/admin";

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const passcode = String(formData.get("passcode") ?? "");
  if (!checkPasscode(passcode)) {
    await new Promise((r) => setTimeout(r, 1000)); // หน่วงกันเดารหัสรัวๆ
    return "Wrong passcode.";
  }
  await createAdminSession();
  redirect("/tags");
}

export async function logout() {
  await clearAdminSession();
  redirect("/tags");
}

// A3/A4 จะเพิ่ม action อื่นที่นี่ทุกตัวเริ่มด้วย await requireAdmin();
```
`components/passcode-form.tsx`
```tsx
"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { login } from "@/app/tags/actions";

export function PasscodeForm() {
  const [error, formAction, pending] = useActionState(login, null);

  return (
    <form action={formAction} className="max-w-sm">
      {/* TODO: <label> + <input type="password" name="passcode" required autoComplete="off"> ขีดเส้นล่างตาม Figma 3a
          ใต้นั้น: {error && <p role="alert">...</p>} */}
      <Button type="submit" disabled={pending}>{pending ? "Checking…" : "Enter"}</Button>
    </form>
  );
}
```
`app/tags/page.tsx` (อ่าน cookie และ `searchParams` ใน component ที่ห่อ `<Suspense>`)
```tsx
import { Suspense } from "react";
import { isAdmin } from "@/lib/admin";
import { PasscodeForm } from "@/components/passcode-form";

export const metadata = { title: "Tags", robots: { index: false } };

type SearchParams = Promise<{ tag?: string; error?: string }>;

export default function TagsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<main className="px-12 py-12" />}>
      <TagsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function TagsContent({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) {
    return (
      <main className="px-12 py-12">
        <h1 className="font-display text-7xl font-bold tracking-[-0.02em]">Enter the passcode.</h1>
        <PasscodeForm />
      </main>
    );
  }
  const { tag, error } = await searchParams;
  // A3/A4: ดึงข้อมูล tag และ kit แล้วแสดง (หลังตรวจ isAdmin แล้วเท่านั้น)
  return <main className="px-12 py-12">{/* ... */}</main>;
}
```
**เสร็จเมื่อ:** รหัสผิด → ข้อความ "Wrong passcode." หลังหน่วงประมาณ 1 วินาที · รหัสถูก → เข้าหน้าหลัก (ว่างไปก่อน) · เปิดหน้าต่างไม่ระบุตัวตน (incognito) → เห็นหน้า gate เสมอ · DevTools → Application → Cookies เห็น `admin_session` ติด `HttpOnly`
**Commit:** `feat(tags-admin): add passcode gate`
**อธิบายกลับ:** ทำไมตรวจใน `page.tsx` ฝั่งเซิร์ฟเวอร์ ปลอดภัยกว่าซ่อนปุ่มด้วย JavaScript ในเบราว์เซอร์

## A3 · จัดการ tag (เพิ่ม/แก้ชื่อ/ลบ)

**ไอเดีย:** แต่ละการกระทำคือ Server Action ผูกกับ `<form action={...}>` ไม่ต้องเขียน API เอง เลือก tag ที่จะแก้ด้วย `?tag=<id>` ใน URL (ไม่ต้องมี state) ข้อผิดพลาดส่งผ่าน `?error=` แล้วโชว์ข้อความ

`lib/slug.ts`
```ts
export function slugify(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
```
เพิ่มใน `app/tags/actions.ts`
```ts
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { getServerClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/slug";

function cleanName(raw: FormDataEntryValue | null) {
  const name = String(raw ?? "").trim();
  if (name.length < 1 || name.length > 32) return null;
  return name;
}

export async function createTag(formData: FormData) {
  await requireAdmin();                       // บรรทัดแรกเสมอ
  const name = cleanName(formData.get("name"));
  if (!name || !slugify(name)) redirect("/tags?error=invalid-name");

  const supabase = getServerClient();
  const { error } = await supabase.from("tags").insert({ name, slug: slugify(name) });
  // TODO: ถ้า error (ชื่อซ้ำ) → redirect("/tags?error=duplicate")
  revalidatePath("/tags");
  revalidatePath("/");
}

export async function renameTag(formData: FormData) {
  await requireAdmin();
  // TODO: อ่าน id (hidden input) และ name; ตรวจ; supabase.from("tags").update({ name, slug }).eq("id", id)
  //       error → redirect ?error=duplicate; สำเร็จ → revalidatePath ทั้ง "/tags" และ "/"
}

export async function deleteTag(formData: FormData) {
  await requireAdmin();
  // TODO: supabase.from("tags").delete().eq("id", id)  (kit_tags ที่ผูกอยู่ถูกลบตาม เพราะ on delete cascade)
  //       แล้ว redirect("/tags")
}
```
หน้า `/tags` (เมื่อ `isAdmin()` ผ่านแล้ว) ตามเฟรม 3: ซ้าย (8 คอลัมน์) ตารางรายการ tag: ชื่อ · จำนวน kit · ลิงก์เลือก `?tag=<id>` · ขวา (4 คอลัมน์) ฟอร์ม **Edit tag**: ช่องชื่อ (`defaultValue`) + ปุ่ม Save (renameTag) + ปุ่ม Delete (deleteTag) + ฟอร์ม New tag (createTag) ด้านบนหรือล่าง
ดึงข้อมูลด้วย `getServerClient()` ในหน้าเอง: `tags` และ `kit_tags` (นับจำนวน kit ต่อ tag)
**เสร็จเมื่อ:** เพิ่ม tag ใหม่ → ขึ้นในรายการที่หน้า `/tags` (แถบตัวกรองหน้า `/` จะเห็น tag นี้หลังผูกกับ kit ใน A4) · แก้ชื่อได้ · ลบได้ · ชื่อซ้ำแสดงข้อความ ไม่ crash · รีเฟรชแล้วข้อมูลยังอยู่
**Commit:** `feat(tags-admin): add create, rename and delete tag actions`
**อธิบายกลับ:** ทำไมทุก action ต้องมี `await requireAdmin()` ทั้งที่หน้าเว็บตรวจไปแล้ว

## A4 · ผูก kit กับ tag

**ไอเดีย:** ตามเฟรม 3 ส่วน "Kits with this tag": ช่องติ๊กทุก kit ที่ติ๊กไว้ = มีใน `kit_tags` กด Save ทีเดียวบันทึกทั้งชุด (ลบของเดิมของ tag นี้แล้วใส่ชุดใหม่ สองขั้น ไม่เป็น transaction เดียว ยอมรับได้ในเดโม)

```ts
export async function saveTagKits(formData: FormData) {
  await requireAdmin();
  const tagId = String(formData.get("tagId") ?? "");
  const kitIds = formData.getAll("kit").map(String);   // ค่าของ checkbox ที่ติ๊ก

  const supabase = getServerClient();
  // TODO: 1) delete จาก kit_tags where tag_id = tagId
  // TODO: 2) ถ้า kitIds.length > 0 → insert kitIds.map((kit_id) => ({ kit_id, tag_id: tagId }))
  // TODO: revalidatePath("/tags"); revalidatePath("/");
  // TODO: redirect(`/tags?tag=${tagId}`)
}
```
ฟอร์มในหน้า (เมื่อมี `?tag=` เลือกแล้ว): `<input type="hidden" name="tagId" value={tag.id}>` และสำหรับทุก kit
```tsx
<label key={k.id} className="flex items-center gap-3 border-b border-border py-2">
  <input type="checkbox" name="kit" value={k.id} defaultChecked={linkedKitIds.has(k.id)} />
  {k.title}
</label>
```
(`linkedKitIds` = `Set` ของ kit id ที่ผูกกับ tag นี้ จากตาราง `kit_tags`)
**เสร็จเมื่อ:** ติ๊ก/เอาติ๊กออกแล้ว Save → รีเฟรชยังคงเดิม · ไปหน้า `/` ตัวกรอง tag และตัวเลขต่อ tag เปลี่ยนตาม
**Commit:** `feat(tags-admin): assign kits to tags`
**อธิบายกลับ:** ทำไม checkbox ที่ไม่ได้ติ๊กจึง "ไม่ถูกส่ง" ใน `formData` และเราใช้มันเป็นข้อมูลยังไง

## A5 · ออกจากระบบ

**ไอเดีย:** ลบ cookie ผ่าน Server Action (`logout` ทำไว้แล้วใน A2)
ใส่ปุ่มในหน้า (มุมบนขวา) เมื่อล็อกอินแล้ว:
```tsx
<form action={logout}>
  <Button type="submit" variant="outline">Sign out</Button>
</form>
```
**เสร็จเมื่อ:** กด Sign out แล้วกลับไปหน้า gate และเปิด `/tags` ซ้ำก็ยังเป็นหน้า gate
**Commit:** `feat(tags-admin): add sign out`
**จบ branch 5:** push → PR → preview (ตั้ง `ADMIN_PASSCODE`/`COOKIE_SECRET` ใน Vercel แล้ว) → merge → `git switch main; git pull`
**อธิบายกลับ:** เล่าเส้นทางของ session ตั้งแต่ใส่รหัสจนออกจากระบบ (cookie ถูกสร้าง/ตรวจ/ลบที่ไหน)

---

# BRANCH 6 — `chore/release`

เริ่ม: `git switch main; git pull; git switch -c chore/release`

## R1 · Metadata และภาพแชร์

**ไอเดีย:** ชื่อแท็บ คำอธิบาย และภาพตัวอย่างเมื่อแชร์ลิงก์ (Open Graph)

- `app/layout.tsx`: เปลี่ยน `metadata` เป็น
```ts
export const metadata: Metadata = {
  title: { default: "KitHub — Website Kit Template", template: "%s — KitHub" },
  description: "Free press and brand kits from KitHub, a fictional brand made as a portfolio demo.",
  // TODO: metadataBase: new URL("https://<โดเมน-vercel-ของคุณ>.vercel.app"),
};
```
- ภาพแชร์: ทำภาพ 1200×630 (ส่งออกจาก Figma เป็น PNG) เซฟเป็น `app/opengraph-image.png` (Next.js ใช้ไฟล์ชื่อนี้ให้อัตโนมัติ) · ภาพเล็ก: ใช้ `app/favicon.ico` เดิมหรือทำเอง
- `/dashboard` และ `/tags` มี `metadata` ของตัวเองแล้ว (`/tags` ตั้ง `robots: { index: false }`)

**เสร็จเมื่อ:** แท็บแสดง "Dashboard — KitHub" ในหน้า dashboard · ลิงก์ production วางในแชต/เครื่องมือ preview แล้วเห็นภาพกับข้อความ
**Commit:** `feat(release): add metadata and social image`

## R2 · มือถือ

**ไอเดีย:** Tailwind เป็น mobile-first: คลาสไม่มีคำนำหน้า = จอเล็ก, `md:` = จอ ≥768px ตอนนี้เราเขียนสำหรับจอใหญ่ ต้องทำให้จอเล็กใช้ได้ (ไม่ต้องพิถีพิถัน แค่ไม่พัง)

รูปแบบที่ใช้กับทุกไฟล์ (navbar, footer, press-contact, kit-row, filter-bar, stats-view, tags):
- ขอบ: `px-4 md:px-12`
- กริด: `grid grid-cols-1 md:grid-cols-12` และ `col-span-12 md:col-span-3` (ตามขนาดเดิม)
- หัวเรื่องใหญ่: `text-5xl md:text-[96px]` (และ `md:text-[148px]` หัว hero)
- แถบตัวกรอง/เมนู: `flex-wrap` หรือ `overflow-x-auto`
- ตาราง: ห่อด้วย `overflow-x-auto`

ทดสอบ: Chrome → F12 → Ctrl+Shift+M → กว้าง 390px
**เสร็จเมื่อ:** ทั้ง 4 หน้า (`/`, `/dashboard`, `/tags` ทั้งตอนล็อกอินแล้วและยัง) ไม่มี scroll แนวนอนที่ 390px และปุ่มกดได้
**Commit:** `feat(release): make layout responsive`

## R3 · ทดสอบ production

ไม่มีโค้ดใหม่ ทำที่ URL จริงบน Vercel (merge branch นี้เข้า `main` ก่อนจะเทสต์ครบ หรือใช้ preview URL) ทำตามเช็กลิสต์ใน `README.md` หัวข้อ 7 ให้ครบ และเช็กเพิ่ม:
- [ ] env ทั้ง 5 ตัวอยู่ใน Vercel (Production + Preview)
- [ ] `git grep -i "service_role"` และ `git grep -i "ADMIN_PASSCODE"` ในโค้ด: ไม่มีค่าจริงหลุด (เห็นแค่ชื่อตัวแปร)
- [ ] ดู DevTools → Network: ไม่มีคำขอไหนส่ง service_role key ไปเบราว์เซอร์
- [ ] ลองกด Download ซ้ำภายใน 1 นาที ไม่นับเพิ่ม · รอ 1 นาทีกดอีกครั้ง นับเพิ่ม

เจอบั๊ก: แก้ในกิ่งใหม่ `fix/<ชื่อ>` → PR → merge (ฝึก flow จริง) ห้ามแก้ตรงบน `main`
**เสร็จเมื่อ:** เช็กลิสต์ครบทุกข้อ
**Commit (ถ้ามีแก้):** `fix(release): <อะไร>`

## R4 · README สุดท้าย

เพิ่มลง `README.md` (ด้านบนสุด ก่อนส่วนแผนงาน):
- ลิงก์เว็บจริง (Vercel) และลิงก์ repo
- ภาพหน้าจอ 3 หน้า + GIF สั้น (เปิดสองแท็บ กดโหลด เห็นตัวเลขขยับ) เก็บใน `docs/screens/`
- 5 บรรทัด "สิ่งที่ทำ": นับดาวน์โหลดฝั่งเซิร์ฟเวอร์, Realtime, แดชบอร์ดสถิติเวลาไทย, หน้าจัดการ tag ด้วยรหัสผ่านที่ตรวจฝั่งเซิร์ฟเวอร์, RLS
- ข้อจำกัดที่รู้ (ไฟล์ใน `public/` โหลดตรงได้โดยไม่นับ, ไม่มีระบบอัปโหลด)
- บรรทัด Resume (ตามจริง): "Built a download-tracking kit library with real-time counters and an analytics dashboard (Next.js, TypeScript, PostgreSQL/Supabase Realtime)."

**เสร็จเมื่อ:** คนที่ไม่รู้จักโปรเจกต์อ่าน README หนึ่งนาทีแล้วเข้าใจว่าคืออะไรและลองเว็บได้
**Commit:** `docs: final README with screenshots`
**จบ branch 6:** push → PR → merge → ตรวจ production อีกรอบ → **เสร็จ**

---

# ภาคผนวก

## ตัดงานเมื่อเวลาไม่พอ (ตามลำดับ)
1. S5 CSV + ตัวเลือกช่วงเวลา (ถ้าข้าม: เอาปุ่ม Export ออก)
2. กราฟ 7 วัน (S3 เหลือรายการ)
3. ตัวเลือกเรียง (เหลือ "Most downloaded")
4. A4 ผูก tag ผ่าน UI (ใช้ seed)
5. S4 live ที่ dashboard (ใช้ `setInterval` ดึง `/api/stats` ทุก 5 วินาทีแทน)

**ห้ามตัด:** C4 `/dl` + การนับ · C5 live ที่หน้า `/` · ตารางต่อ tag ใน dashboard · A1–A2 รหัสผ่าน

## ปัญหาที่เจอบ่อย

| อาการ | สาเหตุ / แก้ |
|---|---|
| ตัวแดงว่าไม่รู้จัก component | ลืม `import` ที่บนสุดของไฟล์ |
| ฟอนต์ไม่เปลี่ยน | `className` ใน `<html>` ต้องเป็น `{`${...}`}` (ปีกกา) และ `--font-sans` ใน CSS ต้องชี้ `var(--font-funnel-sans)` |
| `import` หาไฟล์ไม่เจอ | ชื่อไฟล์มีอักษรไทยนำหน้า (พิมพ์ตอนคีย์บอร์ดเป็นไทย) เปลี่ยนชื่อ |
| `Invalid API key` | คัดลอกกุญแจผิดตัว หรือไม่ได้ restart `npm run dev` หลังแก้ `.env.local` |
| `PGRST205` / table not found | ยังไม่ได้รัน SQL ของ D1 หรือรันผิดโปรเจกต์ |
| Realtime ไม่ขึ้น | (1) `alter publication supabase_realtime add table kits` (2) policy anon select บน `kits` (3) ใช้ anon key ในเบราว์เซอร์ (4) `filter` เขียนถูก `id=eq.<uuid>` |
| `params`/`searchParams` ขึ้นเตือนว่าเป็น Promise | ต้อง `await params` / `await searchParams` (Next.js 16) |
| `Route segment config "dynamic" is not compatible with cacheComponents` | ลบ `export const dynamic/revalidate` ออก ใช้ `<Suspense>` ตามกฎ Cache Components |
| `Uncached data was accessed outside of <Suspense>` / blocking route | ย้ายการดึงข้อมูล/`await searchParams`/`cookies()` ไปไว้ใน component ที่ห่อด้วย `<Suspense>` |
| ยอดดาวน์โหลดเพิ่มเองตอนโหลดหน้า | ใช้ `<Link>` กับ `/dl/...` (prefetch) เปลี่ยนเป็น `<a>` |
| Hydration error ตอนแสดงเวลา | ใช้ `timeTH()` (กำหนด timezone ตายตัว) ไม่ใช้ `new Date().toLocaleString()` เปล่าๆ |
| เปลี่ยน env บน Vercel แล้วไม่ได้ผล | ต้อง Redeploy |
| `LF will be replaced by CRLF` | คำเตือนปกติบน Windows ไม่กระทบ |
| `git add -p` ค้างที่ (1/3) | ต้องพิมพ์ `y`/`n` แล้วกด Enter (หรือใช้ `git add .` + `git status`) |

## เทมเพลตรายการใน Pull Request (วางในคำอธิบาย)
```
## Tickets
- [ ] <รหัส> <ชื่อ>
- [ ] ...

## How I tested
- [ ] npm run lint; npm run build
- [ ] Tried it on the Vercel preview URL

## What I learned
(2–3 บรรทัด)
```
