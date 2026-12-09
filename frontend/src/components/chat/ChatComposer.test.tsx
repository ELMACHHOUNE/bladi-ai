import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ChatComposer } from "@/components/chat/ChatComposer";
import { LanguageProvider } from "@/i18n/LanguageProvider";

function renderComposer(props: Partial<React.ComponentProps<typeof ChatComposer>> = {}) {
  const onSend = vi.fn();
  const onStop = vi.fn();
  const onChange = vi.fn();
  const view = render(
    <LanguageProvider>
      <ChatComposer
        value="Where should I begin?"
        onChange={onChange}
        onSend={onSend}
        onStop={onStop}
        streaming={false}
        persona="Hamza"
        city="Fes"
        {...props}
      />
    </LanguageProvider>,
  );
  return { view, onSend, onStop, onChange };
}

describe("ChatComposer", () => {
  it("sends on Enter and ignores Shift+Enter", () => {
    const { onSend } = renderComposer();
    const textarea = screen.getByRole("textbox");

    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();

    fireEvent.keyDown(textarea, { key: "Enter" });
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it("does not send blank input", () => {
    const { onSend } = renderComposer({ value: "   " });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onSend).not.toHaveBeenCalled();
  });

  it("reports input changes and caps the text", () => {
    const { onChange } = renderComposer({ value: "" });
    const textarea = screen.getByRole("textbox");

    fireEvent.change(textarea, { target: { value: "Salam" } });
    expect(onChange).toHaveBeenCalledWith("Salam");

    fireEvent.change(textarea, { target: { value: "x".repeat(1700) } });
    expect(onChange.mock.calls.at(-1)?.[0]).toHaveLength(1500);
  });

  it("shows stop while streaming and calls it", async () => {
    const user = userEvent.setup();
    const { onStop } = renderComposer({ streaming: true });

    await user.click(screen.getByRole("button"));

    expect(onStop).toHaveBeenCalledTimes(1);
  });
});
