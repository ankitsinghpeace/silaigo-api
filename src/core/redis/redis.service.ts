import { Injectable, OnModuleDestroy, Global } from '@nestjs/common';
import Redis from 'ioredis';
import { Logger } from '@nestjs/common';


@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private redisClient: Redis;
  // Namespaces every key (e.g. "dev:" / "prod:") so multiple environments
  // can safely share one Redis instance.
  private readonly keyPrefix = process.env.REDIS_PREFIX || '';

  private prefixed(key: string): string {
    return `${this.keyPrefix}${key}`;
  }

  constructor() {    
    try {
      console.log("run")
    this.redisClient = new Redis(process.env.REDIS_CONN_URL!);

      this.redisClient.on('connect', () => {
        this.logger.log('Successfully connected to Redis');
      });

      this.redisClient.on('error', (error) => {
        this.logger.error('Redis connection error:', error);
      });

    } catch (error) {
      this.logger.error('Failed to initialize Redis connection:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    if (this.redisClient) {
      await this.redisClient.quit();
      this.logger.log('Redis connection closed');
    }
  }

  getClient(): Redis {
    return this.redisClient;
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    const k = this.prefixed(key);
    if (ttl) {
      await this.redisClient.setex(k, ttl, value);
    } else {
      await this.redisClient.set(k, value);
    }
  }

  async get(key: string): Promise<string | null> {
    return await this.redisClient.get(this.prefixed(key));
  }

  async del(key: string): Promise<void> {
    await this.redisClient.del(this.prefixed(key));
  }

  async delByPattern(pattern: string): Promise<number> {
    // `pattern` is matched against already-prefixed keys, so prefix it too.
    const fullPattern = this.prefixed(pattern);
    let cursor = '0';
    let deleted = 0;
    do {
      const [nextCursor, keys] = await this.redisClient.scan(
        cursor,
        'MATCH',
        fullPattern,
        'COUNT',
        200,
      );
      cursor = nextCursor;
      if (keys.length > 0) {
        // Keys returned by SCAN already include the prefix — delete raw.
        deleted += await this.redisClient.del(...keys);
      }
    } while (cursor !== '0');
    return deleted;
  }

  async incr(key: string): Promise<number> {
    return await this.redisClient.incr(this.prefixed(key));
  }

  async expire(key: string, seconds: number): Promise<void> {
    await this.redisClient.expire(this.prefixed(key), seconds);
  }

  async clearCustomerListCache() {

      const pattern = this.prefixed('customers_*');
      const keys = await this.redisClient.keys(pattern);

      if (keys.length > 0) {
        await this.redisClient.del(...keys);
        console.log(`Cleared ${keys.length} customer cache keys`);
      }

  }
  
}
