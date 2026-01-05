import { MockDatabase } from "../database/MockDatabase"
import { MockInstrukdb, MockInstrukdbRFID } from "../instrukdb/MockInstrukdb"
import { MemoryTaskQueue } from "./MemoryTaskQueue";

function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

it("should attempt to do all tasks when connected", async () => {
    const db = new MockDatabase([], [], []);
    const instrukdb = new MockInstrukdb(true);
    const taskQueue = new MemoryTaskQueue(instrukdb, db, 200);
    taskQueue.addTask(MockInstrukdbRFID.Invalid, "Theodore K.", new Date(Date.now()), "scan kort");
    taskQueue.addTask(MockInstrukdbRFID.Cached, "Theodore K.", new Date(Date.now()), "scan kort");
    taskQueue.addTask(MockInstrukdbRFID.Done, "Theodore K.", new Date(Date.now()), "scan kort");

    await delay(250);

    expect(instrukdb.connectionChecked).toBe(1);
    expect(instrukdb.tasksDone.length).toBe(3);

    taskQueue.destructor();
})

it("should not attempt to do any tasks when unconnected", async () => {
    const db = new MockDatabase([], [], []);
    const instrukdb = new MockInstrukdb(false);
    const taskQueue = new MemoryTaskQueue(instrukdb, db, 200);
    taskQueue.addTask(MockInstrukdbRFID.Invalid, "Theodore K.", new Date(Date.now()), "scan kort");
    taskQueue.addTask(MockInstrukdbRFID.Cached, "Theodore K.", new Date(Date.now()), "scan kort");
    taskQueue.addTask(MockInstrukdbRFID.Done, "Theodore K.", new Date(Date.now()), "scan kort");

    await delay(250);

    expect(instrukdb.connectionChecked).toBe(1);
    expect(instrukdb.tasksDone.length).toBe(0);

    taskQueue.destructor();
})

it("should cull completed/invalid requests", async () => {
    const db = new MockDatabase([], [], []);
    const instrukdb = new MockInstrukdb(true);
    const taskQueue = new MemoryTaskQueue(instrukdb, db, 200, 0, 0);
    taskQueue.addTask(MockInstrukdbRFID.Done, "Theodore K.", new Date(Date.now()), "scan kort");
    taskQueue.addTask(MockInstrukdbRFID.Cached, "Theodore K.", new Date(Date.now()), "scan kort");
    taskQueue.addTask(MockInstrukdbRFID.Invalid, "Theodore K.", new Date(Date.now()), "scan kort");

    await delay(250);
    expect(instrukdb.tasksDone.length).toBe(3);
    await delay(250);
    expect(instrukdb.tasksDone.length).toBe(4);

    taskQueue.destructor();
})
