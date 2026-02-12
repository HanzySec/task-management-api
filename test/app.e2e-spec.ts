import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'http';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';

type AuthResponse = {
  accessToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    updatedAt: string;
  };
};

type TaskResponse = {
  id: string;
  title: string;
  description: string | null;
  status: 'TODO' | 'DIPROSES' | 'SELESAI';
  ownerId: string;
  createdAt: string;
  updatedAt: string;
};

describe('E2E', () => {
  let app: INestApplication;
  let server: Server;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );

    await app.init();
    server = app.getHttpServer() as Server;

    dataSource = app.get(DataSource);
    await dataSource.synchronize(true);
  });

  afterAll(async () => {
    await app.close();
  });

  it('menolak akses tasks tanpa token', async () => {
    await request(server).get('/tasks').expect(401);
  });

  it('menolak akses tasks dengan token tidak valid', async () => {
    await request(server)
      .get('/tasks')
      .set('Authorization', 'Bearer invalid.token.here')
      .expect(401);
  });

  it('register -> login -> CRUD task (terikat pemilik) berjalan', async () => {
    const emailA = `a_${Date.now()}@mail.com`;
    const emailB = `b_${Date.now()}@mail.com`;

    const regARes = await request(server)
      .post('/auth/register')
      .send({ name: 'User A', email: emailA, password: 'password123' })
      .expect(201);

    const regA = regARes.body as unknown as AuthResponse;
    const tokenA = regA.accessToken;

    const createdRes = await request(server)
      .post('/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Tugas A', description: 'Deskripsi' })
      .expect(201);

    const created = createdRes.body as unknown as TaskResponse;
    const taskId = created.id;

    expect(created.ownerId).toBe(regA.user.id);

    const listARes = await request(server)
      .get('/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);

    const listA = listARes.body as unknown as TaskResponse[];
    expect(Array.isArray(listA)).toBe(true);
    expect(listA.length).toBe(1);

    await request(server)
      .patch(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'SELESAI' })
      .expect(200);

    await request(server)
      .get(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);

    const regBRes = await request(server)
      .post('/auth/register')
      .send({ name: 'User B', email: emailB, password: 'password123' })
      .expect(201);

    const regB = regBRes.body as unknown as AuthResponse;
    const tokenB = regB.accessToken;

    await request(server)
      .get(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(404);

    await request(server)
      .delete(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);

    await request(server)
      .get(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(404);
  });

  it('login mengembalikan token', async () => {
    const email = `c_${Date.now()}@mail.com`;

    await request(server)
      .post('/auth/register')
      .send({ name: 'User C', email, password: 'password123' })
      .expect(201);

    const loginRes = await request(server)
      .post('/auth/login')
      .send({ email, password: 'password123' })
      .expect(200);

    const login = loginRes.body as unknown as AuthResponse;
    expect(typeof login.accessToken).toBe('string');
  });
});
