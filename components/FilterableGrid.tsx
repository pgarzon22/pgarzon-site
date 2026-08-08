"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import type { Dictionary } from "@/lib/i18n";
import {
  STAGE_META,
  TYPE_META,
  type JourneyStage,
  type Locale,
  type ProjectType,
} from "@/lib/taxonomy";

export type GridItem = {
  id: string;
  stages: JourneyStage[];
  type?: ProjectType;
  /** La tarjeta se renderiza en el servidor y llega aquí ya construida, así
   *  que filtrar no cuesta enviar el contenido dos veces al cliente. */
  card: React.ReactNode;
};

export function FilterableGrid({
  items,
  stages,
  types,
  dict,
  locale,
  columns = 2,
}: {
  items: GridItem[];
  stages: JourneyStage[];
  types?: ProjectType[];
  dict: Dictionary;
  locale: Locale;
  columns?: 2 | 3;
}) {
  const [stage, setStage] = useState<JourneyStage | null>(null);
  const [type, setType] = useState<ProjectType | null>(null);

  const visible = useMemo(
    () =>
      items.filter(
        (item) =>
          (!stage || item.stages.includes(stage)) &&
          (!type || item.type === type),
      ),
    [items, stage, type],
  );

  const hasFilters = stage !== null || type !== null;

  const chip = (active: boolean) =>
    cn(
      "label border px-3 py-1.5 transition-colors",
      active
        ? "border-charcoal bg-charcoal text-bone"
        : "border-charcoal/35 text-charcoal/70 hover:border-charcoal hover:text-charcoal",
    );

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-charcoal/20 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mr-1 text-charcoal/65">
            {dict.common.filterStage}
          </span>
          <button
            type="button"
            onClick={() => setStage(null)}
            className={chip(stage === null)}
          >
            {dict.common.filterAll}
          </button>
          {stages.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStage(stage === value ? null : value)}
              className={chip(stage === value)}
            >
              {STAGE_META[value].label[locale]}
            </button>
          ))}
        </div>

        {types && types.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="label mr-1 text-charcoal/65">
              {dict.common.filterType}
            </span>
            <button
              type="button"
              onClick={() => setType(null)}
              className={chip(type === null)}
            >
              {dict.common.filterAll}
            </button>
            {types.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setType(type === value ? null : value)}
                className={chip(type === value)}
              >
                {TYPE_META[value].label[locale]}
              </button>
            ))}
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="mt-10 border-2 border-dashed border-charcoal/35 p-10 text-center">
          <p className="text-lead text-charcoal/70">{dict.common.noResults}</p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setStage(null);
                setType(null);
              }}
              className="label mt-5 border-2 border-charcoal px-4 py-2 transition-colors hover:bg-charcoal hover:text-bone"
            >
              {dict.common.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <ul
          className={cn(
            "mt-10 grid gap-6",
            columns === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2",
          )}
        >
          {visible.map((item) => (
            <li key={item.id} className="flex">
              {item.card}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
