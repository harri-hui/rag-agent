import { Module } from '@nestjs/common';
import { ChatOllama } from '@langchain/ollama';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { CHAT_OLLAMA } from './chat.constants';

@Module({
  controllers: [ChatController],
  providers: [
    ChatService,
    {
      provide: CHAT_OLLAMA,
      useFactory: () => new ChatOllama({ model: 'qwen3.5:9b' }),
    },
  ],
  exports: [ChatService],
})
export class ChatModule {}
