export type EnvironmentInput = Record<string, string | undefined>;

export function validateEnvironment(
  env: EnvironmentInput,
): { ok: true } | { ok: false; error: string };
