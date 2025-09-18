import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { EmpresasService } from './empresas.service';
import { CreateEmpresasDto } from './dto/create-empresas.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetUser } from 'src/decorators/user.decorator';
import { jwtAuthGuard } from 'src/auth/jwt.guard';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('empresas')
export class EmpresasController {
    constructor(private readonly empresasService: EmpresasService) {}

    @Post()
    @ApiOperation({summary: "Cadastrar uma nova empresa"})
    @ApiResponse({status: 201, description: "Empresa cadastrada com sucesso"})
    @ApiResponse({status: 400, description: "Dados inválidos"})
    async registrarEmpresa(@Body() data: CreateEmpresasDto) {
        return this.empresasService.cadastrarEmpresas(data)
    }

    @Get()
    @ApiOperation({summary: "Listar a empresa do usuário"})
    @ApiResponse({status: 201, description: "Empresa encontrada com sucesso"})
    @ApiResponse({status: 400, description: "Dados inválidos"})
    async listarEmpresa(@GetUser() user: any) {
        console.log(user)
        return this.empresasService.pegarEmpresa(user.corporacaoId)
    }
}
