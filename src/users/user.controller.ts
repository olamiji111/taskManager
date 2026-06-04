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

import { UsersService } from './user.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtPayload } from '../types';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    //get my profile
    @UseGuards(JwtAuthGuard)
    @Get('me')
    async getMe(@Req() req: { user: JwtPayload }) {
        const userId = req.user.sub;
        return this.usersService.findOne(userId);
    }

    // admin only - get all users
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Get()
    async findAll() {
        return this.usersService.findAll();
    }

    // admin only - get user by id
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.usersService.findOne(id);
    }

    // update my profile
    @UseGuards(JwtAuthGuard)
    @Patch('me')
    async updateMe(
        @Req() req: { user: JwtPayload },
        @Body() body: UpdateUserDto,
    ) {
        const userId = req.user.sub;
        return this.usersService.update(userId, body);
    }

    // admin only - update user
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Patch(':id')
    async updateUser(@Param('id') id: string, @Body() body: UpdateUserDto) {
        return this.usersService.update(id, body);
    }

    // admin only - delete user
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Delete(':id')
    async removeUser(@Param('id') id: string) {
        return this.usersService.remove(id);
    }
}
