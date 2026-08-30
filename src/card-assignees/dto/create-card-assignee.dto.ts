import { IsInt, IsNotEmpty } from 'class-validator';

export class CreateCardAssigneeDto {
  @IsInt()
  @IsNotEmpty()
  userId!: number;
}
