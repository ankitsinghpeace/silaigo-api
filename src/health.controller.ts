import { Controller, Get } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { RedisService } from './core/redis/redis.service';

@Controller()
export class HealthController {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly redisService: RedisService,
  ) {}

  @Get('health')
  async check() {
    let redisStatus = 'down';
    try {
      await this.redisService.getClient().ping();
      redisStatus = 'up';
    } catch {
      // redis unreachable
    }

    return {
      status: 'ok',
      mongo: this.connection.readyState === 1 ? 'up' : 'down',
      redis: redisStatus,
      timestamp: new Date().toISOString(),
    };
  }
}
