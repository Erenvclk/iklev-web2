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
| `NEXT_PUBLIC_APP_URL` | Sitenin tam adresi; iyzico callback URL'i bundan üretilir |

Vercel'de aynı değişkenler **Project Settings → Environment Variables** altına girilmelidir.

## Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Üretim derlemesi |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Tip kontrolü |

## Güvenlik notları

- Güvenlik başlıkları (CSP, HSTS vb.) yalnızca `next.config.ts` içinde tanımlıdır; `vercel.json` ile tekrar tanımlamayın.
- Bağış API'si (`/api/iyzico/*`) IP başına istek sınırına sahiptir (`lib/rateLimit.ts`).
- CMS'ten gelen bağlantılar `lib/safeUrl.ts` ile doğrulanır.
- **Bağışçı verisi sitede saklanmaz** (KVKK / veri minimizasyonu). Bağış kayıtlarının tek kaynağı iyzico üye işyeri panelidir.
- Sanity veri seti herkese açıktır: Sanity'ye asla kişisel veri yazmayın.
