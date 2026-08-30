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
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}
  @UseGuards(JwtAuthGuard)
  @Post('/cards/:cardId/comments')
  create(
    @Body() createCommentDto: CreateCommentDto,
    @Param('cardId') cardId: string,
    @Request() req,
  ) {
    const userId = req.user.userId;
    return this.commentsService.create(createCommentDto, +cardId, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Get('/cards/:cardId/comments')
  findAll(@Param('cardId') cardId: string, @Request() req) {
    const userId = req.user.userId;
    return this.commentsService.findAll(+cardId, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Delete('/comments/:id')
  remove(@Param('id') id: string, @Request() req) {
    const userId = req.user.userId;
    return this.commentsService.remove(+id, userId);
  }
}
