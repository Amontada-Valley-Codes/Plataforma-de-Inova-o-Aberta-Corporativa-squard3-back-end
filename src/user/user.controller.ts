import { Controller, Delete, Get, Param, UnauthorizedException, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { GetUser } from 'src/decorators/user.decorator';
import { UserRole } from '@prisma/client';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { jwtAuthGuard } from 'src/auth/jwt.guard';
import { AdminGuard } from 'src/auth/guards/admin.guard';
import { OrganizerGuard } from 'src/auth/guards/organizer.guard';
import { AdminOrOrganizerGuard } from 'src/auth/guards/adminOrOrganizer.guard';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('user')
export class UserController {
    constructor(private readonly userSevice: UserService) {}

    @Get()
    @UseGuards(AdminOrOrganizerGuard)
    @ApiOperation({
        summary: "Listar todos os usuários", 
        description: "Permite que o Admin posso ver todos os usuários enquanto o Gestor ver todos da sua empresa"
    })
    @ApiResponse({status: 200, description: "Lista de usuários retornada com sucesso"})
    @ApiResponse({status: 401, description: "Usuário não autorizado"})
    async findAllUser(@GetUser() user: any) {
        if(user.role == UserRole.ADMIN) {
            return await this.userSevice.getAllUser()
        } else if(user.role == UserRole.ORGANIZER) {
            return await this.userSevice.getAllUserByCorporation(user.corporationId)
        } else {
            throw new UnauthorizedException('Usuário sem permissão')
        }
    }

    @Get(':id')
    @UseGuards(AdminOrOrganizerGuard)
    @ApiOperation({
        summary: "Listar usuário pelo Id",
        description: "Permite mostra um usuário pelo Id"
    })
    @ApiResponse({status: 200, description: "Usuário retornado com sucesso"})
    @ApiResponse({status: 404, description: "Usuário não encontrado"})
    async findUserById(@Param('id') id: string) {
        return await this.userSevice.getUserById(id)
    }

    @Delete(':id')
    @UseGuards(AdminOrOrganizerGuard)
    @ApiOperation({
        summary: "Deleta um usuário",
        description: "Permite deleta um usuário pelo Id"
    })
    @ApiResponse({status: 200, description: "Usuário deletado com sucesso"})
    @ApiResponse({status: 404, description: "Usuário não encontrado"})
    async removeUser(@Param('id') id: string) {
        return await this.userSevice.deleteUser(id)
    }
}
