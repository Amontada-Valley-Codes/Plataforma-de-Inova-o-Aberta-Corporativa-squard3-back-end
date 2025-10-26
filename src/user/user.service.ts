import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt'
import { UserRole } from '@prisma/client';


@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) { }

    async onModuleInit() {
        console.log('Chamando o Seed');
        await this.Seed();
    }

    async Seed() {
        const admin = process.env.ADMIN_INITIAL_EMAIL;
        const password = process.env.ADMIN_INITIAL_PASSWORD;
        if (admin && password) {
            const hashedpassword = await bcrypt.hash(password, 10)
            const criado = await this.prisma.user.upsert({
                where: { email: admin },
                update: {},
                create: {
                    name: "Ninna Hub",
                    email: admin,
                    password: hashedpassword,
                    role: 'ADMIN',
                },
            })
            if (criado) {
                console.log("admin cadastrado")
            }
        }
    }

    async countCOMUN() {
        return this.prisma.user.count({
            where: { role: UserRole.COMMON },
        });
    }

    async getAllUser() {
        return this.prisma.user.findMany()
    }

    async getAllUserByCorporation(corporationId: string) {
        return this.prisma.user.findMany({ where: { corporationId } })
    }

    async getUserById(id: string) {
        const userExists = await this.prisma.user.findUnique({
            where: { id },
        });

        if (!userExists) {
            throw new NotFoundException(`Usuário com id ${id} não encontrado`);
        }

        return userExists
    }

    async deleteUser(id: string) {
        const userExists = await this.prisma.user.findUnique({
            where: { id },
        });

        if (!userExists) {
            throw new NotFoundException(`Usuário com id ${id} não encontrado`);
        }

        return this.prisma.user.delete({
            where: { id },
        });
    }
}
