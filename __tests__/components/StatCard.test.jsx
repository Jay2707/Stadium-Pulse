import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import StatCard from "@/components/StatCard";

describe("StatCard", () => {
  test("renders label, value, and unit", () => {
    render(<StatCard label="Avg. Gate Load" value={82} unit="%" sub="6 gates" />);
    expect(screen.getByText("Avg. Gate Load")).toBeInTheDocument();
    expect(screen.getByText("82")).toBeInTheDocument();
    expect(screen.getByText("%")).toBeInTheDocument();
    expect(screen.getByText("6 gates")).toBeInTheDocument();
  });

  test("renders without a sub-label when none is provided", () => {
    render(<StatCard label="Languages" value="12" />);
    expect(screen.getByText("Languages")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
  });
});
