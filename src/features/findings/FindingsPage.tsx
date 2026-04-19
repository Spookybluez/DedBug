import { useState } from "react";
import { postJson } from "../../lib/api";
import type { FindingFormValues, ReadinessResult } from "../../lib/types";
import { FindingForm } from "./FindingForm";
import { ReadinessPanel } from "./ReadinessPanel";

const defaultReadiness: ReadinessResult = {
  ready: false,
  blockers: ["Add proof of impact and clear reproduction steps."],
  warnings: ["Confirm the affected asset summary matches the target scope."],
};

export function FindingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");
  const [readiness, setReadiness] = useState<ReadinessResult>(defaultReadiness);

  async function handleCreateFinding(values: FindingFormValues) {
    setIsSaving(true);
    setSaveStatus("idle");

    try {
      const finding = await postJson<{ readiness: ReadinessResult }>("/findings", values);
      setReadiness(finding.readiness);
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="panel-grid">
      <FindingForm disabled={isSaving} onSubmit={handleCreateFinding} />
      <ReadinessPanel result={readiness} />
      {saveStatus === "saved" ? <p role="status">Finding saved to local workspace.</p> : null}
      {saveStatus === "error" ? <p role="alert">Unable to save finding.</p> : null}
      <article className="panel">
        <h2>Evidence Notes</h2>
        <p>
          Keep reproduction evidence, impact statements, and the affected asset summary aligned so
          the final report stays easy to review.
        </p>
      </article>
    </section>
  );
}
