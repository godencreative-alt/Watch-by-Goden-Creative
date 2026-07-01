# GODENPG API Documentation

**Base URL**: `https://api.godenpg.dev`
**API Version**: v1

---

## Overview

GODENPG API menyediakan akses ke katalog anime, donghua, komik, dan konten dewasa. Semua endpoint publik (kecuali `/v1/health`) **wajib** menggunakan API key.

### Authentication

```
Authorization: Bearer <API_KEY>
```

- API key dibuat via dashboard setelah login
- Format: `gpv2_<prefix>_<secret>` (hash SHA256 disimpan di DB)
- Request tanpa key → `401 Unauthorized`

### Response Format

**Success:**
```json
{
  "data": { ... },
  "page": 1,
  "total": 100
}
```

**Error:**
```json
{
  "error": {
    "code": "not_found",
    "message": "anime 'xyz' tidak ditemukan"
  }
}
```

### Error Codes

| HTTP | Code | Deskripsi |
|------|------|-----------|
| 400 | `bad_request` | Parameter tidak valid |
| 401 | `unauthorized` | API key wajib atau tidak valid |
| 403 | - | Forbidden |
| 404 | `not_found` | Resource tidak ditemukan |
| 429 | `rate_limited` | Kuota harian habis atau rate limit |
| 500 | `internal` | Error server |
| 503 | `service_unavailable` | Vault/Redis unavailable |

### Rate Limits

| Plan | Kuota Harian | Rate Limit (req/min) |
|------|-------------|---------------------|
| Free | 100 | 10 |
| Berbayar | sesuai paket | sesuai paket |

---

## Public Endpoints

### Health Check

```
GET /v1/health
```

Cek status API, DB, dan Redis. **Tidak butuh API key.**

**Response:**
```json
{
  "status": "ok",
  "checks": {
    "db": "ok",
    "redis": "ok"
  }
}
```

**Status:** `ok` (200) atau `degraded` (503)

---

## Anime

### List Anime

```
GET /v1/anime
GET /v1/anime?source=vault
GET /v1/anime?source=db
```

Daftar anime. Default source = **vault** (anime dari Google Drive).

| Parameter | Tipe | Default | Deskripsi |
|-----------|------|---------|-----------|
| `page` | int | 1 | Halaman |
| `limit` | int | 20 | Item per halaman (max 100) |
| `source` | string | vault | `vault` (Drive) atau `db` (Otakudesu lama) |

**Response:**
```json
{
  "data": [
    {
      "code": "anime:tv:tokyo-ghoul-2014-2018",
      "title": "Tokyo Ghoul",
      "slug": "anime:tv:tokyo-ghoul-2014-2018",
      "type": "anime",
      "synopsis": "...",
      "status": "ready",
      "posterUrl": "/api/anime-file/123/456",
      "fileCount": 48
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 85,
  "totalPages": 5,
  "hasNextPage": true
}
```

---

### Detail Anime

```
GET /v1/anime/{slug}
GET /v1/anime/{slug}?source=vault
```

Detail anime + daftar episode/video file.

**Slug untuk vault**: URL-encode code jika mengandung `:`  
Contoh: `/v1/anime/anime%3Atv%3Atokyo-ghoul-2014-2018`

**Response:**
```json
{
  "data": {
    "code": "anime:tv:tokyo-ghoul-2014-2018",
    "title": "Tokyo Ghoul",
    "synopsis": "...",
    "status": "ready",
    "posterUrl": "/api/anime-file/123/456",
    "seasons": [
      {
        "season": "01. Tokyo Ghoul - Season 01 (2014)",
        "episodes": [
          {
            "id": "artifact-id",
            "logicalPath": "01. Tokyo Ghoul - Season 01 (2014)/Tokyo Ghoul - S01E01.mp4",
            "mimeType": "video/mp4",
            "size": 524288000
          }
        ]
      }
    ],
    "totalEpisodes": 48,
    "videoUrls": {
      "artifact-id-1": "/api/anime-file/123/artifact-id-1"
    }
  }
}
```

