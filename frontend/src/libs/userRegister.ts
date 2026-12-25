import api from "./api";

export default function userRegister(name: string, phonenum: string, email: string, password: string) {
    return api("/auth/register", { method: "POST", body: { name, phonenum, email, password } });
}
