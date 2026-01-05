import { Database } from "../database/Database.ts";
import { Instrukdb } from "../instrukdb/Instrukdb.ts";
import { Task } from "../tasks/Task.ts";
import { TaskQueue } from "./TaskQueue.ts";


export class MemoryTaskQueue implements TaskQueue {
    private taskQueue: Task[] = [];
    private processing = false;
    private currentId: number = 0;
    private lastAttemptSuccessful = true;

    shouldCullTask(task: Task): boolean {
        if (task.status !== "done" && task.status !== "invalid") {
            return false;
        }
        const now = new Date(Date.now());
        const difference = now.getTime() - task.timestampFinished.getTime();
        if (task.status === "done" && difference > this.msDoneCullTimer) {
            return true;
        }
        if (task.status === "invalid" && difference > this.msInvalidCullTimer) {
            return true;
        }
        return false;
    }

    async update(db: Database) {
        this.processing = true;
        await db.setTasks(this.taskQueue);

        if (this.taskQueue.length === 0) {
            this.processing = false;
            return;
        }

        if (!await this.instrukDb.checkConnection()) {
            this.processing = false;
            this.taskQueue.filter((task) => task.status === "processing").forEach((task) => task.status = "cached");
            return;
        }

        const unculledTasks = [];
        while (true) {
            const task = this.taskQueue.pop();
            if (task === undefined) {
                break
            }

            if (task.status === "done" || task.status === "invalid") {
                if (!this.shouldCullTask(task)) {
                    unculledTasks.push(task);
                }
                continue;
            }

            const status = await this.instrukDb.doScanTask(task);
            if (status === "done") {
                this.lastAttemptSuccessful = true
            } else {
                this.lastAttemptSuccessful = false
            }
            task.status = status
            if (task.status === "done" || task.status === "invalid") {
                task.timestampFinished = new Date(Date.now());
            }
            unculledTasks.push(task);
        }
        this.taskQueue = unculledTasks.reverse();
        await db.setTasks(this.taskQueue);
        this.processing = false;
        return;
    }

    public addTask(rfid: number, employee: string, timestamp: Date, option: string) {
        const id = this.currentId;
        this.taskQueue.push({
            id,
            rfid,
            employee,
            option,
            timestamp,
            status: "processing",
        })
        this.lastAttemptSuccessful = true;
        this.currentId++;
        // reset id counter every 1000 tasks
        this.currentId %= 1000;
    }

    private interval: NodeJS.Timer;

    constructor(private instrukDb: Instrukdb,
        db: Database,
        msInterval: number = 1000,
        private msDoneCullTimer: number = 10 * 1000,
        private msInvalidCullTimer: number = 60 * 1000
    ) {
        this.interval = setInterval(async () => {
            if (!this.processing && this.lastAttemptSuccessful) {
                await this.update(db);
            }
        }, msInterval)
    }
    tasks(): Task[] {
        return this.taskQueue;
    }

    destructor() {
        clearInterval(this.interval);
    }
}
