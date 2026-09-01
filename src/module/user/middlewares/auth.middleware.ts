import { ExpressRequest } from '#app/shared/types/express-request.interface.js';
import {
    HttpException,
    HttpStatus,
    Injectable,
    NestMiddleware,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserService } from '#app/module/user/user.service.js';
import { JwtPayloadInterface } from '#app/module/user/types/jwt-payload.interface.js';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
    constructor(
        private readonly configService: ConfigService,
        private readonly userService: UserService,
    ) {}

    async use(req: ExpressRequest, _: Response, next: NextFunction) {
        if (!req.headers.authorization) {
            req.user = null;
            return next();
        }

        try {
            const token = req.headers.authorization.split(' ')[1];
            const secret = this.configService.getOrThrow<string>('auth.secret');
            const decode = jwt.verify(token, secret) as JwtPayloadInterface;

            const user = await this.userService.findById(decode.id);
            if (!user) {
                throw new HttpException(
                    'User attached to this token no longer exists',
                    HttpStatus.UNAUTHORIZED,
                );
            }
            req.user = user;

            return next();
        } catch (error: any) {
            console.error('JWT Verification Failed Error:', error.message);
            req.user = null;
            return next();
        }
    }
}
