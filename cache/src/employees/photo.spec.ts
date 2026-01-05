import { MockDatabase } from "../database/MockDatabase"
import { MockInstrukdb } from "../instrukdb/MockInstrukdb";
import { MemoryLogger } from "../logger/MemoryLogger";
import { read } from "../utils/file";
import { photo } from "./photo";

const dummyLogger = new MemoryLogger();

it("should contact instrukdb & save it on first pass", async () => {
    const instrukdb = new MockInstrukdb(true);
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: false,
        rfid: 12345678,
    };

    const request = {
        rfid: 12345678,
    }

    const db = new MockDatabase([employee], [], []);

    const priorResult = await db.employeePhotoWithId(employee.id);
    expect(priorResult.ok).toBe(false);
    if (priorResult.ok) return;

    const readResult = await read("photos/test.png");
    expect(readResult.ok).toBeTruthy();
    if (!readResult.ok) { return }
    const expectedPhoto = await (new Blob([readResult.value])).arrayBuffer();

    const returnedPhoto = await photo(request, db, instrukdb, dummyLogger);
    expect(returnedPhoto.ok).toBeTruthy();
    if (!returnedPhoto.ok) { return };
    expect(returnedPhoto.value).toEqual(expectedPhoto)
    expect(instrukdb.connectionChecked).toBe(1);

    const afterResult = await db.employeePhotoWithId(employee.id);
    expect(afterResult.ok).toBe(true);
    if (!afterResult.ok) return;

})
