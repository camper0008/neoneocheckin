import { MemoryLogger } from "../logger/MemoryLogger";
import { asOk } from "../utils/Result";
import { all } from "./all";


it("should get logs correctly", async () => {
    const logger = new MemoryLogger();
    logger.write("hello")
    const response = await all(logger);
    expect(response.ok).toBe(true);
    if (response.ok) {
        expect(response.logs).toStrictEqual(asOk((await logger.logs())).value)
    }
})
