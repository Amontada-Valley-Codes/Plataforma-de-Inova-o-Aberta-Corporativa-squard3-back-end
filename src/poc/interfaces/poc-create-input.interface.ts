import { CreatePocDto } from "../dto/create-poc.dto";

export interface PocCreateInput extends CreatePocDto {
    filePath: string; 
}