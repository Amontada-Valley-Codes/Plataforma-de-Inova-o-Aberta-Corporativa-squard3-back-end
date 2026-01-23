import { BadRequestException, Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { StartupsService } from './startups.service';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiParam, ApiQuery, ApiBody, ApiResponse, ApiConsumes } from '@nestjs/swagger';
import { MaturityStage, StartupStatus, UserRole } from '@prisma/client';

import { CreateStartupDto } from './dto/create-startup.dto';
import { UpdateStartupStatusDto } from './dto/update-startup-status.dto';

import { jwtAuthGuard } from '../auth/jwt.guard';
import { AdminGuard } from 'src/auth/guards/admin.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from './cloudinary.service';


@Controller('startups')
export class StartupsController {
  constructor(private readonly startupsService: StartupsService,private cloudinaryService: CloudinaryService) {}

  @Get()
  @ApiOperation({ summary: 'Lista startups com filtros. Por padrão, lista apenas as APROVADAS.' })
  @ApiQuery({ description: 'Filtra por tecnologia (busca parcial).', name: 'technologies', required: false })
  @ApiQuery({ description: 'Filtra por setor (área de expertise, busca parcial).', name: 'sector', required: false })
  @ApiQuery({ description: 'Filtra por problema resolvido (busca parcial).', name: 'problemsSolved', required: false })
  @ApiQuery({ 
    description: 'Filtra por estágio de maturidade.', 
    name: 'MaturityStage', 
    enum: MaturityStage, 
    required: false 
  })
  @ApiQuery({ 
    description: 'Filtra por status de aprovação. Se fornecido, sobrepõe o filtro padrão de APENAS APROVADAS.', 
    name: 'startupStatus', 
    enum: StartupStatus, 
    required: false 
  })
  @ApiResponse({ status: 200, description: 'Retorna a lista de startups encontradas.' })
  async findAll(
    @Query('technologies') technologies?: string,
    @Query('sector') sector?: string,
    @Query('problemsSolved') problemsSolved?: string,
    @Query('MaturityStage') MaturityStage?: MaturityStage,
    @Query('startupStatus') startupStatus?: StartupStatus, 
  ) {
    return this.startupsService.findAll({ technologies, sector, problemsSolved, MaturityStage, startupStatus });
  }

  @Get(':name')
  @ApiOperation({ summary: 'Busca startups pelo nome (busca parcial).' })
  @ApiParam({ description: 'O nome (ou parte do nome) da startup a ser buscada.', name: 'name', required: true })
  @ApiResponse({ status: 200, description: 'Retorna a lista de startups cujos nomes correspondem à busca.' })
  @ApiResponse({ status: 404, description: 'Nenhuma startup encontrada com o nome fornecido.' })
  async findName(@Param('name') name: string) {
    return this.startupsService.findByName(name);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('logo'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Submissão de uma nova startup. O status inicial é PENDING.' })
  @ApiBody({
    description: "Dados para a criação de uma nova Startup",
    schema: {
      type: "object",
      required: [
        "name",
        "contactEmail",
        "cnpj",
        "areaOfExpertise",
        "problemsSolved",
        "technologies",
        "maturityStage",
        "location",
        "founders",
        "pitch",
        "logo",
        "contactPhone"
      ],
      properties: {
        name: { type: "string", example: "Tech Inovadora S.A." },
        contactEmail: { type: "string", example: "contato@techinovadora.com" },
        contactPhone: { type: "string", example: "(88) 9 9999-9999" },
        cnpj: { type: "string", example: "00.000.000/0001-00", maxLength: 18 },
        areaOfExpertise: { type: "string", example: "Inteligência Artificial em Logística" },
        problemsSolved: { type: "string", example: "Otimização de rotas e redução de custos com IA." },
        technologies: { type: "string", example: "Python, AWS, Machine Learning" },
        maturityStage: {
          type: "string",
          enum: Object.values(MaturityStage),
          example: MaturityStage.OPERATION
        },
        location: { type: "string", example: "Rio de Janeiro - RJ" },
        founders: {
          type: "array",
          items: { type: "string" },
          example: ["João Silva", "Maria Souza"]
        },
        pitch: { type: "string", example: "Somos uma plataforma que revoluciona o monitoramento de ativos..." },
        links: {
          type: "array",
          items: { type: "string" },
          example: ["https://www.startup.com", "https://linkedin.com/startup"]
        },
        logo: { type: "string", format: "binary", description: "Máximo de 1 imagen" },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Startup e usuário membro criado com sucesso.' })
  @ApiResponse({ status: 409, description: 'Conflito: CNPJ ou Email já cadastrado.' })
  async createStartup(@Body() data: any, @UploadedFile() file: any,) {
    if (!file) {
      throw new BadRequestException("Uma imagem precisa ser enviada")
    }

    const imageUrl = await this.cloudinaryService.uploadImage(file.buffer)

    return this.startupsService.create({
            ...data,
            logo: imageUrl
        });
  }

  @Patch(':id/status')
  @UseGuards(jwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Atualiza o status de aprovação/desativação de uma startup.',
    description: 'Requer autenticação JWT e role de **ADMIN**. Ao aprovar, o role dos usuários vinculados é confirmado como STARTUP_MEMBER. Se o status for REJECTED ou DISABLED, o campo "reason" é obrigatório.'
  })
  @ApiParam({ name: 'id', description: 'O ID (UUID) da startup a ser atualizada.', required: true })
  @ApiBody({ type: UpdateStartupStatusDto, description: 'O novo status e a razão, se aplicável.' })
  @ApiResponse({ status: 200, description: 'Status e role do usuário atualizados com sucesso.' })
  @ApiResponse({ status: 401, description: 'Não autorizado (Token inválido ou ausente).' })
  @ApiResponse({ status: 403, description: 'Proibido (Usuário não é ADMIN).' })
  @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
  async updateStatus(
    @Param('id') startupId: string,
    @Body() updateDto: UpdateStartupStatusDto,
  ) {
    const { status, reason } = updateDto;

    return this.startupsService.updateStatus(
      startupId,
      status,
      reason,
    );
  }
}