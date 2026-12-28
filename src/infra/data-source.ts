import { DataSource } from 'typeorm';
import { Device } from '../entities/Device';
import { BorrowRecord } from '../entities/BorrowRecord';

export function createDataSource(database = ':memory:'): DataSource {
  return new DataSource({
    type: 'better-sqlite3',
    database,
    entities: [Device, BorrowRecord],
    synchronize: true,
    dropSchema: false,
  });
}
