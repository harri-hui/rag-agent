import {
  Body,
  Controller,
  Get,
  Logger,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { UserService } from './user.service';
import type { UserProfileResponse } from './user.service';
import { ConfigService } from '@nestjs/config';
import { CreateUserDto } from './dto/create-user.dto';
import { Query } from '@nestjs/common';
import { QueryUserDto } from './dto/query-user.dto';

@Controller('users')
export class UserController {
  private readonly logger = new Logger(UserController.name);

  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
  ) {}

  @Get('cached-profile')
  async getUser(): Promise<UserProfileResponse> {
    this.logger.log(
      {
        dbConfigured: Boolean(this.configService.get('DB')),
        urlConfigured: Boolean(this.configService.get('URL')),
      },
      'Getting user',
    );

    return this.userService.getUser();
  }

  @Post()
  createUser(@Body() dto: CreateUserDto) {
    return this.userService.createUser(dto);
  }

  @Get()
  findUsers(@Query() query: QueryUserDto) {
    return this.userService.findUsers(query);
  }

  @Get(':id')
  findUserById(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findUserById(id);
  }
}
