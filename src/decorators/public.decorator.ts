// src/common/decorators/public.decorator.ts
import { SetMetadata } from '@nestjs/common';

// Chave que será usada pelo Guard para buscar o valor
export const IS_PUBLIC_KEY = 'isPublic';

// O decorador define o metadado IS_PUBLIC_KEY como true
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);