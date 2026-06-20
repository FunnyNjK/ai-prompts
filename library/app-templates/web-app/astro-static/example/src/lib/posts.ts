// Framework-agnostic helpers for working with blog entries.
// Kept free of `astro:content` imports so they're trivially unit-testable
// (the .astro page imports getCollection; these functions just take data).

export interface PostData {
  title: string;
  description: string;
  pubDate: Date;
  draft?: boolean;
  tags?: string[];
}

export interface PostLike {
  id: string;
  data: PostData;
}

/** Drop drafts and sort newest-first by pubDate. */
export function sortPublished<T extends PostLike>(posts: T[]): T[] {
  return posts
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
