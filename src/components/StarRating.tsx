"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  count?: number;
  value: number;
  onChange: (value: number) => void;
}

export default function StarRating({
  count = 5,
  value,
  onChange,
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | undefined>(undefined);

  return (
    <div className="flex items-center gap-1">
      {[...Array(count)].map((_, index) => {
        const ratingValue = index + 1;
        return (
          <label key={ratingValue}>
            <input
              type="radio"
              name="rating"
              value={ratingValue}
              onClick={() => onChange(ratingValue)}
              className="sr-only"
            />
            <Star
              className={cn(
                "h-8 w-8 cursor-pointer transition-colors",
                ratingValue <= (hoverValue || value)
                  ? "text-accent fill-accent"
                  : "text-muted-foreground/50"
              )}
              onMouseEnter={() => setHoverValue(ratingValue)}
              onMouseLeave={() => setHoverValue(undefined)}
            />
          </label>
        );
      })}
    </div>
  );
}
