import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiResponse } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { RegisterUserDto } from './dto/register.dto';
import { Role } from '@prisma/client';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('login')
    @ApiBody({ type: LoginDto })
    @ApiResponse({ description: "Usuário logado com sucesso" })
    @ApiConflictResponse({ description: "Senha inválida" })
    async login(@Body() credentials: LoginDto): Promise<LoginResponseDto> {
        return this.authService.login(credentials)
    }

    @Post('register')
    @ApiBody({ type: RegisterUserDto })
    @ApiCreatedResponse({ description: "Usuário registrado com sucesso!" })
    @ApiConflictResponse({ description: "Email já em uso!" })
    async registerUser(@Body() userData: RegisterUserDto) {
        return this.authService.registerUser(userData)
    }
}