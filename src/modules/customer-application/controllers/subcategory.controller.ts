import { Controller, Get, Param, Body, Put, Post, Delete, UseGuards, UseInterceptors } from '@nestjs/common';
import { SubCategoryService } from '../services/subcategory.service';
import { PermissionsGuard } from 'src/core/guards/permissions.guard';
import { inventoryPermissions } from './customizations.controller';
import {
  Cacheable,
  CacheEvict,
  HttpCacheInterceptor,
} from 'src/core/Interceptors/http-cache.interceptor';

@Controller('subcategory')
@UseInterceptors(HttpCacheInterceptor)
export class SubCategoryController {
  constructor(private readonly subCategoryService: SubCategoryService) {}

  @Get(':categoryId')
  @Cacheable(300)
  async getAllCategories(@Param('categoryId') categoryId: string) {
    return this.subCategoryService.getAllSubCategoriesByCategory(parseInt(categoryId));
  }

  @Post()
  @UseGuards(PermissionsGuard(inventoryPermissions))
  @CacheEvict('/subcategory', '/category')
  async createNewSubCategory(@Body() subCategories: any[]) {
    return this.subCategoryService.createNewSubCategory(subCategories);
  }

  @Put()
  @UseGuards(PermissionsGuard(inventoryPermissions))
  @CacheEvict('/subcategory', '/category')
  async updateSubCategory(@Body() subCategories: any[]) {
    return this.subCategoryService.updateSubCategory(subCategories);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard(inventoryPermissions))
  @CacheEvict('/subcategory', '/category')
  async deleteCategoryById(@Param('id') id: string) {
    return this.subCategoryService.deleteSubCategory(parseInt(id));
  }

  @Delete()
  @UseGuards(PermissionsGuard(inventoryPermissions))
  @CacheEvict('/subcategory', '/category')
  async deleteMultipleCategories(@Body() subCategories: any[]) {
    return this.subCategoryService.deleteSubCategory(subCategories);
  }

  @Get(':subCategoryId/:subCategoryStyleId')
  @Cacheable(300)
  async getSubCategoryStyle(@Param('subCategoryId') subCategoryId: string, @Param('subCategoryStyleId') subCategoryStyleId: string) {
    return this.subCategoryService.getSubCategoryStyle(subCategoryId, subCategoryStyleId);
  }
}
