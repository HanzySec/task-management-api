# Backend Challenge (NestJS + TypeScript)

REST API sederhana menggunakan NestJS + TypeScript dengan:
- Persistensi ke MySQL (SQL) menggunakan TypeORM
- Autentikasi JWT (register & login)
- Minimal 2 operasi CRUD yang saling berelasi: Users ↔ Tasks (Task terikat pemilik/owner)
- Endpoint `/tasks/*` dan `/users/me` terlindungi JWT
- E2E test untuk validasi alur token + akses endpoint protected + ownership task
- Dokumentasi API via Postman Collection + Environment (jika disediakan di repo)

## Arsitektur / Pattern
Menggunakan pendekatan modular per domain (Auth, Users, Tasks):
- Users: domain pengguna (profil user via `/users/me`)
- Auth: register/login
- Tasks: CRUD task yang terikat pada pemilik (ownerId)

## Alasan:
- Memisahkan tanggung jawab per domain agar kode mudah dirawat dan scalable
- Dependensi antar modul jelas
- Mudah dites end-to-end karena alur auth/users/tasks terpisah
- Lebih aman: operasi task selalu membawa konteks user login untuk mencegah akses lintas pengguna

## Security & Ownership (Tasks)
- Akses `/tasks` tanpa token → 401
- Akses `/tasks` dengan token invalid → 401
- User lain mencoba akses task milik user berbeda → 404

## Endpoint

### Auth
- POST `/auth/register` → 201 (mengembalikan `accessToken` dan `user`)
- POST `/auth/login` → 200 (mengembalikan `accessToken` dan `user`)

### Users (JWT)
- GET `/users/me`
- PATCH `/users/me`
- DELETE `/users/me` → `{ "ok": true }`

### Tasks (JWT, terikat pemilik)
- POST `/tasks` → 201
- GET `/tasks` → 200
- GET `/tasks/:id` → 200 atau 404
- PATCH `/tasks/:id` → 200
- DELETE `/tasks/:id` → 200

Semua endpoint tasks hanya dapat mengakses data milik user yang sedang login.

## Prasyarat
- Node.js + npm
- Docker Desktop (jika menjalankan MySQL via docker compose)

## Menjalankan Database (Docker Compose)
```bash
docker compose up -d
```

## Konfigurasi Environment
Project menyediakan file contoh:

- .env.example

- .env.test.example

### Buat file environment lokal dari contoh:

- cp .env.example .env
- cp .env.test.example .env.test

Lalu sesuaikan nilai jika perlu.

## Instalasi
```bash
npm install
```
## Menjalankan Aplikasi
``` bash
npm run start:dev
```
## Menjalankan E2E Test
```bash
npm run test:e2e
```
### E2E mencakup:

- /tasks ditolak tanpa token (401)

- /tasks ditolak dengan token invalid (401)

- Register user A → create task → list → update → get

- Register user B → tidak bisa akses task user A (404)

- Delete task oleh owner → get lagi (404)

- Login mengembalikan token (200)

## Dokumentasi API (Postman)
Jika repo menyediakan file:

- postman_collection.json

- postman_environment.json

Langkah:

1. Import collection & environment

2. Pilih environment yang sesuai

3. Jalankan POST /auth/register (gunakan email unik) untuk mendapatkan token

4. Jalankan endpoint protected (Users/Tasks) dengan Bearer {{accessToken}}

## Demo Video (Loom)
Rekam demo yang mencakup:

1. Menjalankan database + aplikasi

2. POST /auth/register → dapat token

3. GET /tasks tanpa token → 401

4. GET /tasks dengan token invalid → 401

5. CRUD task pakai token (create, list, update, delete)

6. GET /users/me dan PATCH /users/me

7. Jalankan npm run test:e2e dan menunjukkan hasil lulus

8. User lain coba akses task user berbeda → 404

Link: