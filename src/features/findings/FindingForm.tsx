import type { FormEvent } from "react";
import type { Finding, ReadinessResult } from "../../lib/types";
import { ReadinessPanel } from "./ReadinessPanel";

type FindingFormProps = {
  defaultValues?: Partial<Finding>;
  disabled?: boolean;
  onSubmit?: (values: Finding, event: FormEvent<HTMLFormElement>) => void;
};

const defaultReadiness: ReadinessResult = {
  ready: false,
  blockers: ["Add proof of impact and clear reproduction steps."],
  warnings: ["Confirm the affected asset summary matches the target scope."],
};

export function FindingForm({ defaultValues, disabled, onSubmit }: FindingFormProps = {}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const values: Finding = {
      id: Number(formData.get("id") ?? 0),
      title: String(formData.get("title") ?? ""),
      summary: String(formData.get("summary") ?? ""),
      severity: String(formData.get("severity") ?? ""),
      confidence: String(formData.get("confidence") ?? ""),
      status: String(formData.get("status") ?? ""),
      reproductionSteps: String(formData.get("reproductionSteps") ?? ""),
      impactStatement: String(formData.get("impactStatement") ?? ""),
      affectedAssetSummary: String(formData.get("affectedAssetSummary") ?? ""),
    };

    onSubmit?.(values, event);
  }

  return (
    <div className="panel-grid">
      <form className="panel panel--accent finding-form" onSubmit={handleSubmit}>
        <h2>Finding Details</h2>
        <label className="field">
          <span className="field__label">Finding ID</span>
          <input
            className="field__control"
            type="number"
            name="id"
            defaultValue={defaultValues?.id}
            disabled={disabled}
          />
        </label>
        <label className="field">
          <span className="field__label">Title</span>
          <input
            className="field__control"
            type="text"
            name="title"
            defaultValue={defaultValues?.title}
            disabled={disabled}
          />
        </label>
        <label className="field">
          <span className="field__label">Summary</span>
          <textarea
            className="field__control"
            name="summary"
            defaultValue={defaultValues?.summary}
            disabled={disabled}
          />
        </label>
        <label className="field">
          <span className="field__label">Severity</span>
          <input
            className="field__control"
            type="text"
            name="severity"
            defaultValue={defaultValues?.severity}
            disabled={disabled}
          />
        </label>
        <label className="field">
          <span className="field__label">Confidence</span>
          <input
            className="field__control"
            type="text"
            name="confidence"
            defaultValue={defaultValues?.confidence}
            disabled={disabled}
          />
        </label>
        <label className="field">
          <span className="field__label">Status</span>
          <input
            className="field__control"
            type="text"
            name="status"
            defaultValue={defaultValues?.status}
            disabled={disabled}
          />
        </label>
        <label className="field">
          <span className="field__label">Reproduction steps</span>
          <textarea
            className="field__control"
            name="reproductionSteps"
            defaultValue={defaultValues?.reproductionSteps}
            disabled={disabled}
          />
        </label>
        <label className="field">
          <span className="field__label">Impact statement</span>
          <textarea
            className="field__control"
            name="impactStatement"
            defaultValue={defaultValues?.impactStatement}
            disabled={disabled}
          />
        </label>
        <label className="field">
          <span className="field__label">Affected asset summary</span>
          <textarea
            className="field__control"
            name="affectedAssetSummary"
            defaultValue={defaultValues?.affectedAssetSummary}
            disabled={disabled}
          />
        </label>
        <button className="button-primary" type="submit" disabled={disabled}>
          Save finding
        </button>
      </form>
      <ReadinessPanel result={defaultReadiness} />
    </div>
  );
}
