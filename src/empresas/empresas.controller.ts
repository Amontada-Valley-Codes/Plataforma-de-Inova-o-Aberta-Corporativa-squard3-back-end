import { Body, Controller, Post } from '@nestjs/common';
import { EmpresasService } from './empresas.service';
import { CreateEmpresasDto } from './dto/create-empresas.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiBearerAuth()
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
}
