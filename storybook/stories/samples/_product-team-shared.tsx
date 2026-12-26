"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared by the two product team pages (blog index and release notes): a filter
 * that lives in the address, so the view can be shared and survives a reload.
 */

const CHANGE = "address-change";

function subscribe(change: () => void) {
  const events = ["popstate", "hashchange", CHANGE] as const;
  events.forEach((event) => window.addEventListener(event, change));
  return () => events.forEach((event) => window.removeEventListener(event, change));
}

/** Rewrites the current address without adding a history entry. */
export function replaceAddress(edit: (url: URL) => void) {
  const url = new URL(window.location.href);
  edit(url);
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(CHANGE));
}

export function useAddressParam(param: string) {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(param),
    () => null,
  );
}

export function useAddressHash() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => "",
  );
}

export const formatDate = (iso: string) => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
