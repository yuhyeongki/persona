import { isTeacher } from "@/lib/teacher-auth";
import TeacherTabs from "../../Tabs";
import { TeacherLogin } from "../../components";
import PersonaForm from "../PersonaForm";

export const dynamic = "force-dynamic";

export default async function NewPersonaPage() {
  if (!(await isTeacher())) {
    return (
      <main className="wrap">
        <h1>교사 페이지</h1>
        <TeacherLogin />
      </main>
    );
  }
  return (
    <main className="wrap">
      <TeacherTabs active="personas" />
      <h1>새 인물 만들기</h1>
      <p className="muted">아래 칸을 채우면 인물의 대화 지침이 자동으로 만들어집니다.</p>
      <PersonaForm />
    </main>
  );
}
