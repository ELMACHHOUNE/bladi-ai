import { Clipboard, Download, RotateCcw } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { MAP_VIEWBOX, buildCityPresentation } from "@/data/cities";
import { cn, clamp } from "@/lib/utils";
import type { CityEntry, CityPresentation } from "@/types";

interface CalibrationPanelProps {
  cities: CityEntry[];
  presentations: Record<string, CityPresentation>;
  onChange: (cityId: string, point: { x: number; y: number }) => void;
  onReset: () => void;
}

export function CalibrationPanel({
  cities,
  presentations,
  onChange,
  onReset,
}: CalibrationPanelProps) {
  const [selected, setSelected] = useState(cities[0]?.id ?? "");
  const [dragging, setDragging] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);

  const current = presentations[selected];
  const overrides = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(presentations).map(([id, point]) => [
          id,
          { x: Number(point.mapX.toFixed(2)), y: Number(point.mapY.toFixed(2)) },
        ]),
      ),
    [presentations],
  );

  function move(id: string, dx: number, dy: number) {
    const presentation = presentations[id];
    if (!presentation) return;
    onChange(id, {
      x: Number(clamp(presentation.mapX + dx, 0, 100).toFixed(2)),
      y: Number(clamp(presentation.mapY + dy, 0, 100).toFixed(2)),
    });
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || !layerRef.current) return;
    const rect = layerRef.current.getBoundingClientRect();
    const x = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    const y = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);
    onChange(dragging, { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
  }

  async function copyJson() {
    const payload = JSON.stringify(overrides, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt("Copy calibration JSON", payload);
    }
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(overrides, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "halqa-map-coordinates.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div
        ref={layerRef}
        className="absolute inset-0 z-50 touch-none"
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDragging(null)}
        onPointerLeave={() => setDragging(null)}
        aria-hidden="false"
      >
        {cities.map((city) => {
          const point = presentations[city.id];
          if (!point) return null;
          const active = city.id === selected;
          return (
            <button
              key={city.id}
              type="button"
              className={cn(
                "absolute z-50 grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-terracotta text-[0.5rem] font-bold text-white shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active && "scale-125 ring-2 ring-ink",
                dragging === city.id && "cursor-grabbing",
              )}
              style={{ left: `${point.mapX}%`, top: `${point.mapY}%` }}
              onPointerDown={(event) => {
                setSelected(city.id);
                setDragging(city.id);
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onKeyDown={(event) => {
                const step = event.shiftKey ? 1 : 0.1;
                if (event.key === "ArrowLeft") move(city.id, -step, 0);
                else if (event.key === "ArrowRight") move(city.id, step, 0);
                else if (event.key === "ArrowUp") move(city.id, 0, -step);
                else if (event.key === "ArrowDown") move(city.id, 0, step);
                else return;
                event.preventDefault();
              }}
              aria-label={`Calibration handle for ${city.names.en}. Drag or use arrow keys.`}
              title={`${city.names.en}: ${point.mapX.toFixed(2)}, ${point.mapY.toFixed(2)}`}
            >
              {city.id.slice(0, 1).toUpperCase()}
            </button>
          );
        })}
      </div>

      <aside className="absolute bottom-2 right-2 z-[60] w-[min(94%,340px)] rounded-2xl border border-border bg-card/95 p-3 font-sans shadow-[0_24px_60px_-30px_rgba(27,27,47,0.7)] backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-terracotta">
              Dev calibration
            </p>
            <p className="text-[0.65rem] text-muted-foreground">State only. Never saved to the app.</p>
          </div>
          <span className="rounded-full border border-border px-2 py-1 text-[0.58rem] text-muted-foreground">
            {MAP_VIEWBOX}×{MAP_VIEWBOX}
          </span>
        </div>

        <label className="mt-3 block text-[0.65rem] font-semibold text-muted-foreground">
          Marker
          <select
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            className="mt-1 h-8 w-full rounded-lg border border-border bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.names.en}
              </option>
            ))}
          </select>
        </label>

        <div className="mt-2 grid grid-cols-[1fr_1fr_auto] items-end gap-2">
          <label className="text-[0.62rem] font-semibold text-muted-foreground">
            X %
            <input
              type="number"
              step="0.1"
              value={current ? current.mapX.toFixed(2) : ""}
              onChange={(event) =>
                current &&
                onChange(selected, {
                  x: Number(clamp(Number(event.target.value), 0, 100).toFixed(2)),
                  y: current.mapY,
                })
              }
              className="mt-1 h-8 w-full rounded-lg border border-border bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <label className="text-[0.62rem] font-semibold text-muted-foreground">
            Y %
            <input
              type="number"
              step="0.1"
              value={current ? current.mapY.toFixed(2) : ""}
              onChange={(event) =>
                current &&
                onChange(selected, {
                  x: current.mapX,
                  y: Number(clamp(Number(event.target.value), 0, 100).toFixed(2)),
                })
              }
              className="mt-1 h-8 w-full rounded-lg border border-border bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => {
              const city = cities.find((item) => item.id === selected);
              if (!city) return;
              const baseline = buildCityPresentation(city);
              onChange(selected, { x: baseline.mapX, y: baseline.mapY });
            }}
            aria-label="Reset selected marker to projected coordinate"
            className="mb-0.5"
          >
            <RotateCcw className="size-3" />
          </Button>
        </div>

        <div className="mt-2 grid grid-cols-4 gap-1.5">
          <Button type="button" variant="secondary" size="sm" className="h-8 px-0" onClick={() => move(selected, -0.1, 0)} aria-label="Move left">
            ←
          </Button>
          <Button type="button" variant="secondary" size="sm" className="h-8 px-0" onClick={() => move(selected, 0.1, 0)} aria-label="Move right">
            →
          </Button>
          <Button type="button" variant="secondary" size="sm" className="h-8 px-0" onClick={() => move(selected, 0, -0.1)} aria-label="Move up">
            ↑
          </Button>
          <Button type="button" variant="secondary" size="sm" className="h-8 px-0" onClick={() => move(selected, 0, 0.1)} aria-label="Move down">
            ↓
          </Button>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <Button type="button" variant="secondary" size="sm" className="h-8" onClick={copyJson}>
            <Clipboard className="size-3" />
            {copied ? "Copied" : "Copy JSON"}
          </Button>
          <Button type="button" variant="secondary" size="sm" className="h-8" onClick={downloadJson}>
            <Download className="size-3" />
            Export
          </Button>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-1 h-8 w-full text-muted-foreground"
          onClick={onReset}
        >
          <RotateCcw className="size-3" />
          Reset session
        </Button>
      </aside>
    </>
  );
}
