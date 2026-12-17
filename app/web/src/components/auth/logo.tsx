import Image from "next/image";
import Link from "next/link";

type MemoraLogoProps = {
  href?: string;
};

export function MemoraLogo({ href = "/" }: MemoraLogoProps) {
  return (
    <Link href={href} className="memora-logo">
      <Image
        src="/brand/memora-icon.jpg"
        alt=""
        width={32}
        height={32}
        className="memora-logo-icon"
        priority
      />
      <span className="memora-logo-text">Memora</span>
    </Link>
  );
}
