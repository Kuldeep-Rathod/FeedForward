import Link from "next/link";
import Logo from "./Logo";

export default function Header() {
  return (
    <header className="py-4 border-b">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Link href="/">
          <Logo />
        </Link>
      </div>
    </header>
  );
}
