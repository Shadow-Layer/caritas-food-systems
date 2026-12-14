import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import WorkspaceMutationForm from "@/components/workspace-mutation-form";
import { isStaffMfaSatisfied } from "@/lib/account-security";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";

export default async function AssistedEnquiryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect(`/auth/login?callbackUrl=${encodeURIComponent(`/support/assisted-enquiries/${id}`)}`);
  }
  const role = (session.user as { role?: string }).role;
  if (role !== "support" && role !== "administrator") redirect("/catalogue");
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  const mfaVerified = (session.user as { mfaVerified?: boolean }).mfaVerified;
  if (!isStaffMfaSatisfied(role, mfaVerified, syntheticMode)) redirect("/account");
  const userId = (session.user as { id: string }).id;
  const result = await pool.query(
    `select id,listing_id,subject,authority_basis,status,outcome,created_at,closed_at
     from assisted_enquiries where id=$1 and (support_user_id=$2 or $3='administrator')`,
    [id, userId, role],
  );
  const enquiry = result.rows[0];
  if (!enquiry) notFound();
  const events = await pool.query(
    `select action,reason,created_at from assisted_enquiry_events
     where enquiry_id=$1 order by created_at`,
    [id],
  );
  const endpoint = `/api/staff/assisted-enquiries/${encodeURIComponent(id)}`;

  return (
    <article className="card">
      <p><Link href="/support">Support workspace</Link></p>
      <p className="status">{enquiry.status}</p>
      <h1>{enquiry.subject || `Assisted enquiry ${enquiry.id}`}</h1>
      <p>Listing ID: {enquiry.listing_id || "Not linked"}</p>
      <h2>Recorded authority</h2>
      <p>{enquiry.authority_basis}</p>
      {enquiry.outcome && <p>Outcome: {enquiry.outcome}</p>}
      <p className="notice">
        Synthetic case only. Chat evidence, transcripts, and abuse or appeal decisions
        remain blocked by policy.
      </p>
      {enquiry.status === "OPEN" && (
        <div className="card-grid">
          <section>
            <h2>Withdraw authority</h2>
            <WorkspaceMutationForm
              endpoint={endpoint}
              method="PATCH"
              values={{ action: "withdraw" }}
              submitLabel="Withdraw authority"
            />
          </section>
          <section>
            <h2>Close case</h2>
            <WorkspaceMutationForm
              endpoint={endpoint}
              method="PATCH"
              values={{ action: "close" }}
              submitLabel="Close case"
              outcomeLabel="Outcome"
            />
          </section>
        </div>
      )}
      <h2>Decision history</h2>
      {events.rows.length === 0 ? <p>No decisions recorded.</p> : (
        <ul>
          {events.rows.map((event, index) => (
            <li key={`${event.action}-${index}`}>
              {event.action} — {event.reason}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
