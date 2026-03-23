"use client";

interface DayData {
  date: string;
  calories: number;
  goal: number;
}

interface WeeklyCalendarViewProps {
  days: DayData[];
  onSelectDay: (date: string) => void;
  selectedDate: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function WeeklyCalendarView({ days, onSelectDay, selectedDate }: WeeklyCalendarViewProps) {
  return (
    <div className="grid grid-cols-7 gap-1">
      {days.map((day) => {
        const date = new Date(day.date + "T00:00:00");
        const pct = day.goal > 0 ? day.calories / day.goal : 0;
        const hasData = day.calories > 0;
        const isOver = pct > 1.1;
        const isSelected = day.date === selectedDate;

        let barColor = "bg-muted";
        if (hasData) barColor = isOver ? "bg-red-400" : "bg-green-400";

        return (
          <button
            key={day.date}
            onClick={() => onSelectDay(day.date)}
            className={`flex flex-col items-center gap-1 rounded-lg p-2 transition-colors ${
              isSelected ? "ring-2 ring-purple-500 ring-offset-1" : "hover:bg-muted"
            }`}
          >
            <span className="text-xs text-muted-foreground">{WEEKDAYS[date.getDay()]}</span>
            <span className="text-sm font-medium">{date.getDate()}</span>
            <div className="w-full h-8 rounded bg-muted overflow-hidden flex items-end">
              <div
                className={`w-full rounded transition-all ${barColor}`}
                style={{ height: `${Math.min(100, pct * 100)}%` }}
              />
            </div>
            {hasData && <span className="text-xs text-muted-foreground">{day.calories}</span>}
          </button>
        );
      })}
    </div>
  );
}
