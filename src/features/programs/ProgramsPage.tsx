import { ProgramForm } from "./ProgramForm";
import { SearchBar } from "../search/SearchBar";

export function ProgramsPage() {
  return (
    <section className="panel-grid">
      <article className="panel panel--accent">
        <h2>Programs</h2>
        <p>Track scope, exclusions, disclosure notes, and reward expectations.</p>
        <SearchBar />
        <ProgramForm />
      </article>
      <article className="panel">
        <h2>Scope Safety</h2>
        <p>
          Every finding should link back to explicit in-scope assets before submission, and every
          program should carry its deadline.
        </p>
      </article>
    </section>
  );
}
