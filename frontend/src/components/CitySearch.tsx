import { MapPin, Search } from "lucide-react";
import { useMemo, useState } from "react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { MoroccanStar, ZellijStar } from "@/components/ZellijPattern";
import { getCityPhoto } from "@/data/cityPhotos";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cityMatches, normalizeSearch } from "@/lib/search";
import { cn } from "@/lib/utils";
import type { CatalogResponse } from "@/types";

interface CitySearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog: CatalogResponse | null;
  onSelect: (contextId: string) => void;
}

export function CitySearch({ open, onOpenChange, catalog, onSelect }: CitySearchProps) {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState("");

  function handleOpenChange(next: boolean) {
    if (!next) setQuery("");
    onOpenChange(next);
  }

  const cities = useMemo(
    () => (catalog?.cities ?? []).filter((city) => cityMatches(city, query)),
    [catalog, query],
  );

  const morocco = catalog?.contexts.morocco ?? null;
  const showMorocco = Boolean(
    morocco &&
      (!query ||
        normalizeSearch(
          `${Object.values(morocco.names).join(" ")} ${Object.values(morocco.persona.name).join(" ")}`,
        ).includes(normalizeSearch(query))),
  );

  function choose(id: string) {
    handleOpenChange(false);
    onSelect(id);
  }

  return (
    <CommandDialog
      key={open ? "search-open" : "search-closed"}
      open={open}
      onOpenChange={handleOpenChange}
      title={t.search.title}
      description={t.search.description}
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder={t.search.placeholder}
        aria-label={t.search.title}
      />
      <CommandList>
        <CommandEmpty>
          <span className="mx-auto mb-2 grid size-9 place-items-center rounded-full bg-foreground/5">
            <Search className="size-4 text-muted-foreground" />
          </span>
          {t.search.empty}
        </CommandEmpty>

        {showMorocco && morocco ? (
          <>
            <CommandGroup heading={t.search.groupStart}>
              <CommandItem value="morocco" onSelect={() => choose("morocco")}>
                <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-terracotta/20 bg-terracotta/10 text-terracotta">
                  <MoroccanStar className="size-4" strokeWidth={2} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{t.search.morocco}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {morocco.tagline[language]}
                  </span>
                </span>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
          </>
        ) : null}

        <CommandGroup heading={t.search.groupCities}>
          {cities.map((city) => {
            const name = city.names[language];
            const persona = city.persona.name[language];
            const photo = getCityPhoto(city.id);
            return (
              <CommandItem key={city.id} value={city.id} onSelect={() => choose(city.id)}>
                {photo ? (
                  <span
                    className={cn(
                      "relative size-9 shrink-0 overflow-hidden rounded-xl border border-border bg-muted",
                      city.portrait && "border-terracotta/35",
                    )}
                  >
                    <picture>
                      <source
                        srcSet={`${photo.webpTiny} 320w, ${photo.webpSmall} 480w`}
                        sizes="36px"
                        type="image/webp"
                      />
                      <img
                        src={photo.png}
                        alt=""
                        width={36}
                        height={36}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="size-full object-cover"
                      />
                    </picture>
                  </span>
                ) : (
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-xl border bg-background",
                      city.portrait && "border-terracotta/25",
                    )}
                    style={{ color: city.accent }}
                  >
                    {city.portrait ? (
                      <ZellijStar className="size-3.5" />
                    ) : (
                      <MapPin className="size-3.5" />
                    )}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="block truncate font-semibold">{name}</span>
                    {city.portrait ? (
                      <span className="rounded-full bg-terracotta/10 px-1.5 py-0.5 font-sans text-[0.55rem] font-bold uppercase tracking-[0.1em] text-terracotta">
                        {t.common.featured}
                      </span>
                    ) : null}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {persona} · {city.region}
                  </span>
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
      <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[0.62rem] text-muted-foreground">
        <span>{t.search.hint}</span>
        <span className="hidden font-semibold sm:inline">{t.search.shortcut}</span>
      </div>
    </CommandDialog>
  );
}
