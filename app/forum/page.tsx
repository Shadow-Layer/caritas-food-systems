import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ForumPage() {
  const result = await pool.query(
    "select id,title,body,created_at from forum_posts where status='PUBLISHED' order by created_at desc",
  );
  return (
    <section>
      <h1>Community forum</h1>
      <p>Forum posts are discussion, not inventory or verified offers.</p>
      {result.rows.length === 0 ? <p>No moderated posts yet.</p> : (
        <div className="card-grid">
          {result.rows.map((post) => (
            <article className="card" key={post.id}>
              <h2>{post.title}</h2>
              <p>{post.body}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
