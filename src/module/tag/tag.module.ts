import { Module } from '@nestjs/common';
import { TagController } from '#app/module/tag/tag.controller.js';
import { TagService } from '#app/module/tag/tag.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TagEntity } from '#app/module/tag/tag.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([TagEntity])],
    controllers: [TagController],
    providers: [TagService],
})
export class TagModule {}
