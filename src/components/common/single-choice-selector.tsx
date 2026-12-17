import { useEffect, useId, useState } from "react";
import styles from "./single-choice-selector.module.css";

export type SingleChoiceOption = { value: string; label: string };

type Props = {
  options: SingleChoiceOption[];
  value: string;
  onChange: (value: string) => void;
  allowCustom?: boolean;
  customValue?: string;
  customLabel?: string;
  customPlaceholder?: string;
  name?: string;
  className?: string;
};

export function SingleChoiceSelector({
  options,
  value,
  onChange,
  allowCustom = false,
  customValue,
  customLabel = "Khác:",
  customPlaceholder = "Nhập câu trả lời",
  name,
  className,
}: Props) {
  const generatedName = useId();
  const groupName = name ?? generatedName;
  const selectedOption = options.find(
    (option) => option.value === value || option.label === value,
  );
  const [customActive, setCustomActive] = useState(false);
  const customText =
    customActive && !selectedOption && value !== customValue ? value : "";
  useEffect(() => {
    if (selectedOption) setCustomActive(false);
    else if (value) setCustomActive(true);
  }, [selectedOption, value]);

  return (
    <div
      className={`${styles.root}${className ? ` ${className}` : ""}`}
      role="radiogroup"
    >
      {options.map((option) => {
        const checked =
          selectedOption?.value === option.value ||
          selectedOption?.label === option.label;
        return (
          <label className={styles.option} key={option.value}>
            <input
              className={styles.nativeInput}
              type="radio"
              name={groupName}
              value={option.value}
              checked={checked}
              onChange={() => {
                setCustomActive(false);
                onChange(option.value);
              }}
            />
            <span className={styles.box} aria-hidden="true" />
            <span className={styles.label}>{option.label}</span>
          </label>
        );
      })}
      {allowCustom && (
        <label className={`${styles.option} ${styles.customOption}`}>
          <input
            className={styles.nativeInput}
            type="radio"
            name={groupName}
            checked={customActive}
            onChange={() => {
              setCustomActive(true);
              if (selectedOption) onChange(customValue ?? "");
            }}
          />

          <span className={styles.box} aria-hidden="true" />
          <span className={styles.label}>{customLabel}</span>

          <input
            className={styles.customInput}
            type="text"
            maxLength={36}
            value={customText}
            placeholder={customPlaceholder}
            aria-label={customLabel}
            onFocus={() => {
              setCustomActive(true);
              if (selectedOption) onChange(customValue ?? "");
            }}
            onChange={(event) => {
              setCustomActive(true);
              onChange(event.target.value || customValue || "");
            }}
          />
        </label>
      )}
    </div>
  );
}
