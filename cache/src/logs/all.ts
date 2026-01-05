import { Log, Logger } from "../logger/Logger.ts";

export type AllResponse = {
    ok: true,
    logs: Log[],
} | {
    ok: false,
    errorMessage: "database error"
}

export async function all(
    logger: Logger,
): Promise<AllResponse> {
    const result = await logger.logs();
    if (!result.ok) {
        return { ok: false, errorMessage: "database error" };
    }

    return {
        ok: true,
        logs: result.value,
    }
}
