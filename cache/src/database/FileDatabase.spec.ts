import { Employee } from "../employees/Employee";
import { MemoryLogger } from "../logger/MemoryLogger";
import { Task } from "../tasks/Task";
import { createDirectoryIfNotExists, read, write } from "../utils/file";
import { FileDatabase } from "./FileDatabase";

async function prepareTestData(): Promise<boolean> {
    const employee0: Employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: true,
        rfid: 12345678,
    };

    const employee1: Employee = {
        id: 1,
        name: "Theodore K.",
        flex: 0,
        location: "Test",
        activity: "SKP",
        checkedIn: true,
        rfid: 23456789,
    };


    const createDirectory = await createDirectoryIfNotExists("test-file-db");

    const employees = await write("test-file-db/employees.json", JSON.stringify([employee0, employee1]));

    return createDirectory.ok && employees.ok;
}

const dummyLogger = new MemoryLogger();

it("should load data", async () => {
    const prepared = await prepareTestData()
    expect(prepared).toBeTruthy();

    const db = new FileDatabase(dummyLogger, "test-file-db");
    const dbLoadResult = await db.load();
    expect(dbLoadResult.ok).toBeTruthy();

    const employeeResult = await db.employeeWithRfid(23456789);
    expect(employeeResult.ok).toBeTruthy();
    if (!employeeResult.ok) {
        return;
    }

    expect(employeeResult.value.name).toBe("Theodore K.")
})

it("should save data", async () => {
    const prepared = await prepareTestData()
    expect(prepared).toBeTruthy();

    {
        const db = new FileDatabase(dummyLogger, "test-file-db");
        const dbSetResult = await db.setEmployees([{ id: 0, name: "Terry D.", flex: 0, location: "Testland", activity: "Writing tests", checkedIn: true, rfid: 12345678 }]);
        expect(dbSetResult.ok).toBeTruthy();

        const employeeResult = await db.setEmployeeWorkingStatus(0, false);
        expect(employeeResult.ok).toBeTruthy();
        if (!employeeResult.ok) {
            return;
        }
        await db.save();
    }

    {
        const db = new FileDatabase(dummyLogger, "test-file-db");
        const dbLoadResult = await db.load();
        expect(dbLoadResult.ok).toBeTruthy();

        const employeeResult = await db.employeeWithRfid(12345678);
        expect(employeeResult.ok).toBeTruthy();
        if (!employeeResult.ok) {
            return;
        }

        expect(employeeResult.value.checkedIn).toBe(false);
    }
})

it("should trunctate file on save", async () => {
    const prepared = await prepareTestData()
    expect(prepared).toBeTruthy();

    const db = new FileDatabase(dummyLogger, "test-file-db");
    const dbSaveResult = await db.save();
    expect(dbSaveResult.ok).toBeTruthy();
    if (!dbSaveResult.ok) return;

    const file = await read("test-file-db/employees.json");
    expect(file.ok).toBeTruthy();
    if (!file.ok) {
        return;
    }

    expect(file.value.trim()).toBe("[]");
})

it("should return current employees", async () => {
    const prepared = await prepareTestData()
    expect(prepared).toBeTruthy();

    const db = new FileDatabase(dummyLogger, "test-file-db");
    const dbLoadResult = await db.load();
    expect(dbLoadResult.ok).toBeTruthy();
    if (!dbLoadResult.ok) return;

    const employees = await db.employees();
    expect(employees.ok).toBeTruthy();
    if (!employees.ok) return;
    expect(employees.value.length).toBe(2);
})

it("should return employee with rfid", async () => {
    const prepared = await prepareTestData()
    expect(prepared).toBeTruthy();

    const db = new FileDatabase(dummyLogger, "test-file-db");
    const dbLoadResult = await db.load();
    expect(dbLoadResult.ok).toBeTruthy();
    if (!dbLoadResult.ok) return;

    const employee = await db.employeeWithRfid(12345678);
    expect(employee.ok).toBeTruthy();
    if (!employee.ok) return;
    expect(employee.value.name).toBe("Terry D.");
})

it("should return options from schedule.json", async () => {
    const prepared = await prepareTestData()
    expect(prepared).toBeTruthy();

    const db = new FileDatabase(dummyLogger, "test-file-db");
    const dbLoadResult = await db.load();
    expect(dbLoadResult.ok).toBeTruthy();
    if (!dbLoadResult.ok) return;

    const file = await read("schedule.json");
    expect(file.ok).toBeTruthy();
    if (!file.ok) {
        return;
    }

    const options = await db.options();
    expect(options.ok).toBeTruthy();
    if (!options.ok) return;
    expect(options.value).toStrictEqual(JSON.parse(file.value));
})

it("should return tasks", async () => {
    const prepared = await prepareTestData()
    expect(prepared).toBeTruthy();

    const db = new FileDatabase(dummyLogger, "test-file-db");
    const task0: Task = {
        id: 0,
        rfid: 12345678,
        employee: "",
        option: "",
        timestamp: new Date(),
        status: "processing"
    };
    const task1: Task = {
        id: 0,
        rfid: 12345678,
        employee: "",
        option: "",
        timestamp: new Date(),
        status: "processing"
    };
    db.setTasks([task0, task1])

    const tasks = await db.tasks();
    expect(tasks.ok).toBeTruthy();
    if (!tasks.ok) return;
    expect(tasks.value.length).toBe(2);
})

it("should return option with id", async () => {
    const prepared = await prepareTestData()
    expect(prepared).toBeTruthy();

    const db = new FileDatabase(dummyLogger, "test-file-db");
    const dbLoadResult = await db.load();
    expect(dbLoadResult.ok).toBeTruthy();
    if (!dbLoadResult.ok) return;

    const optionResult = await db.optionWithId(0);
    expect(optionResult.ok).toBeTruthy();
    if (!optionResult.ok) return;
    const option = optionResult.value;
    expect(option.name).toBe("Normalt Tjek Ind");
})

it("should set and get employee photo", async () => {
    const prepared = await prepareTestData()
    expect(prepared).toBeTruthy();

    const db = new FileDatabase(dummyLogger, "test-file-db");
    const dbLoadResult = await db.load();
    expect(dbLoadResult.ok).toBeTruthy();
    if (!dbLoadResult.ok) return;

    const expected = new ArrayBuffer(2);
    expected[0] = 23;
    expected[1] = 96;

    const setPhotoResult = await db.setEmployeePhotoWithId(1, expected);
    expect(setPhotoResult.ok).toBeTruthy();
    if (!setPhotoResult.ok) return;

    const getPhotoResult = await db.employeePhotoWithId(1);
    expect(getPhotoResult.ok).toBeTruthy();
    if (!getPhotoResult.ok) return;

    expect(getPhotoResult.value).toBe(expected);
})
