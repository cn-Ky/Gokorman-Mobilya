# Gökorman Mobilya
Node.js 22.13 veya üstü gerekir. Veriler, fotoğraflar ve yönetici girişi Supabase'dedir.

## Kurulum
1. Supabase'de proje açın, SQL Editor'de `supabase/schema.sql` dosyasının tamamını çalıştırın.
2. Authentication > Users > Add user > Create new user ile kullanıcıyı oluşturun (Auto Confirm User işaretli).
3. SQL Editor'de o kullanıcıyı yönetici yapın:

       insert into public.admins (user_id) select id from auth.users where email = 'sizin@eposta.com';

4. `.env.example` dosyasındaki değişkenleri yerelde `.env.local` içine, Vercel'de Settings > Environment Variables bölümüne ekleyin.
5. `npm install && npm run dev` (yayında: değişkenleri ekledikten sonra yeniden deploy edin).

Yönetim paneli: /yonetim. İletişim bilgileri lib/data.ts içindedir.
