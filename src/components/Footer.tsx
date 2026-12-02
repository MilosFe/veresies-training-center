import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 bg-teal px-6 py-10 text-center text-cream">
      <p className="font-serif text-2xl italic">Contact us</p>
      <p className="mt-2 text-sm opacity-80">
        Veresies Training Center, Cyprus
      </p>
      <p className="mt-4 text-xs opacity-70">
        <Link href="/admin" className="underline">
          Admin prototype
        </Link>
      </p>
    </footer>
  );
}
