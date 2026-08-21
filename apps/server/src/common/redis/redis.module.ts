import { Module, Logger } from '@nestjs/common';
import { RedisService } from './redis.service';
import { RedisController } from './redis.controller';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import { REDIS_CLIENT } from './redis.constants';

@Module({
  controllers: [RedisController],
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const host = configService.get<string>('REDIS_HOST') ?? '127.0.0.1';
        const port = Number(configService.get<number>('REDIS_PORT') ?? 6379);
        const client = createClient({
          socket: {
            host,
            port,
            connectTimeout: 3000,
            reconnectStrategy(retries) {
              if (retries > 3) {
                return new Error('Redis 连接重试次数超限');
              }
              return Math.min(retries * 200, 1000);
            },
          },
        });
        client.on('error', (err) => {
          Logger.log(err.message, 'Redis');
        });
        await client.connect();

        Logger.log(`Connected to Redis at ${host}:${port}`, 'Redis');

        return client;
      },
    },
    RedisService,
  ],
  exports: [REDIS_CLIENT, RedisService],
})
export class RedisModule {}
