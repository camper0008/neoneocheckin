import { api } from "./api/api.ts";
import dotenv from "dotenv"
import { FileDatabase } from "./database/FileDatabase.ts";
import { FileLogger } from "./logger/FileLogger.ts";
import { MemoryTaskQueue } from "./taskQueue/MemoryTaskQueue.ts";
import { InstrukdbClient } from "./instrukdb/InstrukdbClient.ts";
import { Instrukdb } from "./instrukdb/Instrukdb.ts";
import { Database } from "./database/Database.ts";
import { TaskQueue } from "./taskQueue/TaskQueue.ts";

async function performEmployeeSync(instrukdbClient: Instrukdb, database: Database) {
    console.log("[NOTICE] syncing employee data")
    const employees = await instrukdbClient.employees();
    if (!employees.ok) {
        console.log("[NOTICE] unable to sync to employee data")
    } else {
        database.setEmployees(employees.value);
        console.log("[NOTICE] employee data synced")
    }
}

async function addSavedTasksToRunner(db: Database, taskQueue: TaskQueue) {
    const tasks = await db.tasks();
    if (!tasks.ok) {
        console.log("[NOTICE] failed to load tasks: ", tasks.error)
        return;
    }
    for (const task of tasks.value) {
        taskQueue.addTask(task.rfid, task.employee, task.timestamp, task.option);
    }
}

async function attemptInstrukdbConnection(client: Instrukdb, url: string) {
    const connection = await client.checkConnection();
    console.log(`[NOTICE] attempting to connect to instrukdb at ${url}`)
    if (!connection) {
        console.log("[NOTICE] unable to connect to instrukdb")
        return;
    }
    console.log("[NOTICE] connected to instrukdb")
}

async function main() {
    dotenv.config()

    const { GET_TOKEN, POST_TOKEN, INSTRUKDB_URL } = process.env;
    if (!(GET_TOKEN && POST_TOKEN && INSTRUKDB_URL)) {
        console.log("[NOTICE] missing required env variables. try copying .env.example -> .env")
        return
    }

    const logger = new FileLogger("logs");
    console.log("[NOTICE] attempting to load logs");
    const loadResult = await logger.load();
    if (!loadResult.ok) {
        console.log("[NOTICE] unable to load logs: " + loadResult.error);
        return;
    }
    console.log("[NOTICE] logs loaded");

    const instrukdbClient = new InstrukdbClient(GET_TOKEN, POST_TOKEN, INSTRUKDB_URL, logger);
    await attemptInstrukdbConnection(instrukdbClient, INSTRUKDB_URL);

    console.log("[NOTICE] loading database data")
    const database = new FileDatabase(logger, "file-db");
    const loaded = await database.load();
    if (!loaded.ok) {
        console.log("[NOTICE] failed to load database; check logs")
        return
    }
    console.log("[NOTICE] database loaded")

    await performEmployeeSync(instrukdbClient, database)

    const taskQueue = new MemoryTaskQueue(instrukdbClient, database);

    await addSavedTasksToRunner(database, taskQueue);

    api(database, logger, taskQueue, instrukdbClient)
    setInterval(async () => {
        await performEmployeeSync(instrukdbClient, database);
    }, 1000 * 60 * 60);
    setInterval(async () => {
        const result = await database.save();
        if (!result.ok) {
            logger.write("unable to save database: " + result.error)
        }
    }, 1000 * 60 * 5);
}


main().catch((error) => console.error(error))
