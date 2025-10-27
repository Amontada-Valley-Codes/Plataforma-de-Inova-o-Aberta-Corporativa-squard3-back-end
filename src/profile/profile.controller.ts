import { Controller, Get, Body, Delete, HttpStatus, Put, UseGuards, Patch, HttpCode } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { GetUser } from 'src/decorators/user.decorator';
import { jwtAuthGuard } from 'src/auth/jwt.guard';
import { ChangePasswordDto } from './dto/change-password.dto';

@ApiBearerAuth() 
@UseGuards(jwtAuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Obter o perfil do usuário logado' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Perfil retornado com sucesso.'
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Não autorizado.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Perfil não encontrado.' })
  findOne(@GetUser() user: any) {
    return this.profileService.findOne(user.userId);
  }

  @Put()
  @ApiOperation({ summary: 'Atualizar o perfil do usuário logado' })
  @ApiBody({ type: UpdateProfileDto, description: 'Dados para atualização do perfil.' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Perfil atualizado com sucesso.'
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Não autorizado.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Requisição inválida (DTO mal formatado).' })
  update(@GetUser() user: any, @Body() updateProfileDto: UpdateProfileDto) {
    return this.profileService.update(user.userId, updateProfileDto);
  }

  @Patch('password')
  @ApiOperation({ summary: 'Altera a senha do usuário logado.' })
  @ApiBody({ type: ChangePasswordDto })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Senha alterada com sucesso. Não há conteúdo de resposta.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dados da requisição inválidos (e.g., senhas não coincidem, senha muito curta, ou senha atual incorreta).'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Não autorizado. Token de acesso inválido ou ausente, ou senha atual incorreta.'
  })
  async updatePassword(@GetUser() user: any,@Body() @Body() changePasswordDto: ChangePasswordDto,){
   await this.profileService.changePassword(user.userId, changePasswordDto); 
  }


  @Delete()
  @ApiOperation({ summary: 'Deletar o perfil do usuário logado' })
  @ApiResponse({ 
    status: HttpStatus.NO_CONTENT, 
    description: 'Perfil deletado com sucesso (retorno vazio).',
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Não autorizado.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Perfil não encontrado.' })
  remove(@GetUser() user: any) {
    return this.profileService.remove(user.userId);
  }
}