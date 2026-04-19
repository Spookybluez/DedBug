import type { ReadinessResult } from "../../lib/types";

export function ReadinessPanel({ result }: { result: ReadinessResult }) {
  return (
    <aside className="panel">
      <h3>Submission Readiness</h3>
      <p>{result.ready ? "Ready to submit." : "Needs work before submission"}</p>
      <ul>
        {result.blockers.map((item) => (
          <li key={item}>{item}</li>
        ))}
        {result.warnings.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </aside>
  );
}
