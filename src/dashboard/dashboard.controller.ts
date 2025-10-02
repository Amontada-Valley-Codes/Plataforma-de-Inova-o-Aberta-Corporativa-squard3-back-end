import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetUser } from '../decorators/user.decorator';
import { DesafiosService } from '../desafios/desafios.service';
import { EmpresasService } from '../empresas/empresas.service';
import { jwtAuthGuard } from 'src/auth/jwt.guard';


@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
    constructor(private readonly desafiosService: DesafiosService , private readonly empresasService:EmpresasService) { }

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
        const estatisticas = await this.desafiosService.getEstatisticasDesafios(user.corporacaoId);
        const empresa = await this.empresasService.pegarEmpresa(user.corporacaoId)
        return {
            desafios: estatisticas,
            empresa: empresa
        }
    }
}