import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

@Injectable()
export class EvaluatorGuard implements CanActivate {

    canActivate(context: ExecutionContext):boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.evaluator;
        return user?.role === 'EVALUATOR'
    }
}