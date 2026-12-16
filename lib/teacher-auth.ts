import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { db } from "@/lib/supabase";

/** 예전 방식(공용 비밀번호)에서 쓰던 쿠키 */
export const TEACHER_COOKIE = "teacher_token";
/** Supabase 계정 로그인 후 발급하는 쿠키 */
export const SESSION_COOKIE = "teacher_session";
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

/** SUPABASE_ANON_KEY가 있으면 계정(이메일) 로그인, 없으면 예전 공용 비밀번호 방식을 씁니다. */
export function usesAccounts(): boolean {
  return !!(process.env.SUPABASE_ANON_KEY && process.env.SUPABASE_URL);
}

function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/* ---------- 예전 방식: 공용 비밀번호 ---------- */
function password(): string {
  const p = process.env.TEACHER_PASSWORD;
  if (!p) throw new Error("TEACHER_PASSWORD 환경변수가 없습니다.");
  return p;
}
export function expectedToken(): string {
  return createHmac("sha256", password()).update("teacher-session-v1").digest("hex");
}
export function passwordMatches(input: string): boolean {
  return safeEqual(input, password());
}

/* ---------- 계정 방식: 서버가 서명한 세션 쿠키 ---------- */
function secret(): string {
  const s = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s) throw new Error("SUPABASE_SERVICE_ROLE_KEY 환경변수가 없습니다.");
  return s;
}
function sign(payload: string): string {
  return createHmac("sha256", secret()).update(`teacher-account-v1:${payload}`).digest("base64url");
}

export function makeSessionValue(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ e: email, x: Math.floor(Date.now() / 1000) + SESSION_SECONDS }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function readSessionEmail(value: string | undefined): string | null {
  if (!value) return null;
  const [payload, sig] = value.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { e?: string; x?: number };
    if (!data.e || !data.x || data.x < Date.now() / 1000) return null;
    return data.e;
  } catch {
    return null;
  }
}

/** teachers 표에 등록된 이메일인지 확인합니다. (등록을 지우면 기존 로그인도 바로 막힙니다.) */
export async function isRegisteredTeacher(email: string): Promise<boolean> {
  const { data, error } = await db()
    .from("teachers")
    .select("email")
    .eq("email", email.trim().toLowerCase())
    .maybeSingle();
  if (error) {
    console.error("teachers lookup failed", error.message);
    return false;
  }
  return !!data;
}

export async function isTeacher(): Promise<boolean> {
  try {
    const jar = await cookies();
    if (usesAccounts()) {
      const email = readSessionEmail(jar.get(SESSION_COOKIE)?.value);
      return !!email && (await isRegisteredTeacher(email));
    }
    const value = jar.get(TEACHER_COOKIE)?.value;
    return !!value && safeEqual(value, expectedToken());
  } catch {
    return false;
  }
}

export async function requireTeacher(): Promise<void> {
  if (!(await isTeacher())) redirect("/teacher");
}
