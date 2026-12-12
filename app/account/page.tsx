import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import DeactivationForm from "./deactivation-form";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/login?callbackUrl=/account");
  return (
    <section>
      <h1>Account</h1>
      <p>{session.user.email}</p>
      <p>Role: {(session.user as { role?: string }).role}</p>
      <DeactivationForm />
    </section>
  );
}
