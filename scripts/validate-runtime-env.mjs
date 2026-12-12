import { validateEnvironment } from "../lib/config/environment.mjs";

const result = validateEnvironment(process.env);
if (!result.ok) {
  console.error(`Runtime configuration invalid: ${result.error}`);
  process.exitCode = 1;
}
