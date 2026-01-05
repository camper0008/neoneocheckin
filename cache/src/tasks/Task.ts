

export type FinishedTaskStatus = "invalid" | "done";
export type UnfinishedTaskStatus = "processing" | "cached";
export type TaskStatus = FinishedTaskStatus | UnfinishedTaskStatus;

export type Task = {
    id: number,
    rfid: number,
    employee: string,
    option: string,
    timestamp: Date,
    timestampFinished: Date,
    status: FinishedTaskStatus,
} | {
    id: number,
    rfid: number,
    employee: string,
    option: string,
    timestamp: Date,
    status: UnfinishedTaskStatus,
};
