import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return '你好啊，我的朋友，好久不见';
  }

  getChat(): string {
    return '你好啊，我的朋友，好久不见，这是/chat路径的响应！';
  }

  getStream(): string {
    return '你好啊，我的朋友，好久不见，这是/stream路径的响应！';
  }
}
