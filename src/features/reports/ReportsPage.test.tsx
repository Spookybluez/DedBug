import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ReportsPage } from "./ReportsPage";
import { getJson } from "../../lib/api";

vi.mock("../../lib/api", () => ({
  getJson: vi.fn(),
}));

const mockedGetJson = vi.mocked(getJson);

describe("ReportsPage", () => {
  beforeEach(() => {
    mockedGetJson.mockReset();
  });

  test("renders report drafts from the API", async () => {
    mockedGetJson.mockResolvedValue({
      drafts: [
        {
          id: 1,
          findingId: 7,
          templateName: "Standard",
          title: "Billing report draft",
          lastEditedAt: "2026-04-18T10:00:00.000Z",
        },
      ],
    });

    render(<ReportsPage />);

    expect(await screen.findByText("Billing report draft")).toBeInTheDocument();
    expect(screen.getByText("Template: Standard")).toBeInTheDocument();
    expect(mockedGetJson).toHaveBeenCalledWith("/reports");
  });

  test("shows an empty state when no drafts exist", async () => {
    mockedGetJson.mockResolvedValue({ drafts: [] });

    render(<ReportsPage />);

    expect(await screen.findByText("No report drafts yet.")).toBeInTheDocument();
  });

  test("shows a fetch error instead of the empty state when loading fails", async () => {
    mockedGetJson.mockRejectedValue(new Error("network down"));

    render(<ReportsPage />);

    expect(await screen.findByText("Unable to load report drafts.")).toBeInTheDocument();
  });
});
