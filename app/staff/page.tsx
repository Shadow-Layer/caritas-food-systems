import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function StaffPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user) redirect("/auth/login?callbackUrl=/staff");
  if (role !== "review_moderator" && role !== "administrator") redirect("/catalogue");
  const result = await pool.query(
    "select id,title,status,category,ward_id,created_at from listings where status='SUBMITTED' or status='PENDING_CORRECTION' order by created_at",
  );
  const reports = await pool.query(
    "select id,status,body,created_at from private_reports where status!='CLOSED' order by created_at",
  );
  return (
    <section>
      <h1>Moderation workspace</h1>
      <p>Local synthetic moderation queue.</p>
      <h2>Listings</h2>
      {result.rows.length === 0 ? <p>No listings awaiting review.</p> : (
        <ul>{result.rows.map((listing) => <li key={listing.id}>{listing.title} — {listing.status} ({listing.id})</li>)}</ul>
      )}
      <h2>Private reports</h2>
      {reports.rows.length === 0 ? <p>No open reports.</p> : (
        <ul>{reports.rows.map((report) => <li key={report.id}>{report.id} — {report.status}<br />{report.body}</li>)}</ul>
      )}
    </section>
  );
}
