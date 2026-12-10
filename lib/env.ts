import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

export function loadEnv(overridePath?: string): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const envPath = overridePath ?? resolve(here, '../.env');
  loadEnvFile(envPath);
}
