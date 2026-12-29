// src/modules/customer-application/controllers/home.page.controller.ts
import {
  Controller,
  Get,
  Param,
  Body,
  Put,
  Post,
  UseInterceptors,
  UploadedFiles,
  UseGuards,
} from '@nestjs/common';
import { PageSectionService } from '../services/page.sections.service';
import {
  FileFieldsInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';
import { uploadFile } from 'src/utils/storage';
import { PermissionsGuard } from 'src/core/guards/permissions.guard';
import { PermissionSubType, PermissionType } from 'core-db/enums';
import {
  Cacheable,
  CacheEvict,
  HttpCacheInterceptor,
} from 'src/core/Interceptors/http-cache.interceptor';

interface FileInfo {
  resourceName: string;
  resourceId: number;
  subResourceName?: string;
  subResourceId?: number;
  fileType: string;
  fileSize: number;
}

const pageSectionsPermissions = [
  `${PermissionType.CONTENT}.${PermissionSubType.CREATE}`,
  `${PermissionType.CONTENT}.${PermissionSubType.EDIT}`,
  `${PermissionType.CONTENT}.${PermissionSubType.DELETE}`,
]

@Controller('page-sections')
@UseInterceptors(HttpCacheInterceptor)
export class PageSectionController {
  constructor(private readonly pageSectionService: PageSectionService) { }

  @Get('/homepage')
  @Cacheable(300)
  async getHomepageData() {
    return this.pageSectionService.getCompleteHomePage();
  }

  @Get('/navbar')
  @Cacheable(300)
  async getNavbarData() {
    return this.pageSectionService.getNavbarData();
  }

  @Get(':type')
  @Cacheable(300)
  async getSectionByType(@Param('type') type: string) {
    return this.pageSectionService.findSectionByType(type);
  }

  @Put(':type')
  @UseGuards(PermissionsGuard(pageSectionsPermissions))
  @CacheEvict('/page-sections')
  async updateSectionByType(@Param('type') type: string, @Body() body: any) {
    return this.pageSectionService.updateSectionByType(type, body);
  }

  @Post('upload-url')
  async getSignedUrl(@Body() fileInfo: FileInfo) {
    return this.pageSectionService.uploadFileService(fileInfo);
  }

  @Post('upload-image')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'file', maxCount: 1 },
      { name: 'fileInfo', maxCount: 1 },
    ]),
  )
  async uploadFile(
    @UploadedFiles()
    files: {
      file?: any;
      fileInfo?: any;
    },
  ) {
    const image = files.file[0];
    const fileInfoBuffer = files.fileInfo[0].buffer;
    const jsonString = fileInfoBuffer.toString('utf8');
    return uploadFile(image, JSON.parse(JSON.stringify(jsonString)));
  }
}
