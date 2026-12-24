import type { ReactNode } from "react";
import { Page, PageHeader } from "@/components/ui/Page";

export interface TextSection {
  title: string;
  text?: ReactNode;
  points?: ReactNode[];
}

/** A plain page of headed text: terms, privacy, community rules. */
export default function TextPage({ title, intro, updated, sections }: { title: string; intro: string; updated: string; sections: TextSection[] }) {
  return (
    <Page narrow>
      <PageHeader title={title} intro={intro} eyebrow={`updated ${updated}`} />
      <div className="card p-6 sm:p-10 space-y-8 leading-relaxed">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-lg font-black mb-2">{s.title}</h2>
            {s.text && <p className="text-paper/90">{s.text}</p>}
            {s.points && (
              <ul className="list-disc pl-5 space-y-1.5 text-paper/90 marker:text-acid">
                {s.points.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            )}
          </section>
        ))}
      </div>
    </Page>
  );
}
