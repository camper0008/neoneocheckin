import { MockDatabase } from "../database/MockDatabase"
import { rfid } from "./rfid";

it("should get employee correctly", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: true,
        rfid: 12345678,
    };

    const db = new MockDatabase([employee], [], []);
    const response = await rfid({ rfid: employee.rfid }, db);
    expect(response.ok).toBe(true);
    if (response.ok) {
        expect(response.employee).toStrictEqual(employee)
    }
})

it("should return db error if database isnt working", async () => {
    const employee = {
        id: 0,
        name: "Terry D.",
        flex: 0,
        location: "Test",
        activity: "TempleOS",
        checkedIn: true,
        rfid: 12345678,
    };

    const db = new MockDatabase([employee], [], [], false);
    const response = await rfid({ rfid: employee.rfid }, db);
    expect(response.ok).toBe(false);
    if (!response.ok) {
        expect(response.errorMessage).toBe("database error")
    }
})
