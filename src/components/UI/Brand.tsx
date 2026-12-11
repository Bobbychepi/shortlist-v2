import Image from "next/image";
import Link from "next/link";
import logo from "../../../public/Shortlist-logo.png";

export default function Brand() {
  return (
    <Link
      href="/"
      aria-label="Shortlist home"
      className="relative inline-flex h-10 w-40 shrink-0 items-center overflow-hidden rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-400"
    >
      <Image
        src={logo}
        alt="Shortlist"
        sizes="176px"
        className="absolute -left-2 h-auto w-44 max-w-none brightness-0 invert"
      />
      <Image
        src={logo}
        alt=""
        aria-hidden="true"
        sizes="176px"
        className="absolute -left-2 h-auto w-44 max-w-none"
        style={{ clipPath: "inset(0 74% 0 0)" }}
      />
    </Link>
  );
}
