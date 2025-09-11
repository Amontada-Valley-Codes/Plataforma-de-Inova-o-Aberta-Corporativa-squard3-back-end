import { createParamDecorator, ExecutionContext } from '@nestjs/common';


export const GetUser = createParamDecorator(
  (data: unknown | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    if (data) {
      return request.user;
    }
    return request.user;
  },
);