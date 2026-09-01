import { Module } from '@nestjs/common';
import { UserController } from '#app/module/user/user.controller.js';
import { UserService } from '#app/module/user/user.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '#app/module/user/user.entity.js';
import { AuthGuard } from './guards/auth.guard.js';

@Module({
    imports: [TypeOrmModule.forFeature([UserEntity])],
    controllers: [UserController],
    providers: [UserService, AuthGuard],
    exports: [UserService],
})
export class UserModule {}
