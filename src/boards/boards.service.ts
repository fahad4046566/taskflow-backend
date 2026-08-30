import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { AddMemberDto } from './dto/add-member.dto';

@Injectable()
export class BoardsService {
  constructor(private prisma: PrismaService) {}
  async create(createBoardDto: CreateBoardDto, userId: number) {
    return await this.prisma.board.create({
      data: {
        title: createBoardDto.title,
        description: createBoardDto.description ?? '',
        visibility: createBoardDto.visibility,
        createdBy: userId,
      },
    });
  }

  async findAll(userId: number) {
    return await this.prisma.board.findMany({
      where: {
        OR: [
          { createdBy: userId },
          { boardMembers: { some: { userId: userId } } },
        ],
      },
    });
  }

  async findOne(id: number, userId: number) {
    const board = await this.prisma.board.findFirst({
      where: {
        id: id,
        OR: [
          { createdBy: userId },
          { boardMembers: { some: { userId: userId } } },
        ],
      },
    });
    if (!board) {
      throw new NotFoundException('Board not found');
    }
    return board;
  }

  async update(id: number, updateBoardDto: UpdateBoardDto, userId: number) {
    const board = await this.prisma.board.findUnique({
      where: { id },
    });

    if (!board || board.createdBy !== userId) {
      throw new NotFoundException(`Board with ID ${id} not found`);
    }
    return this.prisma.board.update({
      where: { id },
      data: {
        title: updateBoardDto.title,
        description: updateBoardDto.description,
        visibility: updateBoardDto.visibility,
      },
    });
  }

  async remove(id: number, userId: number) {
    const board = await this.prisma.board.findUnique({
      where: { id },
    });

    if (!board || board.createdBy !== userId) {
      throw new NotFoundException(`Board with ID ${id} not found`);
    }
    return this.prisma.board.delete({
      where: { id },
    });
  }
  async addMember(id: number, addMemberDto: AddMemberDto, userId: number) {
    const creator = await this.prisma.board.findFirst({
      where: {
        id: id,
        createdBy: userId,
      },
    });
    if (!creator) {
      throw new NotFoundException(
        `Board with ID ${id} not found or you are not the creator`,
      );
    }
    if (addMemberDto.userId === userId) {
      throw new ForbiddenException('You cannot add yourself as a member');
    }
    const userExists = await this.prisma.user.findUnique({
      where: { id: addMemberDto.userId },
    });

    if (!userExists) {
      throw new NotFoundException(
        `User with ID ${addMemberDto.userId} not found`,
      );
    }

    const existingMember = await this.prisma.boardMember.findFirst({
      where: {
        boardId: id,
        userId: addMemberDto.userId,
      },
    });

    if (existingMember) {
      throw new ConflictException('User is already a member of this board');
    }

    return this.prisma.boardMember.create({
      data: {
        boardId: id,
        userId: addMemberDto.userId,
        role: addMemberDto.role,
      },
    });
  }
  async findMembers(id: number, userId: number) {
    const boardExist = await this.prisma.board.findUnique({
      where: {
        id: id,
      },
    });
    if (!boardExist) {
      throw new NotFoundException('Board not found');
    }
    const boardMemberExist = await this.prisma.boardMember.findFirst({
      where: {
        boardId: id,
        userId: userId,
      },
    });
    if (!boardMemberExist && boardExist.createdBy !== userId) {
      throw new NotFoundException('You are not a member of this board');
    }
    return this.prisma.boardMember.findMany({
      where: {
        boardId: id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }
  async deleteMembers(id: number, requestId: number, memberId: number) {
    const boardExist = await this.prisma.board.findUnique({
      where: {
        id: id,
      },
    });
    if (!boardExist) {
      throw new NotFoundException('Board not found');
    }
    if (boardExist.createdBy !== requestId) {
      throw new NotFoundException('Board not found');
    }
    const boardMemberExist = await this.prisma.boardMember.findFirst({
      where: { boardId: id, userId: memberId },
    });
    if (!boardMemberExist) {
      throw new NotFoundException('Member not found in this board');
    }
    return this.prisma.boardMember.delete({
      where: {
        boardId_userId: {
          boardId: id,
          userId: memberId,
        },
      },
    });
  }
}
