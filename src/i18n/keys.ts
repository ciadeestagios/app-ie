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

/** Chaves cujo valor é vazio ou só espaços. */
export function findEmptyMessages(messages: Record<string, string>) {
  return Object.keys(messages).filter((key) => messages[key].trim() === "");
}

/**
 * Compara as mensagens de um idioma com as do idioma de referência: chaves que
 * faltam, chaves que sobram e valores vazios.
 */
export function compareMessages(
  reference: Record<string, string>,
  other: Record<string, string>
) {
  return {
    missing: Object.keys(reference).filter((key) => !(key in other)),
    extra: Object.keys(other).filter((key) => !(key in reference)),
    empty: findEmptyMessages(other),
  };
}
