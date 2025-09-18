import { Controller, Get, Param, Query } from '@nestjs/common';
import { StartupsService } from './startups.service';
import { ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { Estagio } from '@prisma/client';

@Controller('startups')
export class StartupsController {
  constructor(private readonly startupsService: StartupsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista todas as startups com filtros opcionais' })
  @ApiQuery({ description: 'Filtra startups por tecnologia', name: 'tecnologia', required: false })
  @ApiQuery({ description: 'Filtra startups por setor', name: 'setor', required: false })
  @ApiQuery({ description: 'Filtra startups por problema', name: 'problema', required: false })
  @ApiQuery({ description: 'Filtra startups por estagio de maturidade', name: 'estagio', enum:Estagio, required: false })
  async findAll(
    @Query('tecnologia') tecnologia?: string,
    @Query('setor') setor?: string,
    @Query('problema') problema?: string,
    @Query('estagio') estagio?: Estagio,
  ) {
    return this.startupsService.findAll({ tecnologia, setor, problema, estagio });
  }

  @Get(':name')
  @ApiOperation({ summary: 'Busca uma startup pelo nome' })
  @ApiParam({ description: 'O nome da startup a ser buscada', name: 'name', required: true })
  async findName(@Param('name') name: string) {
    return this.startupsService.findByName(name);
  }
}