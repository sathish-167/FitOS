import { Badge } from "@/components/ui/badge";

interface PRRecord {
  exercise: string;
  weight: number;
  date: string;
  reps: string;
}

export default function PersonalRecords({ records }: { records: PRRecord[] }) {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const sorted = [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (sorted.length === 0) {
    return <p className="text-sm text-muted-foreground py-4 text-center">No personal records yet. Log some weighted exercises!</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-2 font-medium text-muted-foreground">Exercise</th>
            <th className="text-right py-2 font-medium text-muted-foreground">Best Weight</th>
            <th className="text-right py-2 font-medium text-muted-foreground">Reps</th>
            <th className="text-right py-2 font-medium text-muted-foreground">Date</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, i) => {
            const isNew = new Date(r.date) > oneWeekAgo;
            return (
              <tr key={i} className="border-b last:border-0">
                <td className="py-2 flex items-center gap-2">
                  {r.exercise}
                  {isNew && <Badge className="text-xs bg-purple-100 text-purple-700 hover:bg-purple-100">New PR!</Badge>}
                </td>
                <td className="py-2 text-right font-bold">{r.weight} kg</td>
                <td className="py-2 text-right text-muted-foreground">{r.reps}</td>
                <td className="py-2 text-right text-muted-foreground">
                  {new Date(r.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
