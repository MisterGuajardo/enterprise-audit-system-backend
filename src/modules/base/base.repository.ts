import {
  Repository,
  DeepPartial,
  EntityManager,
  FindOptionsWhere,
} from 'typeorm';

export abstract class BaseRepository<T extends { id: string }> {
  protected constructor(protected readonly entityRepository: Repository<T>) {}

  /**
   * Determina si debe usar la conexión estándar o una transacción en curso.
   */
  protected getRepo(manager?: EntityManager): Repository<T> {
    return manager
      ? manager.getRepository(this.entityRepository.target)
      : this.entityRepository;
  }

  async findAll(manager?: EntityManager): Promise<T[]> {
    const repo = this.getRepo(manager);
    return repo.find();
  }

  async findById(id: string, manager?: EntityManager): Promise<T | null> {
    const repo = this.getRepo(manager);
    return repo.findOne({ where: { id } as unknown as FindOptionsWhere<T> });
  }

  async create(data: DeepPartial<T>, manager?: EntityManager): Promise<T> {
    const repo = this.getRepo(manager);
    const entity = repo.create(data);
    return repo.save(entity);
  }

  async update(
    id: string,
    data: DeepPartial<T>,
    manager?: EntityManager,
  ): Promise<T> {
    const repo = this.getRepo(manager);
    await repo.update(id, data as any);
    const updatedEntity = await this.findById(id, manager);
    if (!updatedEntity) {
      throw new Error(
        `Error al actualizar: Registro con id ${id} no encontrado`,
      );
    }
    return updatedEntity;
  }

  async softDelete(id: string, manager?: EntityManager): Promise<void> {
    const repo = this.getRepo(manager);
    await repo.softDelete(id);
  }

  async restore(id: string, manager?: EntityManager): Promise<void> {
    const repo = this.getRepo(manager);
    await repo.restore(id);
  }
}
