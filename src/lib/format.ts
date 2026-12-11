/** Presentation helpers. Nothing here renders source code. */

export function shortAddress(address: string | null | undefined, size = 6): string {
  if (!address) return "—";
  if (address.length <= size * 2 + 1) return address;
  return `${address.slice(0, size)}…${address.slice(-4)}`;
}

export function shortHash(hash: string | null | undefined, size = 10): string {
  if (!hash) return "—";
  if (hash.length <= size * 2 + 1) return hash;
  return `${hash.slice(0, size)}…${hash.slice(-4)}`;
}

export function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function relativeTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const target = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - target.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} d ago`;
  return target.toISOString().slice(0, 10);
}

export function absoluteTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const target = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(target.getTime())) return "—";
  return target.toISOString().replace("T", " ").slice(0, 19) + " UTC";
}
