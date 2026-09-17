import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { ConfigModule } from './common/config/config.module';
import { LoggerModule } from './common/logger/logger.module';
import { ChatModule } from './chat/chat.module';
import { DatabaseModule } from './common/database/database.module';

@Module({
  imports: [ConfigModule, DatabaseModule, LoggerModule, UserModule, ChatModule],
})
export class AppModule {}
