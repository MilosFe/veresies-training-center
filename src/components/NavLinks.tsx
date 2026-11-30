"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { logOut } from "@/lib/auth/demo-auth";
import { useUser } from "@/lib/auth/use-user";

const links = [
  { href: "/", label: "Home" },
  { href: "/my-journey", label: "My Journey" },
  { href: "/trainings", label: "Trainings" },
  { href: "/focused-programs", label: "Focused Programs" },
  { href: "/practices", label: "Practices" },
  { href: "/about", label: "About" },
];

// The main menu. On phones it sits behind a Menu button; from tablet width up
// the links are shown in a row.
export function NavLinks() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useUser();
  const [open, setOpen] = useState(false);
  const item = "block py-2 text-ink hover:text-teal-deep md:inline md:py-0";

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="main-menu"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm uppercase tracking-wide md:hidden"
      >
        <svg
          width="18"
          height="14"
          viewBox="0 0 18 14"
          aria-hidden="true"
          className="stroke-current"
          strokeWidth="2"
          strokeLinecap="round"
        >
          {open ? (
            <path d="M3 1l12 12M15 1L3 13" />
          ) : (
            <path d="M1 1h16M1 7h16M1 13h16" />
          )}
        </svg>
        {open ? "Close" : "Menu"}
      </button>

      <nav
        id="main-menu"
        className={`${
          open ? "block" : "hidden"
        } w-full border-t border-line pt-2 text-sm uppercase tracking-wide md:flex md:w-auto md:flex-wrap md:items-center md:gap-x-6 md:gap-y-2 md:border-0 md:pt-0`}
      >
        {links.map(({ href, label }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`${item} ${active ? "underline underline-offset-4" : ""}`}
            >
              {label}
            </Link>
          );
        })}
        {user ? (
          <>
            <span className="block py-2 normal-case tracking-normal text-teal md:inline md:py-0">
              Hi, {user.name.split(" ")[0]}
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                logOut();
                router.push("/");
              }}
              className={`${item} uppercase tracking-wide`}
            >
              Log out
            </button>
          </>
        ) : (
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            aria-current={pathname === "/login" ? "page" : undefined}
            // Hidden until we know whether someone is logged in, to avoid a flash.
            className={`${item} ${user === undefined ? "invisible" : ""}`}
          >
            Log in
          </Link>
        )}
      </nav>
    </>
  );
}
