import { Controller, Get, Res } from '@nestjs/common';
import { AppService } from './app.service';
import type { Response } from 'express';
import { setTimeout as sleep } from 'node:timers/promises';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/chat')
  getChat(): string {
    return this.appService.getChat();
  }

  @Get('/stream')
  async getStream(@Res() response: Response) {
    response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache');
    response.setHeader('Connection', 'keep-alive');

    const data = [
      {
        name: 'fruit',
      },
      {
        name: 'apple',
      },
      {
        name: 'banana',
      },
      {
        name: 'orange',
      },
    ];

    let flag = 0;

    const send = async () => {
      if (flag >= data.length) {
        return;
      }
      await sleep(500);
      response.write(`data:${JSON.stringify(data[flag])}\n\n`);
      flag++;
      await send();
    };

    await send();
    response.end();
    // return this.appService.getStream();
  }
}
