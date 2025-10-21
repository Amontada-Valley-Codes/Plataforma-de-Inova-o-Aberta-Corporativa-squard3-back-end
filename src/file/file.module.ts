import { Module } from '@nestjs/common';
import { FileService } from './file.service';
import { FileController } from './file.controller';
import { MulterModule } from '@nestjs/platform-express';
import { multerConfig } from './multer-config';

@Module({
  imports: [
    MulterModule.register(multerConfig),
  ],
  providers: [FileService],
  controllers: [FileController],
  exports:[FileService]
})
export class FileModule {}
