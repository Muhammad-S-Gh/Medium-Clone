import { NestFactory } from '@nestjs/core';
import { RequestMethod } from '@nestjs/common';
import { AppModule } from '#app/app.module.js';
import { BackendValidationPipe } from '#app/shared/pipes/backend-validation.pipe.js';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.useGlobalPipes(new BackendValidationPipe());
    app.setGlobalPrefix('api', {
        exclude: [{ path: '', method: RequestMethod.GET }],
    });
    app.enableCors({
        origin: 'http://localhost:4200',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        credentials: true,
    });
    await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
