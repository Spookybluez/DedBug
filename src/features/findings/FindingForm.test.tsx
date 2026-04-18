import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { FindingForm } from "./FindingForm";
import { FindingsPage } from "./FindingsPage";

test("shows the readiness panel heading", () => {
  render(<FindingsPage />);
  expect(screen.getByText("Submission Readiness")).toBeInTheDocument();
});

test("submits finding form values", () => {
  const onSubmit = vi.fn();

  render(<FindingForm onSubmit={onSubmit} />);

  fireEvent.change(screen.getByLabelText("Finding ID"), { target: { value: "7" } });
  fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Auth bypass" } });
  fireEvent.submit(screen.getByText("Save finding").closest("form") as HTMLFormElement);

  expect(onSubmit).toHaveBeenCalledWith(
    {
      id: 7,
      title: "Auth bypass",
      summary: "",
      severity: "",
      confidence: "",
      status: "",
      reproductionSteps: "",
      impactStatement: "",
      affectedAssetSummary: "",
    },
    expect.any(Object),
  );
});
