import { Injectable } from '@nestjs/common';

@Injectable()
export class UserService {
  getUser(): { name: string; sex: string } {
    return {
      name: 'harri',
      sex: 'male',
    };
  }
}
