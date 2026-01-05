import { Database } from "../database/Database.ts"
import { TaskQueue } from "../taskQueue/TaskQueue.ts"

export type CardScanRequest = {
    rfid: number,
    timestamp: string, // ISO 8601 formatted timestamp
    optionId: number,
}

export type CardScanResponse = {
    ok: true,
} | {
    ok: false,
    errorMessage: "database error" | "invalid rfid" | "invalid option" | "already checked in" | "already checked out" | "invalid timestamp"
}

export async function cardScan(
    request: CardScanRequest,
    db: Database,
    taskQueue: TaskQueue,
): Promise<CardScanResponse> {

    const date = new Date(request.timestamp);
    if (isNaN(date.getTime()) || !date) {
        return { ok: false, errorMessage: "invalid timestamp" };
    }

    const employeeResult = await db.employeeWithRfid(request.rfid);
    if (!employeeResult.ok) {
        if (employeeResult.error === "invalid rfid") {
            return { ok: false, errorMessage: "invalid rfid" };
        }
        return { ok: false, errorMessage: "database error" };
    }

    const optionResult = await db.optionWithId(request.optionId);
    if (!optionResult.ok) {
        if (optionResult.error === "invalid id") {
            return { ok: false, errorMessage: "invalid option" };
        }
        return { ok: false, errorMessage: "database error" };
    }

    const employee = employeeResult.value;
    const option = optionResult.value;

    if (employee.checkedIn && option.category === "check in") {
        return { ok: false, errorMessage: "already checked in" };
    }

    if (!employee.checkedIn && option.category === "check out") {
        return { ok: false, errorMessage: "already checked out" };
    }

    const result = await db.setEmployeeWorkingStatus(employee.id, option.category === "check in")
    if (!result.ok) {
        return { ok: false, errorMessage: "database error" };
    }

    taskQueue.addTask(employee.rfid, employee.name, date, option.preferredName ?? option.name)

    return {
        ok: true,
    }
}
