import type { FormEvent } from "react";
import type { ProgramFormValues } from "../../lib/types";

type ProgramFormProps = {
  defaultValues?: Partial<ProgramFormValues>;
  disabled?: boolean;
  onSubmit?: (values: ProgramFormValues, event: FormEvent<HTMLFormElement>) => void;
};

export function ProgramForm({ defaultValues, disabled, onSubmit }: ProgramFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const values: ProgramFormValues = {
      name: String(formData.get("name") ?? ""),
      platform: String(formData.get("platform") ?? ""),
      deadlineAt: String(formData.get("deadlineAt") ?? ""),
    };

    onSubmit?.(values, event);
  }

  return (
    <form className="program-form" onSubmit={handleSubmit}>
      <label className="field">
        <span className="field__label">Program name</span>
        <input
          className="field__control"
          type="text"
          name="name"
          autoComplete="off"
          defaultValue={defaultValues?.name}
          disabled={disabled}
        />
      </label>

      <label className="field">
        <span className="field__label">Platform</span>
        <input
          className="field__control"
          type="text"
          name="platform"
          autoComplete="off"
          defaultValue={defaultValues?.platform}
          disabled={disabled}
        />
      </label>

      <label className="field">
        <span className="field__label">Program deadline</span>
        <input
          className="field__control"
          type="date"
          name="deadlineAt"
          defaultValue={defaultValues?.deadlineAt}
          disabled={disabled}
        />
      </label>

      <button className="button-primary" type="submit" disabled={disabled}>
        Create program
      </button>
    </form>
  );
}
