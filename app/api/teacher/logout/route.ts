import { NextResponse } from "next/server";
import { SESSION_COOKIE, TEACHER_COOKIE } from "@/lib/teacher-auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  res.cookies.set(TEACHER_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
