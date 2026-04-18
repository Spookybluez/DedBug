import type { ReadinessResult } from "../../lib/types";
import { FindingForm } from "./FindingForm";
import { ReadinessPanel } from "./ReadinessPanel";

const defaultReadiness: ReadinessResult = {
  ready: false,
  blockers: ["Add proof of impact and clear reproduction steps."],
  warnings: ["Confirm the affected asset summary matches the target scope."],
};

export function FindingsPage() {
  return (
    <section className="panel-grid">
      <FindingForm />
      <ReadinessPanel result={defaultReadiness} />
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
