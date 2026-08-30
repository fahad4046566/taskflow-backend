import { Injectable } from '@nestjs/common';
import { Prisma } from 'src/generated/prisma/client';
import { ActionType } from 'src/generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ActivityLogService {
  constructor(private prisma: PrismaService) {}
  async log(
    cardId: number,
    userId: number,
    actionType: ActionType,
    details: Prisma.InputJsonValue,
  ) {
    return this.prisma.activityLog.create({
      data: {
        cardId,
        userId,
        actionType,
        details,
      },
    });
  }
}
