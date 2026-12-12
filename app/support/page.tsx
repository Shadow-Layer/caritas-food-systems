import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function SupportPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/login?callbackUrl=/support");
  const role = (session.user as { role?: string }).role;
  if (role !== "support" && role !== "administrator") redirect("/catalogue");
  return (
    <section>
      <h1>Support workspace</h1>
      <p>Assisted enquiry tools are available in the next workspace slice.</p>
    </section>
  );
}
