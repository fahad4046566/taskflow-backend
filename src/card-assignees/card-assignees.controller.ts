import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Request,
  UseGuards,
} from '@nestjs/common';
import { CardAssigneesService } from './card-assignees.service';
import { CreateCardAssigneeDto } from './dto/create-card-assignee.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('cards')
export class CardAssigneesController {
  constructor(private readonly cardAssigneesService: CardAssigneesService) {}
  @UseGuards(JwtAuthGuard)
  @Post(':cardId/assignees')
  create(
    @Body() createCardAssigneeDto: CreateCardAssigneeDto,
    @Param('cardId') cardId: string,
    @Request() req,
  ) {
    const requesterId = req.user.userId;
    return this.cardAssigneesService.create(
      +cardId,
      createCardAssigneeDto.userId,
      requesterId,
    );
  }
  @UseGuards(JwtAuthGuard)
  @Get(':cardId/assignees')
  findAll(@Param('cardId') cardId: string, @Request() req) {
    const requesterId = req.user.userId;
    return this.cardAssigneesService.findAll(+cardId, requesterId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':cardId/assignees/:userId')
  remove(
    @Param('cardId') cardId: string,
    @Param('userId') userId: string,
    @Request() req,
  ) {
    const requesterId = req.user.userId;
    return this.cardAssigneesService.remove(+cardId, requesterId, +userId);
  }
}
