import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActivityLogService } from 'src/activity-log/activity-log.service';
import { ActionType } from 'src/generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CardAssigneesService {
  constructor(
    private prisma: PrismaService,
    private activityLogService: ActivityLogService,
  ) {}
  async create(cardId: number, assigneeUserId: number, requesterId: number) {
    const card = await this.prisma.card.findFirst({
      where: {
        id: cardId,
        list: {
          board: {
            OR: [
              { createdBy: requesterId },
              { boardMembers: { some: { userId: requesterId } } },
            ],
          },
        },
      },
      include: {
        list: {
          include: {
            board: {
              include: { boardMembers: true },
            },
          },
        },
      },
    });

    if (!card) {
      throw new NotFoundException('Card not found');
    }

    const isMember = card.list.board.boardMembers.some(
      (member) => member.userId === assigneeUserId,
    );
    if (!isMember) {
      throw new NotFoundException('You are not a member of this board.');
    }
    const duplicate = await this.prisma.cardAssignee.findFirst({
      where: {
        cardId: cardId,
        userId: assigneeUserId,
      },
    });
    if (duplicate) {
      throw new ConflictException('user already assigned with this card');
    }
    const cardAssignee = await this.prisma.cardAssignee.create({
      data: {
        cardId: cardId,
        userId: assigneeUserId,
        assignedAt: new Date(),
      },
    });
    await this.activityLogService.log(
      cardId,
      requesterId,
      ActionType.ASSIGNEE_ADDED,
      { assignedUserId: assigneeUserId },
    );
    return cardAssignee;
  }

  async findAll(cardId: number, requesterId: number) {
    const card = await this.prisma.card.findFirst({
      where: {
        id: cardId,
        list: {
          board: {
            OR: [
              { createdBy: requesterId },
              { boardMembers: { some: { userId: requesterId } } },
            ],
          },
        },
      },
    });
    if (!card) {
      throw new NotFoundException('Card not found');
    }
    return this.prisma.cardAssignee.findMany({
      where: { cardId },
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
  async remove(cardId: number, requesterId: number, userId: number) {
    const card = await this.prisma.card.findFirst({
      where: {
        id: cardId,
        list: {
          board: {
            createdBy: requesterId,
          },
        },
      },
    });
    if (!card) {
      throw new NotFoundException('Card not found or you are not the owner');
    }

    const assigneeExist = await this.prisma.cardAssignee.findFirst({
      where: { cardId, userId },
    });
    if (!assigneeExist) {
      throw new NotFoundException('Assignee not found in this card');
    }

    return this.prisma.cardAssignee.delete({
      where: {
        cardId_userId: { cardId, userId },
      },
    });
  }
}
