import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt'
import { LoginDto } from './dto/login.dto';
import { UserRole } from '@prisma/client';
import { RegisterUserDto } from './dto/register.dto';
import { JwtPayload } from 'jsonwebtoken';


@Injectable()
export class AuthService {
    constructor(private jwt: JwtService, private prisma: PrismaService){}

    async validateUser(email: string, password: string) {
        const user = await this.prisma.user.findUnique({where: {email}})

        if(!user) throw new UnauthorizedException("Credenciais Inválidas!")
        if(!user.password) throw new UnauthorizedException("Usuário não possui senha definida")

        const isMatch = await bcrypt.compare(password, user.password)

        if(!isMatch) throw new UnauthorizedException("Credenciais Inválidas!")

        return user;
    }

    async login(credentials: LoginDto) {
        const user = await this.validateUser(
            credentials.email,
            credentials.password
        )         
        const payload:JwtPayload = {
            userId: user.id,
            email: user.email,
            role: user.role,
            corporationId: user.corporationId,
            startupId: user.startupId,
        }

        return {
            access_token: this.jwt.sign(payload)
        }

    }

    async registerUser(userData: RegisterUserDto) {

        const corporationExists = await this.prisma.corporation.findUnique({
        where: { id: userData.corporationId },
    });

    if (!corporationExists) {
        // Lança uma exceção controlada (404 Not Found ou 400 Bad Request)
        throw new NotFoundException(`A corporação com ID ${userData.corporationId} não foi encontrada.`);
    }
        const userExists = await this.prisma.user.findUnique({
            where: {email: userData.email}
        })

        if(userExists){
            throw new ConflictException("Email já está em uso!")
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10)
        const newUser = await this.prisma.user.create({
            data: {
                name: userData.name,
                email: userData.email,
                password: hashedPassword,
                corporationId: userData.corporationId,
                role: userData.role
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        })      
        return newUser;
    }
}
