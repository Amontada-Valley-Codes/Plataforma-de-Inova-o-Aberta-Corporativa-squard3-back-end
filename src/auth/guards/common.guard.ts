import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

@Injectable()
export class CommonGuard implements CanActivate {

    canActivate(context: ExecutionContext):boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.common;
        return user?.role === 'COMMON'
    }
}