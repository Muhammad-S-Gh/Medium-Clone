import {
    BeforeInsert,
    Column,
    Entity,
    JoinTable,
    ManyToMany,
    OneToMany,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { hash } from 'bcrypt';
import { ArticleEntity } from '#app/module/article/article.entity.js';
import type { Relation } from 'typeorm';

@Entity({ name: 'users' })
export class UserEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    email: string;

    @Column()
    username: string;

    @Column({ default: '' })
    bio: string;

    @Column({ default: '' })
    image: string;

    @Column({ select: false })
    password: string;

    @BeforeInsert()
    async hashPassword() {
        this.password = await hash(this.password, 10);
    }

    @OneToMany(() => ArticleEntity, (article) => article.author)
    articles: Relation<ArticleEntity[]>;

    @ManyToMany(() => ArticleEntity)
    @JoinTable()
    favorites: Relation<ArticleEntity[]>;

    @ManyToMany(() => UserEntity, (user) => user.followers)
    @JoinTable({
        name: 'follows',
        joinColumn: {
            name: 'follower_id',
            referencedColumnName: 'id',
        },
        inverseJoinColumn: {
            name: 'followed_id',
            referencedColumnName: 'id',
        },
    })
    following: Relation<UserEntity[]>; // alice.following(bobId) (Alice is the follower & Bob is the followed AKA: following)

    @ManyToMany(() => UserEntity, (user) => user.following)
    followers: Relation<UserEntity[]>;
}
