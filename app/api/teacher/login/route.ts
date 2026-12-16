import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import {
  SESSION_COOKIE,
  SESSION_SECONDS,
  TEACHER_COOKIE,
  expectedToken,
  isRegisteredTeacher,
  makeSessionValue,
  passwordMatches,
  usesAccounts,
} from "@/lib/teacher-auth";

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_SECONDS,
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);

  // 계정 로그인 (Supabase Auth)
  if (usesAccounts()) {
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    if (!email || !password) return jsonError("이메일과 비밀번호를 입력해 주세요.", 400);

    const r = await fetch(`${process.env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: process.env.SUPABASE_ANON_KEY!, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!r.ok) return jsonError("이메일 또는 비밀번호가 맞지 않습니다.", 401);

    if (!(await isRegisteredTeacher(email))) {
      return jsonError("교사로 등록된 계정이 아닙니다. 관리자에게 등록을 요청해 주세요.", 403);
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, makeSessionValue(email), cookieOpts);
    return res;
  }

  // 예전 방식: 공용 비밀번호
  if (!process.env.TEACHER_PASSWORD) {
    return jsonError("서버에 TEACHER_PASSWORD 환경변수가 설정되어 있지 않습니다.", 500);
  }
  if (!passwordMatches(String(body?.password ?? ""))) return jsonError("비밀번호가 맞지 않습니다.", 401);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(TEACHER_COOKIE, expectedToken(), cookieOpts);
  return res;
}
