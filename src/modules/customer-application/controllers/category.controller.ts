import {
  Controller,
  Get,
  Param,
  Body,
  Put,
  Post,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CategoryService } from '../services/category.service';
import { PermissionsGuard } from 'src/core/guards/permissions.guard';
import { UpdateCategoryDto } from '../dto/category.dto';
import { inventoryPermissions } from './customizations.controller';
import {
  Cacheable,
  CacheEvict,
  HttpCacheInterceptor,
} from 'src/core/Interceptors/http-cache.interceptor';


@Controller('category')
@UseInterceptors(HttpCacheInterceptor)
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @Cacheable(300)
  async getAllCategories(
    @Query('audience') audience?: 'women' | 'men' | 'unisex',
  ) {
    return this.categoryService.getAllCategories(audience);
  }

  @Get(':type')
  @Cacheable(300)
  async getCategoryTypeData(@Param('type') type: string) {
    return this.categoryService.getCategoryTypeData(type);
  }
  @Get('id/:id')
  @Cacheable(300)
  async getCategoryDetails(@Param('id') categoryId: number) {
    return this.categoryService.getCategoryDetails(categoryId);
  }

  
  @Post()
  @UseGuards(PermissionsGuard(inventoryPermissions))
  @CacheEvict('/category', '/subcategory')
  async createCategory(@Body() category: any) {
    return this.categoryService.createCategory(category);
  }

  @Put()
  @UseGuards(PermissionsGuard(inventoryPermissions))
  @CacheEvict('/category', '/subcategory')
  async editCategory(@Body() category: UpdateCategoryDto) {
    this.categoryService.editCategory(category);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard(inventoryPermissions))
  @CacheEvict('/category', '/subcategory')
  async deleteCategory(@Param('id') id: string) {
    return this.categoryService.deleteCategory(parseInt(id));
  }

  @Put('id/:id')
  @UseGuards(PermissionsGuard(inventoryPermissions))
  @CacheEvict('/category', '/subcategory')
  async updateCategoryStyles(@Body() data: any, @Param('id') id: number) {
    return this.categoryService.updateCategoryStyles(data, id);
  }
}
