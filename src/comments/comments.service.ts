import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ActivityLogService } from 'src/activity-log/activity-log.service';
import { ActionType } from 'src/generated/prisma/enums';

@Injectable()
export class CommentsService {
  constructor(
    private prisma: PrismaService,
    private activityLogService: ActivityLogService,
  ) {}
  async create(
    createCommentDto: CreateCommentDto,
    cardId: number,
    userId: number,
  ) {
    const card = await this.prisma.card.findFirst({
      where: {
        id: cardId,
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
    const comment = await this.prisma.comment.create({
      data: {
        cardId: cardId,
        content: createCommentDto.content,
        userId: userId,
      },
    });

    await this.activityLogService.log(
      cardId,
      userId,
      ActionType.COMMENT_ADDED,
      { commentId: comment.id, content: createCommentDto.content },
    );

    return comment;
  }

  async findAll(cardId: number, userId: number) {
    const card = await this.prisma.card.findFirst({
      where: {
        id: cardId,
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
    return this.prisma.comment.findMany({
      where: {
        cardId,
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

  async remove(id: number, userId: number) {
    const comment = await this.prisma.comment.findFirst({
      where: {
        id: id,
        userId: userId,
      },
    });
    if (!comment) {
      throw new NotFoundException(
        'Comment not found or you have no permission to delete this comment',
      );
    }
    return this.prisma.comment.delete({
      where: { id },
    });
  }
}
