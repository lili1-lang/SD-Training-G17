import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('devices')
export class Device {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', { length: 80 })
  name!: string;

  @Column('integer')
  available!: number;
}
