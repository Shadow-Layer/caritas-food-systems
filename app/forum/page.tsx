import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import ForumPostForm from "./forum-post-form";

export const dynamic = "force-dynamic";

export default async function ForumPage() {
  const [session, result] = await Promise.all([
    getServerSession(authOptions),
    pool.query(
      "select id,title,body,created_at from forum_posts where status='PUBLISHED' order by created_at desc",
    ),
  ]);
  const role = (session?.user as { role?: string } | undefined)?.role;
  return (
    <section>
      <h1>Community forum</h1>
      <p>Forum posts are discussion, not inventory or verified offers.</p>
      {session?.user && role ? (
        <ForumPostForm />
      ) : (
        <p><Link href="/auth/login?callbackUrl=/forum">Sign in to post to the forum</Link></p>
      )}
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
