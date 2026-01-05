import cors from "cors";
import express, { json, urlencoded } from "express";
import path from "node:path";

interface Employee {
    id: number          // instrukdb id
    name: string,       // fulde navn
    flex: number,       // flex tid i sekunder
    location: string,
    activity: string,
    checkedIn: boolean,
    rfid: number,
}

function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
    const port = 8001;
    const app = express();

    const employees: Employee[] =
        [
            {
                "id": 0,
                "name": "Terry D.",
                "flex": 2500,
                "location": "Skive",
                "activity": "SKP",
                "checkedIn": true,
                "rfid": 12345678,
            },
            {
                "id": 1,
                "name": "Theodore D.",
                "flex": -2500,
                "location": "Viborg",
                "activity": "SKP",
                "checkedIn": true,
                "rfid": 87654321,
            },
            {
                "id": 2,
                "name": "Søren Ø.",
                "flex": 0,
                "location": "Viborg",
                "activity": "SKP",
                "checkedIn": false,
                "rfid": 23456789,
            },
            {
                "id": 3,
                "name": "Ole S.",
                "flex": 0,
                "location": "Viborg",
                "activity": "SKP",
                "checkedIn": false,
                "rfid": 34567890,
            },
        ];


    const get_token = "GET_TOKEN";
    const post_token = "POST_TOKEN";

    app.use(cors());
    app.use(json());
    app.use(urlencoded({ extended: true }));

    app.get("/", (_req, res) => {
        return res.send("<h1>generic html</h1>");
    });

    app.get("/elevbilled.php", (req, res) => {
        const employee = req.query.id;
        if (employee === undefined) {
            return res.json({ "statusCode": 400, "message": "No id was given" })
        }

        return res.sendFile(path.join(__dirname, "../../photos/test.png"));
    });

    app.get("/api/employee/all.php", (req, res) => {
        const token = req.query.token;
        if (token === undefined) {
            return res.json({ "statusCode": 400, "message": "No API token was given" })
        }
        if (token !== get_token) {
            return res.json({ "statusCode": 400, "message": "Access denied. Wrong API token" })
        }

        return res.json(employees);
    })

    app.post("/api/employee/checkin.php", async (req, res) => {
        const token = req.body.token;
        if (token === undefined) {
            return res.json({ "statusCode": 400, "message": "No API token was given" })
        }
        if (token !== post_token) {
            return res.json({ "statusCode": 400, "message": "Access denied. Wrong API token" })
        }

        const rfid = req.body.rfid;
        if (rfid === 12345678) {
            employees[0].checkedIn = !employees[0].checkedIn;
        } else if (rfid === 87654321) {
            await delay(2000);

            employees[1].checkedIn = !employees[1].checkedIn;
        } else if (rfid === 23456789) {
            await delay(10000);
            employees[2].checkedIn = !employees[2].checkedIn;
        } else if (rfid === 34567890) {
            await delay(30000);
            employees[3].checkedIn = !employees[3].checkedIn;
        } else {
            return res.json({ statusCode: 400 });
        }

        return res.json({ statusCode: 200 });
    });

    app.listen(port, () => {
        console.log(`Express running at http://localhost:${port}`);
    })

}

main().catch((error) => console.error(error))
