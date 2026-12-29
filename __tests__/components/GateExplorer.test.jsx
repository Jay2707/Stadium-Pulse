import { render, screen, fireEvent } from "@testing-library/react";
import GateExplorer from "@/components/GateExplorer";
import { gates } from "@/lib/mockData";

jest.mock("@/components/Stadium", () => function Stadium({ selected }) {
  return <output data-testid="model">{selected ?? "none"}</output>;
});

test("shows every gate's load as a labelled progress bar", () => {
  render(<GateExplorer />);
  gates.forEach((g) =>
    expect(screen.getByRole("progressbar", { name: `Gate ${g.id} capacity` })).toHaveAttribute("aria-valuenow", String(g.capacity))
  );
});

test("selecting a gate focuses the model, selecting it again clears it", () => {
  render(<GateExplorer />);
  const b2 = screen.getByRole("button", { name: /gate b2/i });
  fireEvent.click(b2);
  expect(b2).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByTestId("model")).toHaveTextContent("B2");
  fireEvent.click(b2);
  expect(screen.getByTestId("model")).toHaveTextContent("none");
});
