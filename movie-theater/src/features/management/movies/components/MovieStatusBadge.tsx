import Badge from "@/components/ui/Badge";
import { MOVIE_STATUS_LABELS } from "@/features/shared/data/movie.constants";
import type { Movie } from "@/features/shared/data/movie.types";
import React from "react";

interface MovieStatusBadgeProps {
  status: Movie["status"];
}

const MovieStatusBadge: React.FC<MovieStatusBadgeProps> = ({ status }) => {
  const variantMap = {
    "now-showing": "success" as const,
    "coming-soon": "warning" as const,
    ended: "danger" as const,
  };

  return (
    <Badge variant={variantMap[status]} className="whitespace-nowrap">
      {MOVIE_STATUS_LABELS[status]}
    </Badge>
  );
};

export default MovieStatusBadge;
