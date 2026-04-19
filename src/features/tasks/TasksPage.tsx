import { useEffect, useState } from "react";
import { getJson } from "../../lib/api";
import type { TasksResponse } from "../../lib/types";

type TasksLoadState =
  | { status: "loading" }
  | { status: "ready"; data: TasksResponse }
  | { status: "error"; message: string };

function formatAutomationSource(source: string) {
  return source === "manual" ? "Manual" : source.replace(/_/g, " ");
}

export function TasksPage() {
  const [state, setState] = useState<TasksLoadState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    getJson<TasksResponse>("/tasks")
      .then((response) => {
        if (active) {
          setState({ status: "ready", data: response });
        }
      })
      .catch(() => {
        if (active) {
          setState({ status: "error", message: "Unable to load follow-up tasks." });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const openTasks = state.status === "ready" ? state.data.tasks : [];

  return (
    <section className="panel-grid">
      <article className="panel panel--accent">
        <h2>Follow-Up Tasks</h2>
        <p>Track triage replies, disclosure deadlines, and internal reminders from one queue.</p>
        {state.status === "loading" ? (
          <p className="panel__empty">Loading follow-up tasks...</p>
        ) : state.status === "error" ? (
          <p className="panel__error">{state.message}</p>
        ) : openTasks.length > 0 ? (
          <div className="panel__list">
            {openTasks.map((task) => (
              <article key={task.id} className="panel__item">
                <h3>{task.title}</h3>
                <p>Due: {task.dueAt}</p>
                <p>{formatAutomationSource(task.automationSource)}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="panel__empty">No follow-up tasks yet.</p>
        )}
      </article>
      <article className="panel">
        <h2>Automation Sources</h2>
        <p>
          Separate manual reminders from workflow-generated tasks so handoffs stay clear and
          accountable.
        </p>
      </article>
    </section>
  );
}
