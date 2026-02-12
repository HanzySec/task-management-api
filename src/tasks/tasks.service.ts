import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { StatusTugas, Task } from './entities/task.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepo: Repository<Task>,
  ) {}

  async create(ownerId: string, dto: CreateTaskDto): Promise<Task> {
    const task = this.tasksRepo.create({
      title: dto.title.trim(),
      description: dto.description?.trim() ?? null,
      status: dto.status ?? StatusTugas.TODO,
      ownerId,
    });
    return this.tasksRepo.save(task);
  }

  async findAll(ownerId: string): Promise<Task[]> {
    return this.tasksRepo.find({
      where: { ownerId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(ownerId: string, id: string): Promise<Task> {
    const task = await this.tasksRepo.findOneBy({ id, ownerId });
    if (!task) throw new NotFoundException('Tugas tidak ditemukan');
    return task;
  }

  async update(ownerId: string, id: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(ownerId, id);

    if (dto.title !== undefined) task.title = dto.title.trim();
    if (dto.description !== undefined)
      task.description = dto.description?.trim() ?? null;
    if (dto.status !== undefined) task.status = dto.status;

    return this.tasksRepo.save(task);
  }

  async remove(ownerId: string, id: string): Promise<{ ok: true }> {
    const res = await this.tasksRepo.delete({ id, ownerId });
    if (!res.affected) throw new NotFoundException('Tugas tidak ditemukan');
    return { ok: true };
  }
}
