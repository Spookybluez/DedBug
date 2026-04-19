import { useEffect, useState } from "react";
import { getJson } from "../../lib/api";
import type { DashboardResponse } from "../../lib/types";

const emptyDashboard: DashboardResponse = {
  overdueFollowUps: [],
  recentlyUpdatedFindings: [],
};

export function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);

  useEffect(() => {
    let active = true;

    getJson<DashboardResponse>("/dashboard")
      .then((response) => {
        if (active) {
          setDashboard(response);
        }
      })
      .catch(() => {
        if (active) {
          setDashboard(emptyDashboard);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const overdueFollowUps = dashboard?.overdueFollowUps ?? [];
  const recentlyUpdatedFindings = dashboard?.recentlyUpdatedFindings ?? [];

  return (
    <section className="panel-grid">
      <article className="panel">
        <h2>Overdue Follow-Ups</h2>
        <p>Stay ahead of triage responses and disclosure deadlines.</p>
        {!dashboard ? (
          <p className="panel__empty">Loading overdue follow-ups...</p>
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
        {!dashboard ? (
          <p className="panel__empty">Loading recently updated findings...</p>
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
