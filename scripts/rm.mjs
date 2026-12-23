// Cross-platform `rm -rf` for the package scripts (Windows shells have no `rm`).
// Usage: node scripts/rm.mjs <path>...
import { rmSync } from 'node:fs';

for (const path of process.argv.slice(2)) rmSync(path, { recursive: true, force: true });
