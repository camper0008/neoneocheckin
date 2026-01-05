import { Employee } from "../employees/Employee.ts";
import { BinaryString } from "../instrukdb/BinaryString.ts";
import { Option } from "../options/Option.ts";
import { Task } from "../tasks/Task.ts";
import { Result as ResultType } from "../utils/Result.ts";

export type Result<T> = ResultType<T, DatabaseError>;

export interface Database {
    employees(): Promise<Result<Employee[]>>;
    employeeWithRfid(rfid: number): Promise<Result<Employee>>;
    employeePhotoWithId(id: number): Promise<Result<BinaryString>>;
    setEmployeePhotoWithId(id: number, image: BinaryString): Promise<Result<null>>;
    options(): Promise<Result<Option[]>>;
    tasks(): Promise<Result<Task[]>>;
    optionWithId(id: number): Promise<Result<Option>>;
    setEmployeeWorkingStatus(id: number, status: boolean): Promise<Result<null>>;
    setTasks(tasks: Task[]): Promise<Result<null>>;
    setEmployees(employees: Employee[]): Promise<Result<null>>;
    save(): Promise<Result<null>>;
    load(): Promise<Result<null>>;
}

export type DatabaseError =
    | "invalid rfid"
    | "invalid id"
    | "database error"
    | "io error"

