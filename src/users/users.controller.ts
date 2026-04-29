import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import type { PublicUser } from './entities/user.entity';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @HttpCode(200)
  @Get()
  @UseGuards(AccessTokenGuard)
  findAll(): PublicUser[] {
    return this.usersService.findAll();
  }

  @HttpCode(200)
  @Get(':id')
  @UseGuards(AccessTokenGuard)
  findOne(@Param('id', ParseIntPipe) id: number): PublicUser {
    return this.usersService.findOne(id);
  }

  @HttpCode(200)
  @Put(':id')
  @UseGuards(AccessTokenGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateUserDto,
  ): PublicUser {
    return this.usersService.update(id, payload);
  }

  @HttpCode(200)
  @Delete(':id')
  @UseGuards(AccessTokenGuard)
  delete(@Param('id', ParseIntPipe) id: number): string {
    return this.usersService.delete(id);
  }

  @HttpCode(201)
  @Post()
  create(@Body() payload: CreateUserDto): PublicUser {
    return this.usersService.create(payload);
  }
}
