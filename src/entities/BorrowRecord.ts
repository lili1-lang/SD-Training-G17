import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('borrow_records')
export class BorrowRecord {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('integer')
  deviceId!: number;

  @Column('varchar', { length: 50 })
  borrowerId!: string;

  @Column('varchar', { length: 20 })
  status!: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED';

  @Column('integer')
  days!: number;

  @Column('varchar', { length: 10, nullable: true })
  dueDate!: string | null;

  @Column('varchar', { length: 50, nullable: true })
  reviewerId!: string | null;

  @Column('varchar', { length: 30 })
  createdAt!: string;
}
