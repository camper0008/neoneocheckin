import { MockDatabase } from "../database/MockDatabase"
import { all, ResponseTask } from "./all";
import { Task } from "./Task";

it("should get tasks correctly", async () => {
    const task: Task = {
        id: 0,
        rfid: 0,
        employee: "Søren Ø.",
        option: "Scan kort",
        timestamp: new Date(100),
        status: "processing"
    };

    const responseTask: ResponseTask = {
        id: 0,
        rfid: 0,
        employee: "Søren Ø.",
        option: "Scan kort",
        timestamp: new Date(100).toISOString(),
        status: "processing"
    };

    const db = new MockDatabase([], [], [task]);
    const response = await all(db);
    expect(response.ok).toBe(true);
    if (response.ok) {
        expect(response.tasks).toStrictEqual([responseTask])
    }
})
