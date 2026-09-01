import { MigrationInterface, QueryRunner } from 'typeorm';

export class DbSeeder1794313613152 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `INSERT INTO tags (name) VALUES ('dragons'), ('coffee'), ('nestjs')`,
        );
        // password 123x
        await queryRunner.query(
            `INSERT INTO users (username, email, password) VALUES ('TestUser', 'test@gmail.com', '$2b$10$9MFA73KQvjl1gtB1tYV3w.Uu16vvy434.McWuheVJ9dQgBJOdOR6S')`,
        );

        await queryRunner.query(
            `INSERT INTO articles (slug, title, description, body, "tagList", "authorId") VALUES ('first-article', 'First Article', 'First Article Description', 'First Article Body', 'coffee,dragons', 1),
            ('Second-article', 'Second Article', 'Second Article Description', 'Second Article Body', 'coffee,dragons', 1)`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {}
}
