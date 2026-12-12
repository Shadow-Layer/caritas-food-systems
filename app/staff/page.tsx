import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { redirect } from "next/navigation";
import WorkspaceMutationForm from "@/components/workspace-mutation-form";

export default async function StaffPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user) redirect("/auth/login?callbackUrl=/staff");
  if (role !== "review_moderator" && role !== "administrator") redirect("/catalogue");
  const [listings, reports, forumPosts] = await Promise.all([
    pool.query(
      `select id,title,status,category,ward_id,created_at from listings
       where status in ('SUBMITTED','PENDING_CORRECTION','PUBLISHED')
       order by created_at`,
    ),
    pool.query(
      "select id,status,body,created_at from private_reports where status!='CLOSED' order by created_at",
    ),
    pool.query(
      `select id,title,body,status,created_at from forum_posts
       where status in ('PUBLISHED','HIDDEN') order by created_at desc`,
    ),
  ]);
  return (
    <section>
      <h1>Moderation workspace</h1>
      <p>Local synthetic moderation queue. Record a reason with each decision.</p>
      <h2>Listings</h2>
      {listings.rows.length === 0 ? <p>No listings awaiting review.</p> : (
        <div className="card-grid">
          {listings.rows.map((listing) => (
            <article className="card" key={listing.id}>
              <p className="status">{listing.status}</p>
              <h3>{listing.title}</h3>
              <p>{listing.category} · {listing.ward_id}</p>
              <p>Listing ID: {listing.id}</p>
              {listing.status === "PUBLISHED" ? (
                <>
                  <WorkspaceMutationForm
                    endpoint={`/api/staff/listings/${encodeURIComponent(listing.id)}`}
                    values={{ action: "reconfirm" }}
                    submitLabel="Reconfirm listing"
                  />
                  <WorkspaceMutationForm
                    endpoint={`/api/staff/listings/${encodeURIComponent(listing.id)}`}
                    values={{ action: "withdraw" }}
                    submitLabel="Withdraw listing"
                  />
                </>
              ) : (
                <>
                  <WorkspaceMutationForm
                    endpoint={`/api/staff/listings/${encodeURIComponent(listing.id)}`}
                    values={{ action: "approve" }}
                    submitLabel="Approve listing"
                  />
                  <WorkspaceMutationForm
                    endpoint={`/api/staff/listings/${encodeURIComponent(listing.id)}`}
                    values={{ action: "reject" }}
                    submitLabel="Request correction"
                  />
                  <WorkspaceMutationForm
                    endpoint={`/api/staff/listings/${encodeURIComponent(listing.id)}`}
                    values={{ action: "withdraw" }}
                    submitLabel="Withdraw listing"
                  />
                </>
              )}
            </article>
          ))}
        </div>
      )}
      <h2>Private reports</h2>
      {reports.rows.length === 0 ? <p>No open reports.</p> : (
        <div className="card-grid">
          {reports.rows.map((report) => (
            <article className="card" key={report.id}>
              <p className="status">{report.status}</p>
              <h3>Report {report.id}</h3>
              <p>{report.body}</p>
              <WorkspaceMutationForm
                endpoint="/api/staff/reports"
                values={{ reportId: report.id, status: "TRIAGED" }}
                submitLabel="Triage report"
              />
              <WorkspaceMutationForm
                endpoint="/api/staff/reports"
                values={{ reportId: report.id, status: "ESCALATED" }}
                submitLabel="Escalate report"
              />
              <WorkspaceMutationForm
                endpoint="/api/staff/reports"
                values={{ reportId: report.id, status: "CLOSED" }}
                submitLabel="Close report"
              />
            </article>
          ))}
        </div>
      )}
      <h2>Forum moderation</h2>
      {forumPosts.rows.length === 0 ? <p>No forum posts awaiting moderation.</p> : (
        <div className="card-grid">
          {forumPosts.rows.map((post) => (
            <article className="card" key={post.id}>
              <p className="status">{post.status}</p>
              <h3>{post.title}</h3>
              <p>{post.body}</p>
              <p>Post ID: {post.id}</p>
              {post.status === "PUBLISHED" ? (
                <>
                  <WorkspaceMutationForm
                    endpoint={`/api/staff/forum/${encodeURIComponent(post.id)}`}
                    values={{ status: "HIDDEN" }}
                    submitLabel="Hide post"
                  />
                  <WorkspaceMutationForm
                    endpoint={`/api/staff/forum/${encodeURIComponent(post.id)}`}
                    values={{ status: "REMOVED" }}
                    submitLabel="Remove post"
                  />
                </>
              ) : (
                <>
                  <WorkspaceMutationForm
                    endpoint={`/api/staff/forum/${encodeURIComponent(post.id)}`}
                    values={{ status: "PUBLISHED" }}
                    submitLabel="Publish post"
                  />
                  <WorkspaceMutationForm
                    endpoint={`/api/staff/forum/${encodeURIComponent(post.id)}`}
                    values={{ status: "REMOVED" }}
                    submitLabel="Remove post"
                  />
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
