import { Module } from '@nestjs/common';
import { CardAssigneesService } from './card-assignees.service';
import { CardAssigneesController } from './card-assignees.controller';

@Module({
  controllers: [CardAssigneesController],
  providers: [CardAssigneesService],
})
export class CardAssigneesModule {}
