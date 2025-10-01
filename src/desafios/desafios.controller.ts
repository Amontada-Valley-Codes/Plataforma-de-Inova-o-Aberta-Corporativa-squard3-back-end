import { Controller, Get, Post, Body, Patch, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { DesafiosService } from './desafios.service';
import { CreateDesafioDto } from './dto/create-desafio.dto';
import { UpdateDesafioDto } from './dto/update-desafio.dto';
import { GetUser } from 'src/decorators/user.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';
import { jwtAuthGuard } from 'src/auth/jwt.guard';
import { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';
@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('desafios')
export class DesafiosController {
  constructor(private readonly desafiosService: DesafiosService) {}

  @Post()
  create(@Body() dto: CreateDesafioDto, @GetUser() user:any) {
    return this.desafiosService.create(dto,user.corporacaoId);
  }

  @Get()
  findAllByEnterprise(@GetUser() user: any) {
    return this.desafiosService.findAllByEnterprise(user.corporacaoId);
  }

  @Get('publicos')
  findAllPublics() {
    return this.desafiosService.findAllPublics()
  }

  @Get(':id')
  findOne(@Param('id') id: string, @GetUser() user: any) {
    return this.desafiosService.findOne(id,false, user.corporacaoId);
  }

  @Get(':id/detalhes')
  findOneWithDetails(@Param('id') id: string, @GetUser() user: any) {
    return this.desafiosService.findOne(id, true, user.corporacaoId)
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
