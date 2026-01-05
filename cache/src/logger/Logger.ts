import { Result } from "../utils/Result.ts";

export interface Log {
    message: string,
    timestamp: string // ISO 8601 formatted
}

export interface Logger {
    write(message: string): Promise<Result<null, string>>;
    logs(): Promise<Result<Log[], string>>;
}
