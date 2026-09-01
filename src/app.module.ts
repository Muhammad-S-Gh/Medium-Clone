import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from '#app/app.controller.js';
import { AppService } from '#app/app.service.js';
import { TagModule } from '#app/module/tag/tag.module.js';
import { TagController } from '#app/module/tag/tag.controller.js';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '#app/module/user/user.module.js';
import { UserController } from '#app/module/user/user.controller.js';
import databaseConfig from '#app/config/database.config.js';
import authConfig from '#app/config/auth.config.js';
import { AuthMiddleware } from '#app/module/user/middlewares/auth.middleware.js';
import { ArticleModule } from '#app/module/article/article.module.js';
import { ArticleController } from '#app/module/article/article.controller.js';
import { ProfileModule } from './module/profile/profile.module.js';
import { ProfileController } from './module/profile/profile.controller.js';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
            load: [databaseConfig, authConfig],
        }),
        TypeOrmModule.forRootAsync(databaseConfig.asProvider()),
        TagModule,
        UserModule,
        ArticleModule,
        ProfileModule,
    ],

    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {
    configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(AuthMiddleware)
            .forRoutes(
                TagController,
                UserController,
                ArticleController,
                ProfileController,
            );
    }
}
