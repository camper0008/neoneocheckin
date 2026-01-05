import { Employee } from "../employees/Employee.ts";
import { BinaryString } from "../instrukdb/BinaryString.ts";
import { Logger } from "../logger/Logger.ts";
import { Option } from "../options/Option.ts";
import { FinishedTaskStatus, Task, UnfinishedTaskStatus } from "../tasks/Task.ts";
import { createIfNotExists, createDirectoryIfNotExists, parseJson, read, write } from "../utils/file.ts";
import { error, ok, Result } from "../utils/Result.ts";
import { Database, Result as DbResult } from "./Database.ts";

interface UncheckedResults<Employees, Options, Tasks> {
    employees: Result<Employees, string>
    options?: Result<Options, string>
    tasks: Result<Tasks, string>
}

interface CheckedResults<Employees, Options, Tasks> {
    employees: Employees,
    options: Options,
    tasks: Tasks
}

function verifyResults<Employees, Options, Tasks>(results: UncheckedResults<Employees, Options, Tasks>): Result<CheckedResults<Employees, Options, Tasks>, string> {
    const newResults = {} as CheckedResults<Employees, Options, Tasks>;
    for (const key of Object.keys(results)) {
        if (!results[key].ok) {
            return error(`${key} - ${results[key].error}`);
        }
        newResults[key] = results[key].value;
    }
    return ok(newResults);
}

type LoadedTask = {
    id: number,
    rfid: number,
    employee: string,
    option: string,
    timestamp: string,
    timestampFinished: string,
    status: FinishedTaskStatus,
} | {
    id: number,
    rfid: number,
    employee: string,
    option: string,
    timestamp: string,
    status: UnfinishedTaskStatus,
};

export class FileDatabase implements Database {
    private currentEmployees: Employee[] = [];
    private currentOptions: Option[] = [];
    private currentTasks: Task[] = [];
    private employeePhotos: { [id: number]: BinaryString } = {};

    constructor(private logger: Logger, private directory: string) {
        createDirectoryIfNotExists(this.directory)
        createIfNotExists(this.path("employees.json"), "[]")
        createIfNotExists(this.path("tasks.json"), "[]")
    }

    async employeePhotoWithId(id: number): Promise<DbResult<BinaryString>> {
        if (this.employeePhotos[id] === undefined) {
            return error("invalid id");
        }
        return ok(this.employeePhotos[id])
    }
    async setEmployeePhotoWithId(id: number, image: BinaryString): Promise<DbResult<null>> {
        this.employeePhotos[id] = image
        return ok(null)
    }

    async tasks(): Promise<DbResult<Task[]>> {
        return ok([...this.currentTasks]);
    }

    private path(path: string): string {
        return this.directory + "/" + path;
    }

    public async save(): Promise<DbResult<null>> {
        const employees = write(this.path("employees.json"), JSON.stringify(this.currentEmployees));
        const tasks = write(this.path("tasks.json"), JSON.stringify(this.currentTasks));

        const [employeeResult, tasksResult] = await Promise.all([employees, tasks]);

        const result: Result<CheckedResults<null, null, null>, string> = verifyResults({
            employees: employeeResult,
            tasks: tasksResult
        });

        if (!result.ok) {
            this.logger.write("unable to save " + result.error);
            return error("io error");
        }

        return ok(null);
    }

    public async load(): Promise<DbResult<null>> {
        const employees = await read(this.path("employees.json"));
        const options = await read("schedule.json");
        const tasks = await read(this.path("tasks.json"));

        const result: Result<CheckedResults<string, string, string>, string> = verifyResults({
            employees,
            options,
            tasks
        });

        if (!result.ok) {
            this.logger.write("load: unable to read " + result.error);
            return error("io error");
        }

        const parsedEmployees = await parseJson<Employee[]>(result.value.employees);
        const parsedOptions = await parseJson<Option[]>(result.value.options);
        const parsedTasks = await parseJson<LoadedTask[]>(result.value.tasks);

        const parseResult: Result<CheckedResults<Employee[], Option[], LoadedTask[]>, string> = verifyResults({
            employees: parsedEmployees,
            options: parsedOptions,
            tasks: parsedTasks
        });

        if (!parseResult.ok) {
            this.logger.write("load: unable to parse " + parseResult.error);
            return error("io error");
        }

        const mappedTasks = parseResult.value.tasks.map((task) => {
            if (task.status === "done" || task.status === "invalid") {
                return { ...task, timestamp: new Date(task.timestamp), timestampFinished: new Date(task.timestampFinished) };
            } else if (task.status === "cached" || task.status === "processing") {
                return { ...task, timestamp: new Date(task.timestamp) }
            }
            throw new Error("unreachable");
        });

        this.currentEmployees = parseResult.value.employees;
        this.currentTasks = mappedTasks;
        this.currentOptions = parseResult.value.options;

        return ok(null);
    }

    public async setEmployeeWorkingStatus(id: number, status: boolean): Promise<DbResult<null>> {
        for (const employee of this.currentEmployees) {
            if (employee.id === id) {
                employee.checkedIn = status;
                return ok(null)
            }
        }
        return error("invalid id");
    }

    public async employeeWithRfid(rfid: number): Promise<DbResult<Employee>> {
        for (const employee of this.currentEmployees) {
            if (employee.rfid === rfid) {
                return ok({ ...employee })
            }
        }
        return error("invalid rfid");
    }

    public async setTasks(tasks: Task[]): Promise<DbResult<null>> {
        this.currentTasks = [...tasks];
        return ok(null);
    };

    public async setEmployees(employees: Employee[]): Promise<DbResult<null>> {
        this.currentEmployees = [...employees];
        return ok(null);
    };

    public async employees(): Promise<DbResult<Employee[]>> {
        return ok([... this.currentEmployees]);
    }

    public async options(): Promise<DbResult<Option[]>> {
        return ok([... this.currentOptions]);
    }

    public async optionWithId(id: number): Promise<DbResult<Option>> {
        for (const option of this.currentOptions) {
            if (option.id === id) {
                return ok({ ...option })
            }
        }
        return error("invalid id");
    }
}
