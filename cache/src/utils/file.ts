import { readFile, mkdir, writeFile, stat, readdir } from "node:fs/promises"
import { error, ok, Result } from "./Result.ts";

export async function read(path: string): Promise<Result<string, string>> {
    try {
        const data = await readFile(path, { encoding: 'utf8' });
        return ok(data);
    } catch (err) {
        let message = 'Unknown Error'
        if (err instanceof Error) message = err.message
        return error(message.toLowerCase());
    }
}

export async function createDirectoryIfNotExists(path: string): Promise<Result<null, string>> {
    try {
        await mkdir(path, { recursive: true });
        return ok(null);
    } catch (err) {
        let message = 'Unknown Error'
        if (err instanceof Error) message = err.message
        return error(message.toLowerCase());
    }
}

export async function write(path: string, content: string): Promise<Result<null, string>> {
    try {
        await writeFile(path, content);
        return ok(null);
    } catch (err) {
        let message = 'Unknown Error'
        if (err instanceof Error) message = err.message
        return error(message.toLowerCase());
    }
}

export async function createIfNotExists(path: string, defaultContent: string): Promise<Result<null, string>> {
    try {
        await stat(path);
        return ok(null);
    } catch (err) {
        return await write(path, defaultContent)
    }
}

export async function parseJson<T>(json: string): Promise<Result<T, string>> {
    try {
        return ok(await JSON.parse(json));
    } catch (err) {
        let message = 'Unknown Error'
        if (err instanceof Error) message = err.message
        return error(message.toLowerCase());
    }
}

export async function filesInDirectory(path: string): Promise<Result<string[], string>> {
    try {
        return ok(await readdir(path));
    } catch (err) {
        let message = 'Unknown Error'
        if (err instanceof Error) message = err.message
        return error(message.toLowerCase());
    }
}
