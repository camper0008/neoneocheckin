import { Employee } from "../employees/Employee.ts";
import { Task, TaskStatus } from "../tasks/Task.ts";
import { Result } from "../utils/Result.ts";
import { BinaryString } from "./BinaryString.ts";

export interface Instrukdb {
    checkConnection(): Promise<boolean>;
    doScanTask(task: Task): Promise<TaskStatus>;
    employees(): Promise<Result<Employee[], string>>;
    checkConnection(): Promise<boolean>;
    photo(id: number): Promise<Result<BinaryString, string>>;
}
