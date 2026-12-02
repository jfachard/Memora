import en from "@/locales/en.json";

export const messages = en;

type Messages = typeof en;

export function t(
  path: string,
  vars?: Record<string, string | number>,
): string {
  const raw = path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as object)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, messages);

  if (typeof raw !== "string") {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[i18n] missing: ${path}`);
    }
    return path;
  }

  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`,
  );
}

export function tm<K extends keyof Messages>(section: K): Messages[K] {
  return messages[section];
}
