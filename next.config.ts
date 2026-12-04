import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Mesma pasta de saída do `empresa`.
  distDir: "build",
};

export default withNextIntl(nextConfig);
