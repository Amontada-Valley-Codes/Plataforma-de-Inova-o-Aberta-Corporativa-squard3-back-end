import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnterpriseDto } from './dto/create-enterprise.dto';

@Injectable()
export class EnterpriseService {
    constructor(private prisma: PrismaService) { }

    async cadastrarEnterprise(data:CreateEnterpriseDto) {

        const corporacaoExists = await this.prisma.corporation.findUnique({
            where: { cnpj: data.cnpj },
        });

        if (corporacaoExists) {
            throw new ConflictException(`O CNPJ ${data.cnpj} já está cadastrado.`);
        }
        const empresa = await this.prisma.corporation.create({
            data: data
        })
        return empresa
    }

    async pegarEmpresa(id: string) {
        return this.prisma.corporation.findUnique({ where: { id } })
    }
    
  async countTotalCorporations() {
    return this.prisma.corporation.count();
  }
}
