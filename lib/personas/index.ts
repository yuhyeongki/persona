import { KEPLER, type Persona } from "./kepler";
import { toPersona, type PersonaRow } from "./custom";
import { db } from "@/lib/supabase";
import { isUuid } from "@/lib/util";

// 코드에 들어 있는 기본 인물. 교사가 만든 인물은 personas 표에 저장됩니다.
export const BUILTIN: Record<string, Persona> = {
  [KEPLER.key]: KEPLER,
};

/** persona_key가 기본 인물이면 그대로, uuid면 DB에서 읽습니다. 찾지 못하면 케플러로 대신합니다. */
export async function getPersona(key: string): Promise<Persona> {
  if (BUILTIN[key]) return BUILTIN[key];
  if (isUuid(key)) {
    const { data } = await db().from("personas").select("*").eq("id", key).maybeSingle();
    if (data) return toPersona(data as PersonaRow);
  }
  return KEPLER;
}

export type { Persona };
