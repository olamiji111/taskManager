import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEmail } from 'class-validator';

export class UpdateUserDto {
    @ApiPropertyOptional({
        example: 'Ola Gren',
    })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiPropertyOptional({
        example: 'ola@test.com',
    })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiPropertyOptional({
        example: 'USER',
        enum: ['USER', 'ADMIN'],
    })
    @IsOptional()
    @IsString()
    role?: 'USER' | 'ADMIN';
}
