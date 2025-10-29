import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnterpriseDto } from './dto/create-enterprise.dto';
import { ImageObject } from './types/image-object';
import { CloudinaryService } from './cloudinary.service';
import { Corporation } from '@prisma/client';

@Injectable()
export class EnterpriseService {
    constructor(
        private prisma: PrismaService,
        private cloudinary: CloudinaryService
    ) { }

    async cadastrarEnterprise(data: CreateEnterpriseDto) {

        const corporacaoExists = await this.prisma.corporation.findUnique({
            where: { cnpj: data.cnpj },
        });

        if (corporacaoExists) {
            throw new ConflictException(`O CNPJ ${data.cnpj} já está cadastrado.`);
        }
        const empresa = await this.prisma.corporation.create({
            data: {
                size: data.size,
                foundationDate: data.foundationDate
                    ? new Date(`${data.foundationDate}T00:00:00.000Z`)
                    : null,
                legalName: data.legalName,
                cnpj: data.cnpj,
                sector: data.sector,
                tradingName: data.tradingName,
                generalEmail: data.generalEmail,
                mainPhone: data.mainPhone,
                website: data.website,
                mainAddress: data.mainAddress,
                logo: data.logo,
            }
        })
        return empresa
    }

    async pegarEmpresa(id: string) {
        return this.prisma.corporation.findUnique({ where: { id } })
    }

    async getAllEnterprise() {
        return this.prisma.corporation.findMany({
            select: {
                id: true,
                tradingName: true,
                generalEmail: true,
                cnpj: true,
            }
        })
    }

    // isActive, createdAt, updatedAt

    async deleteEnterprise(id: string): Promise<Corporation> {
        const enterprise = await this.prisma.corporation.findUnique({
            where: { id }
        })

        if (!enterprise) throw new BadRequestException("Empresa não encontrada")

        const image = enterprise.logo as ImageObject[]

        await Promise.all(image.map(
            (image) => this.cloudinary.deleteImage(image.public_id)));
        await this.prisma.corporation.delete({
            where: { id }
        })

        return enterprise
    }

    async countTotalCorporations() {
        return this.prisma.corporation.count();
    }
}
