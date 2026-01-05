import { Database } from "../database/Database.ts"
import { Option } from "./Option.ts"

export type AllResponse = {
    ok: true,
    options: Option[],
} | {
    ok: false,
    errorMessage: "database error"
}

export async function all(
    db: Database,
): Promise<AllResponse> {
    const result = await db.options();
    if (!result.ok) {
        return { ok: false, errorMessage: "database error" };
    }

    return {
        ok: true,
        options: result.value,
    }
}
