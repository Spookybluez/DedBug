import { render, screen } from "@testing-library/react";
import { ProgramsPage } from "./ProgramsPage";

test("shows the create program form labels", () => {
  render(<ProgramsPage />);

  expect(screen.getByLabelText("Program name")).toBeInTheDocument();
  expect(screen.getByLabelText("Platform")).toBeInTheDocument();
  expect(screen.getByLabelText("Program deadline")).toBeInTheDocument();
});
