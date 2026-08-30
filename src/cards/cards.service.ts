import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ActivityLogService } from 'src/activity-log/activity-log.service';
import { BoardsGateway } from 'src/boards/boards.gateway';
import { ActionType } from 'src/generated/prisma/enums';

@Injectable()
export class CardsService {
  constructor(
    private prisma: PrismaService,
    private activityLogService: ActivityLogService,
    private boardsGateway: BoardsGateway,
  ) {}
  async create(createCardDto: CreateCardDto, listId: number, userId: number) {
    const list = await this.prisma.list.findUnique({
      where: { id: listId },
      include: { board: true },
    });
    if (!list || list.board.createdBy !== userId) {
      throw new NotFoundException('Board not found or you are not the owner');
    }
    return await this.prisma.card.create({
      data: {
        title: createCardDto.title,
        description: createCardDto.description ?? '',
        position: createCardDto.position,
        dueDate: new Date(createCardDto.dueDate),
        priority: createCardDto.priority,
        listId: listId,
      },
    });
  }

  async findAll(listId: number, userId: number) {
    const list = await this.prisma.list.findFirst({
      where: {
        id: listId,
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

    return await this.prisma.card.findMany({
      where: { listId },
    });
  }

  async findOne(id: number, userId: number) {
    const card = await this.prisma.card.findFirst({
      where: {
        id: id,
        list: {
          board: {
            OR: [
              { createdBy: userId },
              { boardMembers: { some: { userId: userId } } },
            ],
          },
        },
      },
    });
    if (!card) {
      throw new NotFoundException('Card not found');
    }
    return card;
  }

  async update(id: number, updateCardDto: UpdateCardDto, userId: number) {
    const card = await this.prisma.card.findFirst({
      where: {
        id,
        list: {
          board: {
            createdBy: userId,
          },
        },
      },
      include: {
        list: {
          include: { board: true },
        },
      },
    });
    if (!card) {
      throw new NotFoundException('Card not found or you are not a creator');
    }
    const updatedCard = await this.prisma.card.update({
      where: { id },
      data: {
        title: updateCardDto.title,
        description: updateCardDto.description,
        position: updateCardDto.position,
        dueDate: updateCardDto.dueDate
          ? new Date(updateCardDto.dueDate)
          : undefined,
        priority: updateCardDto.priority,
      },
    });
    if (updateCardDto.priority && updateCardDto.priority !== card.priority) {
      await this.activityLogService.log(
        id,
        userId,
        ActionType.PRIORITY_CHANGED,
        {
          field: 'priority',
          old_value: card.priority,
          new_value: updateCardDto.priority,
        },
      );
    }
    const boardId = card.list.board.id;
    this.boardsGateway.server
      .to(`board-${boardId}`)
      .emit('cardUpdated', updatedCard);

    return updatedCard;
  }

  async remove(id: number, userId: number) {
    const card = await this.prisma.card.findFirst({
      where: {
        id,
        list: {
          board: {
            createdBy: userId,
          },
        },
      },
    });
    if (!card) {
      throw new NotFoundException('Card not found or you are not a creator');
    }
    return this.prisma.card.delete({
      where: { id },
    });
  }
}
