import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { applyChanges, getSnapshot, syncBody, validChanges } from "@/lib/syncServer";

const MAX_BYTES = 1_000_000;
const noStore = { "Cache-Control": "no-store" };

async function userId() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: noStore });

export async function GET() {
  const id = await userId();
  if (!id) return fail(401, "Sign in first.");
  return NextResponse.json(await getSnapshot(id), { headers: noStore });
}

/** Send edits, get back the account's merged data. An empty list just fetches. */
export async function POST(req: Request) {
  const id = await userId();
  if (!id) return fail(401, "Sign in first.");
  const text = await req.text();
  if (text.length > MAX_BYTES) return fail(413, "Too much at once.");
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return fail(400, "Not JSON.");
  }
  const body = syncBody.safeParse(json);
  if (!body.success) return fail(400, "Unexpected shape.");
  await applyChanges(id, validChanges(body.data.changes), body.data.import ?? false);
  return NextResponse.json(await getSnapshot(id), { headers: noStore });
}
