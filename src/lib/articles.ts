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
 * 按精选专题里列出的 slug 取出文章，并按发布时间倒序排列（最新在前）。
 * 只从传入的公开文章里取，所以 draft / sample 不会进入专题；
 * 如果某个 slug 找不到对应的公开文章，直接让构建失败，避免专题悄悄少一篇。
 */
export function pickTopicArticles(posts: Article[], slugs: readonly string[], topicSlug: string) {
  const bySlug = new Map(posts.map((post) => [post.data.slug, post]));
  return slugs
    .map((slug) => {
      const post = bySlug.get(slug);
      if (!post) {
        throw new Error(`精选专题 ${topicSlug} 引用的文章不存在或不是公开文章：${slug}`);
      }
      return post;
    })
    .sort(newestFirst);
}

const CURATED_EXCERPTS: Record<string, string> = {
  "wx-20250526-2651246250-1":
    "第一次全程陪着亲人走到生命终点，从卧床、守灵到送别，直面衰老、告别与孤独。",
  "before-memory-fades-understanding-grandfather":
    "探望九十一岁的爷爷时，第一次认真询问他的过去，想在记忆消失之前多留下一点。",
  "wx-20240109-2651243146-1":
    "厦马领物时把 F 区号码布朝里藏，拆解自己把成绩和自尊捆绑在一起的虚荣与攀比。",
  "wx-20261127-2651251672-1":
    "连续三年破三之后回头看，跑步的苦和生活的苦不是同一种苦，门后其实空空如也。",
  "wx-20260416-2651249871-1":
    "从早晨几个包子的小摩擦写起，记录妻子一句「没事，没事」如何慢慢融化我的斤斤计较。",
  "wx-20261205-2651251700-1":
    "不想为了凑满一整年记录而勉强续跑，干脆停掉坚持了两年多的月度 MAF 测试。",
};

const normalizePlainText = (text: string) =>
  text
    .replace(/[#>*`_\[\]()]/g, "")
    .replace(/\s+/g, "");

export function getArticleExcerpt(post: Article, maxLength = 60): string {
  const custom = CURATED_EXCERPTS[post.data.slug];
  if (custom) return custom;

  const desc = post.data.description.replace(/\s+/g, " ").trim();
  if (desc.length <= maxLength) return desc;

  const sentences = desc.match(/[^。！？]+[。！？]?/g) ?? [desc];
  let result = "";
  for (const sentence of sentences) {
    if (!result) {
      if (sentence.length <= maxLength + 10) {
        result = sentence;
      } else {
        return `${sentence.slice(0, maxLength).replace(/[，、；：,:;\s]+$/, "")}……`;
      }
    } else if (result.length + sentence.length <= maxLength + 6) {
      result += sentence;
    } else {
      break;
    }
  }
  return result;
}

export function shouldShowArticleLead(post: Article): boolean {
  const desc = post.data.description.trim();
  if (!desc || desc.length > 80) return false;
  const bodyHead = normalizePlainText((post.body ?? "").slice(0, 120));
  const descNorm = normalizePlainText(desc);
  if (descNorm.length >= 20 && bodyHead.startsWith(descNorm.slice(0, 20))) {
    return false;
  }
  return true;
}
