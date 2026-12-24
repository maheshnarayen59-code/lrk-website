export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function absoluteUrl(path = "/"): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.acupressurelrkhealthcare.in").replace(
    /\/+$/,
    "",
  );
  if (/^https?:\/\//.test(path)) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function formatCount(count: number): string {
  return new Intl.NumberFormat("en-IN").format(count);
}
