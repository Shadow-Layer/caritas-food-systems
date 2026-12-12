import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function ProviderPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/login?callbackUrl=/provider");
  const role = (session.user as { role?: string }).role;
  if (role !== "provider" && role !== "administrator") redirect("/catalogue");
  return (
    <section>
      <h1>Provider workspace</h1>
      <p>Provider listing tools are available in the next workspace slice.</p>
    </section>
  );
}