---

### Filter Anime

```
GET /v1/anime/filter/{category}
GET /v1/anime/filter/{category}?page=1&genre=<slug>
```

Filter anime berdasarkan kategori.

| Category | Deskripsi |
|----------|-----------|
| `latest` | Semua anime (sorted alphabetical) |
| `popular` | Semua anime (sorted alphabetical, default vault) |
| `ongoing` | Status partial (belum selesai) |
| `completed` | Status ready (selesai) |
| `movie` | 1 episode |
| `serial` | 2+ episode |

**Response:** sama format dengan list anime.

---

### Stream Anime File

```
GET /api/anime-file/{contentId}/{artifactId}
```

Proxy streaming video dari Vault. Mendukung **Range requests** untuk seeking.

| Header | Deskripsi |
|--------|-----------|
| `Range` | bytes=0- (untuk streaming) |

**Response:** Video binary (`video/mp4`).

**Note:** Endpoint ini diproteksi guard yang sama — quota dihitung. Untuk watch.godenpg.dev, nginx inject Bearer sehingga tidak hit quota.

---

## Donghua

### List Donghua

```
GET /v1/donghua?page=1
```

Daftar donghua dari DB (Otakudesu/Anichin lama).

**Response:**
```json
{
  "data": [
    {
      "slug": "douluo-dalu",
      "title": "Douluo Dalu",
      "posterUrl": "https://...",
      "status": "ONGOING",
      "genres": ["Action", "Fantasy"]
    }
  ],
  "page": 1,
  "perPage": 24,
  "total": 304
}
```

---

### Detail Donghua

```
GET /v1/donghua/{slug}
```

Detail donghua + daftar episode + link tonton.

**Response:**
```json
{
  "data": {
    "slug": "douluo-dalu",
    "title": "Douluo Dalu",
    "synopsis": "...",
    "posterUrl": "https://...",
    "status": "ONGOING",
    "genres": ["Action", "Fantasy"],
    "episodes": [
      {
        "number": 1,
        "name": "Episode 1",
        "links": [
          {
            "quality": "720p",
            "url": "https://...",
            "type": "embed",
            "requiresProxy": false
          }
        ]
      }
    ]
  }
}
```

---

### Filter Donghua

```
GET /v1/donghua/filter/{category}
GET /v1/donghua/filter/{category}?page=1&genre=<slug>
```

| Category | Deskripsi |
|----------|-----------|
| `latest` | Terbaru |
| `popular` | Populer (sorted by updatedAt desc) |
| `ongoing` | Status ONGOING |
| `completed` | Status COMPLETED |
| `movie` | 1 episode |
| `serial` | 2+ episode |

---

## Komik

### List Komik

```
GET /v1/komik
GET /v1/komik?page=1&limit=20
GET /v1/komik?type=manga
GET /v1/komik?type=manga,manhwa
GET /v1/komik?status=ready,partial
```

Daftar komik dari Vault (kind=comic).

| Parameter | Tipe | Default | Deskripsi |
|-----------|------|---------|-----------|
| `page` | int | 1 | Halaman |
| `limit` | int | 20 | Item per halaman (max 100) |
| `type` | string | all | `manga`, `manhwa`, `manhua`, `adult` atau comma-separated |
| `status` | string | ready,partial | `ready`, `partial`, atau `ready,partial` |

**Response:**
```json
{
  "data": [
    {
      "code": "comic:manga:one-piece",
      "title": "One Piece",
      "slug": "comic:manga:one-piece",
      "type": "comic",
      "comicType": "manga",
      "genres": ["Action", "Adventure"],
      "synopsis": "...",
      "status": "ready",
      "posterUrl": "/api/komik-file/123/456",
      "fileCount": 1000
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 925,
  "totalPages": 47,
  "hasNextPage": true
}
```

---

