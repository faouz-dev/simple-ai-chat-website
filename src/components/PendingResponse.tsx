import { FireKeepeRoundedImg } from "./FireKeeperRoundedImg";

export function PendingResponse() {
  return (
    <div className="flex items-center gap-2">
      <FireKeepeRoundedImg className="flex size-10 items-center justify-center overflow-hidden rounded-full" />
      <span className="text-muted-foreground animate-pulse italic">
        Thinkings...
      </span>
    </div>
  );
}
