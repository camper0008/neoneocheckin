import { MockDatabase } from "../database/MockDatabase"
import { all } from "./all";

it("should get options correctly", async () => {
    const option = {
        "id": 0,
        "name": "Normalt Tjek Ind",
        "displayName": "Tjek Ind",
        "description": "",
        "exclusiveLocations": null,
        // typescript is funny
        "category": "check in" as "check in",
        "preferredName": null,
        "priority": true,
        "schedule": {
            "from": {
                "hour": 7,
                "minute": 0,
                "second": 0
            },
            "to": {
                "hour": 9,
                "minute": 0,
                "second": 0
            },
            "days": {
                "monday": true,
                "tuesday": true,
                "wednesday": true,
                "thursday": true,
                "friday": true,
                "saturday": false,
                "sunday": false
            }
        }
    };

    const db = new MockDatabase([], [option], []);
    const response = await all(db);
    expect(response.ok).toBe(true);
    if (response.ok) {
        expect(response.options).toStrictEqual([option])
    }
})
