import type { ReactNode } from "react";

export function ProsePage({ title, intro, draft, children }: { title: string; intro: string; draft?: boolean; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-12">
      <header className="space-y-3">
        <h1 className="font-heading text-4xl font-black tracking-tight">{title}</h1>
        <p className="text-lg text-muted-foreground">{intro}</p>
        {draft && (
          <p className="rounded-xl border border-orange/40 bg-orange/10 px-4 py-3 text-sm">
            Draft. 9ja Fantasy is in test mode and no real money is taken. This page will be reviewed by a lawyer and
            finalised before real-money play opens.
          </p>
        )}
      </header>
      <div className="space-y-8 text-[15px] leading-relaxed [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-3 [&_ul]:space-y-1.5 [&_ul]:text-muted-foreground [&_section>p]:text-muted-foreground">
        {children}
      </div>
    </article>
  );
}
