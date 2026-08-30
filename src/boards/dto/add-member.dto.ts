import { IsEnum, IsInt, IsNotEmpty } from 'class-validator';
import { BoardRole } from 'src/generated/prisma/enums';

export class AddMemberDto {
  @IsInt()
  @IsNotEmpty()
  userId!: number;

  @IsEnum(BoardRole)
  @IsNotEmpty()
  role!: BoardRole;
}
