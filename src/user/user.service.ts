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
        const users = await this.prisma.user.findMany({
            select: {
                name: true,
                email: true,
                role: true,
                corporation: {
                    select: {
                        id: true,
                        tradingName: true,
                    },
                },
                startup: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        return users.map((user) => {
            const { corporation, startup, ...rest } = user;

            if (corporation) {
                return { ...rest, enterprise: { id: corporation.id, name: corporation.tradingName } };
            }

            if (startup) {
                return { ...rest, startup: { id: startup.id, name: startup.name } };
            }

            return rest
        });

    }

    async getAllUserByCorporation(corporationId: string) {
        return this.prisma.user.findMany({
            where: { corporationId },
            select: {
                name: true,
                email: true,
                role: true,
                corporation: {
                    select: {
                        id: true,
                        tradingName: true,
                    },
                },
            },
        });
    }

    async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
        where: { id },
        select: {
            name: true,
            email: true,
            role: true,
            corporation: {
                select: {
                    id: true,
                    tradingName: true,
                },
            },
            startup: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });

    if (!user) {
        throw new NotFoundException(`Usuário com id ${id} não encontrado`);
    }

    const { corporation, startup, ...rest } = user;

    if (corporation) {
        return { ...rest, enterprise: { id: corporation.id, name: corporation.tradingName } };
    }

    if (startup) {
        return { ...rest, startup: { id: startup.id, name: startup.name } };
    }

    return rest;
}

    async deleteUser(id: string) {
    const userExists = await this.prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            corporation: {
                select: { id: true, tradingName: true },
            },
            startup: {
                select: { id: true, name: true },
            },
        },
    });

    if (!userExists) {
        throw new NotFoundException(`Usuário com id ${id} não encontrado`);
    }

    await this.prisma.user.delete({ where: { id } });

    const { corporation, startup, ...rest } = userExists;

    if (corporation) {
        return {
            message: `Usuário ${userExists.name} foi deletado com sucesso.`,
            ...rest,
            corporation: { id: corporation.id, name: corporation.tradingName },
        };
    }

    if (startup) {
        return {
            message: `Usuário ${userExists.name} foi deletado com sucesso.`,
            ...rest,
            startup: { id: startup.id, nome: startup.name },
        };
    }

    return {
        message: `Usuário ${userExists.name} foi deletado com sucesso.`,
        ...rest,
    };
}
}
