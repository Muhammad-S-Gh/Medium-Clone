import slugify from 'slugify';
import { Repository, DeleteResult } from 'typeorm';
import { randomBytes } from 'crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from '#app/module/user/user.entity.js';
import { CreateArticleDto } from '#app/module/article/dto/create-article.dto.js';
import { ArticleEntity } from '#app/module/article/article.entity.js';
import { ArticleResponseInterface } from '#app/module/article/types/article-response.interface.js';
import { UpdateArticleDto } from '#app/module/article/dto/update-article.dto.js';
import { ArticlesResponseInterface } from '#app/module/article/types/articles-response.interface.js';
import { UserService } from '#app/module/user/user.service.js';

@Injectable()
export class ArticleService {
    constructor(
        @InjectRepository(ArticleEntity)
        private readonly articleRepository: Repository<ArticleEntity>,
        private readonly userService: UserService,
    ) {}

    async findAll(
        userId: number,
        query: any,
    ): Promise<ArticlesResponseInterface> {
        const queryBuilder = this.articleRepository
            .createQueryBuilder('articles') // articles is the table name
            .leftJoinAndSelect('articles.author', 'author')
            .orderBy('articles.createdAt', 'DESC');

        if (query.tag) {
            queryBuilder.andWhere('articles.tagList LIKE :tag', {
                tag: `%${query.tag}%`,
            });
        }

        if (query.author) {
            const author = await this.userService.findByUsername(query.author);

            queryBuilder.andWhere('articles.authorId = :id', {
                id: author.id,
            });
        }

        if (query.favorited) {
            const author = await this.userService.findByUsername(
                query.favorited,
            );

            const ids = author.favorites.map((el) => el.id);

            if (ids.length > 0) {
                queryBuilder.andWhere('articles.id IN (:...ids)', { ids });
            } else {
                queryBuilder.andWhere('1=0');
            }
        }

        const articlesCount = await queryBuilder.getCount(); // All count

        if (query.limit) {
            queryBuilder.limit(query.limit);
        }

        if (query.offset) {
            queryBuilder.offset(query.offset);
        }

        let favoriteIds: number[] = [];

        if (userId) {
            const user = await this.userService.findById(userId);
            favoriteIds = user.favorites.map((favorite) => favorite.id);
        }

        const articles = await queryBuilder.getMany();
        const articlesWithFavorited = articles.map((article) => {
            const favorited = favoriteIds.includes(article.id);

            return { ...article, favorited };
        });

        return { articles: articlesWithFavorited, articlesCount };
    }

    async getFeed(
        userId: number,
        query: any,
    ): Promise<ArticlesResponseInterface> {
        const user = await this.userService.findByIdWithFollows(userId);
        const followedIds = user.following.map(
            (followedUser) => followedUser.id,
        );

        if (followedIds.length === 0) {
            return { articles: [], articlesCount: 0 };
        }

        const queryBuilder = await this.articleRepository
            .createQueryBuilder('article')
            .innerJoin('article.author', 'author')
            .where('author.id IN (:...followedIds)', { followedIds })
            .orderBy('article.createdAt', 'DESC');

        const articlesCount = await queryBuilder.getCount();

        if (query.limit) queryBuilder.limit(query.limit);
        if (query.offset) queryBuilder.offset(query.offset);

        const articles = await queryBuilder.getMany();

        const favoriteIds = user.favorites.map((favorite) => favorite.id);

        const articlesWithFavorited = articles.map((article) => {
            const favorited = favoriteIds.includes(article.id);

            return { ...article, favorited };
        });

        return { articles: articlesWithFavorited, articlesCount };
    }

    async createArticle(
        user: UserEntity,
        createArticleDto: CreateArticleDto,
    ): Promise<ArticleEntity> {
        const article = new ArticleEntity();
        Object.assign(article, createArticleDto);
        if (!article.tagList) article.tagList = [];
        article.author = user;
        article.slug = this.getSlug(createArticleDto.title);
        return this.articleRepository.save(article);
    }

    async getArticle(slug: string): Promise<ArticleEntity> {
        const article = await this.articleRepository.findOneBy({ slug });
        if (!article)
            throw new HttpException(
                'Article does not exist',
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        return article;
    }

    async deleteArticle(userId: number, slug: string): Promise<DeleteResult> {
        const article = await this.getArticle(slug);
        if (!article) {
            throw new HttpException(
                'Article does not exist',
                HttpStatus.NOT_FOUND,
            );
        }
        if (article.author.id !== userId) {
            throw new HttpException(
                'You are not the article author',
                HttpStatus.FORBIDDEN,
            );
        }

        return this.articleRepository.delete({ slug });
    }

    async updateArticle(
        userId: number,
        slug: string,
        data: UpdateArticleDto,
    ): Promise<ArticleEntity> {
        const article = await this.getArticle(slug);
        if (!article) {
            throw new HttpException(
                'Article does not exist',
                HttpStatus.NOT_FOUND,
            );
        }
        if (article.author.id !== userId) {
            throw new HttpException(
                'You are not the article author',
                HttpStatus.FORBIDDEN,
            );
        }

        Object.assign(article, data);

        if (data.title) {
            article.slug = this.getSlug(data.title);
        }

        await this.articleRepository.save(article);

        const updatedArticle = await this.getArticle(article.slug);

        return updatedArticle;
    }

    async addToFavorite(userId: number, slug: string): Promise<ArticleEntity> {
        const article = await this.getArticle(slug);
        const user = await this.userService.findById(userId);

        const isNotFavorited = user.favorites.findIndex(
            (articleInFavorites) => articleInFavorites.id === article.id,
        );

        if (isNotFavorited === -1) {
            user.favorites.push(article);
            article.favoritesCount++;
            await this.userService.save(user);
            await this.articleRepository.save(article);
        }

        return article;
    }

    async removeFavorite(userId: number, slug: string): Promise<ArticleEntity> {
        const article = await this.getArticle(slug);
        const user = await this.userService.findById(userId);

        const articleIndex = user.favorites.findIndex(
            (articleInFavorites) => articleInFavorites.id === article.id,
        );

        if (articleIndex >= 0) {
            user.favorites.splice(articleIndex, 1);
            article.favoritesCount--;
            await this.userService.save(user);
            await this.articleRepository.save(article);
        }

        return article;
    }

    buildArticleResponse(article: ArticleEntity): ArticleResponseInterface {
        return { article };
    }

    private getSlug(title: string): string {
        return (
            slugify(title, { lower: true }) +
            '-' +
            randomBytes(6).toString('hex')
        );
    }
}
