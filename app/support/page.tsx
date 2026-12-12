import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import EnquiryCreateForm from "./enquiry-create-form";

export default async function SupportPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/login?callbackUrl=/support");
  const role = (session.user as { role?: string }).role;
  if (role !== "support" && role !== "administrator") redirect("/catalogue");
  const userId = (session.user as { id: string }).id;
  const enquiries = await pool.query(
    `select id,subject,listing_id,authority_basis,status,outcome,created_at
     from assisted_enquiries where support_user_id=$1 or $2='administrator'
     order by created_at desc`,
    [userId, role],
  );
  return (
    <section>
      <h1>Support workspace</h1>
      <p>Manage only synthetic assisted enquiries with recorded, withdrawable authority.</p>
      <EnquiryCreateForm />
      <h2>Assisted enquiries</h2>
      {enquiries.rows.length === 0 ? (
        <p className="notice">No assisted enquiries have been recorded.</p>
      ) : (
        <div className="card-grid">
          {enquiries.rows.map((enquiry) => (
            <article className="card" key={enquiry.id}>
              <p className="status">{enquiry.status}</p>
              <h3>
                <a href={`/support/assisted-enquiries/${encodeURIComponent(enquiry.id)}`}>
                  {enquiry.subject || `Assisted enquiry ${enquiry.id}`}
                </a>
              </h3>
              <p>Listing ID: {enquiry.listing_id || "Not linked"}</p>
              <p>Authority: {enquiry.authority_basis}</p>
              {enquiry.outcome && <p>Outcome: {enquiry.outcome}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
