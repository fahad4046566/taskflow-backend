import { Transform } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { Priority } from '../../generated/prisma/enums';

export class CreateCardDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @Transform(({ value }) => new Date(value)) //  String → Date convert
  @IsDate()
  @IsNotEmpty()
  dueDate!: Date;

  @IsInt()
  @IsNotEmpty()
  position!: number;

  @IsEnum(Priority)
  @IsNotEmpty()
  priority!: Priority;
}
