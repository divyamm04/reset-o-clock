"use client";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { deleteAccount, flush, rename, signOut, useAccount, type Account } from "@/lib/sync";
import { GoogleButton } from "./GoogleButton";
import { NAME_MAX } from "@/lib/syncModel";

function statusText(a: Account): string {
  switch (a.status) {
    case "syncing":
      return "Saving…";
    case "offline":
      return "You're offline. Changes are kept here and saved when you're back.";
    case "error":
      return "Couldn't reach the server. Trying again shortly.";
    default:
      return a.lastSynced ? "Saved. Changes save automatically and show up on your other devices." : "Connecting to your account…";
  }
}

export function AccountView() {
  const account = useAccount();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState(false);

  const failedSignIn = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(location.search).has("error"),
    () => false,
  );

  const run = (fn: () => Promise<void>, failed: string) => async () => {
    setBusy(true);
    setNote("");
    try {
      await fn();
    } catch {
      setNote(failed);
    } finally {
      setBusy(false);
    }
  };

  if (account.phase === "unknown") return <p className="lineup-loading" role="status">Checking your account…</p>;

  if (account.phase === "signedOut")
    return (
      <div className="account">
        <p className="account-lead">Sign in to keep your lineup, streaks and scores on every device you use.</p>
        <GoogleButton onError={setNote} />
        <p role="status" className="log-note">
          {note || (failedSignIn ? "Sign-in didn't finish. Please try again." : "")}
        </p>
        <ul className="account-facts">
          <li>What you&apos;ve already done in this browser is added to your account.</li>
          <li>We keep your name, email and what you track here. Nothing else from Google.</li>
          <li>
            You can delete your account at any time. See{" "}
            <Link href="/privacy" className="inline-link">
              Privacy
            </Link>
            .
          </li>
        </ul>
      </div>
    );

  return (
    <div className="account">
      <div className="account-card">
        {editing ? (
          <form
            className="name-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const value = new FormData(e.currentTarget).get("name");
              await run(async () => {
                await rename(String(value ?? ""));
                setEditing(false);
              }, "Couldn't save that name. Use 1 to 30 characters.")();
            }}
          >
            <label htmlFor="display-name">Name shown on the site</label>
            <input id="display-name" name="name" defaultValue={account.user?.name} maxLength={NAME_MAX} required autoComplete="nickname" autoFocus />
            <div className="name-row">
              <button type="submit" className="btn" disabled={busy}>
                Save
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="name-row">
            <p className="account-name">{account.user?.name ?? "Signed in"}</p>
            <button type="button" className="inline-link name-edit" onClick={() => setEditing(true)}>
              Edit name
            </button>
          </div>
        )}
        {account.user && <p className="account-email">{account.user.email}</p>}
        <p className="account-status" role="status" data-status={account.status}>
          {statusText(account)}
        </p>
      </div>
      <div className="game-actions">
        {(account.status === "error" || account.status === "offline") && (
          <button type="button" className="btn btn-quiet" disabled={busy} onClick={run(flush, "Still couldn't save. It will keep trying on its own.")}>
            Try again
          </button>
        )}
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={run(signOut, "Couldn't sign out. Check your connection and try again.")}>
          Sign out
        </button>
      </div>
      <p className="log-note">Signing out removes your data from this browser. It stays in your account.</p>
      <p role="status" className="log-note">
        {note}
      </p>
      <section aria-labelledby="danger-title" className="data-tools">
        <h2 id="danger-title">Delete account</h2>
        <p>This removes your account and everything saved with it, on every device.</p>
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => dialog.current?.showModal()}>
          Delete my account
        </button>
      </section>
      <dialog ref={dialog} className="confirm" aria-labelledby="del-title" data-lenis-prevent>
        <h2 id="del-title">Delete your account?</h2>
        <p>Your lineup, streaks, scores, likes and ratings are deleted from our database. This can&apos;t be undone.</p>
        <div className="game-actions">
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={async () => {
              dialog.current?.close();
              await run(deleteAccount, "Couldn't delete the account. If you signed in a long time ago, sign out, sign in again and retry.")();
            }}
          >
            Delete account
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.close()}>
            Keep it
          </button>
        </div>
      </dialog>
    </div>
  );
}
