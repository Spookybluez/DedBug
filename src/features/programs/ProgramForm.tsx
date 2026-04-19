import type { FormEvent } from "react";
import type { ProgramFormValues } from "../../lib/types";

type ProgramFormProps = {
  defaultValues?: Partial<ProgramFormValues>;
  disabled?: boolean;
  onSubmit?: (values: ProgramFormValues, event: FormEvent<HTMLFormElement>) => void;
};

export function ProgramForm({ defaultValues, disabled, onSubmit }: ProgramFormProps) {
  function parseScopeAssets(rawValue: FormDataEntryValue | null) {
    return String(rawValue ?? "")
      .split(/\r?\n/)
      .map((identifier) => identifier.trim())
      .filter(Boolean)
      .map((identifier) => ({ assetType: "domain", identifier, notes: "" }));
  }

  function parsePolicyRules(rawValue: FormDataEntryValue | null) {
    return String(rawValue ?? "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [title, ...descriptionParts] = line.split(":");

        return {
          ruleType: "policy",
          title: title.trim(),
          description: descriptionParts.join(":").trim(),
        };
      });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const values: ProgramFormValues = {
      name: String(formData.get("name") ?? ""),
      platform: String(formData.get("platform") ?? ""),
      programUrl: String(formData.get("programUrl") ?? ""),
      disclosurePolicySummary: String(formData.get("disclosurePolicySummary") ?? ""),
      rewardNotes: String(formData.get("rewardNotes") ?? ""),
      responseSlaNotes: String(formData.get("responseSlaNotes") ?? ""),
      deadlineAt: String(formData.get("deadlineAt") ?? ""),
      scopeAssets: parseScopeAssets(formData.get("scopeAssets")),
      policyRules: parsePolicyRules(formData.get("policyRules")),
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
        <span className="field__label">Program URL</span>
        <input
          className="field__control"
          type="url"
          name="programUrl"
          autoComplete="off"
          defaultValue={defaultValues?.programUrl}
          disabled={disabled}
        />
      </label>

      <label className="field">
        <span className="field__label">Disclosure policy summary</span>
        <textarea
          className="field__control"
          name="disclosurePolicySummary"
          defaultValue={defaultValues?.disclosurePolicySummary}
          disabled={disabled}
        />
      </label>

      <label className="field">
        <span className="field__label">Reward notes</span>
        <textarea
          className="field__control"
          name="rewardNotes"
          defaultValue={defaultValues?.rewardNotes}
          disabled={disabled}
        />
      </label>

      <label className="field">
        <span className="field__label">Response SLA notes</span>
        <textarea
          className="field__control"
          name="responseSlaNotes"
          defaultValue={defaultValues?.responseSlaNotes}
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

      <label className="field">
        <span className="field__label">In-scope assets</span>
        <textarea
          className="field__control"
          name="scopeAssets"
          placeholder="One asset per line"
          disabled={disabled}
        />
      </label>

      <label className="field">
        <span className="field__label">Policy rules</span>
        <textarea
          className="field__control"
          name="policyRules"
          placeholder="Title: description"
          disabled={disabled}
        />
      </label>

      <button className="button-primary" type="submit" disabled={disabled}>
        Create program
      </button>
    </form>
  );
}
