import { ok, Result } from "../utils/Result";
import { Log, Logger } from "./Logger";

export class MemoryLogger implements Logger {
    private currentLogs: Log[] = []

    async write(message: string): Promise<Result<null, string>> {
        this.currentLogs.push({ message, timestamp: new Date(100).toISOString() });
        return ok(null);
    }

    async logs(): Promise<Result<Log[], string>> {
        return ok([...this.currentLogs]);
    }
}
