import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { TasksPage } from "./TasksPage";
import { getJson } from "../../lib/api";

vi.mock("../../lib/api", () => ({
  getJson: vi.fn(),
}));

const mockedGetJson = vi.mocked(getJson);

describe("TasksPage", () => {
  beforeEach(() => {
    mockedGetJson.mockReset();
  });

  test("renders follow-up tasks from the API", async () => {
    mockedGetJson.mockResolvedValue({
      tasks: [
        {
          id: 3,
          relatedType: "finding",
          relatedId: 7,
          title: "Send disclosure update",
          dueAt: "2026-04-20T12:00:00.000Z",
          status: "open",
          automationSource: "manual",
        },
      ],
    });

    render(<TasksPage />);

    expect(await screen.findByText("Send disclosure update")).toBeInTheDocument();
    expect(screen.getByText("Manual")).toBeInTheDocument();
    expect(mockedGetJson).toHaveBeenCalledWith("/tasks");
  });

  test("shows an empty state when no follow-up tasks exist", async () => {
    mockedGetJson.mockResolvedValue({ tasks: [] });

    render(<TasksPage />);

    expect(await screen.findByText("No follow-up tasks yet.")).toBeInTheDocument();
  });
});
