/* eslint-disable no-case-declarations */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useReducer, useRef } from "react";
import type { AddMovieFormData, ValidationState } from "../types";
import {
  validateField,
  validateForm,
  type ValidationErrors,
} from "../validation/movieFormSchema";

// Form state interface
interface MovieFormState {
  // Form data
  formData: AddMovieFormData;

  // Validation state
  validation: ValidationState;

  // UI states
  loading: boolean;
  submitting: boolean;
  submitSuccess: boolean;
  submitError: string | null;

  // Field states
  touched: Record<string, boolean>;
  focused: string | null;
}

// Action types
type MovieFormAction =
  | { type: "SET_FIELD"; field: string; value: any }
  | { type: "SET_MULTIPLE_FIELDS"; fields: Partial<AddMovieFormData> }
  | { type: "SET_FIELD_TOUCHED"; field: string }
  | { type: "SET_FIELD_FOCUSED"; field: string | null }
  | { type: "SET_VALIDATION_ERRORS"; errors: ValidationErrors }
  | { type: "CLEAR_FIELD_ERROR"; field: string }
  | { type: "SET_LOADING"; loading: boolean }
  | { type: "SET_SUBMITTING"; submitting: boolean }
  | { type: "SET_SUBMIT_SUCCESS"; success: boolean }
  | { type: "SET_SUBMIT_ERROR"; error: string | null }
  | { type: "RESET_FORM" }
  | { type: "RESET_SUBMIT_STATE" };

// Initial state
const createInitialState = (): MovieFormState => ({
  formData: {
    title: "",
    description: "",
    genre: "",
    duration: 0,
    language: "",
    rating: "",
    director: "",
    cast: [""],
    fromDate: "",
    toDate: "",
    poster: null,
    banner: null,
    trailerUrl: "",
    showtimes: [],
    name: "",
    actor: "",
    productionCompany: "",
    runningTime: 0,
    trailer: "",
    content: "",
    version: "2D",
    genres: [],
    cinemaRoomId: "",
  },
  validation: {
    errors: {},
    touched: {},
    isValid: false,
  },
  loading: false,
  submitting: false,
  submitSuccess: false,
  submitError: null,
  touched: {},
  focused: null,
});

// Reducer function
const movieFormReducer = (
  state: MovieFormState,
  action: MovieFormAction
): MovieFormState => {
  switch (action.type) {
    case "SET_FIELD":
      return {
        ...state,
        formData: {
          ...state.formData,
          [action.field]: action.value,
        },
      };

    case "SET_MULTIPLE_FIELDS":
      return {
        ...state,
        formData: {
          ...state.formData,
          ...action.fields,
        },
      };

    case "SET_FIELD_TOUCHED":
      return {
        ...state,
        touched: {
          ...state.touched,
          [action.field]: true,
        },
        validation: {
          ...state.validation,
          touched: {
            ...state.validation.touched,
            [action.field]: true,
          },
        },
      };

    case "SET_FIELD_FOCUSED":
      return {
        ...state,
        focused: action.field,
      };

    case "SET_VALIDATION_ERRORS":
      return {
        ...state,
        validation: {
          ...state.validation,
          errors: action.errors,
          isValid: Object.keys(action.errors).length === 0,
        },
      };

    case "CLEAR_FIELD_ERROR":
      const newErrors = { ...state.validation.errors };
      delete newErrors[action.field];
      return {
        ...state,
        validation: {
          ...state.validation,
          errors: newErrors,
          isValid: Object.keys(newErrors).length === 0,
        },
      };

    case "SET_LOADING":
      return {
        ...state,
        loading: action.loading,
      };

    case "SET_SUBMITTING":
      return {
        ...state,
        submitting: action.submitting,
        submitError: action.submitting ? null : state.submitError, // Clear error when starting submit
      };

    case "SET_SUBMIT_SUCCESS":
      return {
        ...state,
        submitSuccess: action.success,
        submitting: false,
      };

    case "SET_SUBMIT_ERROR":
      return {
        ...state,
        submitError: action.error,
        submitting: false,
        submitSuccess: false,
      };

    case "RESET_SUBMIT_STATE":
      return {
        ...state,
        submitting: false,
        submitSuccess: false,
        submitError: null,
      };

    case "RESET_FORM":
      return createInitialState();

    default:
      return state;
  }
};

