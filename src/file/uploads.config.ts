import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import * as path from 'path';

// O caminho EXATO que você configurou como Mount Path na Railway
const PERSISTENT_MOUNT_PATH = '/data'; 

// Onde o arquivo será salvo DENTRO do volume
const UPLOADS_DESTINATION = path.join(PERSISTENT_MOUNT_PATH, 'uploads'); 

export const multerOptions = {
  storage: diskStorage({
    destination: UPLOADS_DESTINATION,
    
    // Lógica para nomear o arquivo de forma única
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      // Mantém o nome original do arquivo, mas com um timestamp único
      const filename = `${path.parse(file.originalname).name}-${uniqueSuffix}${path.extname(file.originalname)}`;
      cb(null, filename);
    },
  }),
      fileFilter: (req, file, cb) => {
          if (file.mimetype !== 'application/pdf') {
              return cb(new BadRequestException('Apenas arquivos PDF são permitidos.'), false);
          }
          cb(null, true);
      },
      limits: {
          fileSize: 10 * 1024 * 1024 // 10MB
      }
  
};