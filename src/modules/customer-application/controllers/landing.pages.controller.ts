import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Query,
  Param,
  Put,
  Delete,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { LandingPagesService } from '../services/landing.pages.service';
import {
  Cacheable,
  HttpCacheInterceptor,
} from 'src/core/Interceptors/http-cache.interceptor';

@Controller('landing-pages')
@UseInterceptors(HttpCacheInterceptor)
export class LandingPagesController {
  constructor(private readonly landingPagesService: LandingPagesService) {}

  @Get('location/:location')
  @Cacheable(300)
  async getLocationData(@Param('location') location: string) {
    return this.landingPagesService.getLocationData(location);
  }

  @Get('category/:category')
  @Cacheable(300)
  async getCategoryData(@Param('category') category: string) {
    return this.landingPagesService.getCategoryData(category);
  }

  @Get('data/:location/:category')
  @Cacheable(300)
  async getLocationCategoryData(
    @Param('location') location: string,
    @Param('category') category: string,
  ) {
    return this.landingPagesService.getLocationCategoryData(location, category);
  }

  @Get('routes')
  @Cacheable(300)
  async getRoutes() {
    return this.landingPagesService.getRoutes();
  }
}
