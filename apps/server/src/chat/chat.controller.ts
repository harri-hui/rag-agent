import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { setTimeout as sleep } from 'node:timers/promises';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get()
  getChat(): string {
    return this.chatService.getChat();
  }

  @Get('stream')
  async getStream(@Res() response: Response) {
    response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache');
    response.setHeader('Connection', 'keep-alive');

    const data = this.chatService.getStreamData();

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
  }

  @Get('llm')
  async getLLM(@Query() query: { message: string }, @Res() response: Response) {
    const { message } = query;
    if (!message) {
      response.status(400).send('Message parameter is required');
      return;
    }
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    response.setHeader('Transfer-Encoding', 'chunked');

    try {
      const stream = await this.chatService.streamLLM(message);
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
