import { pool } from "@/lib/db";
import RegisterForm from "./register-form";

export default async function RegisterPage() {
  const wards = await pool.query(
    `select w.id,w.district,w.label from wards w
     join ward_register_imports i on i.version=w.import_version
     where i.status='synthetic'
     order by w.district,w.label`,
  );
  return <RegisterForm wards={wards.rows} />;
}
