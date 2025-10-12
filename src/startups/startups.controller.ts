import { Controller, Get, Param, Query } from '@nestjs/common';
import { StartupsService } from './startups.service';
import { ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { MaturityStage } from '@prisma/client';

@Controller('startups')
export class StartupsController {
  constructor(private readonly startupsService: StartupsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista todas as startups com filtros opcionais' })
  @ApiQuery({ description: 'Filtra startups por tecnologia', name: 'technologies', required: false })
  @ApiQuery({ description: 'Filtra startups por setor', name: 'sector', required: false })
  @ApiQuery({ description: 'Filtra startups por problema', name: 'problemsSolved', required: false })
  @ApiQuery({ description: 'Filtra startups por estagio de maturidade', name: 'MaturityStage', enum:MaturityStage, required: false })
  async findAll(
    @Query('technologies') technologies?: string,
    @Query('sector') sector?: string,
    @Query('problemsSolved') problemsSolved?: string,
    @Query('MaturityStage') MaturityStage?: MaturityStage,
  ) {
    return this.startupsService.findAll({ technologies, sector, problemsSolved, MaturityStage });
  }

  @Get(':name')
  @ApiOperation({ summary: 'Busca uma startup pelo nome' })
  @ApiParam({ description: 'O nome da startup a ser buscada', name: 'name', required: true })
  async findName(@Param('name') name: string) {
    return this.startupsService.findByName(name);
  }
}