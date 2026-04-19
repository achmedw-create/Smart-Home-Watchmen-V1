/**
 * Load `.env` from the project directory (next to this file), not only `process.cwd()`.
 * Ensures Google OAuth vars are available when the dev server is started from another folder.
 */
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const projectDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(projectDir, ".env") });
dotenv.config({ path: path.join(projectDir, ".env.local") });
