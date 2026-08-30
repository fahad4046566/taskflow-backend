import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateListDto {
  @IsNotEmpty({ message: 'Title is required' })
  @IsString()
  title!: string;

  @IsInt()
  @IsNotEmpty()
  position!: number;
}
