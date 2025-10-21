import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FileService } from '../file/file.service';
import { CreatePocDto } from './dto/create-poc.dto';
import { ProofOfConcept} from '@prisma/client'; 

@Injectable()
export class PocService {
  constructor(
    private prisma: PrismaService,
    private filesService: FileService, 
  ) {}

  async create(data: CreatePocDto, file: Express.Multer.File): Promise<ProofOfConcept> {
    
    const fileResult = await this.filesService.handleFileUpload(file);

    try {
      const poc = await this.prisma.proofOfConcept.create({
        data: {
          ...data,

          filePath: fileResult.filename,
        },
      });

      return poc;
    } catch (error) {
      await this.filesService.deleteFile(fileResult.filename); 
      throw error; 
    }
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