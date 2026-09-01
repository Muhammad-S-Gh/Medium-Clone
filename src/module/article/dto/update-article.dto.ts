import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateArticleDto {
    @IsString()
    @IsOptional()
    @IsNotEmpty({ message: 'Title cannot be empty or blank spaces' })
    title: string;

    @IsEmail()
    @IsOptional()
    @IsNotEmpty({ message: 'Description cannot be empty or blank spaces' })
    description: string;

    @IsOptional()
    @IsNotEmpty({ message: 'Body cannot be empty or blank spaces' })
    body: string;

    @IsOptional()
    @IsNotEmpty({ message: 'Tags list cannot be empty or blank spaces' })
    tagList: string[];
}
