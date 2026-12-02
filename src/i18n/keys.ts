export type Messages = { [key: string]: string | Messages };

/** Achata um JSON de mensagens em `{ "a.b.c": "valor" }`. */
export function flattenMessages(
  messages: Messages,
  prefix = ""
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(messages).flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return typeof value === "string"
        ? [[path, value]]
        : Object.entries(flattenMessages(value, path));
    })
  );
}

/**
 * Compara as mensagens de um idioma com as do idioma de referência: chaves que
 * faltam, chaves que sobram e valores vazios.
 */
export function compareMessages(
  reference: Record<string, string>,
  other: Record<string, string>
) {
  const otherKeys = Object.keys(other);
  return {
    missing: Object.keys(reference).filter((key) => !(key in other)),
    extra: otherKeys.filter((key) => !(key in reference)),
    empty: otherKeys.filter((key) => other[key].trim() === ""),
  };
}
