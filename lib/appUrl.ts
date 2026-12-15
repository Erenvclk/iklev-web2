// iyzico callback adresi için sitenin tam kök URL'ini belirler.
//
// Öncelik:
// 1. APP_URL / NEXT_PUBLIC_APP_URL (açıkça verilmişse)
// 2. Vercel sistem değişkenleri (VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL)
//
// Vercel'de çalışırken localhost adresi yok sayılır: .env.local içe aktarılırken
// yanlışlıkla taşınmış bir değer, ödeme dönüşünü ziyaretçinin bilgisayarına yönlendirmesin.

function normalize(value: string | undefined): string | undefined {
  const trimmed = value?.trim().replace(/\/+$/, "");
  if (!trimmed) return undefined;
  const withProtocol = /^https?:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    return undefined;
  }
}

function isLocalhost(url: string): boolean {
  const { hostname } = new URL(url);
  return hostname === "localhost" || hostname === "127.0.0.1";
}

export function getAppUrl(): string {
  const onVercel = Boolean(process.env.VERCEL);
  const explicit = normalize(process.env.APP_URL) ?? normalize(process.env.NEXT_PUBLIC_APP_URL);
  if (explicit && !(onVercel && isLocalhost(explicit))) return explicit;

  const vercelUrl = process.env.VERCEL_ENV === "production"
    ? normalize(process.env.VERCEL_PROJECT_PRODUCTION_URL)
    : normalize(process.env.VERCEL_URL);
  if (vercelUrl) return vercelUrl;

  throw new Error("Site adresi belirlenemedi: APP_URL veya NEXT_PUBLIC_APP_URL tanımlanmalı.");
}
