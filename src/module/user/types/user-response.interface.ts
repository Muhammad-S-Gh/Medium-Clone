import { UserType } from '#app/module/user/types/user.type.js';

export interface UserResponseInterface {
    user: UserType & { token: string };
}
