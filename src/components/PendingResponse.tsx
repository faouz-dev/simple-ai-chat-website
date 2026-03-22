export function PendingResponse() {
  return (
    <div className="flex items-center gap-2">
      <span className="bg-primary flex size-5 items-center justify-center rounded-full text-xs font-bold">
        <span className="text-sm">Z</span>
      </span>
      <span className="text-muted-foreground animate-pulse italic">
        Thinkings...
      </span>
    </div>
  );
}
