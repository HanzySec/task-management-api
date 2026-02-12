import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async create(input: { name: string; email: string; passwordHash: string }) {
    const email = input.email.trim().toLowerCase();

    const exists = await this.usersRepo.findOne({ where: { email } });
    if (exists) throw new ConflictException('Email sudah digunakan');

    const user = this.usersRepo.create({ ...input, email });
    return this.usersRepo.save(user);
  }

  async findByEmail(email: string) {
    return this.usersRepo.findOne({
      where: { email: email.trim().toLowerCase() },
    });
  }

  // KHUSUS LOGIN: include passwordHash walau select:false
  async findByEmailWithPassword(email: string) {
    const normalized = email.trim().toLowerCase();
    return this.usersRepo
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: normalized })
      .getOne();
  }

  async findById(id: string) {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan');
    return user;
  }

  async updateMe(id: string, input: { name?: string; email?: string }) {
    const user = await this.findById(id);

    if (input.email) {
      const email = input.email.trim().toLowerCase();
      if (email !== user.email) {
        const exists = await this.usersRepo.findOne({ where: { email } });
        if (exists) throw new ConflictException('Email sudah digunakan');
        user.email = email;
      }
    }

    if (input.name) user.name = input.name.trim();

    return this.usersRepo.save(user);
  }

    async removeMe(id: string): Promise<{ ok: true }> {
    const user = await this.findById(id);
    await this.usersRepo.remove(user);
    return { ok: true };
  }
}
