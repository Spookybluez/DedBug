import { fireEvent, render, screen } from "@testing-library/react";
import type { FormEvent } from "react";
import { vi } from "vitest";
import { ProgramsPage } from "./ProgramsPage";
import { SearchBar } from "../search/SearchBar";

test("shows the create program form labels", () => {
  render(<ProgramsPage />);

  expect(screen.getByLabelText("Program name")).toBeInTheDocument();
  expect(screen.getByLabelText("Platform")).toBeInTheDocument();
  expect(screen.getByLabelText("Program deadline")).toBeInTheDocument();
});

test("prevents the search form from submitting by default", () => {
  const onSubmit = vi.fn((value: string, event: FormEvent<HTMLFormElement>) => {
    expect(event.defaultPrevented).toBe(true);
    expect(value).toBe("alpha");
  });

  render(<SearchBar defaultValue="alpha" onSubmit={onSubmit} />);

  fireEvent.submit(screen.getByRole("search"));

  expect(onSubmit).toHaveBeenCalledTimes(1);
});
