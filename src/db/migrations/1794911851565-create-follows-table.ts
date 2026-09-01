import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateFollowsTable1794911851565 implements MigrationInterface {
    name = 'CreateFollowsTable1794911851565'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "follows" ("follower_id" integer NOT NULL, "followed_id" integer NOT NULL, CONSTRAINT "PK_b6aa74193794c7c5d09e7423c7f" PRIMARY KEY ("follower_id", "followed_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_54b5dc2739f2dea57900933db6" ON "follows"  ("follower_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_48e534a8c1b29ca3a81e8d112b" ON "follows"  ("followed_id") `);
        await queryRunner.query(`ALTER TABLE "follows" ADD CONSTRAINT "FK_54b5dc2739f2dea57900933db66" FOREIGN KEY ("follower_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "follows" ADD CONSTRAINT "FK_48e534a8c1b29ca3a81e8d112b7" FOREIGN KEY ("followed_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "follows" DROP CONSTRAINT "FK_48e534a8c1b29ca3a81e8d112b7"`);
        await queryRunner.query(`ALTER TABLE "follows" DROP CONSTRAINT "FK_54b5dc2739f2dea57900933db66"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_48e534a8c1b29ca3a81e8d112b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_54b5dc2739f2dea57900933db6"`);
        await queryRunner.query(`DROP TABLE "follows"`);
    }

}
