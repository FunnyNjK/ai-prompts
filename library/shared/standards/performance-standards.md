# Performance Standards

Make it correct, then make it fast — with evidence. Tracked through [observability-standards](observability-standards.md).

- **Measure first.** Profile and benchmark before optimizing; never guess at the bottleneck. Optimize the hot path the data points to, not the one you assume.
- **Set a budget.** Define targets up front (e.g. p99 API < 300ms, page LCP < 2.5s, job < 5min) and alert when they regress.
- **Algorithmic wins beat micro-tuning.** Fix an O(n²) before shaving constants.
- **Don't trade clarity for speed without a measured reason.** Comment any non-obvious optimization with the number that justified it.

## Database

- **Index what you filter/sort/join on**; confirm with `EXPLAIN`. Beware over-indexing writes.
- **Kill N+1 queries** — batch or eager-load related rows instead of querying in a loop.
- **Select only needed columns**; paginate large results (see [api-standards](api-standards.md)). Avoid unbounded queries.

```ts
// N+1 — one query per order
for (const o of orders) o.items = await db.items(o.id);
// batched — one query
const items = await db.itemsForOrders(orders.map(o => o.id));
```

## Caching

- **Cache the expensive and stable:** computed results, hot reads, remote calls.
- **Have an invalidation/TTL plan** before you cache — stale data is a correctness bug.
- **Layer deliberately:** in-process → shared (Redis) → CDN. Cache as close to the consumer as correctness allows.

## Async & I/O

- **Don't block on I/O.** Use async/non-blocking calls; parallelize independent work (`Promise.all`, goroutines, `asyncio.gather`).
- **Bound concurrency** with pools/semaphores; offload slow work to a queue/background job.
- **Stream large payloads** instead of buffering them whole in memory.
