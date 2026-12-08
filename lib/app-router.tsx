"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";

/**
 * Routing that works in two builds:
 * - the real site: Next's router, real paths (/work/web-dev).
 * - the artifact copy (`npm run build:artifact`): one HTML document, where
 *   a room is a hash (#work-web-dev), because the artifact viewer only
 *   passes plain #names. The flag is inlined at build time, so the real
 *   site ships none of the hash code.
 */
export const ARTIFACT = process.env.NEXT_PUBLIC_ARTIFACT === "1";

/** "/work/web-dev" → "#work-web-dev"; anything else → "#home". */
export const pathToHash = (path: string) => {
  const p = path.split("#")[0];
  return p.startsWith("/work/") ? `#work-${p.slice(6)}` : "#home";
};
const hashToPath = (hash: string) => (hash.startsWith("#work-") ? `/work/${hash.slice(6)}` : "/");

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const useHashPath = () =>
  useSyncExternalStore(
    subscribe,
    () => hashToPath(window.location.hash),
    () => "/",
  );

/** The current page as a site path ("/" or "/work/<door>"). */
export function useAppPath(): string {
  // The flag is a build-time constant, so the hook order never changes, and
  // the real site's build drops the hash branch entirely.
  /* eslint-disable react-hooks/rules-of-hooks */
  if (process.env.NEXT_PUBLIC_ARTIFACT === "1") return useHashPath();
  return usePathname();
  /* eslint-enable react-hooks/rules-of-hooks */
}

/** Navigate to a site path (no scroll; the page transition handles it). */
export function useAppNavigate() {
  const router = useRouter();
  return useCallback(
    (path: string) => {
      if (process.env.NEXT_PUBLIC_ARTIFACT === "1") window.location.hash = pathToHash(path);
      else router.push(path, { scroll: false });
    },
    [router],
  );
}

type LinkProps = Omit<React.ComponentProps<"a">, "href"> & { href: string };

/** next/link on the real site; a plain hash link in the artifact copy. */
export function AppLink({ href, ...rest }: LinkProps) {
  if (process.env.NEXT_PUBLIC_ARTIFACT === "1") return <a href={pathToHash(href)} {...rest} />;
  return <Link href={href} scroll={false} {...rest} />;
}
