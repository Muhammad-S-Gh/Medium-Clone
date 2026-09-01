import { UserType } from '#app/module/user/types/user.type.js';

export type ProfileType = UserType & { following: boolean };
