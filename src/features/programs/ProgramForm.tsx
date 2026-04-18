import type { FormEvent } from "react";

export function ProgramForm() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <form className="program-form" onSubmit={handleSubmit}>
      <label className="field">
        <span className="field__label">Program name</span>
        <input className="field__control" type="text" name="name" autoComplete="off" />
      </label>

      <label className="field">
        <span className="field__label">Platform</span>
        <input className="field__control" type="text" name="platform" autoComplete="off" />
      </label>

      <label className="field">
        <span className="field__label">Program deadline</span>
        <input className="field__control" type="date" name="deadlineAt" />
      </label>

      <button className="button-primary" type="submit">
        Create program
      </button>
    </form>
  );
}
