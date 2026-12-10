"use client";

import { useState } from "react";
import { FavoriteButton } from "@/components/favorite-button";
import { ReportButton } from "@/components/report-button";
import { SolvedButton } from "@/components/topics/solved-button";
import { SolveTimer } from "@/components/topics/solve-timer";
import {
  OfficialPaperBannerAndViewer,
  OfficialPaperHeaderAction,
  type OfficialPaperFile,
} from "@/components/topics/official-papers";

export function TopicTopControls({
  topicId,
  slug,
  sourceUrl,
  initialFavorited,
  initialDone,
  isLoggedIn,
  isAdmin,
  initialOfficialFiles,
}: {
  topicId: string;
  slug: string;
  sourceUrl: string | null;
  initialFavorited: boolean;
  initialDone: boolean;
  isLoggedIn: boolean;
  isAdmin: boolean;
  initialOfficialFiles: OfficialPaperFile[];
}) {
  const [officialFiles, setOfficialFiles] =
    useState<OfficialPaperFile[]>(initialOfficialFiles);
  const [viewerOpen, setViewerOpen] = useState(false);

  return (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-primary"
          >
            🔗 المصدر الأصلي <span aria-hidden="true">↗</span>
          </a>
        )}
        <FavoriteButton
          topicId={topicId}
          slug={slug}
          initialFavorited={initialFavorited}
          isLoggedIn={isLoggedIn}
        />
        <SolvedButton
          topicId={topicId}
          slug={slug}
          initialDone={initialDone}
          isLoggedIn={isLoggedIn}
        />
        <OfficialPaperHeaderAction
          topicId={topicId}
          initialFiles={officialFiles}
          isAdmin={isAdmin}
          onFilesChange={setOfficialFiles}
          onOpenViewer={() => setViewerOpen(true)}
        />
        <SolveTimer />
        <ReportButton topicId={topicId} />
      </div>

      <OfficialPaperBannerAndViewer
        slug={slug}
        files={officialFiles}
        viewerOpen={viewerOpen}
        setViewerOpen={setViewerOpen}
      />
    </>
  );
}
