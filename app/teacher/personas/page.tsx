import Link from "next/link";
import { db } from "@/lib/supabase";
import { isTeacher } from "@/lib/teacher-auth";
import { KEPLER } from "@/lib/personas/kepler";
import type { PersonaRow } from "@/lib/personas/custom";
import { formatKst } from "@/lib/util";
import TeacherTabs from "../Tabs";
import { TeacherLogin } from "../components";

export const dynamic = "force-dynamic";

export default async function PersonasPage() {
  if (!(await isTeacher())) {
    return (
      <main className="wrap">
        <h1>교사 페이지</h1>
        <TeacherLogin />
      </main>
    );
  }

  const { data, error } = await db().from("personas").select("*").order("created_at", { ascending: false });
  const personas = (data ?? []) as PersonaRow[];

  return (
    <main className="wrap wide">
      <TeacherTabs active="personas" />
      <div className="row">
        <div>
          <h1>인물</h1>
          <p className="muted">학생이 대화할 인물과 그 인물이 근거로 삼을 자료를 관리합니다.</p>
        </div>
        <Link className="button" href="/teacher/personas/new">
          새 인물 만들기
        </Link>
      </div>

      {error && (
        <div className="notice">
          인물 목록을 불러오지 못했습니다. Supabase에 <code>0003_personas.sql</code>을 실행했는지 확인해 주세요.
        </div>
      )}

      <div className="card">
        <h3>{KEPLER.name}</h3>
        <p className="muted small" style={{ margin: "4px 0 0" }}>기본 인물 · 행성 운동 탐구 (수정할 수 없습니다)</p>
      </div>

      {personas.map((p) => (
        <div className="card" key={p.id}>
          <div className="row">
            <div>
              <h3>
                <Link href={`/teacher/personas/${p.id}`}>{p.name}</Link>
              </h3>
              <p className="muted small" style={{ margin: "4px 0 0" }}>
                {p.intro.slice(0, 80)}
                {p.intro.length > 80 ? "…" : ""} · 자료 {p.materials.length.toLocaleString()}자 · {formatKst(p.created_at)}
              </p>
            </div>
            <Link className="button ghost" href={`/teacher/personas/${p.id}`}>
              수정
            </Link>
          </div>
        </div>
      ))}
    </main>
  );
}
