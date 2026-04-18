import { FindingForm } from "./FindingForm";

export function FindingsPage() {
  return (
    <section className="panel-grid">
      <FindingForm />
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
