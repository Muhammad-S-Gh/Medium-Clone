import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateUserDto {
    @IsString()
    @IsOptional()
    @IsNotEmpty({ message: 'Username cannot be empty or blank spaces' })
    username: string;

    @IsEmail()
    @IsOptional()
    @IsNotEmpty({ message: 'Email cannot be empty or blank spaces' })
    email: string;

    @IsOptional()
    @IsNotEmpty({ message: 'Bio cannot be empty or blank spaces' })
    bio: string;

    @IsOptional()
    @IsNotEmpty({ message: 'Image cannot be empty or blank spaces' })
    image: string;
}
