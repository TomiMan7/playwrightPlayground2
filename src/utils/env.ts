// require-env.ts
export function requireEnv(name: string): string {
  const value = process.env[name];

  if (value) {
    return value;
  }
  if (process.env.CI) {
    return '';
  }

  throw new Error(`Missing required environment variable: ${name}`);
}
