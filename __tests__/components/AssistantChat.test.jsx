import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import AssistantChat from "@/components/AssistantChat";

describe("AssistantChat", () => {
  beforeEach(() => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ reply: "Gate C4 is on the south concourse." }),
      })
    );
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test("renders the starter message", () => {
    render(
      <AssistantChat mode="navigate" placeholder="Ask..." starter="Hi! Ask me anything." />
    );
    expect(screen.getByText("Hi! Ask me anything.")).toBeInTheDocument();
  });

  test("has an accessible log region for the conversation", () => {
    render(<AssistantChat mode="navigate" placeholder="Ask..." starter="Hi there." />);
    expect(screen.getByRole("log")).toBeInTheDocument();
  });

  test("sends a message and displays the assistant's reply", async () => {
    render(<AssistantChat mode="navigate" placeholder="Ask..." starter="Hi there." />);

    const input = screen.getByLabelText(/type your message/i);
    fireEvent.change(input, { target: { value: "Where is Gate C4?" } });
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(
        screen.getByText("Gate C4 is on the south concourse.")
      ).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/assistant",
      expect.objectContaining({ method: "POST" })
    );
  });

  test("turns a markdown reply into readable lines", async () => {
    const reply = "## Plan\n\n| Line | ETA |\n|------|:---:|\n| **Line 1** | 6 min |\n\n---\n\n* Ride-share: *Lot D*\n- 2 * 3 - 1";
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve({ reply }) });
    render(<AssistantChat mode="transport" placeholder="Ask..." starter="Hi." quickPrompts={["Go"]} />);
    fireEvent.click(screen.getByRole("button", { name: /ask: go/i }));

    const bold = await screen.findByText("Line 1");
    expect(bold.tagName).toBe("STRONG");
    expect(bold.parentElement.textContent).toBe("Assistant said: Plan\n\n- Line, ETA\n- Line 1, 6 min\n\n- Ride-share: Lot D\n- 2 * 3 - 1");
  });

  test("does not send an empty message", () => {
    render(<AssistantChat mode="navigate" placeholder="Ask..." starter="Hi there." />);
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("quick prompt buttons trigger a send", async () => {
    render(
      <AssistantChat
        mode="navigate"
        placeholder="Ask..."
        starter="Hi there."
        quickPrompts={["Where is Gate C4?"]}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /ask: where is gate c4/i }));
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  });
});
