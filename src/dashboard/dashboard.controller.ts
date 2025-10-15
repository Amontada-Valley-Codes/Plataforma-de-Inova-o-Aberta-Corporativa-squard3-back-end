import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetUser } from '../decorators/user.decorator';
import { ChallengesService } from '../challenges/challenges.service';
import { EnterpriseService } from '../enterprise/enterprise.service';
import { jwtAuthGuard } from '../auth/jwt.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { StartupsService } from '../startups/startups.service';
import { UserService } from '../user/user.service';


@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
    constructor(
        private readonly challengesService: ChallengesService,
        private readonly enterpriseService: EnterpriseService,
        private readonly startupService: StartupsService,
        private readonly userService: UserService
    ) { }

    @Get()
    @ApiOperation({
        summary: 'Obter métricas do Dashboard do Gestor',
        description: 'Retorna as principais métricas e o funil de inovação, limitadas à corporação do usuário logado (Requisito 01/02).',
    })
    @ApiOkResponse({
        description: 'Métricas de sucesso da corporação.',
    })
    @ApiResponse({ status: 401, description: 'Não autorizado. Token JWT ausente ou inválido.' })
    @ApiResponse({ status: 403, description: 'Acesso negado. Usuário não tem o nível (Role) de acesso necessário.' })
    async getDashboardMetrics(@GetUser() user: any) {
        const estatisticas = await this.challengesService.getEstatisticasChallenges(user.corporationId);
        const empresa = await this.enterpriseService.pegarEmpresa(user.corporationId)
        return {
            challenges: estatisticas,
            empresa: empresa
        }
    }
    @Get('admin')
    @UseGuards(AdminGuard)
    @ApiOperation({
        summary: 'Obter métricas do Dashboard Global do Administrador',
        description: 'Retorna métricas consolidadas (Startups, Corporações, Usuários) de todo o sistema. (Role: ADMIN).',
    })
    @ApiOkResponse({ description: 'Métricas de sucesso de todo o sistema.' })
    @ApiResponse({ status: 403, description: 'Acesso negado. Usuário não é ADMIN.' })
    async getAdminDashboardMetrics() {
        const [
            totalStartups,
            startupsByArea,
            totalCorporations,
            totalManagers,
        ] = await Promise.all([
            this.startupService.countTotalStartups(),
            this.startupService.countStartupsByArea(),
            this.enterpriseService.countTotalCorporations(),
            this.userService.countCOMUN(),
        ]);

        return {
            totalStartups,
            startupsByArea,
            totalCorporations,
            totalManagers,
        };
    }
}