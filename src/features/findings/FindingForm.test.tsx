import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { FindingForm } from "./FindingForm";
import { FindingsPage } from "./FindingsPage";
import { postJson } from "../../lib/api";

vi.mock("../../lib/api", () => ({
  postJson: vi.fn(),
}));

const mockedPostJson = vi.mocked(postJson);

describe("FindingsPage", () => {
  beforeEach(() => {
    mockedPostJson.mockReset();
  });

  test("shows the readiness panel heading", () => {
    render(<FindingsPage />);
    expect(screen.getByText("Submission Readiness")).toBeInTheDocument();
  });

  test("persists a created finding and shows returned readiness", async () => {
    mockedPostJson.mockResolvedValue({
      id: 7,
      readiness: {
        ready: true,
        blockers: [],
        warnings: ["Confirm impact before submission."],
      },
    });

    render(<FindingsPage />);

    fireEvent.change(screen.getByLabelText("Program ID"), { target: { value: "3" } });
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Auth bypass" } });
    fireEvent.change(screen.getByLabelText("Summary"), { target: { value: "Bypass in login flow" } });
    fireEvent.change(screen.getByLabelText("Severity"), { target: { value: "high" } });
    fireEvent.change(screen.getByLabelText("Confidence"), { target: { value: "high" } });
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "draft" } });
    fireEvent.change(screen.getByLabelText("Reproduction steps"), {
      target: { value: "1. Log in\n2. Change session" },
    });
    fireEvent.change(screen.getByLabelText("Impact statement"), {
      target: { value: "Account takeover is possible." },
    });
    fireEvent.change(screen.getByLabelText("Affected asset summary"), {
      target: { value: "Login portal" },
    });
    fireEvent.change(screen.getByLabelText("Linked scope asset IDs"), { target: { value: "5, 8" } });
    fireEvent.submit(screen.getByText("Save finding").closest("form") as HTMLFormElement);

    await waitFor(() => {
      expect(mockedPostJson).toHaveBeenCalledWith("/findings", {
        programId: 3,
        title: "Auth bypass",
        summary: "Bypass in login flow",
        severity: "high",
        confidence: "high",
        status: "draft",
        reproductionSteps: "1. Log in\n2. Change session",
        impactStatement: "Account takeover is possible.",
        affectedAssetSummary: "Login portal",
        linkedScopeAssetIds: [5, 8],
      });
    });
    expect(await screen.findByText("Finding saved to local workspace.")).toBeInTheDocument();
    expect(screen.getByText("Ready to submit.")).toBeInTheDocument();
    expect(screen.getByText("Confirm impact before submission.")).toBeInTheDocument();
  });
});

test("submits finding form values", () => {
  const onSubmit = vi.fn();

  render(<FindingForm onSubmit={onSubmit} />);

  fireEvent.change(screen.getByLabelText("Program ID"), { target: { value: "7" } });
  fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Auth bypass" } });
  fireEvent.change(screen.getByLabelText("Linked scope asset IDs"), { target: { value: "2, 4" } });
  fireEvent.submit(screen.getByText("Save finding").closest("form") as HTMLFormElement);

  expect(onSubmit).toHaveBeenCalledWith(
    {
      programId: 7,
      title: "Auth bypass",
      summary: "",
      severity: "",
      confidence: "",
      status: "",
      reproductionSteps: "",
      impactStatement: "",
      affectedAssetSummary: "",
      linkedScopeAssetIds: [2, 4],
    },
    expect.any(Object),
  );
});
