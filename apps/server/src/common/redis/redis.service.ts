import { Injectable, Inject } from '@nestjs/common';
import type { RedisClientType } from 'redis';
import { REDIS_CLIENT } from './redis.constants';

@Injectable()
export class RedisService {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: RedisClientType,
  ) {}

  get(key: string): Promise<string | null> {
    return this.redisClient.get(key);
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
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
}
