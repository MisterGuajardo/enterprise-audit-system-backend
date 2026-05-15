import { NotFoundException } from '@nestjs/common';
import { DeepPartial, EntityManager } from 'typeorm';
import { BaseRepository } from './base.repository';

export abstract class BaseService<T extends { id: string }> {
  protected constructor(protected readonly repository: BaseRepository<T>) {}

  async create(data: DeepPartial<T>, manager?: EntityManager): Promise<T> {
    return this.repository.create(data, manager);
  }

  async findAll(manager?: EntityManager): Promise<T[]> {
    return this.repository.findAll(manager);
  }

  async findOne(id: string, manager?: EntityManager): Promise<T> {
    const entity = await this.repository.findById(id, manager);

    if (!entity) {
      throw new NotFoundException(`Registro con ID ${id} no encontrado.`);
    }

    return entity;
  }

  async update(
    id: string,
    data: DeepPartial<T>,
    manager?: EntityManager,
  ): Promise<T> {
    await this.findOne(id, manager);
    return this.repository.update(id, data, manager);
  }

  async remove(id: string, manager?: EntityManager): Promise<void> {
    await this.findOne(id, manager);
    await this.repository.softDelete(id, manager);
  }

  async restore(id: string, manager?: EntityManager): Promise<void> {
    await this.repository.restore(id, manager);
  }
}