### Detail Komik

```
GET /v1/komik/{slug}
```

Slug = URL-encoded code vault. Contoh: `/v1/komik/comic%3Amanga%3Aone-piece`

**Response:**
```json
{
  "data": {
    "code": "comic:manga:one-piece",
    "title": "One Piece",
    "synopsis": "...",
    "status": "ready",
    "comicType": "manga",
    "genres": ["Action", "Adventure"],
    "thumbnail": {
      "id": "artifact-id",
      "url": "/api/komik-file/123/artifact-id"
    },
    "chapters": [
      {
        "chapter": "Chapter 01",
        "pages": [
          {
            "id": "artifact-id",
            "logicalPath": "Chapter 01/001.webp",
            "mimeType": "image/webp",
            "url": "/api/komik-file/123/artifact-id"
          }
        ]
      }
    ],
    "totalPages": 1000
  }
}
```

---

### List Genre Komik

```
GET /v1/komik/genres
```

Daftar genre unik dari metadata semua komik vault.

**Response:**
```json
{
  "data": [
    { "name": "Action", "slug": "action", "count": 150 },
    { "name": "Adventure", "slug": "adventure", "count": 120 }
  ]
}
```

---

### Read Komik Page

```
GET /api/komik-file/{contentId}/{artifactId}
```

Proxy gambar chapter/halaman dari Vault. Cache 24 jam.

**Response:** Image binary (`image/webp`, `image/jpeg`, dll).

---

## Adult Content

### Meta

```
GET /v1/adult
```

Sources dan kategori yang tersedia.

**Response:**
```json
{
  "data": null,
  "meta": {
    "sources": [
      { "name": "pornhub", "displayName": "Pornhub" },
      { "name": "xnxx", "displayName": "XNXX" },
      { "name": "eporner", "displayName": "Eporner" }
    ],
    "categories": [
      { "name": "Popular", "slug": "popular" },
      { "name": "Latest", "slug": "latest" },
      { "name": "Asian", "slug": "asian" }
    ]
  }
}
```

---

### Browse Adult by Source

```
GET /v1/adult/{source}
GET /v1/adult/{source}?key=<keyword>&page=1&limit=20
```

Browse/search video adult.

| Parameter | Tipe | Default | Deskripsi |
|-----------|------|---------|-----------|
| `key` | string | - | Keyword search (category/tag/title) |
| `page` | int | 1 | Halaman |
| `limit` | int | 20 | Item per halaman (max 50) |

