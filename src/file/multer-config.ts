import { diskStorage } from 'multer';
import * as path from 'path';
import { v4 as uuid } from 'uuid';
import { UPLOAD_PATH } from '../config/upload-path';
import { BadRequestException } from '@nestjs/common';

export const multerConfig: any = {
    storage: diskStorage({
        destination: (req, file, cb) => {
            cb(null, UPLOAD_PATH);
        },
        filename: (req, file, cb) => {
            const fileExtension = path.extname(file.originalname);
            const filename = uuid();
            cb(null, `${filename}${fileExtension}`);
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