import { createDirectoryIfNotExists, filesInDirectory, parseJson, read, write } from "../utils/file.ts";
import { ok, Result } from "../utils/Result.ts";
import { Log, Logger } from "./Logger.ts";

function pad(value: number) {
    return value.toString().padStart(2, "0");
}

export function formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    return `log-${year}-${month}-${day}.json`;
}

function dateIsToday(date: Date, now: Date): boolean {
    if (date.getUTCDate() !== now.getUTCDate()) {
        return false;
    }

    if (date.getUTCMonth() !== now.getUTCMonth()) {
        return false;
    }

    if (date.getUTCFullYear() !== now.getUTCFullYear()) {
        return false;
    }

    return true;
}

export class FileLogger implements Logger {
    private currentLogs: Log[] = [];

    private locked = false;

    private path(path: string) {
        return this.directory + "/" + path
    }

    constructor(private directory: string) {
        createDirectoryIfNotExists(this.directory);
    }

    async logs(): Promise<Result<Log[], string>> {
        return ok([...this.currentLogs]);
    }

    private async writeToDisk(): Promise<Result<null, string>> {
        if (this.locked) return ok(null);
        this.locked = true;
        const now = new Date(Date.now());
        const logsFromToday = this.currentLogs.filter((log: Log) => dateIsToday(new Date(log.timestamp), now))
        const result = await write(this.path(formatDate(now)), JSON.stringify(logsFromToday));
        this.locked = false;
        return result;
    }

    public async load(): Promise<Result<null, string>> {
        const filesResult = await filesInDirectory(this.directory);
        if (!filesResult.ok) {
            return filesResult;
        }
        const { value: files } = filesResult;
        const readResults = await Promise.all(files.map(async (filename) => {
            const path = this.path(filename)
            return await read(path);
        }));
        const error = readResults.find((result) => !result.ok);
        if (error !== undefined && !error.ok) {
            return error;
        }
        const parseResults = await Promise.all(readResults.map(async (result) => {
            if (!result.ok) {
                throw new Error("unreachable: already verified no existing error results");
            }
            return await parseJson<Log[]>(result.value);
        }));
        const parseError = parseResults.find((result) => !result.ok);
        if (parseError !== undefined && !parseError.ok) {
            return parseError;
        }
        parseResults.forEach((result) => {
            if (!result.ok) {
                throw new Error("unreachable: already verified no existing error results");
            }
            this.currentLogs.push(...result.value)
        })
        return ok(null);
    }

    async write(message: string): Promise<Result<null, string>> {
        const timestamp = new Date(Date.now()).toISOString();

        this.currentLogs.push({
            timestamp,
            message
        });

        return await this.writeToDisk();
    }
}
