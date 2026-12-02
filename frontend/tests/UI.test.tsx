import { 
    describe, 
    it,
    expect,
    afterEach,
    beforeEach,
 } from "vitest";
import { 
    createRoot,
    Root
 } from "react-dom/client";
import { 
    cleanup, 
    act, 
    waitFor
} from "@testing-library/react";
import { vi } from "vitest";

import Home from "../src/pages/Home/Home";

import Board from "../src/components/board/Board";
import Button from "../src/components/button/Button";
import Input from "../src/components/input/Input";
import Select from "../src/components/select/Select";

vi.mock('../src/workers/chessAi.worker?worker', () => ({
    default: class MockChessAiWorker {
        onmessage: ((event: MessageEvent) => void) | null = null;
        onerror: ((event: ErrorEvent) => void) | null = null;

        postMessage = vi.fn();
        terminate = vi.fn();
    },
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);

    root = createRoot(container);
});

afterEach(async () => {
    cleanup();

    await act(async () => {
        root.unmount();
    })
    vi.unstubAllGlobals();
});

describe("Render UI", () => {
    it ("Home page", async () => {
        await act(async () => {
            root.render(<Home/>)
        });

        await waitFor(() => {
            expect(container.querySelector("button")?.textContent).toBe("How to use");
        });
    });

    it ("Board", async () => {
        await act(async () => {
            root.render(<Board/>)
        });

        await waitFor(() => {
            expect(container.querySelector("h2")?.textContent).toBe("Choose a side");
        });
    });

    it ("Button", async () => {
        await act(async () => {
            root.render(<Button
                text="Test1"
            />)
        });

        await waitFor(() => {
            expect(container.querySelector("button")?.textContent).toBe("Test1");
        });
    });

    it ("Input radio", async () => {
        await act(async () => {
            root.render(<Input
                label="Radio test"
                category="radio"
                value="test1"
            />)
        });

        await waitFor(() => {
            const input = container.querySelector("input");
            
            expect(input?.type).toBe("radio");
            expect(input?.value).toBe("test1");
            expect(container.textContent).toContain("Radio test");
        });
    });

    it ("Input range", async () => {
        await act(async () => {
            root.render(<Input
                onChange={() => {}}
                label="Range test"
                category="range"
                min={1}
                max={10}
                value={5}
            />)
        });

        await waitFor(() => {
            const input = container.querySelector("input");
            
            expect(input?.type).toBe("range");
            expect(input?.min).toBe("1");
            expect(input?.max).toBe("10");
            expect(input?.value).toBe("5");
            expect(container.textContent).toContain("Range test");
        });
    });

    it ("Select", async () => {
        await act(async () => {
            root.render(<Select
                options={[
                    { value: "t1", label: "Test1" },
                    { value: "t2", label: "Test2" },
                    { value: "t3", label: "Test3" },
                ]}
                defaultValue={"t2"}
            />)
        });

        await waitFor(() => {
            const select = container.querySelector("select");

            expect(select).not.toBeNull();
            expect(select?.options.length).toBe(3);
            expect(select?.options[0].value).toBe("t1");
            expect(select?.options[1].textContent).toBe("Test2");
        });
    });
});
