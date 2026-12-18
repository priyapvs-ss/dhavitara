"use client";

import { useEffect, useRef } from "react";
import "tom-select/dist/css/tom-select.css";

function normalizeOption(opt) {
  if (typeof opt === "string") {
    return { value: opt, text: opt, meta: "" };
  }
  if (opt && typeof opt === "object") {
    const value = String(opt.value ?? "");
    const text = String(opt.text ?? opt.label ?? value);
    const meta = String(opt.meta ?? "");
    return { value, text, meta };
  }
  return null;
}

/**
 * Reusable Tom Select React wrapper.
 * Supports string options or `{ value, label/text, meta }` objects.
 * Renders an empty <select> so React never reconciles <option> nodes mutated by Tom Select.
 */
export default function TomSelectField({
  id,
  options = [],
  value = "",
  onChange,
  placeholder = "Select or type...",
  allowCreate = false,
  createLabel = "category",
  disabled = false,
  hasError = false,
  ariaLabel,
}) {
  const selectRef = useRef(null);
  const tsRef = useRef(null);

  const onChangeRef = useRef(onChange);
  const optionsRef = useRef(options);
  const valueRef = useRef(value);
  const placeholderRef = useRef(placeholder);
  const allowCreateRef = useRef(allowCreate);
  const createLabelRef = useRef(createLabel);
  const disabledRef = useRef(disabled);
  const hasErrorRef = useRef(hasError);

  onChangeRef.current = onChange;
  optionsRef.current = options;
  valueRef.current = value;
  placeholderRef.current = placeholder;
  allowCreateRef.current = allowCreate;
  createLabelRef.current = createLabel;
  disabledRef.current = disabled;
  hasErrorRef.current = hasError;

  // Initialize Tom Select once on mount
  useEffect(() => {
    let mounted = true;
    const selectEl = selectRef.current;
    if (!selectEl) return;

    (async () => {
      const { default: TomSelect } = await import("tom-select");
      if (!mounted || !selectEl) return;

      const normalized = (optionsRef.current || [])
        .map(normalizeOption)
        .filter(Boolean);
      const currentValue = valueRef.current || "";
      if (
        currentValue &&
        !normalized.some((item) => item.value === currentValue)
      ) {
        normalized.push({ value: currentValue, text: currentValue, meta: "" });
      }

      const ts = new TomSelect(selectEl, {
        options: normalized,
        items: currentValue ? [currentValue] : [],
        valueField: "value",
        labelField: "text",
        searchField: ["text", "meta"],
        create: (input) => {
          if (!allowCreateRef.current) return false;
          const trimmed = String(input || "").trim();
          return trimmed ? { value: trimmed, text: trimmed, meta: "" } : false;
        },
        createOnBlur: Boolean(allowCreateRef.current),
        persist: false,
        maxItems: 1,
        allowEmptyOption: false,
        placeholder: placeholderRef.current,
        render: {
          option: (data, escape) => {
            if (data.meta) {
              return `<div><div class="font-medium text-maroon-950 leading-snug">${escape(
                data.text
              )}</div><div class="text-[11px] text-ink-muted mt-0.5 leading-snug">${escape(
                data.meta
              )}</div></div>`;
            }
            return `<div>${escape(data.text)}</div>`;
          },
          item: (data, escape) => `<div>${escape(data.text)}</div>`,
          option_create: (data, escape) =>
            `<div class="create">Add ${escape(createLabelRef.current)}: <strong>${escape(data.input)}</strong>&hellip;</div>`,
          no_results: () =>
            `<div class="no-results">No matching option found</div>`,
        },
        onChange: (nextVal) => {
          onChangeRef.current?.(String(nextVal || ""));
        },
      });

      tsRef.current = ts;
      ts.wrapper?.classList.toggle("ts-error", Boolean(hasErrorRef.current));
      if (disabledRef.current) {
        ts.disable();
      } else {
        ts.enable();
      }
      if (!currentValue) {
        ts.clear(true);
      }
    })();

    return () => {
      mounted = false;
      if (tsRef.current) {
        tsRef.current.destroy();
        tsRef.current = null;
      }
    };
  }, []);

  // Keep options synced without auto-selecting a default when value is empty
  useEffect(() => {
    const ts = tsRef.current;
    if (!ts) return;

    const desiredVal = valueRef.current || "";
    const normalized = (options || []).map(normalizeOption).filter(Boolean);
    ts.clear(true);
    ts.clearOptions();
    for (const opt of normalized) {
      ts.addOption(opt);
    }
    if (desiredVal && !normalized.some((opt) => opt.value === desiredVal)) {
      ts.addOption({ value: desiredVal, text: desiredVal, meta: "" });
    }
    ts.refreshOptions(false);
    if (desiredVal) {
      ts.setValue(desiredVal, true);
    } else {
      ts.clear(true);
    }
  }, [options]);

  // Keep controlled value synced
  useEffect(() => {
    const ts = tsRef.current;
    if (!ts) return;
    if (value) {
      if (ts.getValue() !== value) {
        if (!ts.options[value]) {
          ts.addOption({ value, text: value, meta: "" });
        }
        ts.setValue(value, true);
      }
    } else if (ts.getValue() !== "") {
      ts.clear(true);
    }
  }, [value]);

  // Keep allowCreate synced without tearing down Tom Select
  useEffect(() => {
    const ts = tsRef.current;
    if (!ts) return;
    ts.settings.createOnBlur = Boolean(allowCreate);
  }, [allowCreate]);

  // Keep placeholder synced without destroying Tom Select
  useEffect(() => {
    const ts = tsRef.current;
    if (!ts) return;
    ts.settings.placeholder = placeholder;
    if (ts.control_input) {
      ts.control_input.placeholder = placeholder;
    }
    ts.inputState();
  }, [placeholder]);

  // Keep error state synced
  useEffect(() => {
    const ts = tsRef.current;
    if (!ts) return;
    ts.wrapper?.classList.toggle("ts-error", Boolean(hasError));
  }, [hasError]);

  // Keep disabled state synced
  useEffect(() => {
    const ts = tsRef.current;
    if (!ts) return;
    if (disabled) {
      ts.disable();
    } else {
      ts.enable();
    }
  }, [disabled]);

  return (
    <select
      ref={selectRef}
      id={id}
      defaultValue=""
      aria-label={ariaLabel}
      aria-invalid={hasError ? "true" : undefined}
      disabled={disabled}
      className="w-full"
    />
  );
}
