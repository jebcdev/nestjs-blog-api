import { PartialType } from '@nestjs/mapped-types';
import { RegisterAuthDto } from './';


export class UpdateAuthDto extends PartialType(RegisterAuthDto) {}
