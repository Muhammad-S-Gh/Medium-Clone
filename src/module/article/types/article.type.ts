import { ArticleEntity } from '#app/module/article/article.entity.js';

export type ArticleType = Omit<ArticleEntity, 'updateTimestamp'> & {
    favorited: Boolean;
};
