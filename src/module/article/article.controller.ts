import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ArticleService } from '#app/module/article/article.service.js';
import { AuthGuard } from '#app/module/user/guards/auth.guard.js';
import { User } from '#app/module/user/decorators/user.decorator.js';
import { CreateArticleDto } from '#app/module/article/dto/create-article.dto.js';
import { UserEntity } from '#app/module/user/user.entity.js';
import { ArticleResponseInterface } from '#app/module/article/types/article-response.interface.js';
import { ArticlesResponseInterface } from '#app/module/article/types/articles-response.interface.js';
import { UpdateArticleDto } from '#app/module/article/dto/update-article.dto.js';

@Controller('articles')
export class ArticleController {
    constructor(private readonly articleService: ArticleService) {}

    @Get('')
    async getAll(
        @User('id') userId: number,
        @Query('') query: any,
    ): Promise<ArticlesResponseInterface> {
        return this.articleService.findAll(userId, query);
    }

    @Get('/feed')
    @UseGuards(AuthGuard)
    async feedArticlesCreatedByFollowedUsers(
        @User('id') userId: number,
        @Query('') query: any,
    ): Promise<ArticlesResponseInterface> {
        return this.articleService.getFeed(userId, query);
    }

    @Post('')
    @UseGuards(AuthGuard)
    async create(
        @User() user: UserEntity,
        @Body('article') createArticleDto: CreateArticleDto,
    ): Promise<ArticleResponseInterface> {
        const article = await this.articleService.createArticle(
            user,
            createArticleDto,
        );

        return this.articleService.buildArticleResponse(article);
    }

    @Get(':slug')
    async getArticle(
        @Param('slug') slug: string,
    ): Promise<ArticleResponseInterface> {
        const article = await this.articleService.getArticle(slug);
        return this.articleService.buildArticleResponse(article);
    }

    @Delete(':slug')
    @UseGuards(AuthGuard)
    async deleteArticle(
        @User('id') userId: number,
        @Param('slug') slug: string,
    ) {
        return this.articleService.deleteArticle(userId, slug);
    }

    @Put(':slug')
    @UseGuards(AuthGuard)
    async updateArticle(
        @User('id') userId: number,
        @Param('slug') slug: string,
        @Body('article') updateArticleDto: UpdateArticleDto,
    ): Promise<ArticleResponseInterface> {
        const article = await this.articleService.updateArticle(
            userId,
            slug,
            updateArticleDto,
        );
        return this.articleService.buildArticleResponse(article);
    }

    @Post('/:slug/favorite')
    @UseGuards(AuthGuard)
    async addToFavorite(
        @User('id') userId: number,
        @Param('slug') slug: string,
    ): Promise<ArticleResponseInterface> {
        const article = await this.articleService.addToFavorite(userId, slug);
        return this.articleService.buildArticleResponse(article!);
    }

    @Delete('/:slug/favorite')
    @UseGuards(AuthGuard)
    async removeFromFavorite(
        @User('id') userId: number,
        @Param('slug') slug: string,
    ): Promise<ArticleResponseInterface> {
        const article = await this.articleService.removeFavorite(userId, slug);
        return this.articleService.buildArticleResponse(article!);
    }
}
