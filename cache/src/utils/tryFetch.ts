import { error, ok, Result } from "./Result.ts";

type CustomRequest<T> = {
    method: 'GET',
} | {
    method: 'POST',
    headers: Headers,
    body: T,
}

type ErrorType = "unknown error when fetching" | "timeout reached" | "network error"

export async function tryFetch<T>(url: string, request: CustomRequest<T>): Promise<Result<Response, ErrorType>> {
    const msTimeout = 20000;
    const controller = new AbortController();

    const { method } = request;
    let headers;
    let body;
    if (method === "POST") {
        headers = request.headers;
        body = JSON.stringify(request.body);
    };

    const timeout = setTimeout(() => { controller.abort() }, msTimeout)

    try {
        const response = await fetch(url, {
            method,
            headers,
            body,
            signal: controller.signal
        });

        clearTimeout(timeout);

        return ok(response);
    } catch (err) {

        clearTimeout(timeout);

        if (!(err instanceof Error)) {
            return error("unknown error when fetching");
        };

        if (err.name === "AbortError") {
            return error("timeout reached");
        };

        return error("network error");
    }

}
