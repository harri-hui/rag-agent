import { Controller, Get, Query, Res } from '@nestjs/common';
import { AppService } from './app.service';
import type { Response } from 'express';
import { setTimeout as sleep } from 'node:timers/promises';
import { ChatOllama } from '@langchain/ollama';

const llm = new ChatOllama({
  model: 'qwen3.5:9b',
});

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

  @Get('/llm')
  async getLLM(@Query() query: { message: string }, @Res() response: Response) {
    const { message } = query;
    console.time();
    if (!message) {
      response.status(400).send('Message parameter is required');
      return;
    }
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    response.setHeader('Transfer-Encoding', 'chunked');
    console.timeEnd();

    try {
      const stream = await llm.stream(message);
      for await (const chunk of stream) {
        response.write(chunk.content);
      }
    } catch (err) {
      console.error(err);
      response.write('Error generating response');
    } finally {
      response.end();
    }
  }
}
