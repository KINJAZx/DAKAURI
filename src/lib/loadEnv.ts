import { config } from "dotenv";

// Next.js reads .env.local by itself. Command-line scripts (migrate, seed, bootstrap, tests) do not,
// so load the same files here. Real environment variables win, then .env.local, then .env.
config({ path: [".env.local", ".env"], quiet: true });
