"use client";

import { useEffect, useRef } from "react";
import "tom-select/dist/css/tom-select.css";

/**
 * Reusable Tom Select React wrapper.
 * Initializes Tom Select client-side only and syncs options & controlled value.
 */
export default function TomSelectField({
  id,
  options = [],
  value = "",
  onChange,
  placeholder = "Select or type...",
  allowCreate = false,
  disabled = false,
  ariaLabel,
}) {
  const selectRef = useRef(null);
  const tsRef = useRef(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let mounted = true;
    const selectEl = selectRef.current;
    if (!selectEl) return;

    (async () => {
      const { default: TomSelect } = await import("tom-select");
      if (!mounted || !selectEl) return;

      const ts = new TomSelect(selectEl, {
        create: allowCreate,
        createOnBlur: allowCreate,
        persist: false,
        maxItems: 1,
        allowEmptyOption: false,
        placeholder,
        render: {
          option_create: (data, escape) =>
            `<div class="create">Add category: <strong>${escape(data.input)}</strong>&hellip;</div>`,
          no_results: () =>
            `<div class="no-results">No matching category found</div>`,
        },
        onChange: (nextVal) => {
          onChangeRef.current?.(String(nextVal || ""));
        },
      });

      tsRef.current = ts;
      if (disabled) ts.disable();
      if (value) {
        if (!ts.options[value]) {
          ts.addOption({ value, text: value });
        }
        ts.setValue(value, true);
      }
    })();

    return () => {
      mounted = false;
      if (tsRef.current) {
        tsRef.current.destroy();
        tsRef.current = null;
      }
    };
    // Initialize once; dynamic updates handled in sync effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowCreate, placeholder]);

  // Keep options synced
  useEffect(() => {
    const ts = tsRef.current;
    if (!ts) return;

    const currentVal = ts.getValue();
    ts.clearOptions();
    for (const opt of options) {
      ts.addOption({ value: opt, text: opt });
    }
    if (value && !options.includes(value)) {
      ts.addOption({ value, text: value });
    }
    ts.refreshOptions(false);
    if (value && value !== currentVal) {
      ts.setValue(value, true);
    } else if (currentVal) {
      ts.setValue(currentVal, true);
    }
  }, [options, value]);

  // Keep controlled value synced
  useEffect(() => {
    const ts = tsRef.current;
    if (!ts) return;
    if (ts.getValue() !== value) {
      if (value && !ts.options[value]) {
        ts.addOption({ value, text: value });
      }
      ts.setValue(value || "", true);
    }
  }, [value]);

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
      defaultValue={value}
      aria-label={ariaLabel}
      disabled={disabled}
      className="w-full"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}
