import { Test, TestingModule } from '@nestjs/testing';
import { CardAssigneesService } from './card-assignees.service';

describe('CardAssigneesService', () => {
  let service: CardAssigneesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CardAssigneesService],
    }).compile();

    service = module.get<CardAssigneesService>(CardAssigneesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
