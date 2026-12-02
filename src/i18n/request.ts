import { headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";

import { LOCALE_HEADER, resolveLocale } from "./locales";

// O next-intl exige o export default.
export default getRequestConfig(async () => {
  const locale = resolveLocale((await headers()).get(LOCALE_HEADER));

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
