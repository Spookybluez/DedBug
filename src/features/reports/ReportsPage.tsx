import { useEffect, useState } from "react";
import { getJson } from "../../lib/api";
import type { ReportsResponse } from "../../lib/types";

type ReportsLoadState =
  | { status: "loading" }
  | { status: "ready"; data: ReportsResponse }
  | { status: "error"; message: string };

export function ReportsPage() {
  const [state, setState] = useState<ReportsLoadState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    getJson<ReportsResponse>("/reports")
      .then((response) => {
        if (active) {
          setState({ status: "ready", data: response });
        }
      })
      .catch(() => {
        if (active) {
          setState({ status: "error", message: "Unable to load report drafts." });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const drafts = state.status === "ready" ? state.data.drafts : [];

  return (
    <section className="panel-grid">
      <article className="panel panel--accent">
        <h2>Report Drafts</h2>
        <p>Shape concise markdown reports with clear summaries, impact, and supporting evidence.</p>
        {state.status === "loading" ? (
          <p className="panel__empty">Loading report drafts...</p>
        ) : state.status === "error" ? (
          <p className="panel__error">{state.message}</p>
        ) : drafts.length > 0 ? (
          <div className="panel__list">
            {drafts.map((draft) => (
              <article key={draft.id} className="panel__item">
                <h3>{draft.title}</h3>
                <p>Template: {draft.templateName}</p>
                <p>Finding {draft.findingId}</p>
                <p>Last edited: {draft.lastEditedAt}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="panel__empty">No report drafts yet.</p>
        )}
      </article>
      <article className="panel">
        <h2>Bundle Exports</h2>
        <p>
          Capture export manifests alongside report bundles so every submission package is easy to
          audit later.
        </p>
      </article>
    </section>
  );
}
