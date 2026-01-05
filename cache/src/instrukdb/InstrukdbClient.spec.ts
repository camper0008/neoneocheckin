import { MockDatabase } from "../database/MockDatabase"
import { MemoryLogger } from "../logger/MemoryLogger";
import { MemoryTaskQueue } from "../taskQueue/MemoryTaskQueue";
import { read } from "../utils/file";
import { InstrukdbClient, sanitizeInstrukdbJSON } from "./InstrukdbClient";

const dummyLogger = new MemoryLogger();

const client = new InstrukdbClient("GET_TOKEN", "POST_TOKEN", "http://localhost:8001", dummyLogger);

function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

it("should have an running mock instrukdb (cache/mock-instrukdb)", async () => {
    expect(await client.checkConnection()).toBeTruthy();
});

it("should send the data", async () => {
    if (!await client.checkConnection()) {
        return;
    }
    const db = new MockDatabase([], [], []);
    const taskQueue = new MemoryTaskQueue(client, db, 100);
    taskQueue.addTask(12345678, "Theodore K.", new Date(Date.now()), "scan kort");
    await delay(200);
    const task = taskQueue.tasks()[0];
    expect(task.status).toBe("done");

    taskQueue.destructor();
})

it("should drop invalid requests", async () => {
    if (!await client.checkConnection()) {
        return;
    }
    const db = new MockDatabase([], [], []);
    const taskQueue = new MemoryTaskQueue(client, db, 100);
    taskQueue.addTask(-1, "Theodore K.", new Date(Date.now()), "scan kort");
    await delay(200);
    const task = taskQueue.tasks()[0];
    expect(task.status).toBe("invalid");

    taskQueue.destructor();
})

it("should fetch expected employees", async () => {
    if (!await client.checkConnection()) {
        return;
    }
    const result = await client.employees();
    expect(result.ok).toBeTruthy();
    if (!result.ok) { return };
    const employees = result.value;
    expect(employees.length).toBe(4);
})

it("should sanitize body correctly", async () => {
    const result = await sanitizeInstrukdbJSON('{"statusCode": 200, "message": "hej"}Emails sendt!')
    expect(result.ok).toBeTruthy();
    if (!result.ok) { console.log(result.error); return };
    expect(result.value.statusCode).toBe(200);
    expect(result.value.message).toBe("hej");
})

it("should return image correctly", async () => {
    if (!await client.checkConnection()) {
        return;
    }
    const result = await client.photo(0);
    expect(result.ok).toBeTruthy();
    if (!result.ok) { return };


    const readResult = await read("photos/test.png");
    expect(readResult.ok).toBeTruthy();
    if (!readResult.ok) { return }
    const expectedPhoto = await (new Blob([readResult.value])).arrayBuffer();

    const photo = result.value;
    expect(photo).toEqual(expectedPhoto);
})
