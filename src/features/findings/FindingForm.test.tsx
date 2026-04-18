import { render, screen } from "@testing-library/react";
import { FindingForm } from "./FindingForm";

test("shows the readiness panel heading", () => {
  render(<FindingForm />);
  expect(screen.getByText("Submission Readiness")).toBeInTheDocument();
});
