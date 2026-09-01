import { ArticleType } from '#app/module/article/types/article.type.js';

export interface ArticlesResponseInterface {
    articles: ArticleType[];
    articlesCount: number;
}
