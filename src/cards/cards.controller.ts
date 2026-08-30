import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CardsService } from './cards.service';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller()
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}
  @UseGuards(JwtAuthGuard)
  @Post('/lists/:listId/cards')
  create(
    @Body() createCardDto: CreateCardDto,
    @Param('listId') listId: string,
    @Request() req,
  ) {
    const userId: number = req.user.userId;
    return this.cardsService.create(createCardDto, +listId, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Get('/lists/:listId/cards')
  findAll(@Param('listId') listId: string, @Request() req) {
    const userId: number = req.user.userId;
    return this.cardsService.findAll(+listId, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Get('/cards/:id')
  findOne(@Param('id') id: string, @Request() req) {
    const userId: number = req.user.userId;
    return this.cardsService.findOne(+id, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Patch('/cards/:id')
  update(
    @Param('id') id: string,
    @Body() updateCardDto: UpdateCardDto,
    @Request() req,
  ) {
    const userId: number = req.user.userId;
    return this.cardsService.update(+id, updateCardDto, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Delete('/cards/:id')
  remove(@Param('id') id: string, @Request() req) {
    const userId: number = req.user.userId;
    return this.cardsService.remove(+id, userId);
  }
}
