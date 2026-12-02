export type Messages = { [key: string]: string | Messages };

/** Achata um JSON de mensagens em `{ "a.b.c": "valor" }`. */
export function flattenMessages(
  messages: Messages,
  prefix = ""
): Record<string, string> {
  return Object.entries(messages).reduce<Record<string, string>>(
    (acc, [key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      if (typeof value === "string") {
        acc[path] = value;
      } else {
        Object.assign(acc, flattenMessages(value, path));
      }
      return acc;
    },
    {}
  );
}

/** Chaves que existem em `base` e faltam em `other` e vice-versa. */
export function diffKeys(
  base: Record<string, string>,
  other: Record<string, string>
) {
  const baseKeys = Object.keys(base);
  const otherKeys = Object.keys(other);
  return {
    missing: baseKeys.filter((key) => !(key in other)),
    extra: otherKeys.filter((key) => !(key in base)),
    empty: otherKeys.filter((key) => other[key].trim() === ""),
  };
}
