import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { PrismaService } from './prisma/prisma.service';
import { BoardsModule } from './boards/boards.module';
import { ListsModule } from './lists/lists.module';
import { CardsModule } from './cards/cards.module';
import { CardAssigneesModule } from './card-assignees/card-assignees.module';
import { CommentsModule } from './comments/comments.module';
import { ActivityLogService } from './activity-log/activity-log.service';
import { ActivityLogModule } from './activity-log/activity-log.module';

@Module({
  imports: [
    AuthModule,
    PrismaModule,
    BoardsModule,
    ListsModule,
    CardsModule,
    CardAssigneesModule,
    CommentsModule,
    ActivityLogModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService, ActivityLogService],
})
export class AppModule {}
