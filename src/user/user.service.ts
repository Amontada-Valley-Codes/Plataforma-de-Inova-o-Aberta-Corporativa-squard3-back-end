import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt'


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
            const criado = await this.prisma.usuario.upsert({
                where: { email: admin },
                update: {},
                create: {
                    nome: "Ninna Hub",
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
}

