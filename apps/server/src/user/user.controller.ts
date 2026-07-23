import { Controller, Get } from '@nestjs/common';
import { UserService } from './user.service';
import { ConfigService } from '@nestjs/config';

@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  getUser() {
    console.log(this.configService.get('DB'));
    console.log(this.configService.get('URL'));
    return this.userService.getUser();
  }
}
