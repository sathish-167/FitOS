interface MacroCardProps {
  label: string;
  current: number;
  goal: number;
  color: "purple" | "teal" | "coral";
  unit?: string;
}

const colorMap = {
  purple: { bar: "bg-purple-500", text: "text-purple-600" },
  teal: { bar: "bg-teal-500", text: "text-teal-600" },
  coral: { bar: "bg-orange-400", text: "text-orange-600" },
};

export default function MacroCard({ label, current, goal, color, unit = "g" }: MacroCardProps) {
  const pct = Math.min(100, goal > 0 ? Math.round((current / goal) * 100) : 0);
  const { bar, text } = colorMap[color];

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className={text}>
          <span className="font-bold">{current}</span>
          <span className="text-muted-foreground">/{goal}{unit}</span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${bar}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-muted-foreground">{pct}% of goal</p>
    </div>
  );
}
