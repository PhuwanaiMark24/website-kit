import { cookies } from "next/headers";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "admin_session";
const MAX_AGE_S = 60 * 60 * 8;

function sign(value: string) {
    return createHmac("sha256", process.env.COOKIE_SECRET!).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
    const ha = createHash("sha256").update(a).digest();
    const hb = createHash("sha256").update(b).digest();
    return timingSafeEqual(ha, hb);
}

export function checkPasscode(input: string) {
    return safeEqual(input, process.env.ADMIN_PASSCODE ?? "");
}

export async function createAdminSession() {
    const issued = Date.now().toString();
    const token = `${issued}.${sign(issued)}`;
    const store = await cookies();
    store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE_S,
    path: "/",
    });
}

export async function isAdmin(): Promise<boolean> {
    const store = await cookies();
    const token = store.get(COOKIE)?.value;
    if (!token) return false;

    const [issued, signature] = token.split(".");
    if (!issued || !signature) return false;
    if (!safeEqual(signature, sign(issued))) return false;
    if (Date.now() - Number(issued) > MAX_AGE_S * 1000) return false;
    return true;
}

export async function requireAdmin() {
    if (!(await isAdmin())) throw new Error("Unauthorized");
}

export async function clearAdminSession() {
    const store = await cookies();
    store.delete(COOKIE);
}