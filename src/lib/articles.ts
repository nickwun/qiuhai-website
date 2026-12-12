import { getCollection, type CollectionEntry } from "astro:content";

type Article = CollectionEntry<"articles">;

const newestFirst = (a: Article, b: Article) =>
  b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf();

export const isPublicArticle = ({ data }: Article) => !data.draft && !data.sample;

export const isPreviewSample = ({ data }: Article) => !data.draft && data.sample;

export async function getPublicArticles() {
  return (await getCollection("articles", isPublicArticle)).sort(newestFirst);
}

export async function getPreviewSamples() {
  return (await getCollection("articles", isPreviewSample)).sort(newestFirst);
}

/**
 * 按精选专题里列出的 slug 顺序取出文章。
 * 只从传入的公开文章里取，所以 draft / sample 不会进入专题；
 * 如果某个 slug 找不到对应的公开文章，直接让构建失败，避免专题悄悄少一篇。
 */
export function pickTopicArticles(posts: Article[], slugs: readonly string[], topicSlug: string) {
  const bySlug = new Map(posts.map((post) => [post.data.slug, post]));
  return slugs.map((slug) => {
    const post = bySlug.get(slug);
    if (!post) {
      throw new Error(`精选专题 ${topicSlug} 引用的文章不存在或不是公开文章：${slug}`);
    }
    return post;
  });
}
