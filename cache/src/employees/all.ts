import { Database } from "../database/Database.ts"
import { Employee } from "./Employee.ts";

export type AllResponse = {
    ok: true,
    employees: Employee[],
} | {
    ok: false,
    errorMessage: "database error"
}

export async function all(
    db: Database,
): Promise<AllResponse> {
    const result = await db.employees();
    if (!result.ok) {
        return { ok: false, errorMessage: "database error" };
    }

    return {
        ok: true,
        employees: result.value,
    }
}
