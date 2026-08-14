import { type UseQueryOptions, useQueries } from "@tanstack/react-query";
import {
  ChevronDownIcon,
  FileTextIcon,
  LockIcon,
  PlayCircleIcon,
  PlayIcon,
} from "lucide-react";
import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "#/components/ui/accordion";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import type { ISection } from "#/features/shared/courses/types";
import type { ILesson } from "#/features/shared/lessons/types";
import { cn } from "#/lib/utils";
import type { IPaginatedResponse } from "#/types";

export type LessonsOptionsGetter = (sectionId: string) => UseQueryOptions<
  IPaginatedResponse<ILesson>,
  Error,
  IPaginatedResponse<ILesson>,
  // biome-ignore lint/suspicious/noExplicitAny: query key generic varies per role, only the resolved data type matters here
  any
>;

function formatClock(seconds?: number) {
  if (!seconds) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  if (h > 0)
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatLength(totalSeconds: number) {
  if (!totalSeconds) return null;
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.round((totalSeconds % 3600) / 60);
  return h > 0 ? `${h}hr ${m}min` : `${m}min`;
}

function LessonRow({ lesson }: { lesson: ILesson }) {
  return (
    <li className="flex items-center justify-between gap-3 border-t px-4 py-2.5 first:border-t-0">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded border text-muted-foreground">
          {lesson.type === "video" ? (
            <PlayCircleIcon className="size-3.5" />
          ) : (
            <FileTextIcon className="size-3.5" />
          )}
        </span>
        <span
          className={cn(
            "truncate text-sm",
            lesson.isFreePreview ? "text-primary" : "text-foreground",
          )}
        >
          {lesson.title}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
        {lesson.isFreePreview && (
          <Badge variant="info" className="gap-1">
            <PlayIcon className="size-3 fill-current" />
            Preview
          </Badge>
        )}
        {!lesson.isPublished && (
          <Badge variant="neutral" className="gap-1">
            <LockIcon className="size-3.5" />
            Draft
          </Badge>
        )}
        <span className="tabular-nums">
          {formatClock(lesson.videoDuration) ?? "-"}
        </span>
      </div>
    </li>
  );
}

function CurriculumLessons({
  isLoading,
  isError,
  lessons,
}: {
  isLoading: boolean;
  isError: boolean;
  lessons: ILesson[];
}) {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 border-t px-4 py-3 text-sm text-muted-foreground">
        <Spinner className="size-4" />
        Loading lectures…
      </div>
    );
  }

  if (isError) {
    return (
      <p className="border-t px-4 py-3 text-sm text-muted-foreground">
        Couldn't load lectures for this section.
      </p>
    );
  }

  if (lessons.length === 0) {
    return (
      <p className="border-t px-4 py-3 text-sm text-muted-foreground">
        No lectures in this section yet.
      </p>
    );
  }

  return (
    <ul className="flex flex-col">
      {lessons.map((lesson) => (
        <LessonRow key={lesson.id} lesson={lesson} />
      ))}
    </ul>
  );
}

interface CourseCurriculumProps {
  sections: ISection[];
  lessonsOptions: LessonsOptionsGetter;
}

export function CourseCurriculum({
  sections,
  lessonsOptions,
}: CourseCurriculumProps) {
  const [openSections, setOpenSections] = useState<string[]>(() =>
    sections[0] ? [sections[0].id] : [],
  );

  const lessonQueries = useQueries({
    queries: sections.map((section) => lessonsOptions(section.id)),
  });

  const lessonsBySection = new Map(
    sections.map((section, i) => [section.id, lessonQueries[i]]),
  );

  const totalLessons = sections.reduce(
    (sum, section) => sum + (section.lessonsCount ?? 0),
    0,
  );
  const totalSeconds = lessonQueries.reduce(
    (sum, q) =>
      sum +
      (q.data?.data ?? []).reduce(
        (s, lesson) => s + (lesson.videoDuration ?? 0),
        0,
      ),
    0,
  );
  const totalLength = formatLength(totalSeconds);

  const allOpen = openSections.length === sections.length;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {sections.length} {sections.length === 1 ? "section" : "sections"} ·{" "}
          {totalLessons} {totalLessons === 1 ? "lecture" : "lectures"}
          {totalLength && <> · {totalLength} total length</>}
        </p>
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0 text-primary"
          onClick={() =>
            setOpenSections(allOpen ? [] : sections.map((s) => s.id))
          }
        >
          {allOpen ? "Collapse all sections" : "Expand all sections"}
        </Button>
      </div>

      <Accordion
        type="multiple"
        value={openSections}
        onValueChange={setOpenSections}
        className="rounded-lg"
      >
        {sections.map((section) => {
          const query = lessonsBySection.get(section.id);
          const lessons = query?.data?.data ?? [];
          const sectionSeconds = lessons.reduce(
            (sum, lesson) => sum + (lesson.videoDuration ?? 0),
            0,
          );
          const sectionLength = formatLength(sectionSeconds);

          return (
            <AccordionItem key={section.id} value={section.id}>
              <AccordionTrigger className="gap-3 bg-muted/40 px-4 py-3 text-sm hover:bg-muted/60 hover:no-underline **:data-[slot=accordion-trigger-icon]:hidden">
                <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded/accordion-trigger:rotate-180" />
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-left">
                  <span className="font-bold">{section.title}</span>
                  {section.isFree && (
                    <Badge variant="outline" className="text-xs font-normal">
                      Free
                    </Badge>
                  )}
                  {!section.isPublished && (
                    <Badge variant="neutral" className="text-xs font-normal">
                      Draft
                    </Badge>
                  )}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {section.lessonsCount ?? 0}{" "}
                  {section.lessonsCount === 1 ? "lecture" : "lectures"}
                  {sectionLength && <> · {sectionLength}</>}
                </span>
              </AccordionTrigger>
              <AccordionContent className="p-0">
                <CurriculumLessons
                  isLoading={query?.isLoading ?? true}
                  isError={query?.isError ?? false}
                  lessons={lessons}
                />
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}
