"use client";

interface DayVolume {
  date: string;
  volume: number;
}

interface VolumeHeatmapProps {
  data: DayVolume[];
}

function getColor(volume: number, max: number): string {
  if (volume === 0) return "#e2e8f0";
  const intensity = volume / max;
  if (intensity < 0.25) return "#e9d5ff";
  if (intensity < 0.5) return "#c084fc";
  if (intensity < 0.75) return "#a855f7";
  return "#7e22ce";
}

export default function VolumeHeatmap({ data }: VolumeHeatmapProps) {
  const max = Math.max(...data.map((d) => d.volume), 1);

  // Build 52-week grid (pad front so first day aligns to correct weekday)
  const weeks: (DayVolume | null)[][] = [];
  let week: (DayVolume | null)[] = [];

  if (data.length > 0) {
    const firstDate = new Date(data[0]!.date + "T00:00:00");
    const startPad = firstDate.getDay(); // 0=Sun
    for (let i = 0; i < startPad; i++) week.push(null);
  }

  for (const day of data) {
    week.push(day);
    if (week.length === 7) { weeks.push(week); week = []; }
  }
  if (week.length > 0) { while (week.length < 7) week.push(null); weeks.push(week); }

  const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <div className="overflow-x-auto">
      <div className="inline-flex gap-1">
        {/* Day labels */}
        <div className="flex flex-col gap-1 mr-1">
          {DAYS.map((d, i) => (
            <div key={i} className="h-3 w-3 flex items-center justify-center text-[9px] text-muted-foreground">{d}</div>
          ))}
        </div>

        {/* Weeks */}
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => (
              <div
                key={di}
                className="h-3 w-3 rounded-sm"
                style={{ backgroundColor: day ? getColor(day.volume, max) : day === null ? "transparent" : "#e2e8f0" }}
                title={day ? `${day.date}: ${day.volume.toLocaleString()} vol` : undefined}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
        <span>Less</span>
        {["#e2e8f0", "#e9d5ff", "#c084fc", "#a855f7", "#7e22ce"].map((c) => (
          <div key={c} className="h-3 w-3 rounded-sm" style={{ backgroundColor: c }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
