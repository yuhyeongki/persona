import { notFound } from "next/navigation";
import { db } from "@/lib/supabase";
import { isTeacher } from "@/lib/teacher-auth";
import { isUuid } from "@/lib/util";
import type { PersonaRow } from "@/lib/personas/custom";
import TeacherTabs from "../../Tabs";
import { TeacherLogin } from "../../Login";
import PersonaForm from "../PersonaForm";

export const dynamic = "force-dynamic";

export default async function EditPersonaPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isTeacher())) {
    return (
      <main className="wrap">
        <h1>교사 페이지</h1>
        <TeacherLogin />
      </main>
    );
  }
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { data } = await db().from("personas").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as PersonaRow;

  return (
    <main className="wrap">
      <TeacherTabs active="personas" />
      <h1>인물 수정</h1>
      <p className="muted">수정한 내용은 이 인물을 쓰는 진행 중인 대화에도 바로 적용됩니다.</p>
      <PersonaForm
        id={p.id}
        initial={{
          name: p.name,
          intro: p.intro,
          speakingStyle: p.speaking_style,
          knowledgeLimits: p.knowledge_limits,
          opening: p.opening,
          learningGoals: p.default_learning_goals,
          materials: p.materials,
          avatarIdle: p.avatar_idle,
          avatarSpeak: p.avatar_speak,
          avatarThink: p.avatar_think,
        }}
      />
    </main>
  );
}
