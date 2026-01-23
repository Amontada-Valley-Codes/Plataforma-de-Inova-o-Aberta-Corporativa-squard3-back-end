import { PartialType } from '@nestjs/swagger';
import { CreateFieldDto } from './field-create.dto';

export class UpdateFieldDto extends PartialType(CreateFieldDto) {}