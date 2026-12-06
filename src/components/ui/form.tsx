import type { JSX } from "@solidjs/web";
import { createContext, createSignal, omit, useContext } from "solid-js";
import type { ZodType } from "zod";

import { cn } from "@/lib/utils";

type FieldErrors = Record<string, string | undefined>;

export function createValidatedForm<T>(
  schema: () => ZodType<T>,
  initialValues: () => Record<string, string> = () => ({}),
) {
  const [errors, setErrors] = createSignal<FieldErrors>({});
  const [dirty, setDirty] = createSignal(false);
  const [savedValues, setSavedValues] = createSignal(initialValues);
  let form: HTMLFormElement | undefined;

  function read(element: HTMLFormElement) {
    return Object.fromEntries(new FormData(element));
  }

  return {
    errors,
    dirty,
    setElement(element: HTMLFormElement) {
      form = element;
    },
    onInput(event: InputEvent & { currentTarget: HTMLFormElement }) {
      const values = read(event.currentTarget);
      const baseline = savedValues();
      setDirty(
        Object.entries(values).some(
          ([key, value]) => value !== (baseline[key] ?? ""),
        ),
      );
      const target = event.target;
      if (target instanceof HTMLInputElement && errors()[target.name]) {
        setErrors((current) => ({ ...current, [target.name]: undefined }));
      }
    },
    submit(onValid: (values: T) => unknown) {
      return (event: SubmitEvent & { currentTarget: HTMLFormElement }) => {
        event.preventDefault();
        const result = schema().safeParse(read(event.currentTarget));
        if (!result.success) {
          const next: FieldErrors = {};
          for (const issue of result.error.issues) {
            next[String(issue.path[0])] ??= issue.message;
          }
          setErrors(next);
          const name = Object.keys(next)[0];
          if (name) {
            const field = event.currentTarget.elements.namedItem(name);
            if (field instanceof HTMLElement) field.focus();
          }
          return;
        }
        setErrors({});
        return onValid(result.data);
      };
    },
    markClean(values: Record<string, string>) {
      setSavedValues(values);
      setDirty(false);
    },
    reset() {
      form?.reset();
      setErrors({});
      setDirty(false);
    },
  };
}

type Field = {
  id: string;
  name: string;
  "aria-invalid": "true" | "false";
  "aria-describedby": string;
};

const FieldContext = createContext<{
  id: string;
  error: () => string | undefined;
} | null>(null);

export function FormField(props: {
  id: string;
  name: string;
  errors: FieldErrors;
  children: (field: Field) => JSX.Element;
}) {
  const error = () => props.errors[props.name];
  return (
    <FieldContext value={{ id: props.id, error }}>
      {props.children({
        id: props.id,
        name: props.name,
        get "aria-invalid"() {
          return error() ? "true" : "false";
        },
        get "aria-describedby"() {
          return error()
            ? `${props.id}-description ${props.id}-error`
            : `${props.id}-description`;
        },
      })}
    </FieldContext>
  );
}

export function FormLabel(props: JSX.IntrinsicElements["label"]) {
  const field = useContext(FieldContext);
  return (
    <label
      {...omit(props, "class", "for")}
      for={props.for ?? field?.id}
      class={cn("text-sm font-medium", props.class)}
    />
  );
}

export function FormDescription(props: JSX.IntrinsicElements["p"]) {
  const field = useContext(FieldContext);
  return (
    <p
      {...omit(props, "class")}
      id={field ? `${field.id}-description` : undefined}
      class={cn("text-sm text-muted-foreground", props.class)}
    />
  );
}

export function FormMessage(props: JSX.IntrinsicElements["p"]) {
  const field = useContext(FieldContext);
  return (
    <p
      {...omit(props, "class")}
      hidden={!field?.error()}
      id={field ? `${field.id}-error` : undefined}
      class={cn("text-sm text-destructive", props.class)}
    >
      {field?.error()}
    </p>
  );
}
