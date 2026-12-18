# İKLEV Web Sitesi

İzmir Karşıyaka Lisesi Eğitim Vakfı (İKLEV) web sitesi.

**Teknolojiler:** Next.js (App Router) · TypeScript · Tailwind CSS · Sanity (CMS) · iyzico (bağış) · Vercel

## Kurulum

```bash
npm install
npm run dev
```

Site: http://localhost:3000 · Yönetim paneli (Sanity Studio): http://localhost:3000/studio

## Ortam değişkenleri

Kök dizinde `.env.local` oluşturun. Bu dosya **asla commit edilmemelidir** (`.gitignore` içinde).

| Değişken | Açıklama |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity proje kimliği |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity veri seti (ör. `production`) |
| `IYZICO_API_KEY` | iyzico API anahtarı (yalnızca sunucu) |
| `IYZICO_SECRET_KEY` | iyzico gizli anahtarı (yalnızca sunucu) |
| `IYZICO_URI` | iyzico API adresi (sandbox veya canlı) |
| `APP_URL` | Sitenin tam adresi (ör. `https://www.iklev.org.tr`); iyzico callback URL'i bundan üretilir. Çalışma anında okunur ve `NEXT_PUBLIC_APP_URL`'den önce gelir |
| `NEXT_PUBLIC_APP_URL` | `APP_URL` yoksa kullanılan yedek değer |

Vercel'de aynı değişkenler **Project Settings → Environment Variables** altına girilmelidir.

## Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Üretim derlemesi |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Tip kontrolü |

## Docker ile çalıştırma

Canlı site **Vercel'de** çalışır. Docker kurulumu, projeyi Node.js kurmadan çalıştırmak, üretim derlemesini yerelde test etmek ve gerekirse Vercel dışında bir sunucuya taşımak içindir.

**Gereksinim:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) kurulu ve çalışır durumda olmalı. Kök dizinde yukarıdaki değişkenleri içeren `.env.local` dosyası bulunmalı.

```bash
docker compose up -d --build   # imajı derle ve arka planda başlat
docker compose ps              # durum; "(healthy)" görünmeli
docker compose logs -f         # logları canlı izle (çıkış: Ctrl+C)
docker compose down            # durdur ve container'ı sil
```

Site: http://localhost:3000 (yalnızca bu bilgisayardan erişilebilir).

### Dosyalar

| Dosya | Görevi |
|---|---|
| `Dockerfile` | Üç aşamalı derleme: `deps` (npm ci) → `builder` (npm run build) → `runner` (yalnızca `.next/standalone` çıktısı, root olmayan kullanıcı) |
| `.dockerignore` | `.env*`, `node_modules`, `.next` ve `.git` imaja girmez |
| `docker-compose.yml` | Build argümanları, port, ortam değişkenleri, sağlık kontrolü ve güvenlik ayarları |
| `next.config.ts` → `output: "standalone"` | Next.js'in yalnızca çalışmak için gereken dosyaları toplaması; Vercel bu ayardan etkilenmez |

### Değişkenler ne zaman okunur?

- **Build anında:** `NEXT_PUBLIC_SANITY_PROJECT_ID` ve `NEXT_PUBLIC_SANITY_DATASET` koda gömülür. Compose bunları build argümanı olarak verir; değiştirmek için imaj yeniden derlenmelidir. Gizli değildirler, tarayıcıya giden kodda zaten görünürler.
- **Çalışma anında:** iyzico anahtarları ve `APP_URL`, `.env.local` dosyasından container başlarken verilir. **İmajın içine hiçbir zaman girmezler.**

Build sırasında sayfalar Sanity'den veri çekilerek oluşturulduğu için internet bağlantısı gerekir.

### Sık karşılaşılan sorunlar

| Belirti | Sebep ve çözüm |
|---|---|
| `ports are not available ... 3000` | 3000 portu dolu. `npm run dev` açıksa kapatın. Az önce silinen bir container portu birkaç saniye geç bırakabilir; komutu tekrar çalıştırın. |
| `HATA: NEXT_PUBLIC_SANITY_PROJECT_ID build-arg olarak verilmeli.` | Build argümanı boş. `docker compose` yerine `docker build` kullanıyorsanız `--build-arg NEXT_PUBLIC_SANITY_PROJECT_ID=...` ekleyin. |
| `env file .env.local not found` | Kök dizinde `.env.local` yok; [Ortam değişkenleri](#ortam-değişkenleri) bölümüne bakın. |
| Bağış sayfasındaki "test modu" uyarısı ilk dakikada görünmüyor | Sayfa build sırasında iyzico bilgisi olmadan oluşturulur, dakikada bir tazelenir. Ödemeyi etkilemez. |

### Bir sunucuya kurulacaksa

Container doğrudan internete açılmamalıdır. Önüne `X-Forwarded-For` başlığını kendisi yazan bir reverse proxy (Caddy veya nginx) konmalıdır. Aksi halde istemci bu başlığı sahte değerle gönderip bağış API'sinin istek sınırını aşabilir (bkz. `lib/clientIp.ts`). SSL sertifikası da bu proxy üzerinden sağlanır. Compose dosyasındaki port bu yüzden yalnızca `127.0.0.1`'e açıktır.

## Güvenlik notları

- Güvenlik başlıkları (CSP, HSTS vb.) yalnızca `next.config.ts` içinde tanımlıdır; `vercel.json` ile tekrar tanımlamayın.
- Bağış API'si (`/api/iyzico/*`) IP başına istek sınırına sahiptir (`lib/rateLimit.ts`).
- İstemci IP'si `lib/clientIp.ts` ile `X-Forwarded-For` başlığının **son** değerinden okunur. Listenin başını istemci yazabilir; sonunu ise isteği ileten sunucu (Vercel veya reverse proxy) ekler.
- CMS'ten gelen bağlantılar `lib/safeUrl.ts` ile doğrulanır.
- **Bağışçı verisi sitede saklanmaz** (KVKK / veri minimizasyonu). Bağış kayıtlarının tek kaynağı iyzico üye işyeri panelidir.
- Sanity veri seti herkese açıktır: Sanity'ye asla kişisel veri yazmayın.
