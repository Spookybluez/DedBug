import { createBrowserRouter } from "react-router-dom";
import { App } from "./App";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { FindingsPage } from "../features/findings/FindingsPage";
import { ProgramsPage } from "../features/programs/ProgramsPage";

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
    ],
  },
]);
