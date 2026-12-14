import { pool } from "./db";
import { isRateLimitExceeded } from "./account-security";

export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "delete from auth_attempt_windows where window_started_at < now()-$1::interval",
      [`${Math.max(windowSeconds * 2, 3600)} seconds`],
    );
    const current = await client.query(
      `select attempt_count,window_started_at
       from auth_attempt_windows where key=$1 for update`,
      [key],
    );
    const row = current.rows[0];
    const expired = row &&
      new Date(row.window_started_at).getTime() + windowSeconds * 1000 <= Date.now();
    if (!row || expired) {
      await client.query(
        `insert into auth_attempt_windows(key,attempt_count,window_started_at,updated_at)
         values($1,1,now(),now())
         on conflict(key) do update
         set attempt_count=1,window_started_at=now(),updated_at=now()`,
        [key],
      );
      await client.query("COMMIT");
      return { allowed: true, remaining: limit - 1 };
    }
    const nextCount = row.attempt_count + 1;
    await client.query(
      `update auth_attempt_windows
       set attempt_count=$2,updated_at=now()
       where key=$1`,
      [key, nextCount],
    );
    await client.query("COMMIT");
    return {
      allowed: !isRateLimitExceeded(nextCount, limit, windowSeconds),
      remaining: Math.max(0, limit - nextCount),
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
