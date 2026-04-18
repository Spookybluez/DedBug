import type Database from "better-sqlite3";

export type TaskSummary = {
  id: number;
  relatedType: string;
  relatedId: number;
  title: string;
  dueAt: string;
  status: string;
  automationSource: string;
};

export type TaskService = {
  listOpen(): TaskSummary[];
  listOverdue(now?: string): TaskSummary[];
};

type TaskRow = {
  id: number;
  related_type: string;
  related_id: number;
  title: string;
  due_at: string;
  status: string;
  automation_source: string;
};

function mapTaskRow(row: TaskRow): TaskSummary {
  return {
    id: row.id,
    relatedType: row.related_type,
    relatedId: row.related_id,
    title: row.title,
    dueAt: row.due_at,
    status: row.status,
    automationSource: row.automation_source,
  };
}

export function createTaskService(db: Database.Database): TaskService {
  const selectOpenTasks = db.prepare(`
    select id, related_type, related_id, title, due_at, status, automation_source
    from tasks
    where status = 'open'
    order by due_at asc, id asc
  `);

  const selectOverdueTasks = db.prepare(`
    select id, related_type, related_id, title, due_at, status, automation_source
    from tasks
    where status = 'open' and due_at < ?
    order by due_at asc, id asc
  `);

  return {
    listOpen() {
      return (selectOpenTasks.all() as TaskRow[]).map(mapTaskRow);
    },
    listOverdue(now = new Date().toISOString()) {
      return (selectOverdueTasks.all(now) as TaskRow[]).map(mapTaskRow);
    },
  };
}
