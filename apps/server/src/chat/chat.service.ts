import { Inject, Injectable } from '@nestjs/common';
import { ChatOllama } from '@langchain/ollama';
import { CHAT_OLLAMA } from './chat.constants';

export interface ChatStreamData {
  name: string;
}

@Injectable()
export class ChatService {
  constructor(@Inject(CHAT_OLLAMA) private readonly llm: ChatOllama) {}

  getChat(): string {
    return '你好啊，我的朋友，好久不见，这是/chat路径的响应！';
  }

  getStreamData(): ChatStreamData[] {
    return [
      { name: 'fruit' },
      { name: 'apple' },
      { name: 'banana' },
      { name: 'orange' },
    ];
  }

  streamLLM(message: string) {
    return this.llm.stream(message);
  }
}
