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
import { ListsService } from './lists.service';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('boards/:boardId/lists')
export class ListsController {
  constructor(private readonly listsService: ListsService) {}
  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body() createListDto: CreateListDto,
    @Param('boardId') boardId: string,
    @Request() req,
  ) {
    const userId = req.user.userId;
    return this.listsService.create(createListDto, +boardId, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Param('boardId') boardId: string, @Request() req) {
    const userId = req.user.userId;
    return this.listsService.findAll(+boardId, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Get(':listId')
  findOne(
    @Param('listId') listId: string,
    @Param('boardId') boardId: string,
    @Request() req,
  ) {
    const userId = req.user.userId;
    return this.listsService.findOne(+listId, +boardId, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Patch(':listId')
  update(
    @Param('listId') listId: string,
    @Request() req,
    @Body() updateListDto: UpdateListDto,
  ) {
    const userId = req.user.userId;
    return this.listsService.update(+listId, userId, updateListDto);
  }
  @UseGuards(JwtAuthGuard)
  @Delete(':listId')
  remove(@Param('listId') listId: string, @Request() req) {
    const userId = req.user.userId;
    return this.listsService.remove(+listId, userId);
  }
}
