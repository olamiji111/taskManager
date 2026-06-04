import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Task } from './tasks.entity';
import { CreateTaskDto } from './dto/create.dto';
import { UpdateTaskDto } from './dto/update.dto';

@Injectable()
export class TasksService {
    constructor(
        @InjectRepository(Task)
        private taskRepo: Repository<Task>,
    ) { }

    // CREATE TASK
    async create(userId: string, dto: CreateTaskDto) {
        const task = this.taskRepo.create({
            ...dto,
            user: { id: userId },
        });

        return this.taskRepo.save(task);
    }

    // GET USER TASKS (SORT BY DATE)
    async findMyTasks(userId: string) {
        return this.taskRepo.find({
            where: { user: { id: userId } },
            order: { createdAt: 'DESC' },
        });
    }

    // GET ALL TASKS (ADMIN ONLY)
    async findAll() {
        return this.taskRepo.find({
            order: { createdAt: 'DESC' },
        });
    }

    // UPDATE TASK
    async update(taskId: string, dto: UpdateTaskDto) {
        const task = await this.taskRepo.findOne({ where: { id: taskId } });

        if (!task) throw new NotFoundException('Task not found');

        Object.assign(task, dto);

        return this.taskRepo.save(task);
    }

    // DELETE TASK
    async remove(taskId: string) {
        const task = await this.taskRepo.findOne({ where: { id: taskId } });

        if (!task) throw new NotFoundException('Task not found');

        return this.taskRepo.remove(task);
    }
}
