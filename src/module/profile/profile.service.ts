import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { UserService } from '#app/module/user/user.service.js';
import { UserEntity } from '#app/module/user/user.entity.js';
import { ProfileType } from '#app/module/profile/types/profile.type.js';
import { ProfileResponseInterface } from '#app/module/profile/types/profile-response.interface.js';

@Injectable()
export class ProfileService {
    constructor(private readonly userService: UserService) {}

    async getProfile(
        userId: number | null,
        username: string,
    ): Promise<ProfileType> {
        const profile = await this.userService.getProfile(username);
        if (userId) {
            const isUserFollowingProfile = await this.userService.isFollowing(
                userId,
                profile.id,
            );
            return { ...profile, following: isUserFollowingProfile };
        }
        return { ...profile, following: false };
    }

    async followProfile(
        userId: number,
        username: string,
    ): Promise<ProfileType> {
        const profile = await this.userService.getProfile(username);

        if (userId === profile.id) {
            throw new HttpException(
                'You cannot follow your own account',
                HttpStatus.BAD_REQUEST,
            );
        }

        const alreadyFollowing = await this.userService.isFollowing(
            userId,
            profile.id,
        );

        if (alreadyFollowing) {
            throw new HttpException(
                'You are already following this user',
                HttpStatus.CONFLICT,
            );
        }

        await this.userService.followUser(userId, profile.id);

        return { ...profile, following: true };
    }

    async unFollowProfile(
        userId: number,
        username: string,
    ): Promise<ProfileType> {
        const profile = await this.userService.getProfile(username);

        const alreadyFollowing = await this.userService.isFollowing(
            userId,
            profile.id,
        );

        if (!alreadyFollowing) {
            throw new HttpException(
                'You are not following this user',
                HttpStatus.CONFLICT,
            );
        }

        await this.userService.unFollowUser(userId, profile.id);

        return { ...profile, following: false };
    }

    buildProfileResponse(profile: ProfileType): ProfileResponseInterface {
        return { profile };
    }
}
