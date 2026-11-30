// EventSource cannot send headers, so a stream that has to carry X-Theme is read through fetch
export default class ThemedEventSource extends EventTarget {
    readyState: number = EventSource.CONNECTING;
    private _controller = new AbortController();

    constructor(url: string, theme: string) {
        super();

        this._read(url, theme).catch(() => {
            if (this.readyState === EventSource.CLOSED) return;
            this.readyState = EventSource.CLOSED;
            this.dispatchEvent(new Event("error"));
        });
    }

    close() {
        this.readyState = EventSource.CLOSED;
        this._controller.abort();
    }

    private async _read(url: string, theme: string) {
        const response = await fetch(url, {
            headers: { "X-Theme": theme, Accept: "text/event-stream" },
            signal: this._controller.signal,
            cache: "no-store",
        });
        if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);

        this.readyState = EventSource.OPEN;
        this.dispatchEvent(new Event("open"));

        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        let type = "message";
        let data: string[] = [];

        while (true) {
            const { value, done } = await reader.read();
            if (done) throw new Error("STREAM_ENDED");

            const lines = (buffer + value).split(/\r?\n/);
            buffer = lines.pop()!;

            for (const line of lines) {
                if (this.readyState === EventSource.CLOSED) return;

                if (line === "") {
                    if (data.length) this.dispatchEvent(new MessageEvent(type, { data: data.join("\n") }));
                    type = "message";
                    data = [];
                } else if (line.startsWith("data:")) {
                    data.push(line.slice(line[5] === " " ? 6 : 5));
                } else if (line.startsWith("event:")) {
                    type = line.slice(6).trim();
                }
            }
        }
    }
}
