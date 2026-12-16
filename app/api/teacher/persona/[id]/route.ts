import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { jsonError } from "@/lib/http";
import { isTeacher } from "@/lib/teacher-auth";
import { isUuid } from "@/lib/util";
import { parsePersonaInput } from "@/lib/personas/validate";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  if (!(await isTeacher())) return jsonError("권한이 없습니다.", 401);
  const { id } = await ctx.params;
  if (!isUuid(id)) return jsonError("잘못된 요청입니다.", 400);
  const parsed = parsePersonaInput(await req.json().catch(() => null));
  if (!parsed.ok) return jsonError(parsed.error, 400);

  const { error } = await db().from("personas").update(parsed.value).eq("id", id);
  if (error) {
    console.error("update persona failed", error);
    return jsonError("인물을 저장하지 못했습니다.", 500);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  if (!(await isTeacher())) return jsonError("권한이 없습니다.", 401);
  const { id } = await ctx.params;
  if (!isUuid(id)) return jsonError("잘못된 요청입니다.", 400);

  const supabase = db();
  const { count } = await supabase
    .from("activities")
    .select("id", { count: "exact", head: true })
    .eq("persona_key", id);
  if ((count ?? 0) > 0) {
    return jsonError(`이 인물을 쓰는 활동이 ${count}개 있어 삭제할 수 없습니다.`, 409);
  }
  const { error } = await supabase.from("personas").delete().eq("id", id);
  if (error) return jsonError("삭제하지 못했습니다.", 500);
  return NextResponse.json({ ok: true });
}
