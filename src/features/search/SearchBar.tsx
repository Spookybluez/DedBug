import type { FormEvent } from "react";

type SearchBarProps = {
  defaultValue?: string;
  disabled?: boolean;
  onSubmit?: (value: string, event: FormEvent<HTMLFormElement>) => void;
};

export function SearchBar({ defaultValue, disabled, onSubmit }: SearchBarProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const value = String(formData.get("program-search") ?? "");

    onSubmit?.(value, event);
  }

  return (
    <form className="search-bar" role="search" onSubmit={handleSubmit}>
      <label className="field search-bar__field">
        <span className="field__label">Search programs</span>
        <input
          className="field__control search-bar__input"
          type="search"
          name="program-search"
          placeholder="Search by name, platform, or deadline"
          defaultValue={defaultValue}
          disabled={disabled}
        />
      </label>
      <button className="button-primary search-bar__button" type="submit" disabled={disabled}>
        Scan
      </button>
    </form>
  );
}
