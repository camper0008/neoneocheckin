export function validApiToken(token: string): boolean {
    return process.env.CACHE_API_TOKEN === token;
}
