import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");

/** Neon over HTTP: no connection to keep open, which suits serverless functions. */
export const db = drizzle(neon(url), { schema });
