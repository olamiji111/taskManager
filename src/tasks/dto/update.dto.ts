import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateTaskDto {
    @ApiPropertyOptional({
        example: 'Learn NestJS Advanced',
    })
    @IsString()
    @IsOptional()
    title?: string;

    @ApiPropertyOptional({
        example: 'Finish Swagger integration',
    })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({
        example: 'PENDING',
        enum: ['PENDING', 'IN_PROGRESS', 'DONE'],
    })
    @IsString()
    @IsOptional()
    status?: 'PENDING' | 'IN_PROGRESS' | 'DONE';
}
