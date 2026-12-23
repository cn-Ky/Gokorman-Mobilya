-- Supabase > SQL Editor içinde tamamını bir kez çalıştırın (tekrar çalıştırmak da güvenlidir).
create table if not exists public.products (
  id bigint generated always as identity,
  slug text primary key,
  name text not null, category text not null, room text not null, brand text not null,
  price integer not null check (price >= 0), "oldPrice" integer,
  condition text not null, size text not null, color text not null, material text not null,
  stock integer not null default 0 check (stock >= 0), text text not null,
  image text
);
create table if not exists public.requests (
  id bigint generated always as identity primary key,
  created timestamptz not null default now(),
  type text not null, name text not null, phone text not null, details text not null default '',
  status text not null default 'Yeni' check (status in ('Yeni','Arandı','Teklif verildi','Tamamlandı'))
);
-- Yalnızca bu tabloda kayıtlı kullanıcılar yönetici sayılır.
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- Ziyaretçi talebi okuyamaz; yalnızca bu fonksiyonla ekler ve takip numarasını alır.
create or replace function public.create_request(p_type text, p_name text, p_phone text, p_details text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare new_id bigint;
begin
  if char_length(p_name) < 3 or char_length(p_name) > 500 or p_phone !~ '^[0-9+ ]{10,17}$'
     or char_length(p_type) > 100 or char_length(p_details) > 6000 then
    raise exception 'gecersiz talep';
  end if;
  insert into public.requests (type, name, phone, details) values (p_type, p_name, p_phone, p_details) returning id into new_id;
  return new_id;
end $$;

alter table public.products enable row level security;
alter table public.requests enable row level security;
alter table public.admins enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update on public.products to authenticated;
grant select, update on public.requests to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.create_request(text, text, text, text) to anon, authenticated;

drop policy if exists "urun okuma" on public.products;
create policy "urun okuma" on public.products for select using (true);
drop policy if exists "urun ekleme" on public.products;
create policy "urun ekleme" on public.products for insert to authenticated with check (public.is_admin());
drop policy if exists "urun guncelleme" on public.products;
create policy "urun guncelleme" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "talep okuma" on public.requests;
create policy "talep okuma" on public.requests for select to authenticated using (public.is_admin());
drop policy if exists "talep guncelleme" on public.requests;
create policy "talep guncelleme" on public.requests for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Ürün fotoğrafları
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 4000000, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists "urun foto ekleme" on storage.objects;
create policy "urun foto ekleme" on storage.objects for insert to authenticated with check (bucket_id = 'products' and public.is_admin());

-- Örnek ürünler
insert into public.products (slug,name,category,room,brand,price,"oldPrice",condition,size,color,material,stock,text) values
('mese-yemek-masasi','Meşe yemek masası','Masa','Yemek odası','Gökorman',18500,null,'Sıfır','180 × 90 × 76 cm','Doğal meşe','Masif meşe',3,'Altı kişilik, yağlı yüzeyli masif masa.'),
('keten-kanepe','Keten üçlü kanepe','Kanepe','Salon','Gökorman',27900,32000,'Sıfır','220 × 95 × 82 cm','Kum','Keten, kayın',2,'Kılıfı yıkanabilen geniş oturumlu kanepe.'),
('ceviz-komodin','Ceviz komodin','Komodin','Yatak odası','Gökorman',4200,null,'Sıfır','50 × 40 × 55 cm','Ceviz','Ceviz kaplama',8,'İki çekmeceli, yavaş kapanan raylı.'),
('vintage-berjer','Vintage berjer','Koltuk','Salon','Diğer',6500,null,'İkinci el','75 × 80 × 100 cm','Koyu yeşil','Kadife, gürgen',1,'Elden geçirilmiş, kumaşı yenilenmiş tek parça.')
on conflict (slug) do nothing;
