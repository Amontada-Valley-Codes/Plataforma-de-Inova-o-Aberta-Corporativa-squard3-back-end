import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt'
import { LoginDto } from './dto/login.dto';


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
        const payload = {
            userId: user.id,
            email: user.email,
            role: user.role,
            corporacaoId: user.corporacaoId
        }

        return {
            access_token: this.jwt.sign(payload)
        }

    }
}
