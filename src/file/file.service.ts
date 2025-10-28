import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { FileObject } from './interfaces/fileObject.interface';
import { UPLOAD_PATH } from 'src/config/upload-path';



@Injectable()
export class FileService {

  async handleFileUpload(file: Express.Multer.File): Promise<FileObject> {
    const publicUrl = `/file/${file.filename}`; 

    return {
      path: file.path,       
      filename: file.filename, 
      url: publicUrl,
    };
  }

  async deleteFile(filename: string): Promise<void> {
    const filePath = path.join(UPLOAD_PATH, filename);
    
    try {
      await fs.unlink(filePath);
      console.log(`Arquivo deletado: ${filePath}`);
    } catch (error) {
      if (error.code === 'ENOENT') {
        console.warn(`Tentativa de deletar arquivo que não existe: ${filePath}`);
      } else {
        throw error;
      }
    }
  }
}