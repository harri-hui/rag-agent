import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { UserService } from './user.service';
import type { UserProfileResponse } from './user.service';
import { ConfigService } from '@nestjs/config';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('user')
export class UserController {
  private readonly logger = new Logger(UserController.name);

  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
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

  @Get('database')
  getUserFromDatabase() {
    return this.userService.getUserFromDatabase();
  }

  @Post('database')
  createUser(@Body() dto: CreateUserDto) {
    return this.userService.createUser(dto);
  }
}
