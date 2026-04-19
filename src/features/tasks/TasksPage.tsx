import { useEffect, useState } from "react";
import { getJson } from "../../lib/api";
import type { TasksResponse } from "../../lib/types";

const emptyTasks: TasksResponse = {
  tasks: [],
};

function formatAutomationSource(source: string) {
  return source === "manual" ? "Manual" : source.replace(/_/g, " ");
}

export function TasksPage() {
  const [tasks, setTasks] = useState<TasksResponse | null>(null);

  useEffect(() => {
    let active = true;

    getJson<TasksResponse>("/tasks")
      .then((response) => {
        if (active) {
          setTasks(response);
        }
      })
      .catch(() => {
        if (active) {
          setTasks(emptyTasks);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const openTasks = tasks?.tasks ?? [];

  return (
    <section className="panel-grid">
      <article className="panel panel--accent">
        <h2>Follow-Up Tasks</h2>
        <p>Track triage replies, disclosure deadlines, and internal reminders from one queue.</p>
        {!tasks ? (
          <p className="panel__empty">Loading follow-up tasks...</p>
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
