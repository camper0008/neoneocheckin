import { Instrukdb } from "./Instrukdb.ts";
import { Task, TaskStatus } from "../tasks/Task.ts";
import { Employee } from "../employees/Employee.ts";
import { error, ok, Result } from "../utils/Result.ts";
import { read } from "../utils/file.ts";
import { BinaryString } from "./BinaryString.ts";

export enum MockInstrukdbRFID {
    Invalid = 0,
    Cached = 1,
    Done = 2,
}

export class MockInstrukdb implements Instrukdb {
    public connectionChecked: number = 0;
    public tasksDone: Task[] = [];

    constructor(public connectable: boolean) { }

    async photo(_id: number): Promise<Result<BinaryString, string>> {
        const readResult = await read("photos/test.png");
        if (!readResult.ok) {
            return error("unable to read image");
        }
        const blob = await (new Blob([readResult.value])).arrayBuffer();
        return ok(blob)
    }

    employees(): Promise<Result<Employee[], string>> {
        throw new Error("Method not implemented.");
    }

    async checkConnection(): Promise<boolean> {
        this.connectionChecked++;
        return this.connectable;
    }

    async doScanTask(task: Task): Promise<TaskStatus> {
        this.tasksDone.push(task);
        if (task.rfid === MockInstrukdbRFID.Invalid) {
            return "invalid";
        } else if (task.rfid === MockInstrukdbRFID.Cached) {
            return "cached";
        } else if (task.rfid === MockInstrukdbRFID.Done) {
            return "done";
        }

        return "invalid";
    }
}
