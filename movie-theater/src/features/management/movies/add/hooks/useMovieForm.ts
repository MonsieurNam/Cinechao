import { useMovieFormState } from "./useMovieFormState";
import { useMovieSubmit } from "./useMovieSubmit";

// Main hook that combines all form functionality
export const useMovieForm = () => {
  // Form state management
  const formState = useMovieFormState();

  // Submit handling
  const submitHandlers = useMovieSubmit(formState);

  return {
    // All form state and handlers
    ...formState,

    // Submit handlers
    ...submitHandlers,
  };
};

export type UseMovieForm = ReturnType<typeof useMovieForm>;
