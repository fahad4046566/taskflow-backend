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
import { BoardsService } from './boards.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';

import { AddMemberDto } from './dto/add-member.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('boards')
export class BoardsController {
  constructor(private readonly boardsService: BoardsService) {}
  @UseGuards(JwtAuthGuard)
  @Post('create')
  create(@Body() createBoardDto: CreateBoardDto, @Request() req) {
    const userId = req.user.userId;
    return this.boardsService.create(createBoardDto, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Get('all')
  findAll(@Request() req) {
    const userId = req.user.userId;
    return this.boardsService.findAll(userId);
  }
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    const userId = req.user.userId;
    return this.boardsService.findOne(+id, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateBoardDto: UpdateBoardDto,
    @Request() req,
  ) {
    const userId = req.user.userId;
    return this.boardsService.update(+id, updateBoardDto, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    const userId = req.user.userId;
    return this.boardsService.remove(+id, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Post(':id/members')
  addMember(
    @Param('id') id: string,
    @Body() addMemberDto: AddMemberDto,
    @Request() req,
  ) {
    const userId = req.user.userId;
    return this.boardsService.addMember(+id, addMemberDto, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Get(':id/members')
  findMembers(@Param('id') id: string, @Request() req) {
    const userId = req.user.userId;
    return this.boardsService.findMembers(+id, userId);
  }
  @UseGuards(JwtAuthGuard)
  @Delete(':id/members/:userId')
  deleteMembers(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Request() req,
  ) {
    const requesterId = req.user.userId;
    return this.boardsService.deleteMembers(+id, requesterId, +userId); // +userId = jise remove karna hai
  }
}
