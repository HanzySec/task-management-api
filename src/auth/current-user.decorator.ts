import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export type CurrentUserType = { id: string; email: string };
type AuthRequest = Request & { user: CurrentUserType };

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): CurrentUserType => {
    const req = ctx.switchToHttp().getRequest<AuthRequest>();
    return req.user;
  },
);
