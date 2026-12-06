import { StarIcon } from "@/components/ui/icons";

interface RatingProps {
  value: number;
  reviews?: number;
}

export function Rating({ value, reviews }: RatingProps) {
  const full = Math.round(value);

  return (
    <div className="flex items-center gap-2 text-sm" aria-label={`Hodnocení ${value} z 5`}>
      <span className="flex text-accent">
        {[1, 2, 3, 4, 5].map((n) => (
          <StarIcon key={n} width={15} height={15} filled={n <= full} />
        ))}
      </span>
      <span className="font-medium">{value.toFixed(1).replace(".", ",")}</span>
      {reviews !== undefined && <span className="text-stone">({reviews})</span>}
    </div>
  );
}
