import { Injectable } from '@nestjs/common';
import { Repository } from "typeorm";
import { TagEntity } from '#app/module/tag/tag.entity.js';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class TagService {
    constructor(
        @InjectRepository(TagEntity) private readonly tagRepository : Repository<TagEntity>
    ){} 

    async findAll(): Promise<TagEntity[]> {
        return await this.tagRepository.find();
    }
}
