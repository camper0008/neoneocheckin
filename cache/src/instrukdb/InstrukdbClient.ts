import { Employee } from "../employees/Employee.ts";
import { Logger } from "../logger/Logger.ts";
import { Task, TaskStatus } from "../tasks/Task.ts";
import { error, ok, Result } from "../utils/Result.ts";
import { tryFetch } from "../utils/tryFetch.ts";
import { Instrukdb } from "./Instrukdb.ts";
import { networkInterfaces } from "node:os";
import { BinaryString } from "./BinaryString.ts";
import { arrayBuffer } from "node:stream/consumers";

function unixTimestamp(date: Date): number {
    return Math.floor(date.getTime() / 1000);
}

// TODO: remove function + test when new instrukdb is developed or this issue is resolved
// for some reason, instrukdb returns '{"statusCode": 200, "message": "..."}Emails sendt!', so that's why this function exists
export async function sanitizeInstrukdbJSON(body: string): Promise<Result<GenericResponse, string>> {
    try {
        const sanitized = body.replace("Emails sendt!", "");
        return ok(JSON.parse(sanitized));
    } catch (err) {
        return error("unable to parse instrukdb body")
    }
}

function localIp(): string {
    const interfaces = networkInterfaces();
    for (const deviceName in interfaces) {
        const iface = interfaces[deviceName];
        if (iface === undefined) {
            continue;
        }
        for (const alias of iface) {
            if (alias.family === 'IPv4' && alias.address !== '127.0.0.1' && !alias.internal)
                return alias.address;
        }
    }
    return '0.0.0.0';
}

interface GenericResponse {
    statusCode: number,
    message: string,
}

interface ScanCardRequest {
    ip: string,
    token: string,
    rfid: number,
    timestamp: number,
    option: string,
    details: string,
}

type AllEmployeesResponse =
    {
        id: number,
        name: string,
        flex: number,
        location: string,
        activity: string,
        checkedIn: boolean,
        rfid: number,
    }[];

function normalizeUrl(url: string) {
    let temp = url;
    if (url.slice(-1) === "/") {
        temp = url.slice(0, -1);
    }
    return temp;

}

export class InstrukdbClient implements Instrukdb {
    private url: string;

    constructor(private getToken: string, private postToken: string, url: string, private logger: Logger) {
        this.url = normalizeUrl(url);
    }

    async photo(id: number): Promise<Result<BinaryString, string>> {
        const result = await tryFetch(`${this.url}/elevbilled.php?id=${id}`, {
            method: "GET",
        });
        if (!result.ok) {
            return error(result.error);
        }

        const blob = await result.value.arrayBuffer();
        return ok(blob);
    }

    async employees(): Promise<Result<Employee[], string>> {
        const result = await tryFetch(`${this.url}/api/employee/all.php?token=${this.getToken}`, {
            method: "GET",
        });
        if (!result.ok) {
            return error(result.error);
        }

        const response = result.value;

        if (response.status >= 500) {
            return error("status code >= 500");
        }

        const uncheckedBody: AllEmployeesResponse & { message: undefined } | GenericResponse = await response.json();

        if (uncheckedBody.message !== undefined) {
            return error(uncheckedBody.message);
        }

        const body = uncheckedBody as AllEmployeesResponse;

        return ok(body as Employee[]);
    }

    async checkConnection(): Promise<boolean> {
        const result = await tryFetch(this.url, { method: 'GET' });
        if (!result.ok) {
            return false;
        }
        const response = result.value;
        return response.status >= 200 && response.status < 300;
    }

    async doScanTask(task: Task): Promise<TaskStatus> {
        const headers = new Headers({ "Content-Type": "application/json", "token": this.postToken });

        const body: ScanCardRequest = {
            token: this.postToken,
            rfid: task.rfid,
            timestamp: unixTimestamp(task.timestamp),
            option: task.option,
            details: `neocheckin: request from ${task.employee} (${task.rfid}) on ${new Date(Date.now()).toISOString()}`,
            ip: localIp(),
        }

        const result = await tryFetch(`${this.url}/api/employee/checkin.php?token=${this.postToken}`, {
            method: "POST",
            headers,
            body
        })

        if (!result.ok) {
            return "cached";
        }
        const response = result.value;
        if (response.status >= 500) {
            return "cached";
        }

        const text = await response.text();
        const responseResult = await sanitizeInstrukdbJSON(text);
        if (!responseResult.ok) {
            this.logger.write(`unable to parse response body: ${text}`);
            return "invalid";
        }

        const responseBody = responseResult.value;
        if (responseBody.statusCode === 200) {
            return "done";
        } else if (responseBody.statusCode === 400) {
            this.logger.write(`invalid checkin attempt by ${task.employee} (${task.rfid}), recieved ${responseBody.statusCode} ${responseBody.message}`);
            return "invalid";
        }

        return "cached";
    }
}
