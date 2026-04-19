import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { FormEvent } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ProgramsPage } from "./ProgramsPage";
import { SearchBar } from "../search/SearchBar";
import { postJson } from "../../lib/api";

vi.mock("../../lib/api", () => ({
  postJson: vi.fn(),
}));

const mockedPostJson = vi.mocked(postJson);

describe("ProgramsPage", () => {
  beforeEach(() => {
    mockedPostJson.mockReset();
  });

  test("shows the create program form labels", () => {
    render(<ProgramsPage />);

    expect(screen.getByLabelText("Program name")).toBeInTheDocument();
    expect(screen.getByLabelText("Platform")).toBeInTheDocument();
    expect(screen.getByLabelText("Program URL")).toBeInTheDocument();
    expect(screen.getByLabelText("Program deadline")).toBeInTheDocument();
  });

  test("persists a created program through the API", async () => {
    mockedPostJson.mockResolvedValue({ id: 12 });

    render(<ProgramsPage />);

    fireEvent.change(screen.getByLabelText("Program name"), { target: { value: "Acme Bounty" } });
    fireEvent.change(screen.getByLabelText("Platform"), { target: { value: "HackerOne" } });
    fireEvent.change(screen.getByLabelText("Program URL"), {
      target: { value: "https://example.com/program" },
    });
    fireEvent.change(screen.getByLabelText("Disclosure policy summary"), {
      target: { value: "Coordinated disclosure only" },
    });
    fireEvent.change(screen.getByLabelText("Reward notes"), {
      target: { value: "Rewards vary by impact" },
    });
    fireEvent.change(screen.getByLabelText("Response SLA notes"), {
      target: { value: "48 hours" },
    });
    fireEvent.change(screen.getByLabelText("Program deadline"), { target: { value: "2026-06-01" } });
    fireEvent.change(screen.getByLabelText("In-scope assets"), {
      target: { value: "app.example.com\napi.example.com" },
    });
    fireEvent.change(screen.getByLabelText("Policy rules"), {
      target: { value: "No spam: Avoid mass messaging" },
    });
    fireEvent.submit(screen.getByText("Create program").closest("form") as HTMLFormElement);

    await waitFor(() => {
      expect(mockedPostJson).toHaveBeenCalledWith("/programs", {
        name: "Acme Bounty",
        platform: "HackerOne",
        programUrl: "https://example.com/program",
        disclosurePolicySummary: "Coordinated disclosure only",
        rewardNotes: "Rewards vary by impact",
        responseSlaNotes: "48 hours",
        deadlineAt: "2026-06-01",
        scopeAssets: [
          { assetType: "domain", identifier: "app.example.com", notes: "" },
          { assetType: "domain", identifier: "api.example.com", notes: "" },
        ],
        policyRules: [
          {
            ruleType: "policy",
            title: "No spam",
            description: "Avoid mass messaging",
          },
        ],
      });
    });
    expect(await screen.findByText("Program saved to local workspace.")).toBeInTheDocument();
  });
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
