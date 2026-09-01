import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import { UserService } from '#app/module/user/user.service.js';
import { CreateUserDto } from '#app/module/user/dto/create-user.dto.js';
import { UserResponseInterface } from '#app/module/user/types/user-response.interface.js';
import { loginDto } from '#app/module/user/dto/login.dto.js';
import { User } from '#app/module/user/decorators/user.decorator.js';
import { UserEntity } from '#app/module/user/user.entity.js';
import { AuthGuard } from '#app/module/user/guards/auth.guard.js';
import { UpdateUserDto } from '#app/module/user/dto/update-user.dto.js';

@Controller('')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Post('users')
    async createUser(
        @Body('user') createUserDto: CreateUserDto,
    ): Promise<UserResponseInterface> {
        const user = await this.userService.createUser(createUserDto);
        return this.userService.buildUserResponse(user);
    }

    @Post('users/login')
    async login(@Body('user') loginDto: loginDto): Promise<UserResponseInterface> {
        const user = await this.userService.login(loginDto);
        return this.userService.buildUserResponse(user);
    }

    @Get('user')
    @UseGuards(AuthGuard)
    async currentuser(
        @User() user: UserEntity,
    ): Promise<UserResponseInterface> {
        return this.userService.buildUserResponse(user);
    }

    @Put('user')
    @UseGuards(AuthGuard)
    async updateUser(
        @User('id') id: number,
        @Body('user') updateUserDto: UpdateUserDto,
    ): Promise<UserResponseInterface> {
        const user = await this.userService.updateUser(id, updateUserDto);
        return this.userService.buildUserResponse(user);
    }
}
