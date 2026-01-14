import { BadRequestException, Body, ClassSerializerInterceptor, Controller, Delete, Get, Param, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { CreateEnterpriseDto } from './dto/create-enterprise.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetUser } from '../decorators/user.decorator';
import { jwtAuthGuard } from '../auth/jwt.guard';
import { CloudinaryService } from './cloudinary.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { plainToInstance } from 'class-transformer';
import { EnterpriseResponseDto } from './dto/enterprise-response.dto';
import { AdminGuard } from 'src/auth/guards/admin.guard';
import { AdminOrOrganizerGuard } from 'src/auth/guards/adminOrOrganizer.guard';
@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('enterprise')
@UseInterceptors(ClassSerializerInterceptor)
export class EnterpriseController {
    constructor(
        private readonly enterpriseService: EnterpriseService,
        private cloudinaryService: CloudinaryService
    ) { }

    @Post()
    @UseInterceptors(FileInterceptor('logo'))
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: "Cadastrar uma nova empresa" })
    @ApiBody({
        description: "Formulários com os dados da empresa",
        schema: {
            type: "object",
            required: ["cnpj", "legalName", "logo", "mainAddress", "sector", "size"],
            properties: {
                cnpj: { type: "string", example: "40.950.838/0002-41" },
                legalName: { type: "string", example: "Amontada Valley Tecnologia e Empreededorismo" },
                tradingName: { type: "string", example: "Amontada Valley" },
                foundationDate: { type: "string", format: "date", example: "2022-04-07" },
                logo: { type: "string", format: "binary", description: "Máximo de 1 imagen" },
                mainAddress: { type: "string", example: "Rua Jose Maria de Queiroz, 181, Centro, Amontada, CE" },
                mainPhone: { type: "string", example: "+55 (88) 98165-3871" },
                generalEmail: { type: "string", example: "amontadavalleytech@gmail.com" },
                website: { type: "string", example: "https://www.amontadavalley.com.br" },
                sector: { type: "string", example: "tecnologia" },
                size: { type: "string", example: "pequeno" },
            }
        }
    })
    @ApiResponse({ status: 201, description: "Empresa cadastrada com sucesso" })
    @ApiResponse({ status: 400, description: "Dados inválidos" })
    async registrarEmpresa(
        @Body() data: any,
        @UploadedFile() file: any,
    ) {
        if (!file) {
            throw new BadRequestException("Uma imagem precisa ser enviada")
        }

        const imageUrl = await this.cloudinaryService.uploadImage(file.buffer)

        const foundationDate = data.foundationDate || undefined

        const enterprise = await this.enterpriseService.cadastrarEnterprise({
            ...data,
            foundationDate,
            logo: [imageUrl]
        })

        return plainToInstance(EnterpriseResponseDto, enterprise, {
            excludeExtraneousValues: true,
        })

    }


    @Get()
    @ApiOperation({ summary: "Listar a empresa do usuário" })
    @ApiResponse({ status: 201, description: "Empresa encontrada com sucesso" })
    @ApiResponse({ status: 400, description: "Dados inválidos" })
    async listarEmpresa(@GetUser() user: any) {
        const enterprise = await this.enterpriseService.pegarEmpresa(user.corporationId)

        return plainToInstance(EnterpriseResponseDto, enterprise, {
            excludeExtraneousValues: true
        })
    }

    @Get('all')
    @UseGuards(AdminGuard)
    @ApiOperation({ summary: "Listar todas as empresas" })
    @ApiResponse({ status: 201, description: "Empresas encontradas com sucesso" })
    @ApiResponse({ status: 400, description: "Dados inválidos" })
    async listarTodasAsEmpresas() {
        return this.enterpriseService.getAllEnterprise()
    }

    @Delete(':id')
    @UseGuards(AdminOrOrganizerGuard)
    async removeEnterprise(@Param('id') id: string) {
        const enterprise = this.enterpriseService.deleteEnterprise(id)

        return plainToInstance(EnterpriseResponseDto, enterprise, {
            exposeDefaultValues: true
        })
    }
}
