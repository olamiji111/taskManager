import {
    Controller,
    Get,
    Patch,
    Delete,
    Param,
    Body,
    Req,
    UseGuards,
} from '@nestjs/common';

import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiBody,
} from '@nestjs/swagger';

import { UsersService } from './user.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

import { JwtPayload } from '../types';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    // get my profile
    @ApiOperation({
        summary: 'Get current user profile',
    })
    @ApiResponse({
        status: 200,
        description: 'Profile retrieved successfully',
    })
    @UseGuards(JwtAuthGuard)
    @Get('me')
    async getMe(@Req() req: { user: JwtPayload }) {
        const userId = req.user.sub;

        return this.usersService.findOne(userId);
    }

    // get all users (admin only)
    @ApiOperation({
        summary: 'Get all users (Admin only)',
    })
    @ApiResponse({
        status: 200,
        description: 'Users retrieved successfully',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden',
    })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Get()
    async findAll() {
        return this.usersService.findAll();
    }

    // admin get user by id
    @ApiOperation({
        summary: 'Get user by ID (Admin only)',
    })
    @ApiResponse({
        status: 200,
        description: 'User retrieved successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.usersService.findOne(id);
    }

    // update my profile
    @ApiOperation({
        summary: 'Update current user profile',
    })
    @ApiBody({
        type: UpdateUserDto,
    })
    @ApiResponse({
        status: 200,
        description: 'Profile updated successfully',
    })
    @UseGuards(JwtAuthGuard)
    @Patch('me')
    async updateMe(
        @Req() req: { user: JwtPayload },
        @Body() body: UpdateUserDto,
    ) {
        const userId = req.user.sub;

        return this.usersService.update(userId, body);
    }

    // admin update user by id
    @ApiOperation({
        summary: 'Update user by ID (Admin only)',
    })
    @ApiBody({
        type: UpdateUserDto,
    })
    @ApiResponse({
        status: 200,
        description: 'User updated successfully',
    })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Patch(':id')
    async updateUser(@Param('id') id: string, @Body() body: UpdateUserDto) {
        return this.usersService.update(id, body);
    }

    // ==============================
    // ADMIN - DELETE USER
    // ==============================
    @ApiOperation({
        summary: 'Delete user by ID (Admin only)',
    })
    @ApiResponse({
        status: 200,
        description: 'User deleted successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Delete(':id')
    async removeUser(@Param('id') id: string) {
        return this.usersService.remove(id);
    }
}
