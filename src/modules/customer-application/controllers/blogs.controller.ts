import { Body, Controller, Get, Post, Req, Query, Param, Put, Delete, UseGuards, UseInterceptors } from '@nestjs/common';
import { BlogsService } from '../services/blogs.service';
import { CreateBlogDto, BlogQueryDto, BlogReactionDto } from '../dto/blog.dto';
import { PermissionSubType, PermissionType } from 'core-db/enums/permissions.enums';
import { PermissionsGuard } from 'src/core/guards/permissions.guard';
import {
  Cacheable,
  CacheEvict,
  HttpCacheInterceptor,
} from 'src/core/Interceptors/http-cache.interceptor';

@Controller('blogs')
@UseInterceptors(HttpCacheInterceptor)
export class BlogsController {
    constructor(private readonly blogsService: BlogsService) {}

    @Get()
    @Cacheable(300)
    async getBlogs(@Query() query: BlogQueryDto) {
        return this.blogsService.getBlogs(query);
    }


    @Get('admin')
    @UseGuards(PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.VIEW}`]))
    async getBlogsAdmin(@Query() query: BlogQueryDto) {
        return this.blogsService.getBlogsAdmin(query);
    }

    @Get(':slug')
    @Cacheable(300)
    async getBlogBySlug(@Param('slug') slug: string) {
        return this.blogsService.getBlogBySlug(slug);
    }

    @Post()
    @UseGuards(PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.CREATE}`]))
    @CacheEvict('/blogs')
    async createBlog(@Body() blogDto: CreateBlogDto, @Req() req: any) {
        return this.blogsService.createBlog(blogDto, req);
    }

    @Put(':slug')
    @UseGuards(PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.EDIT}`]))
    @CacheEvict('/blogs')
    async updateBlog(@Param('slug') slug: string, @Body() blogDto: CreateBlogDto, @Req() req: any) {
        return this.blogsService.updateBlog(slug, blogDto, req);
    }

    @Delete(':slug')
    @UseGuards(PermissionsGuard([`${PermissionType.CONTENT}.${PermissionSubType.DELETE}`]))
    @CacheEvict('/blogs')
    async deleteBlog(@Param('slug') slug: string, @Req() req: any) {
        return this.blogsService.deleteBlog(slug, req);
    }

    @Post('reaction')
    @CacheEvict('/blogs')
    async addReaction(@Body() reactionDto: BlogReactionDto, @Req() req: any) {
        return this.blogsService.addReaction(reactionDto, req);
    }




}
