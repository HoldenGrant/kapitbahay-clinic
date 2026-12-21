import type { Metadata } from "next";
import { PageHead } from "@/components/site/blocks";
import { LICENCE_URLS, PHOTO_CREDITS } from "@/lib/photo-credits";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Photographers and sources for the sample stock photos on the Kapitbahay Clinic demo site.",
};

export default function PhotoCredits() {
  return (
    <div className="pb-20 sm:pb-28">
      <PageHead title="Photo credits.">
        These are sample stock photos, used as placeholders until the clinic has its own. The people shown are not staff or patients of this clinic.
      </PageHead>
      <div className="wrap">
        <div tabIndex={0} role="region" aria-label="Photo credits table" className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-left text-base">
            <caption className="sr-only">Photographer, source and licence for each photo used on this site</caption>
            <thead>
              <tr className="border-b-[1.5px] border-[var(--s-ink)]">
                <th scope="col" className="py-3 pr-4 font-semibold">Photo</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Photographer</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Source</th>
                <th scope="col" className="py-3 font-semibold">Licence</th>
              </tr>
            </thead>
            <tbody>
              {PHOTO_CREDITS.map((p) => (
                <tr key={p.file} className="border-b border-[var(--s-ink)]/30 align-top">
                  <td className="py-3 pr-4">{p.shows}<span className="block text-sm text-[var(--s-muted)]">{p.file}</span></td>
                  <td className="py-3 pr-4">{p.photographer}</td>
                  <td className="py-3 pr-4"><a href={p.source} rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">View photo</a></td>
                  <td className="py-3"><a href={LICENCE_URLS[p.licence]} rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">{p.licence}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
