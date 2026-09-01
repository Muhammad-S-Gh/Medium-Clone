import { Module } from '@nestjs/common';
import { ArticleController } from '#app/module/article/article.controller.js';
import { ArticleService } from '#app/module/article/article.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleEntity } from '#app/module/article/article.entity.js';
import { UserService } from '#app/module/user/user.service.js';
import { UserModule } from '#app/module/user/user.module.js';

@Module({
    imports: [TypeOrmModule.forFeature([ArticleEntity]), UserModule],
    controllers: [ArticleController],
    providers: [ArticleService],
})
export class ArticleModule {}
