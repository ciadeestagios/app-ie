import Image from "next/image";

type LogoProps = { alt: string; className?: string };

/** Logo da Companhia de Estágios (SVG em `public/logo-cia.svg`). */
function Logo({ alt, className }: LogoProps) {
  return (
    <Image
      src="/logo-cia.svg"
      alt={alt}
      width={160}
      height={39}
      unoptimized
      preload
      className={className}
    />
  );
}

export { Logo };
