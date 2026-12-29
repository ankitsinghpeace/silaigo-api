import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SetMetadata } from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RedisService } from '../redis/redis.service';

export const HTTP_CACHE_TTL_KEY = 'http_cache_ttl';
export const HTTP_CACHE_EVICT_KEY = 'http_cache_evict';

/** Cache a GET response in Redis for `ttlSeconds` (default 300). */
export const Cacheable = (ttlSeconds = 300) =>
  SetMetadata(HTTP_CACHE_TTL_KEY, ttlSeconds);

/** Evict cached GET responses whose URL starts with any of the given paths after a successful mutation. */
export const CacheEvict = (...pathPrefixes: string[]) =>
  SetMetadata(HTTP_CACHE_EVICT_KEY, pathPrefixes);

const KEY_PREFIX = 'httpcache:';

@Injectable()
export class HttpCacheInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly redisService: RedisService,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const handler = context.getHandler();

    const ttl = this.reflector.get<number>(HTTP_CACHE_TTL_KEY, handler);
    const evictPrefixes =
      this.reflector.get<string[]>(HTTP_CACHE_EVICT_KEY, handler) || [];

    // Mutations: run normally, then evict matching cached GETs.
    if (request.method !== 'GET') {
      if (evictPrefixes.length === 0) {
        return next.handle();
      }
      return next.handle().pipe(
        tap(() => {
          void this.evict(evictPrefixes);
        }),
      );
    }

    // Only explicitly opted-in GET routes are cached.
    if (!ttl) {
      return next.handle();
    }

    const key = `${KEY_PREFIX}${request.originalUrl}`;
    try {
      const hit = await this.redisService.get(key);
      if (hit) {
        return of(JSON.parse(hit));
      }
    } catch {
      // Redis unavailable — fall through to the handler.
    }

    return next.handle().pipe(
      tap((data) => {
        if (data === undefined || data === null) return;
        void this.redisService
          .set(key, JSON.stringify(data), ttl)
          .catch(() => {});
      }),
    );
  }

  private async evict(pathPrefixes: string[]) {
    try {
      for (const prefix of pathPrefixes) {
        await this.redisService.delByPattern(`${KEY_PREFIX}${prefix}*`);
      }
    } catch {
      // Eviction failure is non-fatal; TTL will expire stale entries.
    }
  }
}
