import RecoveryForm from "./recovery-form";

export default async function RecoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <RecoveryForm token={token ?? ""} />;
}
