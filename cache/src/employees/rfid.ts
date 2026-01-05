import { Database, } from "../database/Database.ts"
import { Employee } from "./Employee.ts";

export type RfidRequest = {
    rfid: number,
}

export type RfidResponse = {
    ok: true,
    employee: Employee,
} | {
    ok: false,
    errorMessage: "database error" | "invalid rfid"
}

export async function rfid(
    request: RfidRequest,
    db: Database,
): Promise<RfidResponse> {
    const employeeResult = await db.employeeWithRfid(request.rfid)
    if (!employeeResult.ok) {
        if (employeeResult.error === "invalid rfid") {
            return { ok: false, errorMessage: "invalid rfid" }
        } else {
            return { ok: false, errorMessage: "database error" }
        }
    }
    const employee = employeeResult.value;
    return { ok: true, employee };
}
