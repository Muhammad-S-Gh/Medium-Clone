import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { CreateUserDto } from '#app/module/user/dto/create-user.dto.js';
import { UserEntity } from '#app/module/user/user.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import jwt, { type Algorithm, type SignOptions } from 'jsonwebtoken';
import { UserResponseInterface } from '#app/module/user/types/user-response.interface.js';
import { LoginType } from '#app/module/user/types/login.type.js';
import { compare } from 'bcrypt';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        private readonly configService: ConfigService,
    ) {}

    async save(user: UserEntity): Promise<UserEntity> {
        return this.userRepository.save(user);
    }

    async followUser(followerId: number, followedId: number): Promise<void> {
        await this.userRepository
            .createQueryBuilder()
            .relation(UserEntity, 'following')
            .of(followerId)
            .add(followedId);
    }

    async unFollowUser(followerId: number, followedId: number): Promise<void> {
        await this.userRepository
            .createQueryBuilder()
            .relation(UserEntity, 'following')
            .of(followerId)
            .remove(followedId);
    }

    async isFollowing(
        followerId: number,
        followedId: number,
    ): Promise<boolean> {
        // General reach to any table
        const exists = await this.userRepository.manager
            .createQueryBuilder()
            .select('2') // No column is selected append 1 as value. { '?column?': 1 }
            .from('follows', 'follow')
            .where('follow.follower_id = :followerId', { followerId })
            .andWhere('follow.followed_id = :followedId', { followedId })
            .limit(1) // Stop after returning one record.
            .getRawOne();

        return !!exists; // Double flipping to converts any value into a strict boolean (true or false) and returns it.
    }

    async getProfile(username: string): Promise<UserEntity> {
        const user = await this.userRepository.findOne({
            where: {
                username,
            },
            select: {
                id: true,
                username: true,
                bio: true,
                image: true,
            },
        });
        if (!user) {
            throw new HttpException(
                'User does not exist',
                HttpStatus.NOT_FOUND,
            );
        }
        return user;
    }

    async findByUsername(username: string): Promise<UserEntity> {
        const user = await this.userRepository.findOne({
            where: {
                username,
            },
            relations: {
                favorites: true,
                following: true,
                followers: true,
            },
        });
        if (!user) {
            throw new HttpException(
                'User does not exist',
                HttpStatus.NOT_FOUND,
            );
        }
        return user;
    }

    async findByIdWithFollows(id: number): Promise<UserEntity> {
        const user = await this.userRepository.findOne({
            where: { id },
            relations: {
                favorites: true,
                following: true,
                followers: true,
            },
        });
        if (!user) {
            throw new HttpException(
                'User does not exist',
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }
        return user;
    }

    async findById(id: number): Promise<UserEntity> {
        const user = await this.userRepository.findOne({
            where: { id },
            relations: {
                favorites: true,
                // following: true,
                // followers: true,
            },
        });
        if (!user) {
            throw new HttpException(
                'User does not exist',
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }
        return user;
    }

    async createUser(createUserDto: CreateUserDto): Promise<UserEntity> {
        const errorResponse: {
            errors: Record<string, string>;
        } = {
            errors: {},
        };

        const userByEmail = await this.userRepository.findOne({
            where: { email: createUserDto.email },
        });

        const userByUsername = await this.userRepository.findOne({
            where: { username: createUserDto.username },
        });

        if (userByEmail) {
            errorResponse.errors['email'] = 'This email is taken';
        }

        if (userByUsername) {
            errorResponse.errors['username'] = 'This username is taken';
        }

        if (userByEmail || userByUsername) {
            throw new HttpException(
                errorResponse,
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }

        const newUser = new UserEntity();
        Object.assign(newUser, createUserDto);
        return await this.userRepository.save(newUser);
    }

    generateJWT(user: UserEntity): string {
        const secret = this.configService.getOrThrow<string>('auth.secret');
        const expiresIn =
            this.configService.getOrThrow<SignOptions['expiresIn']>('auth.ttl');
        const algorithm =
            this.configService.getOrThrow<Algorithm>('auth.algorithm');

        return jwt.sign(
            {
                id: user.id,
                username: user.username,
                email: user.email,
            },
            secret,
            {
                algorithm,
                expiresIn,
            },
        );
    }

    buildUserResponse(
        user: UserEntity | null | undefined,
    ): UserResponseInterface {
        if (!user) {
            throw new HttpException(
                'User does not exists',
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }
        return {
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                bio: user.bio,
                image: user.image,
                favorites: user.favorites,
                token: this.generateJWT(user),
            },
        };
    }

    async login(loginCredentials: LoginType): Promise<UserEntity> {
        const errorResponse = {
            errors: {
                'Incorrect Credentials': 'Password or Email is Incorrect',
            },
        };

        const user = await this.userRepository
            .createQueryBuilder('user')
            .addSelect('user.password')
            .where('user.email = :email', { email: loginCredentials.email })
            .getOne();

        if (!user) {
            throw new HttpException(
                errorResponse,
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }

        const passwordMatch = await compare(
            loginCredentials.password,
            user.password,
        );

        if (!passwordMatch) {
            throw new HttpException(
                errorResponse,
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }
        return user;
    }

    async updateUser(id: number, data: UpdateUserDto): Promise<UserEntity> {
        const user = await this.findById(id);

        if (!user) {
            throw new HttpException(
                'User does not exists',
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }

        if (Object.keys(data).length === 0) {
            return user;
        }

        Object.assign(user, data);
        await this.userRepository.save(user);

        const updatedUser = await this.findById(id);
        if (!updatedUser) {
            throw new HttpException(
                'User does not exists',
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }

        return updatedUser;
    }
}
