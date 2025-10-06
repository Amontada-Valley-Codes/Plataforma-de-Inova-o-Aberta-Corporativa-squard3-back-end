import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt'
import { LoginDto } from './dto/login.dto';
import { Role } from '@prisma/client';
import { RegisterUserDto } from './dto/register.dto';
import { JwtPayload } from 'jsonwebtoken';


@Injectable()
export class AuthService {
    constructor(private jwt: JwtService, private prisma: PrismaService){}

    async validateUser(email: string, password: string) {
        const user = await this.prisma.usuario.findUnique({where: {email}})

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
            corporacaoId: user.corporacaoId
        }

        return {
            access_token: this.jwt.sign(payload)
        }

    }

    async registerUser(userData: RegisterUserDto) {

        const corporacaoExists = await this.prisma.corporacao.findUnique({
        where: { id: userData.corporacaoId },
    });

    if (!corporacaoExists) {
        // Lança uma exceção controlada (404 Not Found ou 400 Bad Request)
        throw new NotFoundException(`A corporação com ID ${userData.corporacaoId} não foi encontrada.`);
    }
        const userExists = await this.prisma.usuario.findUnique({
            where: {email: userData.email}
        })

        if(userExists){
            throw new ConflictException("Email já está em uso!")
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10)
        const newUser = await this.prisma.usuario.create({
            data: {
                nome: userData.nome,
                email: userData.email,
                password: hashedPassword,
                corporacaoId: userData.corporacaoId,
                role: userData.role
            },
            select: {
                id: true,
                nome: true,
                email: true,
                role: true
            }
        })      
        return newUser;
    }
}
