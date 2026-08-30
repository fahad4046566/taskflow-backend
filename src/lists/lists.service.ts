import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ListsService {
  constructor(private prisma: PrismaService) {}
  async create(createListDto: CreateListDto, boardId: number, userId: number) {
    const board = await this.prisma.board.findFirst({
      where: {
        id: boardId,
        createdBy: userId,
      },
    });
    if (!board) {
      throw new NotFoundException('Board not found');
    }
    return await this.prisma.list.create({
      data: {
        title: createListDto.title,
        position: createListDto.position,
        boardId: boardId,
      },
    });
  }

  async findAll(boardId: number, userId: number) {
    const board = await this.prisma.board.findFirst({
      where: {
        id: boardId,
        OR: [
          { createdBy: userId },
          { boardMembers: { some: { userId: userId } } },
        ],
      },
    });
    if (!board) {
      throw new NotFoundException('Board not found');
    }
    return await this.prisma.list.findMany({
      where: {
        boardId: boardId,
      },
    });
  }

  async findOne(listId: number, boardId: number, userId: number) {
    const list = await this.prisma.list.findFirst({
      where: {
        id: listId,
        boardId: boardId,
        board: {
          OR: [
            { createdBy: userId },
            { boardMembers: { some: { userId: userId } } },
          ],
        },
      },
    });
    if (!list) {
      throw new NotFoundException('List not found');
    }
    return list;
  }

  async update(listId: number, userId: number, updateListDto: UpdateListDto) {
    const board = await this.prisma.list.findUnique({
      where: { id: listId },
      include: { board: true },
    });
    if (!board || board.board.createdBy !== userId) {
      throw new NotFoundException('Board not found or you are not the owner');
    }
    return await this.prisma.list.update({
      where: { id: listId },
      data: {
        title: updateListDto.title,
        position: updateListDto.position,
      },
    });
  }

  async remove(listId: number, userId: number) {
    const board = await this.prisma.list.findUnique({
      where: { id: listId },
      include: { board: true },
    });
    if (!board || board.board.createdBy !== userId) {
      throw new NotFoundException('Board not found or you are not the owner');
    }
    return await this.prisma.list.delete({
      where: { id: listId },
    });
  }
}
