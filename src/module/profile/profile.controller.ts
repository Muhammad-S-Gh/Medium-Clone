import {
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { User } from '#app/module/user/decorators/user.decorator.js';
import { ProfileService } from '#app/module/profile/profile.service.js';
import { ProfileResponseInterface } from '#app/module/profile/types/profile-response.interface.js';
import { AuthGuard } from '#app/module/user/guards/auth.guard.js';

@Controller('profiles')
export class ProfileController {
    constructor(private readonly profileService: ProfileService) {}

    @Get(':username')
    async getProfile(
        @User('id') userId: number | null,
        @Param('username') profileUsername: string,
    ): Promise<ProfileResponseInterface> {
        const profile = await this.profileService.getProfile(
            userId,
            profileUsername,
        );
        return this.profileService.buildProfileResponse(profile);
    }

    @Post(':username/follow')
    @UseGuards(AuthGuard)
    async followUser(
        @User('id') userId: number,
        @Param('username') profileUsername: string,
    ): Promise<ProfileResponseInterface> {
        const profile = await this.profileService.followProfile(
            userId,
            profileUsername,
        );
        return this.profileService.buildProfileResponse(profile);
    }

    @Delete(':username/follow')
    @UseGuards(AuthGuard)
    async unFollowUser(
        @User('id') userId: number,
        @Param('username') profileUsername: string,
    ): Promise<ProfileResponseInterface> {
        const profile = await this.profileService.unFollowProfile(
            userId,
            profileUsername,
        );
        return this.profileService.buildProfileResponse(profile);
    }
}
