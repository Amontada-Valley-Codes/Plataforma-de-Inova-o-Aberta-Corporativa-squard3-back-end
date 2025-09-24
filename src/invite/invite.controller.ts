import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { InviteService } from './invite.service';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreateUserInviteDto } from './dto/invite.dto';
import { GetUser } from 'src/decorators/user.decorator';
import { jwtAuthGuard } from 'src/auth/jwt.guard';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('invite')
export class InviteController {
    constructor(private readonly inviteService: InviteService) { }

    @Post()
    @ApiOperation({ summary: "Cadastrar uma novo usuário por convite" })
    @ApiResponse({ status: 201, description: "Usuário cadastrado com sucesso" })
    @ApiResponse({ status: 400, description: "Dados inválidos" })
    @ApiBody({type: CreateUserInviteDto})
    async sendInvite(
        @Body() body: CreateUserInviteDto,
        @GetUser() user: any
    ) {
        return this.inviteService.generateInvite(body.email, body.role, user.corporacaoId);
    }
}