// Custom hook for movie form state management
export const useMovieFormState = () => {
  const [state, dispatch] = useReducer(movieFormReducer, createInitialState());
  const debounceTimeouts = useRef<Record<string, NodeJS.Timeout>>({});

  // Field handlers
  const setField = useCallback((field: string, value: any) => {
    dispatch({ type: "SET_FIELD", field, value });
  }, []);

  const setMultipleFields = useCallback((fields: Partial<AddMovieFormData>) => {
    dispatch({ type: "SET_MULTIPLE_FIELDS", fields });
  }, []);

  const setFieldTouched = useCallback((field: string) => {
    dispatch({ type: "SET_FIELD_TOUCHED", field });
  }, []);

  const setFieldFocused = useCallback((field: string | null) => {
    dispatch({ type: "SET_FIELD_FOCUSED", field });
  }, []);

  // Validation handlers
  const validateSingleField = useCallback(
    (field: string, value: any) => {
      const errors = validateField(field, value, {
        ...state.formData,
        poster: state.formData.poster || undefined,
        banner: state.formData.banner || undefined,
      });

      if (errors.length > 0) {
        dispatch({
          type: "SET_VALIDATION_ERRORS",
          errors: {
            ...state.validation.errors,
            [field]: errors,
          },
        });
      } else {
        dispatch({ type: "CLEAR_FIELD_ERROR", field });
      }
    },
    [state.formData, state.validation.errors]
  );
  const validateFormData = useCallback(() => {
    const result = validateForm({
      ...state.formData,
      poster: state.formData.poster || undefined,
      banner: state.formData.banner || undefined,
    });
    dispatch({ type: "SET_VALIDATION_ERRORS", errors: result.errors });
    return result.success;
  }, [state.formData]);

  // Debounced validation for real-time validation
  const validateFieldDebounced = useCallback(
    (field: string, value: any, delay = 500) => {
      // Clear previous timeout
      if (debounceTimeouts.current[field]) {
        clearTimeout(debounceTimeouts.current[field]);
      }

      // Set new timeout
      debounceTimeouts.current[field] = setTimeout(() => {
        validateSingleField(field, value);
      }, delay);
    },
    [validateSingleField]
  );

  // Combined field change handler with validation
  const handleFieldChange = useCallback(
    (field: string, value: any, realTimeValidation = true) => {
      setField(field, value);

      if (realTimeValidation && state.touched[field]) {
        validateFieldDebounced(field, value);
      }
    },
    [setField, validateFieldDebounced, state.touched]
  );

  // Field blur handler
  const handleFieldBlur = useCallback(
    (field: string, value: any) => {
      setFieldTouched(field);
      validateSingleField(field, value);
    },
    [setFieldTouched, validateSingleField]
  );

  // Loading states
  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: "SET_LOADING", loading });
  }, []);

  const setSubmitting = useCallback((submitting: boolean) => {
    dispatch({ type: "SET_SUBMITTING", submitting });
  }, []);

  // Submit states
  const setSubmitSuccess = useCallback((success: boolean) => {
    dispatch({ type: "SET_SUBMIT_SUCCESS", success });
  }, []);

  const setSubmitError = useCallback((error: string | null) => {
    dispatch({ type: "SET_SUBMIT_ERROR", error });
  }, []);

  const resetSubmitState = useCallback(() => {
    dispatch({ type: "RESET_SUBMIT_STATE" });
  }, []);

  // Reset form
  const resetForm = useCallback(() => {
    // Clear all debounce timeouts
    Object.values(debounceTimeouts.current).forEach(clearTimeout);
    debounceTimeouts.current = {};

    dispatch({ type: "RESET_FORM" });
  }, []);

  // Get field error
  const getFieldError = useCallback(
    (field: string): string | undefined => {
      const errors = state.validation.errors[field];
      return errors && errors.length > 0 ? errors[0] : undefined;
    },
    [state.validation.errors]
  );

  // Check if field has error
  const hasFieldError = useCallback(
    (field: string): boolean => {
      return !!(
        state.validation.errors[field] &&
        state.validation.errors[field].length > 0
      );
    },
    [state.validation.errors]
  );

  // Check if field is touched
  const isFieldTouched = useCallback(
    (field: string): boolean => {
      return !!state.touched[field];
    },
    [state.touched]
  );

  // Check if form is ready to submit
  const canSubmit = useCallback((): boolean => {
    return state.validation.isValid && !state.submitting && !state.loading;
  }, [state.validation.isValid, state.submitting, state.loading]);

  return {
    // State
    formData: state.formData,
    validation: state.validation,
    loading: state.loading,
    submitting: state.submitting,
    submitSuccess: state.submitSuccess,
    submitError: state.submitError,
    focused: state.focused,

    // Field handlers
    setField,
    setMultipleFields,
    handleFieldChange,
    handleFieldBlur,
    setFieldFocused,

    // Validation
    validateSingleField,
    validateFormData,
    getFieldError,
    hasFieldError,
    isFieldTouched,

    // Submit handlers
    setLoading,
    setSubmitting,
    setSubmitSuccess,
    setSubmitError,
    resetSubmitState,
    canSubmit,

    // Form reset
    resetForm,
  };
};

export type MovieFormStateHook = ReturnType<typeof useMovieFormState>;
