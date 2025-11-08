import { MessageSquareQuote } from "lucide-react";

export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <MessageSquareQuote className="h-7 w-7 text-primary" />
      <span className="font-headline text-xl font-bold tracking-tight">
        Anonymous Insights
      </span>
    </div>
  );
}
