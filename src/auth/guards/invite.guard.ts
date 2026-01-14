import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { UserRole } from '@prisma/client'

@Injectable()
export class InviteRoleGuard implements CanActivate {

    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.user; // Usuário logado
        const body = request.body; // Corpo da requisição
        
        // 1. Obtém os papéis
        const inviterRole: UserRole = user.role;
        const invitedRole: UserRole = body.role; // Papel que está sendo convidado (do body)

        // 2. Define as regras de permissão
        const permissions: { [key in UserRole]: UserRole[] } = {
            [UserRole.ADMIN]: [UserRole.COLLABORATOR, UserRole.OBSERVER, UserRole.ORGANIZER, UserRole.ADMIN,UserRole.STARTUP_MEMBER, UserRole.TECHNOLOGY_OFFICE],
            [UserRole.ORGANIZER]: [UserRole.COLLABORATOR, UserRole.OBSERVER, UserRole.TECHNOLOGY_OFFICE],
            [UserRole.OBSERVER]: [], // Não pode convidar ninguém
            [UserRole.COLLABORATOR]: [], // Não pode convidar ninguém
            [UserRole.TECHNOLOGY_OFFICE]: [], // Não pode convidar ninguém
            [UserRole.STARTUP_MEMBER]: [], // Não pode convidar ninguém
            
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