import { Controller, Get } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { GetUser } from 'src/decorators/user.decorator';
import { DesafiosService } from 'src/desafios/desafios.service';
import { EmpresasService } from 'src/empresas/empresas.service';

@Controller('dashboard')
export class DashboardController {
    constructor(private readonly desafiosService: DesafiosService , private readonly empresasService:EmpresasService) { }

    @Get()
    async getDashboardMetrics(@GetUser() user: any) {
        const estatisticas = await this.desafiosService.getEstatisticasDesafios(user.corporacaoId);
        const empresa = await this.empresasService.pegarEmpresa(user.corporacaoId)
        return
        {
            desafios: estatisticas
            empresa: empresa
        }
    }
}
