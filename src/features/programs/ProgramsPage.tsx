import { useState } from "react";
import { postJson } from "../../lib/api";
import type { ProgramFormValues } from "../../lib/types";
import { ProgramForm } from "./ProgramForm";
import { SearchBar } from "../search/SearchBar";

export function ProgramsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");

  async function handleCreateProgram(values: ProgramFormValues) {
    setIsSaving(true);
    setSaveStatus("idle");

    try {
      await postJson("/programs", values);
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="panel-grid">
      <article className="panel panel--accent">
        <h2>Programs</h2>
        <p>Track scope, exclusions, disclosure notes, and reward expectations.</p>
        <SearchBar />
        <ProgramForm disabled={isSaving} onSubmit={handleCreateProgram} />
        {saveStatus === "saved" ? <p role="status">Program saved to local workspace.</p> : null}
        {saveStatus === "error" ? <p role="alert">Unable to save program.</p> : null}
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
