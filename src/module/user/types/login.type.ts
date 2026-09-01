import { UserEntity } from '#app/module/user/user.entity.js';

export type LoginType = Pick<UserEntity, 'email' | 'password'>;
