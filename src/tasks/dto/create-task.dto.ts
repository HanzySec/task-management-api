import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { StatusTugas } from '../entities/task.entity';

export class CreateTaskDto {
  @IsString()
  @Length(2, 200)
  title: string;

  @IsOptional()
  @IsString()
  @Length(0, 2000)
  description?: string;

  @IsOptional()
  @IsEnum(StatusTugas)
  status?: StatusTugas;
}
