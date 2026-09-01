import { Controller, Get } from '@nestjs/common';
import { TagService } from '#app/module/tag/tag.service.js';
import { TagEntity } from '#app/module/tag/tag.entity.js';

@Controller('tags')
export class TagController {
    constructor(private readonly tagService: TagService) {}

    @Get('/')
    async findAll(): Promise<{ tags: string[] }> {
        const tags = await this.tagService.findAll();
        return {
            tags: tags.map((tag) => tag.name),
        };
    }
}
