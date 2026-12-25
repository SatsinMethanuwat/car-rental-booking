const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

interface Options {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    token?: string;
    body?: unknown;
}

// Every request goes through here. It throws the API's own message when something
// goes wrong, so pages can show the real reason.
export default async function api<T>(path: string, { method = "GET", token, body }: Options = {}): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, {
        method,
        cache: "no-store",
        headers: {
            ...(body !== undefined && { "Content-Type": "application/json" }),
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(data?.msg ?? "Something went wrong. Please try again.");
    }
    return data as T;
}
