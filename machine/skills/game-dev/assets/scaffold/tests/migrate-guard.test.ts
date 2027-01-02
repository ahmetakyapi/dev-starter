import { describe, expect, it } from 'vitest'
import { isAdditive } from '../scripts/migrate-guard'

const yes = [
  'CREATE TABLE IF NOT EXISTS "scores" (\n "id" serial PRIMARY KEY NOT NULL,\n "name" text DEFAULT \'a;b, drop\' )',
  'CREATE UNIQUE INDEX "scores_name" ON "scores" ("name");',
  'ALTER TABLE "scores" ADD COLUMN "x" integer',
  'ALTER TABLE IF EXISTS public.scores ADD COLUMN a int, ADD COLUMN b numeric(10,2);',
  'ALTER TABLE "s" ADD CONSTRAINT "fk" FOREIGN KEY ("u") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action',
  '-- yalnız yorum',
  "CREATE TYPE \"public\".\"mode\" AS ENUM('a', 'b')",
  "ALTER TYPE \"public\".\"mode\" ADD VALUE 'c'",
  "-- don't drop\nCREATE TABLE t (id int)",
]
const no = [
  'DROP TABLE "scores"',
  'ALTER TABLE "scores" DROP COLUMN "x"',
  'ALTER TABLE "scores" ADD COLUMN "y" int, DROP COLUMN "x"',
  'ALTER TABLE "scores" ALTER COLUMN "x" SET DATA TYPE bigint',
  'ALTER TABLE "scores" RENAME COLUMN "x" TO "y"',
  'UPDATE scores SET x = 1',
  'DELETE FROM scores',
  'TRUNCATE scores',
  'CREATE TABLE a (id int); DROP TABLE b',
  'DO $$ BEGIN DROP TABLE a; END $$',
  'CREATE OR REPLACE FUNCTION f() RETURNS int AS $$ select 1 $$ LANGUAGE sql',
  "INSERT INTO scores (name) VALUES ('x')",
  '/* yorum */ drop index "i"',
]
describe('migrate-guard', () => {
  it('ekleyenler geçer', () => { for (const s of yes) expect(isAdditive(s), s).toBe(true) })
  it('silen ve değiştiren durur', () => { for (const s of no) expect(isAdditive(s), s).toBe(false) })
})
