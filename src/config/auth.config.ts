import { registerAs } from '@nestjs/config';

export default registerAs('auth', () => {
    const secret = process.env.JWT_SECRET;
    const algorithm = process.env.ALGORITHM;
    const ttl = process.env.TTL;

    if (!secret) {
        throw new Error('JWT_SECRET is required');
    }

    return { secret, algorithm, ttl };
});
