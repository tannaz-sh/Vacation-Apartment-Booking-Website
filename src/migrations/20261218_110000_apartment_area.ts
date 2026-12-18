import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs) {
  await db.execute(sql`
    ALTER TABLE "apartments" ADD COLUMN "area_sqm" numeric;
    ALTER TABLE "_apartments_v" ADD COLUMN "version_area_sqm" numeric;
  `);
}

export async function down({ db }: MigrateDownArgs) {
  await db.execute(sql`
    ALTER TABLE "_apartments_v" DROP COLUMN "version_area_sqm";
    ALTER TABLE "apartments" DROP COLUMN "area_sqm";
  `);
}
