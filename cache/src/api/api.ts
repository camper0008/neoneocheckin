import cors from "cors";
import express, { json, urlencoded } from "express";
import { ErrorRequestHandler } from "express";
import { join } from "node:path";
import { Database } from "../database/Database.ts";
import { Instrukdb } from "../instrukdb/Instrukdb.ts";
import { Logger } from "../logger/Logger.ts";
import { TaskQueue } from "../taskQueue/TaskQueue.ts";
import { auth } from "./auth.ts";
import { employeesRoutes } from "./employees.ts";
import { logsRoutes } from "./logs.ts";
import { optionsRoutes } from "./options.ts";
import { tasksRoutes } from "./tasks.ts";

export function api(db: Database, logger: Logger, taskQueue: TaskQueue, instrukdb: Instrukdb) {
    const port = 8000;
    const app = express();

    app.use(cors());
    app.use(json());
    app.use(urlencoded({ extended: true }));
    app.use(jsonError(logger));

    app.use('/web', express.static(join(import.meta.dirname, './../../../web-frontend/dist')));

    app.use(auth(logger));
    employeesRoutes(app, db, instrukdb, logger);
    optionsRoutes(app, db);
    tasksRoutes(app, db, taskQueue);
    logsRoutes(app, logger);

    app.post("/", (_req, res) => {
        res.json({ ok: true, message: "hello from cache!" });
    })

    app.listen(port, () => {
        console.log(`[NOTICE] express running at http://localhost:${port}`);
    })
}

function jsonError(logger: Logger) {

    const jsonErrorMiddleware: ErrorRequestHandler = async (err, _req, res, _next) => {
        if (err && err.type && err.type === 'entity.parse.failed')
            logger.write("[api] recieved request with invalid JSON request body")
        res.status(400).json({ error: err })
    }
    return jsonErrorMiddleware;
}
