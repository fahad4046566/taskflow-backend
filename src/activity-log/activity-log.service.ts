import { Injectable } from '@nestjs/common';
import { ActionType } from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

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
