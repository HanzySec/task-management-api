# Backend Challenge (NestJS + TypeScript)

REST API sederhana menggunakan NestJS + TypeScript dengan:
- Persistensi ke MySQL (SQL) menggunakan TypeORM
- Autentikasi JWT (register & login)
- Minimal 2 operasi CRUD yang saling berelasi: Users ↔ Tasks
- Endpoint tasks dan users/me terlindungi JWT
- E2E test untuk validasi alur token + akses endpoint protected
- Dokumentasi API via Postman Collection + Environment

## Arsitektur / Pattern
Menggunakan pendekatan modular per domain (Auth, Users, Tasks):
- Users: domain pengguna (profil dan relasi owner ke task)
- Auth: register/login dan validasi JWT via Passport Strategy
- Tasks: CRUD task yang terikat pada pemilik (ownerId), aman dari akses lintas pengguna

Alasan:
- Memisahkan tanggung jawab per domain agar kode mudah dirawat dan scalable
- Dependensi antar modul jelas (Auth bergantung ke Users untuk validasi user)
- Standar NestJS yang umum dipakai di industri

## Fitur
### Health
- GET /health → status aplikasi

### Auth
- POST /auth/register → buat user + kembalikan accessToken
- POST /auth/login → kembalikan accessToken

### Users (JWT)
- GET /users/me
- PATCH /users/me
- DELETE /users/me

### Tasks (JWT, terikat pemilik)
- POST /tasks
- GET /tasks
- GET /tasks/:id
- PATCH /tasks/:id
- DELETE /tasks/:id

Semua endpoint tasks hanya dapat mengakses data milik user yang sedang login.

## Prasyarat
- Node.js + npm
- Docker Desktop (untuk MySQL via docker compose)

## Menjalankan Database
```bash
docker compose up -d
```

## Konfigurasi Environment

Project menyediakan file contoh:

- .env.example

- .env.test.example

Buat file environment lokal dari contoh:

-cp .env.example .env

-cp .env.test.example .env.test

Lalu sesuaikan nilai jika perlu (default sudah cocok dengan docker compose).

## Instalasi
```bash
npm install
```

## Menjalankan Aplikasi
```bash
npm run start:dev
```
Catatan:

CORS diaktifkan agar API bisa dites dari browser / frontend sederhana saat demo.

## Menjalankan E2E Test

E2E menggunakan database test (.env.test):
```bash
npm run test:e2e
```
## Dokumentasi API (Postman)

File yang disediakan:

- postman_collection.json

- postman_environment.json

Langkah:

1. Import postman_collection.json

2. Import postman_environment.json

3. Pilih environment Local - Backend Challenge

4. Jalankan POST /auth/register (email dibuat unik otomatis dan token disimpan ke environment)

5. Jalankan endpoint protected (Users/Tasks) dengan Bearer {{accessToken}}



## Demo Video (Loom)

Rekam demo yang mencakup:

1. Menjalankan database + aplikasi

2. POST /auth/register dan dapat token

3. Akses GET /tasks tanpa token (ditolak)

4. Akses POST /tasks pakai token (berhasil)

5. Update dan delete task

6. GET /users/me dan PATCH /users/me

7. Jalankan npm run test:e2e dan menunjukkan hasil lulus

Link: 