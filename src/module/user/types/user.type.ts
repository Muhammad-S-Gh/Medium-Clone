import { UserEntity } from '#app/module/user/user.entity.js';

export type UserType = Omit<
    UserEntity,
    | 'hashPassword'
    | 'password'
    | 'articles'
    | 'articles'
    | 'following'
    | 'followers'
>;
