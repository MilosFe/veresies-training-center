import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ToolView, tools } from "@/components/tools/ToolView";

export async function generateStaticParams() {
  return tools.map((t) => ({ tool: t.id }));
}

export async function generateMetadata(
  props: PageProps<"/tools/[tool]">,
): Promise<Metadata> {
  const { tool } = await props.params;
  return { title: tools.find((t) => t.id === tool)?.title };
}

export default function ToolPage(props: PageProps<"/tools/[tool]">) {
  return (
    <Suspense>
      <Tool params={props.params} />
    </Suspense>
  );
}

async function Tool({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: id } = await params;
  const tool = tools.find((t) => t.id === id);
  if (!tool) notFound();
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <Link href="/practices" className="text-sm text-teal underline">
        Practices
      </Link>
      <h1 className="mt-3 text-4xl sm:text-5xl">{tool.title}</h1>
      <p className="mt-2">{tool.text}</p>
      <div className="mt-8">
        <ToolView tool={tool.id} />
      </div>
    </div>
  );
}
