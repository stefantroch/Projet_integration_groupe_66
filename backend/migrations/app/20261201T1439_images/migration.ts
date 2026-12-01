#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/627360f09f3abf8a9c7d5725f4784c8db3747ca130941faee3b3246cb45a14c4/contract';
import startContract from '../../snapshots/627360f09f3abf8a9c7d5725f4784c8db3747ca130941faee3b3246cb45a14c4/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c4bf8247154e55d567caac3b52754f6230b4e0bd70757660e2e9e90dffa56ed1/contract';
import endContract from '../../snapshots/c4bf8247154e55d567caac3b52754f6230b4e0bd70757660e2e9e90dffa56ed1/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Image',
        columns: [
          col('cle', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('contenu', 'bytea', { notNull: true, codecRef: { codecId: 'pg/bytea@1' } }),
          col('idImage', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('typeMime', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['idImage'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Image',
        constraint: 'Image_cle_key',
        columns: ['cle'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
