import { Controller, Get } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { GetUser } from 'src/decorators/user.decorator';
import { DesafiosService } from 'src/desafios/desafios.service';

@Controller('dashboard')
export class DashboardController {
    constructor(private readonly desafiosService: DesafiosService) { }

    @Get()
    async getDashboardMetrics(@GetUser() user: any) {
        const estatisticas = await this.desafiosService.getEstatisticasDesafios(user.corporacaoId);
        return
        {
            desafios: estatisticas
        }
    }
}
