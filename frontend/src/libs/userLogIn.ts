import api from "./api";

export interface LoggedInUser {
    _id: string;
    name: string;
    email: string;
    role: string;
    token: string;
}

export default function userLogIn(email: string, password: string) {
    return api<LoggedInUser>("/auth/login", { method: "POST", body: { email, password } });
}
