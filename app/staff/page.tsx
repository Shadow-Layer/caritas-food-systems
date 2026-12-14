import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { redirect } from "next/navigation";
import WorkspaceMutationForm from "@/components/workspace-mutation-form";
import Image from "next/image";
import StaffProvisionForm from "@/components/staff-provision-form";
import { isStaffMfaSatisfied } from "@/lib/account-security";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";

export default async function StaffPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user) redirect("/auth/login?callbackUrl=/staff");
  if (role !== "review_moderator" && role !== "administrator") redirect("/catalogue");
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  const mfaVerified = (session.user as { mfaVerified?: boolean }).mfaVerified;
  if (!isStaffMfaSatisfied(role, mfaVerified, syntheticMode)) redirect("/account");
  const [listings, reports, forumPosts, media] = await Promise.all([
    pool.query(
      `select l.id,l.title,l.status,l.category,l.ward_id,l.created_at,
        coalesce(l.district,w.district) as district,w.label as ward_label,
        ll.selected_latitude,ll.selected_longitude,ll.location_confirmed_at,
        ll.publish_permission,ll.public_marker_kind
       from listings l
       left join wards w on w.id=l.ward_id
       left join listing_locations ll on ll.listing_id=l.id
       where l.status in ('SUBMITTED','PENDING_CORRECTION','PUBLISHED')
       order by l.created_at`,
    ),
    pool.query(
      "select id,status,body,created_at from private_reports where status!='CLOSED' order by created_at",
    ),
    pool.query(
      `select id,title,body,status,created_at from forum_posts
       where status in ('PUBLISHED','HIDDEN') order by created_at desc`,
    ),
    pool.query(
      `select m.id,m.listing_id,m.status,m.content_type,m.size_bytes,l.title
       from listing_media m join listings l on l.id=m.listing_id
       where m.status='QUARANTINED' or m.id in (
         select id from listing_media where status!='QUARANTINED'
         order by submitted_at desc limit 100
       )
       order by (m.status='QUARANTINED') desc,m.submitted_at desc`,
    ),
  ]);
  return (
    <section>
      <h1>Moderation workspace</h1>
      <p>Local synthetic moderation queue. Record a reason with each decision.</p>
      {role === "administrator" && <StaffProvisionForm />}
      <h2>Listings</h2>
      {listings.rows.length === 0 ? <p>No listings awaiting review.</p> : (
        <div className="card-grid">
          {listings.rows.map((listing) => (
            <article className="card" key={listing.id}>
              <p className="status">{listing.status}</p>
              <h3>{listing.title}</h3>
              <p>{listing.category} · {listing.district ?? "District not set"}{listing.ward_label ? ` · ${listing.ward_label}` : ""}</p>
              {listing.location_confirmed_at && (
                <p>
                  Selected location (staff-only): {Number(listing.selected_latitude).toFixed(6)}, {Number(listing.selected_longitude).toFixed(6)}
                </p>
              )}
              <p>publish permission: {listing.publish_permission ? "granted" : "withdrawn or not set"}</p>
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
      <h2>Listing photo review</h2>
      {media.rows.length === 0 ? <p>No listing photos have been submitted.</p> : (
        <div className="card-grid">
          {media.rows.map((photo) => (
            <article className="card" key={photo.id}>
              <p className="status">{photo.status}</p>
              <h3>{photo.title}</h3>
              <p>Listing ID: {photo.listing_id}</p>
              <p>Media ID: {photo.id} · {photo.content_type} · {photo.size_bytes} bytes</p>
              {photo.status === "QUARANTINED" && (
                <Image
                  src={`/api/staff/media/${encodeURIComponent(photo.id)}/preview`}
                  alt={`Quarantined photo for ${photo.listing_id}`}
                  width={600}
                  height={400}
                  unoptimized
                />
              )}
              {photo.status === "QUARANTINED" && (
                <WorkspaceMutationForm
                  endpoint={`/api/staff/media/${encodeURIComponent(photo.id)}`}
                  values={{ action: "approve" }}
                  submitLabel="Approve photo"
                />
              )}
              {photo.status !== "WITHDRAWN" && (
                <WorkspaceMutationForm
                  endpoint={`/api/staff/media/${encodeURIComponent(photo.id)}`}
                  values={{ action: "withdraw" }}
                  submitLabel="Withdraw photo"
                />
              )}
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
