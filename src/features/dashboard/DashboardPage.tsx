import { useEffect, useState } from "react";
import { getJson } from "../../lib/api";
import type { DashboardResponse } from "../../lib/types";

type DashboardLoadState =
  | { status: "loading" }
  | { status: "ready"; data: DashboardResponse }
  | { status: "error"; message: string };

export function DashboardPage() {
  const [state, setState] = useState<DashboardLoadState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    getJson<DashboardResponse>("/dashboard")
      .then((response) => {
        if (active) {
          setState({ status: "ready", data: response });
        }
      })
      .catch(() => {
        if (active) {
          setState({ status: "error", message: "Unable to load dashboard summaries." });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const overdueFollowUps = state.status === "ready" ? state.data.overdueFollowUps : [];
  const recentlyUpdatedFindings =
    state.status === "ready" ? state.data.recentlyUpdatedFindings : [];

  return (
    <section className="panel-grid">
      <article className="panel">
        <h2>Overdue Follow-Ups</h2>
        <p>Stay ahead of triage responses and disclosure deadlines.</p>
        {state.status === "loading" ? (
          <p className="panel__empty">Loading overdue follow-ups...</p>
        ) : state.status === "error" ? (
          <p className="panel__error">{state.message}</p>
        ) : overdueFollowUps.length > 0 ? (
          <div className="panel__list">
            {overdueFollowUps.map((task) => (
              <article key={task.id} className="panel__item">
                <h3>{task.title}</h3>
                <p>Due: {task.dueAt}</p>
                <p>Related {task.relatedType} #{task.relatedId}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="panel__empty">No overdue follow-ups right now.</p>
        )}
      </article>
      <article className="panel panel--accent">
        <h2>Recently Updated Findings</h2>
        <p>Track what changed last and what is closest to submission-ready.</p>
        {state.status === "loading" ? (
          <p className="panel__empty">Loading recently updated findings...</p>
        ) : state.status === "error" ? (
          <p className="panel__error">{state.message}</p>
        ) : recentlyUpdatedFindings.length > 0 ? (
          <div className="panel__list">
            {recentlyUpdatedFindings.map((finding) => (
              <article key={finding.findingId} className="panel__item">
                <h3>{finding.title}</h3>
                <p>Status: {finding.status}</p>
                <p>Updated: {finding.updatedAt}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="panel__empty">No recently updated findings yet.</p>
        )}
      </article>
    </section>
  );
}
