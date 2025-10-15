import { Controller, Post, Body, UseGuards, Get, BadRequestException, Query } from '@nestjs/common';
import { InviteService } from './invite.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { CreateUserInviteDto } from './dto/invite.dto';
import { GetUser } from '../decorators/user.decorator';
import { jwtAuthGuard } from '../auth/jwt.guard';
import { InviteRoleGuard } from '../auth/guards/invite.guard';
import { InviteValidationResponse } from './dto/inviteReponse.dto';
import { Public } from 'src/decorators/public.decorator';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('invite')
export class InviteController {
    constructor(private readonly inviteService: InviteService) { }

    @UseGuards(InviteRoleGuard)
    @Post()
    @ApiOperation({ summary: "Cadastrar um novo usuário por convite" })
    @ApiResponse({ status: 201, description: "Usuário cadastrado com sucesso" })
    @ApiResponse({ status: 400, description: "Dados inválidos" })
    @ApiBody({ type: CreateUserInviteDto })
    async sendInvite(
        @Body() body: CreateUserInviteDto,
        @GetUser() user: any
    ) {
        return this.inviteService.generateInvite(body.email, body.role, user.corporationId);
    }

    @Public()
    @Get('validate')
    @ApiOperation({ 
        summary: 'Valida um token de convite de registro',
        description: 'Verifica se o token JWT de convite existe, é válido e não está expirado.'
    })
    @ApiQuery({
        name: 'token',
        required: true,
        type: String,
        description: 'O token JWT recebido no link de convite por e-mail.'
    })
    @ApiResponse({
        status: 200,
        description: 'Token válido. Retorna o payload do convite (e-mail, role, corporationId).'
    })
    @ApiResponse({
        status: 400,
        description: 'Requisição inválida (Token não fornecido, inválido ou expirado).'
    })
    async validateToken(@Query('token') token: string): Promise<InviteValidationResponse> {
        if (!token) {
            throw new BadRequestException('Token de convite não fornecido.');
        }

        const payload = await this.inviteService.validateInviteToken(token);

        return {
            isValid: true,
            email: payload.email,
            role: payload.role,
            corporationId: payload.corporationId,
        };
    }
}