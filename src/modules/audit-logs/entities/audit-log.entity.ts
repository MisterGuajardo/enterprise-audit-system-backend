import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../base/entities/base.entity';

@Entity('audit_logs')
export class AuditLog extends BaseEntity {
  @Column({ type: 'varchar', length: 36 })
  actorId: string;

  @Column({ type: 'varchar', length: 100 })
  action: string;

  @Column({ type: 'varchar', length: 100 })
  entityName: string;

  @Column({ type: 'varchar', length: 36 })
  entityId: string;

  @Column({ type: 'simple-json', nullable: true })
  oldValues?: Record<string, any>;

  @Column({ type: 'simple-json', nullable: true })
  newValues?: Record<string, any>;

  @Column({ type: 'simple-json', nullable: true })
  metaData?: Record<string, any>;
}