import { describe, expect, it } from 'vitest';
import { sortPublished, type PostLike } from '../src/lib/posts';

const make = (id: string, pubDate: string, draft = false): PostLike => ({
  id,
  data: { title: id, description: id, pubDate: new Date(pubDate), draft },
});

describe('sortPublished', () => {
  it('orders posts newest-first', () => {
    const posts = [make('old', '2026-01-01'), make('new', '2026-03-01'), make('mid', '2026-02-01')];
    expect(sortPublished(posts).map((p) => p.id)).toEqual(['new', 'mid', 'old']);
  });

  it('omits drafts', () => {
    const posts = [make('live', '2026-01-01'), make('wip', '2026-02-01', true)];
    expect(sortPublished(posts).map((p) => p.id)).toEqual(['live']);
  });
});
