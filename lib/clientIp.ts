// İsteği yapan ziyaretçinin IP adresini belirler (rate limit ve iyzico'ya iletilen alıcı IP'si için).
//
// X-Forwarded-For bir liste tutar: "istemci, proxy1, proxy2". Listenin BAŞINI istemci
// kendisi yazabilir; yani ilk değere güvenmek, başlığa sahte IP ekleyerek rate limit'i
// aşmaya izin verir. EN SONDAKİ değeri ise isteği bize ileten en yakın sunucu ekler:
//   - Vercel başlığı kendisi baştan yazar (tek değer kalır).
//   - nginx/Caddy gibi bir reverse proxy gerçek istemci IP'sini sona ekler.
//   - Proxy yoksa Next.js başlık hiç gelmediğinde bağlantının IP'sini yazar.
// Bu yüzden son değer kullanılır. Docker ile doğrudan internete açılan bir kurulumda
// başlığı ezen bir reverse proxy önde olmalıdır (bkz. README).

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const lastHop = forwardedFor?.split(",").at(-1)?.trim();
  // iyzico alıcı IP'si olarak geçerli bir adres beklediği için son çare 127.0.0.1.
  return lastHop || request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}
