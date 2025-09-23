import { Controller, Get, Post, Body, Patch, Param, Delete, Put } from '@nestjs/common';
import { DesafiosService } from './desafios.service';
import { CreateDesafioDto } from './dto/create-desafio.dto';
import { UpdateDesafioDto } from './dto/update-desafio.dto';

@Controller('desafios')
export class DesafiosController {
  constructor(private readonly desafiosService: DesafiosService) {}

  @Post()
  create(@Body() dto: CreateDesafioDto) {
    return this.desafiosService.create(dto);
  }

  @Get('empresa/:corporacaoId')
  findAll(@Param('corporacaoId') corporacaoId: string) {
    return this.desafiosService.findAllByEnterprise(corporacaoId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.desafiosService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDesafioDto) {
    return this.desafiosService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.desafiosService.remove(id);
  }
}
