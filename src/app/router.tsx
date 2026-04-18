import { createBrowserRouter } from "react-router-dom";
import { App } from "./App";

function HomeRoute() {
  return <p>Open a program to start tracking scope, findings, and reports.</p>;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <HomeRoute />,
      },
    ],
  },
]);
