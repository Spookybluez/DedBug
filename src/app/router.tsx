import { createBrowserRouter } from "react-router-dom";
import { App } from "./App";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { FindingsPage } from "../features/findings/FindingsPage";
import { ProgramsPage } from "../features/programs/ProgramsPage";
import { ReportsPage } from "../features/reports/ReportsPage";
import { TasksPage } from "../features/tasks/TasksPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "programs",
        element: <ProgramsPage />,
      },
      {
        path: "findings",
        element: <FindingsPage />,
      },
      {
        path: "reports",
        element: <ReportsPage />,
      },
      {
        path: "tasks",
        element: <TasksPage />,
      },
    ],
  },
]);
