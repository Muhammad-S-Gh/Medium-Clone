import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller.js';
import { ProfileService } from './profile.service.js';
import { UserModule } from '#app/module/user/user.module.js';

@Module({
    imports: [UserModule],
    controllers: [ProfileController],
    providers: [ProfileService],
})
export class ProfileModule {}
