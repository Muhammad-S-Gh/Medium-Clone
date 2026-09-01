import { UserEntity } from '#app/module/user/user.entity.js';
import { Request } from 'express';

export interface ExpressRequest extends Request {
    user?: UserEntity | null;
}
