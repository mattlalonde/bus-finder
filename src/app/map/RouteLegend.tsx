"use client";

import { LineData } from "@/models/LineMap";
import { legendRows } from "./legendRows";

export function RouteLegend({
  lineData,
  hiddenKeys,
  focusedKey,
  fullRoute,
  onToggleHidden,
  onDeselectAll,
  onSelectAll,
  onFocus,
  onHover,
  onToggleFullRoute,
}: {
  lineData: LineData;
  hiddenKeys: string[];
  focusedKey: string | null;
  fullRoute: boolean;
  onToggleHidden: (key: string) => void;
  onDeselectAll: (keys: string[]) => void;
  onSelectAll: () => void;
  onFocus: (key: string) => void;
  onHover: (key: string | null) => void;
  onToggleFullRoute: (full: boolean) => void;
}) {
  const rows = legendRows(lineData);

  return (
    <aside className="flex w-72 shrink-0 flex-col gap-3 overflow-y-auto rounded-box border border-base-300 p-3">
      <h2 className="font-semibold">Routes</h2>
      <label className="flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          className="toggle toggle-primary toggle-sm"
          checked={fullRoute}
          onChange={(event) => onToggleFullRoute(event.target.checked)}
        />
        Show full route
      </label>
      {rows.length === 0 ? (
        <p className="text-sm">No routes in this search.</p>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-outline btn-xs"
              disabled={rows.every((row) => hiddenKeys.includes(row.key))}
              onClick={() => onDeselectAll(rows.map((row) => row.key))}
            >
              Deselect all
            </button>
            <button
              type="button"
              className="btn btn-outline btn-xs"
              disabled={rows.every((row) => !hiddenKeys.includes(row.key))}
              onClick={onSelectAll}
            >
              Select all
            </button>
          </div>
          <ul className="flex flex-col gap-1">
            {rows.map((row) => {
              const visible = !hiddenKeys.includes(row.key);
              const focused = focusedKey === row.key;
              return (
                <li
                  key={row.key}
                  className={`flex items-center gap-2 rounded-box px-1 py-1 hover:bg-base-200 ${
                    focused ? "bg-base-200" : ""
                  }`}
                  onMouseEnter={() => onHover(row.key)}
                  onMouseLeave={() => onHover(null)}
                >
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm"
                    checked={visible}
                    aria-label={`Show ${row.lineName} ${row.direction}`}
                    onChange={() => onToggleHidden(row.key)}
                  />
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    aria-pressed={focused}
                    onClick={() => onFocus(row.key)}
                  >
                    <span
                      className="inline-block size-3 shrink-0 rounded-full"
                      style={{
                        backgroundColor: `rgb(${row.colour.red}, ${row.colour.green}, ${row.colour.blue})`,
                      }}
                    />
                    <span className="min-w-0">
                      <span className="font-medium">{row.lineName}</span>
                      <span className="block text-sm capitalize">
                        {row.direction} · {row.stopCount}{" "}
                        {row.stopCount === 1 ? "stop" : "stops"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
