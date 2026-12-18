# syntax=docker/dockerfile:1
#
# İKLEV web sitesi — çok aşamalı (multi-stage) Docker imajı
#
#   Aşama 1 "deps"    → npm paketlerini kurar
#   Aşama 2 "builder" → siteyi derler (npm run build → .next/standalone)
#   Aşama 3 "runner"  → yalnızca derlenmiş çıktıyı alır ve çalıştırır  ← SON İMAJ
#
# Build:  docker build --build-arg NEXT_PUBLIC_SANITY_PROJECT_ID=... -t iklev-web .
# Run:    docker run -p 3000:3000 --env-file .env.docker iklev-web

# Tüm aşamaların temeli: Node 22 + Alpine Linux (yaklaşık 5 MB'lık küçük bir Linux).
ARG NODE_VERSION=22-alpine


# ───────────────────────── Aşama 1: deps ─────────────────────────
FROM node:${NODE_VERSION} AS deps

# Alpine, standart glibc yerine musl kullanır; bazı paketlerin hazır ikili
# dosyaları glibc bekler. Bu küçük paket uyumluluk katmanı sağlar.
RUN apk add --no-cache libc6-compat

# Container içindeki çalışma klasörü. Sonraki komutlar bu klasörde çalışır.
WORKDIR /app

# ÖNCE yalnızca paket listesini kopyala. Bu dosyalar değişmediği sürece
# alttaki "npm ci" katmanı önbellekten gelir; kod değişikliği onu bozmaz.
# .npmrc: legacy-peer-deps ayarı (Sanity + React 19 uyumu için gerekli).
COPY package.json package-lock.json .npmrc ./

# package-lock.json'daki birebir sürümleri kur (temiz kurulum).
RUN npm ci


# ───────────────────────── Aşama 2: builder ──────────────────────
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

# 1. aşamada kurulan paketleri al.
COPY --from=deps /app/node_modules ./node_modules
# Kaynak kodu kopyala (.dockerignore'da olanlar hariç).
COPY . .

# NEXT_PUBLIC_ ile başlayan değişkenler BUILD anında JavaScript'e gömülür,
# bu yüzden burada verilmeleri gerekir. Gizli değiller (tarayıcıda zaten görünürler).
# Değerler "docker build --build-arg ..." veya docker-compose.yml'den gelir.
ARG NEXT_PUBLIC_SANITY_PROJECT_ID
ARG NEXT_PUBLIC_SANITY_DATASET=production
ENV NEXT_PUBLIC_SANITY_PROJECT_ID=${NEXT_PUBLIC_SANITY_PROJECT_ID} \
    NEXT_PUBLIC_SANITY_DATASET=${NEXT_PUBLIC_SANITY_DATASET} \
    NEXT_TELEMETRY_DISABLED=1

# Sanity proje ID'si verilmediyse anlaşılır bir hatayla dur.
RUN test -n "$NEXT_PUBLIC_SANITY_PROJECT_ID" \
    || (echo "HATA: NEXT_PUBLIC_SANITY_PROJECT_ID build-arg olarak verilmeli." && exit 1)

# Siteyi derle. Bu sırada sayfalar Sanity'den veri çekilerek önceden oluşturulur,
# yani build için internet bağlantısı gerekir.
RUN npm run build


# ───────────────────────── Aşama 3: runner ───────────────────────
# Tertemiz yeni bir sayfa: önceki aşamalardaki hiçbir şey otomatik gelmez.
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

# HOSTNAME=0.0.0.0: sunucu container dışından gelen bağlantıları kabul etsin
# (verilmezse yalnızca container'ın kendi içinden erişilebilir).
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Güvenlik: uygulamayı root (yönetici) olarak değil, yetkisiz bir kullanıcıyla çalıştır.
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 --ingroup nodejs nextjs

# Builder aşamasından YALNIZCA çalışmak için gerekenleri al:
#   public/        → logo, favicon gibi statik dosyalar
#   standalone/    → server.js + kullanılan 79 paket + derlenmiş sayfalar
#   .next/static/  → CSS ve tarayıcı JavaScript dosyaları
# (standalone, public ve static klasörlerini kendisi kopyalamaz; bu yüzden elle ekliyoruz.)
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

# Bu container'ın 3000 numaralı portu dinlediğini belgeler.
# (Portu dışarı açan bu satır değil, "docker run -p 3000:3000" komutudur.)
EXPOSE 3000

# Container açılınca çalışacak komut.
# iyzico anahtarları gibi gizli değişkenler burada değil, ÇALIŞMA anında
# "docker run --env-file" ile verilir; imajın içine hiçbir zaman girmez.
CMD ["node", "server.js"]
