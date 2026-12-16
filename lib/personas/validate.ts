import { MAX_MATERIALS } from "./custom";

export type PersonaInput = {
  name: string;
  intro: string;
  speaking_style: string;
  knowledge_limits: string;
  opening: string;
  default_learning_goals: string;
  materials: string;
};

const s = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/** 요청 본문을 검사해 저장할 값으로 바꿉니다. 문제가 있으면 안내 문구를 돌려줍니다. */
export function parsePersonaInput(body: unknown): { ok: true; value: PersonaInput } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const value: PersonaInput = {
    name: s(b.name, 40),
    intro: s(b.intro, 500),
    speaking_style: s(b.speakingStyle, 300),
    knowledge_limits: s(b.knowledgeLimits, 300),
    opening: s(b.opening, 300),
    default_learning_goals: s(b.learningGoals, 1500),
    materials: s(b.materials, MAX_MATERIALS),
  };
  if (!value.name) return { ok: false, error: "인물 이름을 입력해 주세요." };
  if (!value.intro) return { ok: false, error: "인물 소개(누구이고 어떤 상황인지)를 입력해 주세요." };
  if (!value.opening) return { ok: false, error: "학생이 입장하면 처음 보일 인물의 말을 입력해 주세요." };
  return { ok: true, value };
}
