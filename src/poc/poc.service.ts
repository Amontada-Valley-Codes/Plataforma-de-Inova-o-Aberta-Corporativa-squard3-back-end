import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FileService } from '../file/file.service';
import { CreatePocDto } from './dto/create-poc.dto';
import { ProofOfConcept, statusPOC } from '@prisma/client';
import { FileObject } from 'src/file/interfaces/fileObject.interface';
import { UploadPocDto } from './dto/upload-poc.dto';
import { PocCreateInput } from './interfaces/poc-create-input.interface';
import { PocResponseDto } from './dto/PocResponseDto.dto';
import { GetPocFilterDto } from './dto/get-poc-filter.dto';

@Injectable()
export class PocService {
  constructor(
    private prisma: PrismaService,
    private filesService: FileService,
  ) { }

  async create(data: CreatePocDto, file: Express.Multer.File, createdById: string, startupId: string): Promise<ProofOfConcept> {
    let fileResult: FileObject | null = null;

    try {

      fileResult = await this.filesService.handleFileUpload(file);

      const finalInput: PocCreateInput = {
        ...data,
        filePath: fileResult.filename,
      };

    if (finalInput.challengeId) {
        const challengeExists = await this.prisma.challenge.findUnique({
            where: { id: finalInput.challengeId },
            select: { id: true },
        });

        if (!challengeExists) {
            throw new NotFoundException(`Desafio com ID "${finalInput.challengeId}" não encontrado.`);
        }
    }

      const poc = await this.prisma.proofOfConcept.create({
        data:{
          ...finalInput,
          createdById, 
          startupId,
        }
      });

      return poc;
    } catch (error) {

      if (fileResult && fileResult.filename) {
        await this.filesService.deleteFile(fileResult.filename);
      }
      throw error;
    }
  }

  async findAll() {

    return await this.prisma.proofOfConcept.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        contactPerson: true,
        challengeId: true,
        startupId: true,
        createdById: true,
        filePath: true,
        status:true,
        startup: {
          select: {
            name: true,
            areaOfExpertise: true
          }
        }
      }
    })

  }
  async findOne(id:string){
    const poc = await this.prisma.proofOfConcept.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        contactPerson: true,
        challengeId: true,
        startupId: true,
        createdById: true,
        filePath: true,
        status:true,
        startup: {
          select: {
            name: true,
            areaOfExpertise: true
          }
        }
      }
    });

    if (!poc) {
      throw new NotFoundException(`POC com ID "${id}" não encontrada.`);
    }
    return poc
  }
  async findPaginedPoc(page:number,limit:number) {
    const skip = (page - 1) * limit;
    const take = limit;
    const pocsPaginados = await this.prisma.proofOfConcept.findMany({
      skip: skip,
      take: take,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        title: true,
        status: true,
        startup: {
          select: {
            name: true,
          },
        },
        challenge: {
          select: {
            name: true,
          },
        },
        challengeId: true,
        startupId: true,
        createdById: true,
      },
    });

    const totalPocs = await this.prisma.proofOfConcept.count();
    const totalPages = Math.ceil(totalPocs / limit);

    const resultado = {
      data: pocsPaginados,
      meta: {
        totalItems: totalPocs,
        currentPage: page,
        pageSize: limit,
        totalPages: totalPages,
      }
    };
    return resultado
  }

  async findPaginedPocByCorporation(page:number, limit:number, corporationId:string) {
    const skip = (page - 1) * limit;
    const take = limit;
    const pocsPaginados = await this.prisma.proofOfConcept.findMany({
      where: { challenge: { corporationId } },
      skip: skip,
      take: take,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        title: true,
        status: true,
        startup: {
          select: {
            name: true,
          },
        },
        challenge: {
          select: {
            name: true,
          },
        },
        challengeId: true,
        startupId: true,
        createdById: true,
      },
    });

    const totalPocs = await this.prisma.proofOfConcept.count({where: { challenge: {corporationId} }});
    const totalPages = Math.ceil(totalPocs / limit);

    const resultado = {
      data: pocsPaginados,
      meta: {
        totalItems: totalPocs,
        currentPage: page,
        pageSize: limit,
        totalPages: totalPages,
      }
    };
    return resultado
  }

  async findPaginedAllPoc(page: number, limit: number) {

    const skip = (page - 1) * limit;
    const take = limit;

    const pocsPaginados = await this.prisma.proofOfConcept.findMany({
      skip: skip,
      take: take,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        title: true,
        status: true,
        startup: {
          select: {
            name: true,
          },
        },
        challenge: {
          select: {
            name: true,
          },
        },
        challengeId: true,
        startupId: true,
        createdById: true,
      },
    });

    const totalPocs = await this.prisma.proofOfConcept.count({});

    const totalPages = Math.ceil(totalPocs / limit);

    return {
      data: pocsPaginados,
      meta: {
        totalItems: totalPocs,
        currentPage: page,
        pageSize: limit,
        totalPages: totalPages,
      },
    };
  }

  async filter(filter: GetPocFilterDto) {
    const { status, page = 1, limit = 10 } = filter;
    const skip = (page - 1) * limit;

    const [pocs, total] = await Promise.all([
      this.prisma.proofOfConcept.findMany({
        where: {
          ...(status && { status }),
        },
        take: limit,
        skip: skip,
        select: {
          id: true,
          title: true,
          description: true,
          contactPerson: true,
          challengeId: true,
          startupId: true,
          createdById: true,
          filePath: true,
          status: true,
          startup: {
            select: {
              name: true,
              areaOfExpertise: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.proofOfConcept.count({
        where: { ...(status && { status }) }
      })
    ]);

    return {
      data: pocs,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      }
    };
  }

  async updateStatus(id: string, newStatus: statusPOC): Promise<ProofOfConcept> {
    const existingPoC = await this.prisma.proofOfConcept.findUnique({ where: { id } });

    if (!existingPoC) {
      throw new NotFoundException(`ProofOfConcept com ID ${id} não encontrado.`);
    }

    return await this.prisma.proofOfConcept.update({
      where: { id },
      data: { status: newStatus },
    });

  }    

  async delete(id: string): Promise<ProofOfConcept> {
    const poc = await this.prisma.proofOfConcept.findUnique({
      where: { id },
      select: { id: true, filePath: true }
    });

    if (!poc) {
      throw new NotFoundException(`Prova de Conceito com ID ${id} não encontrada.`);
    }

    const deletedPoc = await this.prisma.proofOfConcept.delete({
      where: { id },
    });

    if (poc.filePath) {
      await this.filesService.deleteFile(poc.filePath);
    }

    return deletedPoc;
  }
}