**Sources:** `pornhub`, `xnxx`, `eporner`, `all`

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "externalId": "ph123456",
      "title": "Video Title",
      "source": "pornhub",
      "thumbnailUrl": "https://...",
      "views": 10000,
      "videoUrl": "https://www.pornhub.com/embed/ph123456",
      "duration": "10:24"
    }
  ],
  "page": 1,
  "perPage": 20,
  "total": 100,
  "totalPages": 5,
  "hasNextPage": true
}
```

---

### Adult Video Detail

```
GET /v1/adult/{source}/{id}
```

Detail video adult. ID bisa UUID atau external ID.

**Response:** sama format dengan browse, tanpa pagination info.

---

### Adult Genres

```
GET /v1/adult/genres
```

Daftar genre/kategori adult.

**Response:**
```json
{
  "data": [
    { "name": "Popular", "slug": "popular", "count": 0 },
    { "name": "Latest", "slug": "latest", "count": 0 },
    { "name": "Asian", "slug": "asian", "count": 50 }
  ]
}
```

---

### Browse by Genre

```
GET /v1/adult/genre/{slug}
GET /v1/adult/genre/{slug}?page=1&limit=20
```

Browse video berdasarkan genre/category slug.

**Response:** sama dengan browse by source.

---

### Adult Latest

```
GET /v1/adult/latest?page=1&limit=20
```

Video terbaru (sort by createdAt desc — waktu di-scrape, bukan upload date).

---

### Adult Popular

```
GET /v1/adult/popular?page=1&limit=20
```

Video populer (sort by views desc).

---

## Search & Genres

### Search

```
GET /v1/search?q=<keyword>&type=anime&genre=<slug>&page=1
```

Cari anime/donghua.

| Parameter | Tipe | Required | Deskripsi |
|-----------|------|----------|-----------|
| `q` | string | Ya* | Keyword pencarian |
| `type` | string | No | `anime` atau `donghua` |
| `genre` | string | No | Filter by genre slug |
| `page` | int | No | Halaman (default 1) |

*) `q` atau `genre` wajib ada satu.

**Response:**
```json
{
  "data": [...],
  "page": 1,
  "perPage": 24,
  "total": 10
}
```

---

### List Genres

```
GET /v1/genres
```

Daftar genre anime/donghua.

**Response:**
```json
{
  "data": [
    { "name": "Action", "slug": "action" },
    { "name": "Adventure", "slug": "adventure" }
  ]
}
```

---

## Authentication (NextAuth)

### NextAuth Handler

```
GET  /api/auth/signin
GET  /api/auth/callback/[provider]
POST /api/auth/signout
GET  /api/auth/session
```

Standard NextAuth.js endpoints. Provider: Google, email (Magic Link).

---

## User Endpoints

### Get Profile

```
GET /api/me
```

Profile user yang login + info API key + quota.

**Auth:** Session (NextAuth), bukan API key.

**Response:**
```json
{
  "data": {
    "email": "user@example.com",
    "name": "User Name",
    "plan": "Free",
    "quotaPerDay": 100,
    "rateLimit": 10,
    "quotaUsed": 45,
    "quotaRemaining": 55,
    "apiKeyPrefix": "a1b2c3d4",
    "apiKeyId": "uuid"
  }
}
```

---

### Get Usage

```
GET /api/me/usage
```

Riwayat pemakaian API.

**Auth:** Session (NextAuth).

**Response:**
```json
{
  "data": {
    "keys": [
      {
        "prefix": "a1b2c3d4",
        "plan": "Free",
        "quotaPerDay": 100,
        "used": 45,
        "remaining": 55,
        "rateLimit": 10
      }
    ],
    "recentRequests": [
      { "endpoint": "anime", "count": 30, "date": "2026-06-30" },
      { "endpoint": "search", "count": 15, "date": "2026-06-30" }
    ]
  }
}
```

---

## Payment (Bayargg)

### Create Payment

```
POST /api/payment/bayargg/inquiry
```

Buat invoice pembayaran.

**Request:**
```json
{
  "amount": 50000,
  "description": "Upgrade to Pro Plan",
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "081234567890",
  "paymentMethod": "bank_transfer"
}
```

| Field | Required | Deskripsi |
|-------|----------|-----------|
| `amount` | Yes | Jumlah (min 1000) |
| `description` | No | Deskripsi order |
| `customerName` | No | Nama customer |
| `customerEmail` | No | Email customer |
| `customerPhone` | No | HP customer |
| `paymentMethod` | No | Metode pembayaran |

**Response:**
```json
{
  "success": true,
  "data": {
    "invoiceId": "INV-123456",
    "checkoutUrl": "https://pay.bayargg.com/xxx",
    "amount": 50000,
    "status": "pending"
  }
}
```

---

### Check Payment Status

```
GET /api/payment/bayargg/check?invoice=<invoiceId>
```

Cek status pembayaran.

**Response:**
```json
{
  "success": true,
  "data": {
    "invoiceId": "INV-123456",
    "status": "paid",
    "amount": 50000,
    "paidAt": "2026-06-30T12:00:00Z"
  }
}
```

---

### List Payments

```
GET /api/payment/bayargg/list?status=paid&page=1&limit=20
```

Daftar pembayaran (admin).

| Parameter | Default | Deskripsi |
|-----------|---------|-----------|
| `status` | - | Filter: `pending`, `paid`, `expired`, `cancelled` |
| `page` | 1 | Halaman |
| `limit` | 20 | Item per halaman |

---

### Payment Webhook

```
POST /api/payment/bayargg/notification
```

Webhook Bayargg untuk callback payment status. **Wajib** diset di dashboard Bayargg.

**Header:** `bayargg-signature: <HMAC-SHA256>`

**Payload:**
```json
{
  "invoice_id": "INV-123456",
  "status": "paid",
  "amount": 50000
}
```

**Status:** `paid`, `expired`, `cancelled`

**Webhook URL:** `https://api.godenpg.dev/api/payment/bayargg/notification`

