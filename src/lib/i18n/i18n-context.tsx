import type { JSX } from "@solidjs/web";
import { createContext, createSignal, useContext } from "solid-js";

import { persistLocale } from "./client";
import { defaultLocale, type Locale } from "./config";
import { messages } from "./messages";

type TranslationValues = Record<string, string | number>;

interface I18n {
  locale: () => Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, values?: TranslationValues) => string;
}

const I18nContext = createContext<I18n>();

export function I18nProvider(props: {
  initialLocale?: Locale;
  children: JSX.Element;
}) {
  const [locale, setLocale] = createSignal(
    () => props.initialLocale ?? defaultLocale,
  );

  const translate: I18n["t"] = (key, values = {}) => {
    const count = values.count;
    const language = locale();
    const suffix =
      typeof count === "number"
        ? new Intl.PluralRules(language).select(count)
        : undefined;
    const lookup = (language: Locale, path: string): string | undefined => {
      let value: unknown = messages[language];
      for (const segment of path.split(".")) {
        if (
          !value ||
          typeof value !== "object" ||
          !Object.hasOwn(value, segment)
        ) {
          return undefined;
        }
        value = (value as Record<string, unknown>)[segment];
      }
      return typeof value === "string" ? value : undefined;
    };
    const localized = (language: Locale) =>
      (suffix ? lookup(language, `${key}_${suffix}`) : undefined) ??
      lookup(language, key);
    return (localized(language) ?? localized(defaultLocale) ?? key).replace(
      /{{\s*([\w]+)\s*}}/g,
      (match, name: string) => String(values[name] ?? match),
    );
  };

  return (
    <I18nContext
      value={{
        locale,
        setLocale(nextLocale) {
          persistLocale(nextLocale);
          setLocale(nextLocale);
        },
        t: translate,
      }}
    >
      {props.children}
    </I18nContext>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("I18nProvider is required");
  return context;
}
