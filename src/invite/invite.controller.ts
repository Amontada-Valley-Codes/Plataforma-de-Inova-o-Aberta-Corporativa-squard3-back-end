import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { InviteService } from './invite.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreateUserInviteDto } from './dto/invite.dto';
import { GetUser } from '../decorators/user.decorator';
import { jwtAuthGuard } from '../auth/jwt.guard';
import { InviteRoleGuard } from '../auth/guards/invite.guard';
import { IsEmail } from 'class-validator';
import { UserRole } from '@prisma/client';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard, InviteRoleGuard)
@Controller('invite')
export class InviteController {
    constructor(private readonly inviteService: InviteService) { }

    @Post()
    @ApiOperation({ summary: "Cadastrar um novo usuário por convite" })
    @ApiResponse({ status: 201, description: "Usuário cadastrado com sucesso" })
    @ApiResponse({ status: 400, description: "Dados inválidos" })
    @ApiBody({type: CreateUserInviteDto})
    async sendInvite(
        @Body() body: CreateUserInviteDto,
        @GetUser() user: any
    ) {
        return this.inviteService.generateInvite(body.email, body.role, user.corporationId);
    }
}