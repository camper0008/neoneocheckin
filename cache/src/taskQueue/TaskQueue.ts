import { Task } from "../tasks/Task.ts";

export interface TaskQueue {
    addTask(rfid: number, employee: string, timestamp: Date, option: string): void;
    tasks(): Task[];
};
