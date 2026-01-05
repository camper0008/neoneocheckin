import { read, write } from "../utils/file";
import { FileLogger, formatDate } from "./FileLogger"
import { Log } from "./Logger";

it("should write to disk", async () => {
    const logger = new FileLogger("test-logs");
    const date = formatDate(new Date(Date.now()));
    const loggerResult = await logger.write("test message")
    expect(loggerResult.ok).toBeTruthy();
    const file = await read(`test-logs/${date}`);
    expect(file.ok).toBeTruthy();
    if (!file.ok) return;
    expect(file.value).toContain("test message")
})

it("should load to disk", async () => {
    const now = new Date(Date.now());

    const logs: Log[] = [{
        message: "another test message",
        timestamp: now.toISOString(),
    }]
    const date = formatDate(now);
    const result = await write(`test-logs/${date}`, JSON.stringify(logs));
    expect(result).toBeTruthy();
    const logger = new FileLogger("test-logs");
    const loggerResult = await logger.load();
    expect(loggerResult.ok).toBeTruthy();
    const loadedLogs = await logger.logs();
    expect(loadedLogs.ok).toBeTruthy();
    if (!loadedLogs.ok) { return; }
    const found = loadedLogs.value.find((log) => logs[0].message === log.message && logs[0].timestamp === log.timestamp);
    expect(found).toStrictEqual(logs[0])
})
