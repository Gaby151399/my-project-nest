import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { UsersService } from './users.service';
import type { User } from 'types/users';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @HttpCode(200)
  @Get()
  findAll(): User[] {
    return this.usersService.findAll();
  }

  @HttpCode(200)
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): User | string {
    return this.usersService.findOne(id);
  }

  @HttpCode(200)
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: Partial<User>
  ): User {
    return this.usersService.update(id, payload);
  }

  @HttpCode(200)
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number): string {
    return this.usersService.delete(id);
  }

  @HttpCode(200)
  @Post()
  create(@Body() payload: User): User {
    return this.usersService.create(payload);
  }
}
