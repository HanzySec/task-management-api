import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import type { CurrentUserType } from '../auth/current-user.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { UpdateMeDto } from './dto/update-me.dto';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';

type MeResponse = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
};

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async me(@CurrentUser() user: CurrentUserType): Promise<MeResponse> {
    const u = await this.usersService.findById(user.id);
    return this.toMeResponse(u);
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() user: CurrentUserType,
    @Body() dto: UpdateMeDto,
  ): Promise<MeResponse> {
    const u = await this.usersService.updateMe(user.id, dto);
    return this.toMeResponse(u);
  }

  @Delete('me')
  removeMe(@CurrentUser() user: CurrentUserType): Promise<{ ok: true }> {
    return this.usersService.removeMe(user.id);
  }

  private toMeResponse(u: User): MeResponse {
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    };
  }
}
