import { Database } from "../database/Database.ts"
import { FinishedTaskStatus, Task, UnfinishedTaskStatus } from "./Task.ts";

export type ResponseTask =
    (Omit<Task, "timestamp" | "finishedTimestamp" | "status"> & { timestamp: string, status: UnfinishedTaskStatus })
    | (Omit<Task, "timestamp" | "finishedTimestamp" | "status"> & { timestamp: string, timestampFinished: string, status: FinishedTaskStatus });

export type AllResponse = {
    ok: true,
    tasks: ResponseTask[],
} | {
    ok: false,
    errorMessage: "database error"
}

function formatTask(task: Task): ResponseTask {
    if (task.status === "done" || task.status === "invalid") {
        const formattedTask: ResponseTask = {
            ...task,
            timestamp: task.timestamp.toISOString(),
            timestampFinished: task.timestampFinished.toISOString(),
        };
        return formattedTask;
    }
    if (task.status === "processing" || task.status === "cached") {
        const formattedTask: ResponseTask = {
            ...task,
            timestamp: task.timestamp.toISOString(),
        };
        return formattedTask;
    }
    throw new Error(`unreachable code, got status ${task.status}`);
}

export async function all(
    db: Database,
): Promise<AllResponse> {
    const result = await db.tasks();
    if (!result.ok) {
        return { ok: false, errorMessage: "database error" };
    }

    const tasks: ResponseTask[] = [];
    for (const unformattedTask of result.value) {
        tasks.push(formatTask(unformattedTask));
    }

    return {
        ok: true,
        tasks,
    }
}
