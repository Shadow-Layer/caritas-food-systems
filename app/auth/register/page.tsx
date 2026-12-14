import { pool } from "@/lib/db";
import RegisterForm from "./register-form";
import { isSyntheticAuthEnabled } from "@/lib/authTokens";
import { getRegistrationWardStatus } from "@/lib/account-security";

export default async function RegisterPage() {
  const syntheticMode = isSyntheticAuthEnabled(
    process.env.ENABLE_SYNTHETIC_AUTH,
    process.env.DATABASE_URL,
    process.env.NEXTAUTH_URL,
    process.env.APP_ENV,
  );
  const wardStatus = getRegistrationWardStatus(syntheticMode);
  const wards = await pool.query(
    `select w.id,w.district,w.label from wards w
     join ward_register_imports i on i.version=w.import_version
     where i.status=$1
     order by w.district,w.label`,
    [wardStatus],
  );
  return <RegisterForm wards={wards.rows} syntheticMode={syntheticMode} />;
}
