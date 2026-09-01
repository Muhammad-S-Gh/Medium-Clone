import {
    ArgumentMetadata,
    HttpException,
    HttpStatus,
    Injectable,
    PipeTransform,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';

@Injectable()
export class BackendValidationPipe implements PipeTransform {
    async transform(value: any, { metatype }: ArgumentMetadata) {
        if (!metatype || !this.toValidate(metatype)) {
            return value;
        }
        const object = plainToInstance(metatype, value);
        const errors = await validate(object);

        if (errors.length > 0) {
            throw new HttpException(
                { errors: this.formatErrors(errors) },
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }
        return object;
    }

    formatErrors(errors: ValidationError[]) {
        return errors.reduce<Record<string, string[]>>((acc, error) => {
            acc[error.property] = Object.values(error.constraints ?? {});
            return acc;
        }, {});
    }

    private toValidate(metatype: Function): boolean {
        const types: Function[] = [String, Boolean, Number, Array, Object];
        return !types.includes(metatype);
    }
}
