import { Database, } from "../database/Database.ts"
import { BinaryString } from "../instrukdb/BinaryString.ts";
import { Instrukdb } from "../instrukdb/Instrukdb.ts";
import { Logger } from "../logger/Logger.ts";
import { error, ok, Result } from "../utils/Result.ts";

export type PhotoRequest = {
    rfid: number,
}

async function updateImage(id: number, db: Database, instrukdb: Instrukdb): Promise<Result<BinaryString, string>> {
    const connected = await instrukdb.checkConnection();
    if (!connected) {
        return error("cannot reach instrukdb");
    }
    const result = await instrukdb.photo(id)
    if (!result.ok) {
        return error(result.error);
    }
    const dbResult = await db.setEmployeePhotoWithId(id, result.value);
    if (!dbResult.ok) {
        return error(dbResult.error)
    }
    return ok(result.value);
}

export type PhotoResponse = { ok: true, value: BinaryString } | { ok: false, errorMessage: string };

export async function photo(
    request: PhotoRequest,
    db: Database,
    instrukdb: Instrukdb,
    logger: Logger,
): Promise<PhotoResponse> {
    const employeeResult = await db.employeeWithRfid(request.rfid)
    if (!employeeResult.ok) {
        return { ok: false, errorMessage: "invalid rfid" }
    }
    const employee = employeeResult.value;

    const photoResult = await db.employeePhotoWithId(employee.id);
    if (!photoResult.ok) {
        const updateResult = await updateImage(employee.id, db, instrukdb);
        if (!updateResult.ok) {
            logger.write(`error occurred getting/updating image for ${employee.name} (${employee.rfid}): ${updateResult.error}`);
            return { ok: false, errorMessage: "updating error" };
        }
        return ok(updateResult.value);
    }
    const photo = photoResult.value;
    return ok(photo);
}
