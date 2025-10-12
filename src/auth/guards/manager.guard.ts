import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

@Injectable()
export class ManagerGuard implements CanActivate {

    canActivate(context: ExecutionContext):boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.manager;
        return user?.role === 'MANAGER'
    }
}