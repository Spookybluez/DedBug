import { Outlet } from "react-router-dom";
import "../styles/theme.css";
import "../styles/layout.css";

export function App() {
  return (
    <div className="shell">
      <header className="shell__header">
        <h1>Bug Bounty Workspace</h1>
        <p>Programs, findings, evidence, reports, and follow-ups in one local tool.</p>
      </header>
      <main className="shell__main">
        <Outlet />
      </main>
    </div>
  );
}
