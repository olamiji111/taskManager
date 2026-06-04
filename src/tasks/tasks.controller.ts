import {
    Controller,
    Post,
    Get,
    Patch,
    Delete,
    Body,
    Param,
    Req,
    UseGuards,
} from '@nestjs/common';

import { TasksService } from './tasks.service';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

import { CreateTaskDto } from './dto/create.dto';
import { UpdateTaskDto } from './dto/update.dto';
import { JwtPayload } from '../types';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    // create task
    @Post()
    create(@Req() req: { user: JwtPayload }, @Body() dto: CreateTaskDto) {
        return this.tasksService.create(req.user.sub, dto);
    }

    // get my tasks (user)
    @Get('me')
    findMyTasks(@Req() req: { user: JwtPayload }) {
        return this.tasksService.findMyTasks(req.user.sub);
    }

    // admin only - get all tasks
    @UseGuards(RolesGuard)
    @Roles('ADMIN')
    @Get()
    findAll() {
        return this.tasksService.findAll();
    }

    // update task (user or admin)
    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
        return this.tasksService.update(id, dto);
    }

    // delete task (user or admin)
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.tasksService.remove(id);
    }
}
