import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { ConfigModule } from './common/config/config.module';
import { LoggerModule } from './common/logger/logger.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [ConfigModule, LoggerModule, UserModule, ChatModule],
})
export class AppModule {}
