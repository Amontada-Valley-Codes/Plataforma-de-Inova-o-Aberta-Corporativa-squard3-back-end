import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEmpresasDto } from './dto/create-empresas.dto';

@Injectable()
export class EmpresasService {
    constructor(private prisma: PrismaService) {}

    async cadastrarEmpresas(data: CreateEmpresasDto) {
        const empresa = await this.prisma.corporacao.create({
            data: {
                nome: data.nome,
                cnpj: data.cnpj
            }
        })
        return empresa
    }

    async pegarEmpresa(id: string) {
        return this.prisma.corporacao.findUnique({ where: {id}})
    }
}
