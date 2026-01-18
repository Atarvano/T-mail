# Panduan Setup Cloudflare - Nixon Store OTP Viewer

Panduan lengkap untuk deploy Nixon Store OTP Viewer ke Cloudflare.

## 📋 Prerequisites

1. Akun Cloudflare (gratis)
2. Domain yang sudah ditambahkan ke Cloudflare:
   - `yejufav.tech` (untuk email)
   - `niqxonstore.tech` (untuk web)
3. Node.js 18+ terinstall
4. Wrangler CLI terinstall (`npm install -g wrangler`)

## 🔐 Login ke Cloudflare

```bash
wrangler login
```

Ini akan membuka browser untuk autentikasi.

---

## 1️⃣ Setup D1 Database

### Buat Database

```bash
wrangler d1 create mailtemp-db
```

Output akan menampilkan `database_id`. Simpan ID ini!

### Update wrangler.toml

Edit `wrangler.toml` dan `workers/email-worker/wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "mailtemp-db"
database_id = "YOUR_DATABASE_ID_HERE"  # Ganti dengan ID dari langkah sebelumnya
```

### Jalankan Schema

```bash
# Lokal (untuk testing)
wrangler d1 execute mailtemp-db --local --file=./database/schema.sql

# Production
wrangler d1 execute mailtemp-db --file=./database/schema.sql
```

---

## 2️⃣ Deploy API Worker

```bash
# Dari root project
wrangler deploy
```

Catat URL worker yang muncul (contoh: `https://mailtemp-api.your-account.workers.dev`)

---

## 3️⃣ Deploy Email Worker

```bash
cd workers/email-worker
wrangler deploy
```

Catat URL worker email.

---

## 4️⃣ Setup Email Routing

### Di Cloudflare Dashboard:

1. Buka [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Pilih domain `yejufav.tech`
3. Klik **Email** → **Email Routing**
4. Klik **Enable Email Routing**

### Konfigurasi DNS (Otomatis)

Cloudflare akan menambahkan DNS records:

```
MX    @    route1.mx.cloudflare.net    10
MX    @    route2.mx.cloudflare.net    20
TXT   @    v=spf1 include:_spf.mx.cloudflare.net ~all
```

### Buat Routing Rule

1. Klik **Routing Rules** → **Create rule**
2. Pilih **Catch-all address**
3. Action: **Send to a Worker**
4. Pilih worker: `mailtemp-email`
5. Klik **Save**

---

## 5️⃣ Deploy Frontend ke Cloudflare Pages

### Build Project

```bash
npm run build
```

### Deploy via Wrangler

```bash
wrangler pages deploy dist
```

Atau connect ke Git repository di Cloudflare Dashboard:

1. Buka **Workers & Pages** → **Create application** → **Pages**
2. Connect GitHub/GitLab repository
3. Build settings:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`

---

## 6️⃣ Setup Custom Domain

### Untuk Web (niqxonstore.tech)

1. Di Cloudflare Pages project, klik **Custom domains**
2. Add domain: `niqxonstore.tech`
3. DNS akan dikonfigurasi otomatis

### Untuk API (opsional)

Jika ingin API di custom domain:

1. Di Workers & Pages, pilih API worker
2. Klik **Settings** → **Triggers** → **Custom Domains**
3. Add domain: `api.niqxonstore.tech`

---

## 7️⃣ Update Frontend API URL

Jika API di domain berbeda, update `src/scripts/polling.js`:

```javascript
const API_BASE = 'https://api.niqxonstore.tech';
// atau
const API_BASE = 'https://mailtemp-api.your-account.workers.dev';
```

Untuk production dengan Pages + Workers di domain yang sama, gunakan:

```javascript
const API_BASE = '/api';
```

---

## 🔄 Tambah Domain Email Baru

Untuk menambah domain email baru (misal `newdomain.tech`):

### 1. Di Cloudflare Dashboard

1. Add domain `newdomain.tech` ke Cloudflare
2. Enable Email Routing
3. Create catch-all rule → forward ke `mailtemp-email` worker

### 2. Di Database

```bash
wrangler d1 execute mailtemp-db --command="INSERT INTO domains (domain) VALUES ('newdomain.tech');"
```

### 3. Done!

Email ke `*@newdomain.tech` sekarang akan diterima.

---

## 🧪 Testing

### Test Email Worker

Kirim email ke alamat seperti `test@yejufav.tech` dan cek apakah muncul di database:

```bash
wrangler d1 execute mailtemp-db --command="SELECT * FROM emails ORDER BY created_at DESC LIMIT 5;"
```

### Test API Worker

```bash
curl "https://mailtemp-api.your-account.workers.dev/api/health"
# Should return: {"status":"ok","timestamp":"..."}

curl "https://mailtemp-api.your-account.workers.dev/api/domains"
# Should return: {"domains":["yejufav.tech"]}
```

### Test Frontend

Buka `https://niqxonstore.tech` dan coba input email.

---

## 🔧 Troubleshooting

### Email tidak masuk ke database

1. Cek Email Routing sudah enabled
2. Cek DNS records (MX, SPF)
3. Cek worker logs: `wrangler tail mailtemp-email`

### API error 500

1. Cek D1 database terkoneksi
2. Cek wrangler.toml database_id benar
3. Cek worker logs: `wrangler tail mailtemp-api`

### Rate limit error (429)

Normal jika terlalu banyak request. Tunggu 1 menit.

### CORS error

Pastikan API worker mengirim CORS headers (sudah dihandle di kode).

---

## 📊 Monitoring

### Worker Analytics

1. Di Cloudflare Dashboard → Workers & Pages
2. Pilih worker → **Analytics**
3. Lihat requests, errors, CPU time

### D1 Analytics

1. Di Workers & Pages → D1
2. Pilih database → **Metrics**
3. Lihat reads, writes, storage

### Real-time Logs

```bash
# API Worker logs
wrangler tail mailtemp-api

# Email Worker logs
wrangler tail mailtemp-email
```

---

## 🗓️ Cron Jobs

Cron cleanup berjalan setiap 10 menit untuk menghapus email > 1 jam.

Verifikasi cron aktif:

```bash
wrangler deployments list
```

Lihat di output apakah ada `crons: ["*/10 * * * *"]`

---

## 💰 Cloudflare Free Tier Limits

| Service | Free Limit | Catatan |
|---------|------------|---------|
| Workers | 100,000 requests/day | Reset setiap hari |
| D1 | 5GB storage, 5M reads/day | Cukup untuk ribuan emails |
| Pages | Unlimited sites | Static hosting gratis |
| Email Routing | Unlimited | Gratis sepenuhnya |

---

## ✅ Checklist Deployment

- [ ] D1 database created
- [ ] Schema applied to D1
- [ ] API Worker deployed
- [ ] Email Worker deployed
- [ ] Email Routing enabled
- [ ] Catch-all rule configured
- [ ] Frontend deployed to Pages
- [ ] Custom domain configured
- [ ] Test email sent and received
- [ ] Test API endpoints
- [ ] Test frontend UI

---

**Selamat!** Nixon Store OTP Viewer sudah live! 🎉
