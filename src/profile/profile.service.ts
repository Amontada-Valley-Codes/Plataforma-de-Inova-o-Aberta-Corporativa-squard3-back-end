import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import * as bcrypt from 'bcrypt'
@Injectable()
export class ProfileService {

  constructor(private prisma: PrismaService) { }

  async findOne(id: string) {
    const userComRelacionamento = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        corporation: {
          select: {
            id: true,
            tradingName: true,
            legalName:true,
            cnpj: true,
            generalEmail: true,
            foundationDate: true,
            website: true,
            sector: true,
            mainAddress:true,
            size:true,
            mainPhone:true
          }
        },
        startup: {
          select: {
            id: true,
            cnpj: true,
            name: true,
            contactEmail: true,
            areaOfExpertise: true,
            location:true
          }
        }
      },
    })
    if (userComRelacionamento) {
      const { corporation, startup, ...dadosUsuarioPuros } = userComRelacionamento;

      let informacaoEmpresarial: {} | null

      if (corporation) {

        const tranformeDate = (value: Date | null): string | null => {
          if (!value) return null

          const date = new Date(value)
          const year = date.getFullYear()
          const month = String(date.getMonth() + 1).padStart(2, '0')
          const day = String(date.getDate()).padStart(2, '0')

          return `${day}-${month}-${year}`
        }

        const dateTranformed = tranformeDate(corporation.foundationDate)

        informacaoEmpresarial = { type: 'Corporation', data: { ...corporation, foundationDate: dateTranformed } };
      } else if (startup) {
        informacaoEmpresarial = { type: 'Startup', data: startup };
      } else {
        informacaoEmpresarial = null
      }
      return {
        ...dadosUsuarioPuros,
        companyInformation: informacaoEmpresarial,
      }
    }
  }

  async update(id: string, data: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({ where: { id } })

    if (!user) throw new NotFoundException(`User com ID: ${id} não encontrado`)

    return await this.prisma.user.update({
      where: { id },
      data
    })
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const { currentPassword, newPassword, confirmNewPassword } = dto;

    if (newPassword !== confirmNewPassword) {
      throw new BadRequestException('A nova senha e a confirmação não coincidem.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciais incorretas.');
    }

    const isNewPasswordSame = await bcrypt.compare(newPassword, user.password);

    if (isNewPasswordSame) {
      throw new BadRequestException('A nova senha não pode ser igual à senha atual.');
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: newHashedPassword,
      },
      select: { id: true, email: true },
    });

  }

  remove(id: string) {
    const user = this.prisma.user.findUnique({ where: { id } })

    if (!user) throw new NotFoundException(`User com ID: ${id} não encontrado`)

    return this.prisma.user.delete({ where: { id } })
  }
}
