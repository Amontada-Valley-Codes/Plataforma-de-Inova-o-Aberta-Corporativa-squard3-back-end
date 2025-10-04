import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmpresasDto } from './dto/create-empresas.dto';

@Injectable()
export class EmpresasService {
    constructor(private prisma: PrismaService) { }

    async cadastrarEmpresas(data: CreateEmpresasDto) {

        const corporacaoExists = await this.prisma.corporacao.findUnique({
            where: { cnpj: data.cnpj },
        });

        if (corporacaoExists) {
            throw new ConflictException(`O CNPJ ${data.cnpj} já está cadastrado.`);
        }
        const empresa = await this.prisma.corporacao.create({
            data: data
        })
        return empresa
    }

    async pegarEmpresa(id: string) {
        return this.prisma.corporacao.findUnique({ where: { id } })
    }
}
