import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './users.entity';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    // GET ALL USERS
    async findAll(): Promise<User[]> {
        return this.userRepository.find();
    }

    // GET ONE USER BY ID
    async findOne(id: string): Promise<User> {
        const user = await this.userRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    // UPDATE USER
    async update(id: string, data: Partial<User>): Promise<User> {
        const user = await this.findOne(id);

        Object.assign(user, data);

        return this.userRepository.save(user);
    }

    // DELETE USER
    async remove(id: string): Promise<void> {
        const result = await this.userRepository.delete(id);

        if (result.affected === 0) {
            throw new NotFoundException('User not found');
        }
    }
}
