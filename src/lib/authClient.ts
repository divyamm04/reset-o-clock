"use client";
import { createAuthClient } from "better-auth/react";

/** Loaded only when someone signs in or is already signed in, so other visitors don't download it. */
export const authClient = createAuthClient();
