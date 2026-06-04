import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AppService {
  constructor(private dataSource: DataSource) { }

  async onModuleInit() {
    await this.dataSource.query('SELECT 1');
    console.log('Data Source has been initialized!');
  }

  getHello(): string {
    return 'Hello World!';
  }
}
