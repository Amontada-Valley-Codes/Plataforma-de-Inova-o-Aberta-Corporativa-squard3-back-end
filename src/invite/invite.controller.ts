import { Controller, Post, Body, UseGuards, Get, BadRequestException, Query } from '@nestjs/common';
import { InviteService } from './invite.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { CreateUserInviteByEmailDto, CreateUserInviteByWhatsappDto } from './dto/invite.dto';
import { GetUser } from '../decorators/user.decorator';
import { jwtAuthGuard } from '../auth/jwt.guard';
import { InviteRoleGuard } from '../auth/guards/invite.guard';
import { InviteValidationByEmailResponse, InviteValidationByWhatsappResponse } from './dto/inviteReponse.dto';
import { Public } from 'src/decorators/public.decorator';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('invite')
export class InviteController {
    constructor(private readonly inviteService: InviteService) { }

    @UseGuards(InviteRoleGuard)
    @Post("email")
    @ApiOperation({ summary: "Convidar um novo usuário por email" })
    @ApiResponse({ status: 201, description: "Convite enviado sucesso" })
    @ApiResponse({ status: 400, description: "Dados inválidos" })
    @ApiBody({ type: CreateUserInviteByEmailDto })
    async sendInvitefromEmail(
        @Body() body: CreateUserInviteByEmailDto,
        @GetUser() user: any
    ) {
        return this.inviteService.generateInviteByEmail(body.email, body.role, user.corporationId);
    }  


    @UseGuards(InviteRoleGuard)
    @Post('whatsapp')
    @ApiOperation({ summary: "Mensagem do convite por whatsapp" })
    @ApiResponse({ status: 201, description: "Mensagem do convite com sucesso" })
    @ApiResponse({ status: 400, description: "Dados inválidos" })
    @ApiBody({ type: CreateUserInviteByWhatsappDto })
    async sendInviteFromWhatsapp(
        @Body() body: CreateUserInviteByWhatsappDto,
        @GetUser() user: any
    ) {
        const message = await this.inviteService.generateMessageInvite(body.role, user.corporationId);

        return { 
            message: "Convite gerado com sucesso", 
            inviteText: message 
        };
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
    async validateToken(@Query('token') token: string): Promise<InviteValidationByEmailResponse | InviteValidationByWhatsappResponse>{
        if (!token) {
            throw new BadRequestException('Token de convite não fornecido.');
        }

        const payload = await this.inviteService.validateInviteToken(token);
        if(payload.email){
            return {
                isValid: true,
                email: payload.email,
                role: payload.role,
                corporationId: payload.corporationId,
            };
        }else{
            return {
                isValid: true,
                role: payload.role,
                corporationId: payload.corporationId,
            };
        }
    }
}