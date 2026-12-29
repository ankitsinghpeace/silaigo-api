import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  MeasurementCategoryDto,
  MeasurementFieldDto,
} from '../dto/measurement.dto';
import { MeasurementsService } from '../services/measurements.service';
import { PermissionsGuard } from 'src/core/guards/permissions.guard';
import { PermissionSubType, PermissionType } from 'core-db/enums';
import {
  Cacheable,
  CacheEvict,
  HttpCacheInterceptor,
} from 'src/core/Interceptors/http-cache.interceptor';

@Controller('measurement-category')
@UseInterceptors(HttpCacheInterceptor)
export class MeasurementsCategoryController {
  constructor(
    private readonly measurementCategoryService: MeasurementsService,
  ) {}

  @Get()
  @Cacheable(300)
  listCategories() {
    return this.measurementCategoryService.listCategories();
  }

  @Post()
  @UseGuards(
    PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.CREATE}`]),
  )
  @CacheEvict('/measurement-category')
  createCategory(@Body() data: MeasurementCategoryDto) {
    return this.measurementCategoryService.createCategory(data);
  }

  @Patch()
  @UseGuards(
    PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.EDIT}`]),
  )
  @CacheEvict('/measurement-category')
  updateCategoty(@Body() data: MeasurementCategoryDto) {
    return this.measurementCategoryService.updateCategory(data);
  }

  @Delete(':name')
  @UseGuards(
    PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.DELETE}`]),
  )
  @CacheEvict('/measurement-category')
  removeCategory(@Param('name') name: string) {
    return this.measurementCategoryService.deleteCategory(name);
  }

  @Get('fields')
  @Cacheable(300)
  listMeasurementsFields() {
    return this.measurementCategoryService.listMeasurementsFields();
  }

  @Get('user/:phone')
  @UseGuards(
    PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.VIEW}`]),
  )
  getUserMeasurements(@Param('phone') phone: string) {
    return this.measurementCategoryService.getUserMeasurements(phone);
  }

  @Post('fields')
  @UseGuards(
    PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.CREATE}`]),
  )
  @CacheEvict('/measurement-category')
  createMeasurementFiled(@Body() data: MeasurementFieldDto) {
    return this.measurementCategoryService.addMeasureMentField(data);
  }

  @Delete('fields/:id')
  @UseGuards(
    PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.DELETE}`]),
  )
  @CacheEvict('/measurement-category')
  deleteMeasurementField(@Param('id') id: string) {
    return this.measurementCategoryService.deleteMeasurementField(id);
  }
}
