import { Employee } from "../employees/Employee";
import { BinaryString } from "../instrukdb/BinaryString";
import { Option } from "../options/Option";
import { Task } from "../tasks/Task";
import { error, ok } from "../utils/Result";
import { Database, Result } from "./Database";


export class MockDatabase implements Database {
    constructor(
        private currentEmployees: Employee[],
        private currentOptions: Option[],
        private currentTasks: Task[],
        private online = true,
        private photos: { [id: string]: BinaryString } = {}
    ) { }

    async employeePhotoWithId(id: number): Promise<Result<BinaryString>> {
        if (this.photos[id] === undefined) {
            return error("invalid id")
        }
        return ok(this.photos[id])
    }
    async setEmployeePhotoWithId(id: number, image: BinaryString): Promise<Result<null>> {
        this.photos[id] = image;
        return ok(null)
    }

    setEmployees(_employees: Employee[]): Promise<Result<null>> {
        throw new Error("Method not implemented.");
    }

    async tasks(): Promise<Result<Task[]>> {
        return ok(this.currentTasks);
    }

    save(): Promise<Result<null>> {
        throw new Error("Method not implemented.");
    }

    load(): Promise<Result<null>> {
        throw new Error("Method not implemented.");
    }

    public async setEmployeeWorkingStatus(id: number, status: boolean): Promise<Result<null>> {
        if (!this.online) {
            return error("database error");
        }
        for (const employee of this.currentEmployees) {
            if (employee.id === id) {
                employee.checkedIn = status;
                return ok(null)
            }
        }
        return error("invalid id");

    }

    public async employeeWithRfid(rfid: number): Promise<Result<Employee>> {
        if (!this.online) {
            return error("database error");
        }
        for (const employee of this.currentEmployees) {
            if (employee.rfid === rfid) {
                return ok(employee)
            }
        }
        return error("invalid rfid");
    }

    public async setTasks(tasks: Task[]): Promise<Result<null>> {
        if (!this.online) {
            return error("database error");
        }
        this.currentTasks = tasks;
        return ok(null);
    };

    public async employees(): Promise<Result<Employee[]>> {
        if (!this.online) {
            return error("database error");
        }
        return ok(this.currentEmployees);
    }

    public async options(): Promise<Result<Option[]>> {
        if (!this.online) {
            return error("database error");
        }
        return ok(this.currentOptions);
    }

    public async optionWithId(id: number): Promise<Result<Option>> {
        if (!this.online) {
            return error("database error");
        }
        for (const option of this.currentOptions) {
            if (option.id === id) {
                return ok(option)
            }
        }
        return error("invalid id");
    }
}
