import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { CreateEnterpriseDto } from './dto/create-enterprise.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetUser } from '../decorators/user.decorator';
import { jwtAuthGuard } from '../auth/jwt.guard';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('enterprise')
export class EnterpriseController {
    constructor(private readonly enterpriseService: EnterpriseService) {}

    @Post()
    @ApiOperation({summary: "Cadastrar uma nova empresa"})
    @ApiResponse({status: 201, description: "Empresa cadastrada com sucesso"})
    @ApiResponse({status: 400, description: "Dados inválidos"})
    async registrarEmpresa(@Body() data: CreateEnterpriseDto) {
        return this.enterpriseService.cadastrarEnterprise(data)
    }

    @Get()
    @ApiOperation({summary: "Listar a empresa do usuário"})
    @ApiResponse({status: 201, description: "Empresa encontrada com sucesso"})
    @ApiResponse({status: 400, description: "Dados inválidos"})
    async listarEmpresa(@GetUser() user: any) {
        return this.enterpriseService.pegarEmpresa(user.corporationId)
    }
}
