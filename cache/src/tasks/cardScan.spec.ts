import { MockDatabase } from "../database/MockDatabase"
import { MockInstrukdb } from "../instrukdb/MockInstrukdb";
import { Option } from "../options/Option";
import { Task } from "./Task";
import { MemoryTaskQueue } from "../taskQueue/MemoryTaskQueue";
import { TaskQueue } from "../taskQueue/TaskQueue";
import { cardScan } from "./cardScan";
import { castAsOk } from "../utils/testUtils";

const instrukdb = new MockInstrukdb(true);

class DummyTaskQueue implements TaskQueue {
    currentTasks: Task[] = [];
    addTask(rfid: number, employee: string, timestamp: Date, option: string): void {
        this.currentTasks.push({
            id: 0,
            rfid: rfid,
            employee,
            option,
            timestamp,
            status: "processing"
        })
    }
    tasks(): Task[] {
        return [];
    }
}

const dummyTaskQueue = () => {
    return new DummyTaskQueue;
};

const optionTemplate: Option = {
    id: 1,
    name: "test",
    preferredName: null,
    displayName: "test",
    description: "",
    exclusiveLocations: null,
    category: "check in",
    priority: true,
    schedule: {
        from: {
            second: 0,
            minute: 0,
            hour: 0,
        },
        to: {
            second: 0,
            minute: 0,
            hour: 24,
        },
        days: {
            monday: true,
            tuesday: true,
            wednesday: true,
            thursday: true,
            friday: true,
            saturday: true,
            sunday: true,
        }
    }
};

it("should check the employee in", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: false,
        rfid: 12345678,
    };

    const option: Option = { ...optionTemplate, category: "check in" };

    const request = {
        rfid: 12345678,
        timestamp: new Date(Date.now()).toISOString(),
        optionId: 1,
    }

    const db = new MockDatabase([employee], [option], []);
    const taskQueue = dummyTaskQueue();
    const response = await cardScan(request, db, taskQueue);
    expect(response.ok).toBe(true);

    const result = await db.employeeWithRfid(employee.rfid);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const scannedEmployee = result.value;
    expect(scannedEmployee.checkedIn).toBe(true);
})

it("should check the employee out", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: true,
        rfid: 12345678,
    };

    const option: Option = { ...optionTemplate, category: "check out" };

    const request = {
        rfid: 12345678,
        timestamp: new Date(Date.now()).toISOString(),
        optionId: 1,
    }

    const db = new MockDatabase([employee], [option], []);
    const taskQueue = dummyTaskQueue();
    const response = await cardScan(request, db, taskQueue);
    expect(response.ok).toBe(true);

    const result = await db.employeeWithRfid(employee.rfid);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const scannedEmployee = result.value;
    expect(scannedEmployee.checkedIn).toBe(false);
})

it("should not be able to check in with invalid rfid", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: true,
        rfid: 12345678,
    };

    const option: Option = { ...optionTemplate, category: "check in" }

    const request = {
        rfid: 87654321,
        timestamp: new Date(Date.now()).toISOString(),
        optionId: 1,
    }

    const db = new MockDatabase([employee], [option], []);
    const taskQueue = dummyTaskQueue();
    const response = await cardScan(request, db, taskQueue);
    expect(response.ok).toBe(false);

    if (response.ok) return;
    expect(response.errorMessage).toBe("invalid rfid");
})

it("should not be able to check in with invalid option", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: true,
        rfid: 12345678,
    };

    const option: Option = { ...optionTemplate, category: "check in" }

    const request = {
        rfid: 12345678,
        timestamp: new Date(Date.now()).toISOString(),
        optionId: 180504,
    }

    const db = new MockDatabase([employee], [option], []);
    const taskQueue = dummyTaskQueue();
    const response = await cardScan(request, db, taskQueue);
    expect(response.ok).toBe(false);

    if (response.ok) return;
    expect(response.errorMessage).toBe("invalid option");
})

it("should not be able to double-check in", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: true,
        rfid: 12345678,
    };

    const option: Option = { ...optionTemplate, category: "check in" }

    const request = {
        rfid: 12345678,
        timestamp: new Date(Date.now()).toISOString(),
        optionId: 1,
    }

    const db = new MockDatabase([employee], [option], []);
    const taskQueue = dummyTaskQueue();
    const response = await cardScan(request, db, taskQueue);
    expect(response.ok).toBe(false);

    if (response.ok) return;
    expect(response.errorMessage).toBe("already checked in");
})

it("should not be able to double-check out", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: false,
        rfid: 12345678,
    };

    const option: Option = { ...optionTemplate, category: "check out" }

    const request = {
        rfid: 12345678,
        timestamp: new Date(Date.now()).toISOString(),
        optionId: 1,
    }

    const db = new MockDatabase([employee], [option], []);
    const taskQueue = dummyTaskQueue();
    const response = await cardScan(request, db, taskQueue);
    expect(response.ok).toBe(false);

    if (response.ok) return;
    expect(response.errorMessage).toBe("already checked out");
})

it("should change check-in status", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: false,
        rfid: 12345678,
    };

    const option: Option = { ...optionTemplate, category: "check in" }

    const request = {
        rfid: 12345678,
        timestamp: new Date(Date.now()).toISOString(),
        optionId: 1,
    }

    const db = new MockDatabase([employee], [option], []);
    const taskQueue = dummyTaskQueue();
    const response = await cardScan(request, db, taskQueue);
    expect(response.ok).toBe(true);

    const changedEmployee = castAsOk(await db.employeeWithRfid(12345678));
    expect(changedEmployee.value.checkedIn).toBeTruthy();
})

it("should add task to queue", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: false,
        rfid: 12345678,
    };

    const option: Option = { ...optionTemplate, category: "check in" };

    const request = {
        rfid: 12345678,
        timestamp: new Date(100).toISOString(),
        optionId: 1,
    }

    const db = new MockDatabase([employee], [option], []);
    const taskQueue = new MemoryTaskQueue(instrukdb, db, 10000);

    expect(taskQueue.tasks().length).toBe(0);
    const response = await cardScan(request, db, taskQueue);

    expect(response.ok).toBe(true);
    if (!response.ok) return;

    expect(taskQueue.tasks().length).toBe(1);
    expect(taskQueue.tasks()[0]).toStrictEqual({
        id: 0,
        rfid: employee.rfid,
        employee: employee.name,
        option: option.preferredName ?? option.name,
        timestamp: new Date(100),
        status: "processing",
    } as Task);
    taskQueue.destructor();
})

it("should return db error if database isnt working", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: false,
        rfid: 12345678,
    };

    const option: Option = { ...optionTemplate, category: "check in" };

    const request = {
        rfid: 12345678,
        timestamp: new Date(Date.now()).toISOString(),
        optionId: 1,
    }

    const db = new MockDatabase([employee], [option], [], false);
    const taskQueue = dummyTaskQueue();
    const response = await cardScan(request, db, taskQueue);
    expect(response.ok).toBe(false);
    if (response.ok) return;
    expect(response.errorMessage).toBe("database error")

})
