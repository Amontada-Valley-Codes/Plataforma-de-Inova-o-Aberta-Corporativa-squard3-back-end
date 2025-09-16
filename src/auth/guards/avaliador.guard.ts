import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

@Injectable()
export class UserGuard implements CanActivate {

    canActivate(context: ExecutionContext):boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.avaliador;
        return user?.role === 'AVALIADOR'
    }
}