import { Module } from '@nestjs/common';
import { DeshboardController } from './deshboard.controller';

@Module({
  controllers: [DeshboardController]
})
export class DeshboardModule {}
