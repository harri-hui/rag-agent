import {
  Injectable,
  Inject,
  Logger,
  OnApplicationShutdown,
} from '@nestjs/common';
import type { RedisClientType } from 'redis';
import { REDIS_CLIENT } from './redis.constants';

@Injectable()
export class RedisService implements OnApplicationShutdown {
  private readonly logger = new Logger(RedisService.name);

  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: RedisClientType,
  ) {}

  get(key: string): Promise<string | null> {
    return this.redisClient.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (typeof ttlSeconds === 'undefined') {
      await this.redisClient.set(key, value);
      return;
    }
    await this.redisClient.set(key, value, { EX: ttlSeconds });
  }

  delete(key: string): Promise<number> {
    return this.redisClient.del(key);
  }

  ttl(key: string): Promise<number> {
    return this.redisClient.ttl(key);
  }

  async onApplicationShutdown(): Promise<void> {
    if (!this.redisClient.isOpen) {
      return;
    }

    await this.redisClient.close();
    this.logger.log('Redis connection closed');
  }
}
