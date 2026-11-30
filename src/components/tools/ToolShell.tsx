"use client";

import { RequireUser } from "@/components/auth/RequireUser";
import { eyebrow, toolCard } from "@/components/ui";

// The frame every tool sits in: title, short help, and the login gate.
export function ToolShell({
  title,
  help,
  children,
}: {
  title: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={toolCard}>
      <p className={eyebrow}>Interactive tool</p>
      <h3 className="mt-1 text-2xl">{title}</h3>
      {help && <p className="mt-1 text-sm">{help}</p>}
      <div className="mt-5">
        <RequireUser
          reason={`Log in to use the ${title}. Your work is saved to your account.`}
        >
          {children}
        </RequireUser>
      </div>
    </section>
  );
}
