import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres';
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`CREATE TABLE mail_rate_limits (
    key varchar(64) PRIMARY KEY, hits integer NOT NULL, expires_at timestamptz NOT NULL
  ); CREATE INDEX mail_rate_limits_expiry ON mail_rate_limits (expires_at);`);
}
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE mail_rate_limits;`);
}
