import { neon, Pool, type PoolClient } from "@neondatabase/serverless";

/** 交易內使用的連線 (pg 相容的 client.query 介面) */
export type Tx = PoolClient;

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("缺少 DATABASE_URL 環境變數");
  return url;
}

let sql: ReturnType<typeof neon> | null = null;

/**
 * 執行單一查詢 (走 HTTP，一次往返，適合一般讀寫)，回傳資料列。
 * 參數用 $1, $2… 佔位符，不要把使用者輸入拼進 SQL 字串。
 */
export async function query<T>(text: string, params: unknown[] = []): Promise<T[]> {
  sql ??= neon(getConnectionString());
  return (await sql.query(text, params)) as T[];
}

/**
 * 互動式交易 (走 WebSocket)：需要「先查再寫」且不能被併發請求插隊的流程
 * (訂單扣庫存等) 用這個，搭配 SELECT ... FOR UPDATE 鎖住相關資料列。
 * fn 拋出例外時整筆 ROLLBACK；正常回傳時 COMMIT。
 */
export async function withTransaction<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  // serverless 環境下 WebSocket 連線不能跨請求重用，每次交易建立並關閉自己的 pool
  const pool = new Pool({ connectionString: getConnectionString() });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}