---

## Consumer API Keys

Consumer API endpoints ada di `/v1/` path. Format key: `gpv2_<8hex>_<48hex>`

- Hash SHA256 disimpan di DB
- Key aktif → bisa akses
- Key nonaktif → 401

### Create Key (Dashboard)

Key dibuat via dashboard user (belum ada API untuk create key).

---

## Vault Integration

Vault adalah storage backend untuk anime video dan komik gambar.

| Env Variable | Default | Deskripsi |
|--------------|---------|-----------|
| `VAULT_BASE_URL` | `http://127.0.0.1:8787` | Vault backend URL |
| `VAULT_API_KEY` | - | API key untuk akses Vault |

---

## Example Integration

### cURL

```bash
# List anime
curl -H "Authorization: Bearer gpv2_a1b2c3d4_xxxxxx" \
  "https://api.godenpg.dev/v1/anime?page=1&limit=10"

# Search
curl -H "Authorization: Bearer gpv2_a1b2c3d4_xxxxxx" \
  "https://api.godenpg.dev/v1/search?q=naruto&type=anime"

# Get anime detail (URL-encode slug)
curl -H "Authorization: Bearer gpv2_a1b2c3d4_xxxxxx" \
  "https://api.godenpg.dev/v1/anime/anime%3Atv%3Anaruto"

# Check payment
curl "https://api.godenpg.dev/api/payment/bayargg/check?invoice=INV-123456"
```

### JavaScript

```javascript
const API_BASE = 'https://api.godenpg.dev';
const API_KEY = 'gpv2_a1b2c3d4_xxxxxx';

async function api(path, params = {}) {
  const url = new URL(path, API_BASE);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  
  const res = await fetch(url, {
    headers: { 'Authorization': `Bearer ${API_KEY}` }
  });
  
  const json = await res.json();
  if (json.error) throw new Error(json.error.message);
  return json;
}

// List anime
const { data, page, total } = await api('/v1/anime', { page: 1, limit: 10 });

// Search
const results = await api('/v1/search', { q: 'naruto', type: 'anime' });

// Get detail
const detail = await api('/v1/anime/' + encodeURIComponent('anime:tv:naruto'));
```

### Python

```python
import requests

API_BASE = 'https://api.godenpg.dev'
API_KEY = 'gpv2_a1b2c3d4_xxxxxx'

headers = {'Authorization': f'Bearer {API_KEY}'}

# List anime
r = requests.get(f'{API_BASE}/v1/anime', headers=headers, params={'page': 1})
data = r.json()['data']

# Search
r = requests.get(f'{API_BASE}/v1/search', headers=headers, params={'q': 'naruto'})
results = r.json()['data']

# Detail
slug = 'anime:tv:naruto'
r = requests.get(f'{API_BASE}/v1/anime/{slug}', headers=headers)
detail = r.json()['data']
```

---

## Consumer Dashboard

Dashboard untuk consumer (end-user): `https://godenpg.dev/dashboard`

Fitur:
- Lihat profile & quota
- Manage API key
- Riwayat pemakaian
- Buat pembayaran

---

## Changelog

| Tanggal | Perubahan |
|---------|-----------|
| 2026-06-29 | Initial docs v1 |
| 2026-06-30 | Add anime vault source, komik, adult endpoints |
