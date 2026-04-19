import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { DashboardPage } from "./DashboardPage";
import { getJson } from "../../lib/api";

vi.mock("../../lib/api", () => ({
  getJson: vi.fn(),
}));

const mockedGetJson = vi.mocked(getJson);

describe("DashboardPage", () => {
  beforeEach(() => {
    mockedGetJson.mockReset();
  });

  test("renders overdue follow-ups and recently updated findings from the API", async () => {
    mockedGetJson.mockResolvedValue({
      overdueFollowUps: [
        {
          id: 4,
          relatedType: "finding",
          relatedId: 10,
          title: "Check disclosure deadline",
          dueAt: "2026-04-17T12:00:00.000Z",
          status: "open",
          automationSource: "manual",
        },
      ],
      recentlyUpdatedFindings: [
        {
          findingId: 10,
          title: "Session fixation in auth flow",
          status: "draft",
          updatedAt: "2026-04-18T11:00:00.000Z",
        },
      ],
    });

    render(<DashboardPage />);

    expect(await screen.findByText("Check disclosure deadline")).toBeInTheDocument();
    expect(screen.getByText("Session fixation in auth flow")).toBeInTheDocument();
    expect(mockedGetJson).toHaveBeenCalledWith("/dashboard");
  });

  test("shows empty states when dashboard data is empty", async () => {
    mockedGetJson.mockResolvedValue({
      overdueFollowUps: [],
      recentlyUpdatedFindings: [],
    });

    render(<DashboardPage />);

    expect(await screen.findByText("No overdue follow-ups right now.")).toBeInTheDocument();
    expect(screen.getByText("No recently updated findings yet.")).toBeInTheDocument();
  });
});
