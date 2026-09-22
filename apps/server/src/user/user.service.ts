import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { RedisService } from '../common/redis/redis.service';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { Repository } from 'typeorm';
import type { CreateUserDto } from './dto/create-user.dto';

interface UserProfile {
  name: string;
  sex: string;
}

export interface UserProfileResponse extends UserProfile {
  source: 'database' | 'redis';
}

const USER_CACHE_KEY = 'rag-agent:user:profile:v1:harri';
const USER_CACHE_TTL_SECONDS = 60;

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    private readonly redisService: RedisService,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  // 暂时模拟数据库中的用户数据
  private user: UserProfile = {
    name: 'harri',
    sex: 'male',
  };

  async getUser(): Promise<UserProfileResponse> {
    const cachedUser = await this.redisService.get(USER_CACHE_KEY);

    if (cachedUser !== null) {
      this.logger.log('User cache hit');

      const user = JSON.parse(cachedUser) as UserProfile;

      return {
        ...user,
        source: 'redis',
      };
    }

    this.logger.log('User cache miss');

    // 暂时模拟从数据库查询
    const user: UserProfile = {
      name: 'harri',
      sex: 'male',
    };

    await this.redisService.set(
      USER_CACHE_KEY,
      JSON.stringify(user),
      USER_CACHE_TTL_SECONDS,
    );

    return {
      ...user,
      source: 'database',
    };
  }

  async updateUser(user: UserProfile) {
    // 第一步：模拟更新数据库
    this.user = user;

    // 第二步：删除旧缓存
    const deletedCount = await this.redisService.delete(USER_CACHE_KEY);

    return {
      ...this.user,
      cacheDeleted: deletedCount > 0,
    };
  }

  async getUserFromDatabase() {
    const user = await this.userRepository.findOneBy({
      email: 'student@example.com',
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return user;
  }

  async createUser(dto: CreateUserDto): Promise<UserEntity> {
    const user = this.userRepository.create({
      email: dto.email,
      name: dto.name,
      gender: dto.gender ?? null,
    });

    return this.userRepository.save(user);
  }
}
