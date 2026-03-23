const SUGGESTED = [
  "Review my last week of workouts",
  "Plan my next workout",
  "Help me break through a plateau",
  "Adjust my diet for better recovery",
];

export default function SuggestedPrompts({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {SUGGESTED.map((prompt) => (
        <button
          key={prompt}
          onClick={() => onSelect(prompt)}
          className="rounded-full border px-4 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
