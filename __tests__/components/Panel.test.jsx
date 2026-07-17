import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Panel from "@/components/Panel";

describe("Panel", () => {
  test("renders eyebrow, title, and children", () => {
    render(
      <Panel eyebrow="Live Feed" title="Gate density">
        <p>child content</p>
      </Panel>
    );
    expect(screen.getByText("Live Feed")).toBeInTheDocument();
    expect(screen.getByText("Gate density")).toBeInTheDocument();
    expect(screen.getByText("child content")).toBeInTheDocument();
  });

  test("renders children only when no eyebrow/title given", () => {
    render(
      <Panel>
        <p>just content</p>
      </Panel>
    );
    expect(screen.getByText("just content")).toBeInTheDocument();
  });
});
