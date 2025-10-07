import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Role } from '@prisma/client'

@Injectable()
export class InviteRoleGuard implements CanActivate {

    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.user; // Usuário logado
        const body = request.body; // Corpo da requisição
        
        // 1. Obtém os papéis
        const inviterRole: Role = user.role;
        const invitedRole: Role = body.role; // Papel que está sendo convidado (do body)

        // 2. Define as regras de permissão
        const permissions: { [key in Role]: Role[] } = {
            [Role.ADMIN]: [Role.COMUM, Role.AVALIADOR, Role.GESTOR, Role.ADMIN],
            [Role.GESTOR]: [Role.COMUM, Role.AVALIADOR],
            [Role.AVALIADOR]: [], // Não pode convidar ninguém
            [Role.COMUM]: [], // Não pode convidar ninguém
            [Role.MEMBRO_STARTUP]: [], // Não pode convidar ninguém
            
        };

        // 3. Verifica se o papel convidado está na lista de permissões do papel logado
        const allowedRoles = permissions[inviterRole];
        
        if (!allowedRoles || allowedRoles.length === 0) {
            // Se o papel do logado não tem permissão para convidar ninguém
            throw new ForbiddenException(`Usuário com papel ${inviterRole} não tem permissão para enviar convites.`);
        }
        
        const isPermitted = allowedRoles.includes(invitedRole);

        if (!isPermitted) {
            // Se o papel que ele está tentando convidar não está na lista permitida
            throw new ForbiddenException(`Usuário com papel ${inviterRole} não pode convidar um ${invitedRole}.`);
        }

        // Permissão concedida
        return true;
    }
}