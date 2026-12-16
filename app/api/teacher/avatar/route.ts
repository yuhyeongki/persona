import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { db } from "@/lib/supabase";
import { jsonError } from "@/lib/http";
import { isTeacher } from "@/lib/teacher-auth";

const TYPES: Record<string, string> = { "image/png": "png", "image/webp": "webp", "image/jpeg": "jpg" };
const SLOTS = ["idle", "speak", "think"];
const MAX_BYTES = 1.5 * 1024 * 1024;

export async function POST(req: Request) {
  if (!(await isTeacher())) return jsonError("권한이 없습니다.", 401);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const slot = String(form?.get("slot") ?? "");
  if (!(file instanceof File) || !SLOTS.includes(slot)) return jsonError("잘못된 요청입니다.", 400);
  const ext = TYPES[file.type];
  if (!ext) return jsonError("PNG, WebP, JPG 이미지만 올릴 수 있습니다.", 400);
  if (file.size > MAX_BYTES) return jsonError("이미지는 1.5MB 이하로 올려 주세요.", 400);

  const supabase = db();
  const path = `${randomUUID()}-${slot}.${ext}`;
  const { error } = await supabase.storage
    .from("avatars")
    .upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type });
  if (error) {
    console.error("avatar upload failed", error.message);
    return jsonError("이미지를 올리지 못했습니다. (Supabase에 0004 SQL을 실행했는지 확인해 주세요.)", 500);
  }
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl });
}
