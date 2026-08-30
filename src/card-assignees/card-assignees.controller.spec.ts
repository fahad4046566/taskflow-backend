import { Test, TestingModule } from '@nestjs/testing';
import { CardAssigneesController } from './card-assignees.controller';
import { CardAssigneesService } from './card-assignees.service';

describe('CardAssigneesController', () => {
  let controller: CardAssigneesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CardAssigneesController],
      providers: [CardAssigneesService],
    }).compile();

    controller = module.get<CardAssigneesController>(CardAssigneesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
