"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export type PersonaFormValues = {
  name: string;
  intro: string;
  speakingStyle: string;
  knowledgeLimits: string;
  opening: string;
  learningGoals: string;
  materials: string;
  avatarIdle: string;
  avatarSpeak: string;
  avatarThink: string;
};

const EMPTY: PersonaFormValues = {
  name: "",
  intro: "",
  speakingStyle: "",
  knowledgeLimits: "",
  opening: "",
  learningGoals: "",
  materials: "",
  avatarIdle: "",
  avatarSpeak: "",
  avatarThink: "",
};

const AVATAR_SLOTS: { key: "avatarIdle" | "avatarSpeak" | "avatarThink"; slot: string; label: string; hint: string }[] = [
  { key: "avatarIdle", slot: "idle", label: "기본 (입 다문 모습)", hint: "필수" },
  { key: "avatarSpeak", slot: "speak", label: "말하는 모습 (입 벌림)", hint: "선택" },
  { key: "avatarThink", slot: "think", label: "생각하는 모습", hint: "선택" },
];

const MAX_MATERIALS = 15000;

export default function PersonaForm({ id, initial }: { id?: string; initial?: PersonaFormValues }) {
  const router = useRouter();
  const [v, setV] = useState<PersonaFormValues>(initial ?? EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const set = (k: keyof PersonaFormValues) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((p) => ({ ...p, [k]: e.target.value }));

  async function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    setError("");
    let added = "";
    for (const f of files) {
      if (!/\.(txt|md|csv|json)$/i.test(f.name)) {
        setError(`'${f.name}'은 읽을 수 없는 형식입니다. txt, md, csv 파일이나 붙여 넣기를 사용해 주세요.`);
        continue;
      }
      const text = (await f.text()).trim();
      added += `${added ? "\n\n" : ""}## ${f.name}\n${text}`;
    }
    if (added) {
      setV((p) => ({ ...p, materials: (p.materials ? p.materials + "\n\n" : "") + added }));
      setNote("파일 내용을 자료 칸 끝에 붙였습니다. 저장 전에 확인해 주세요.");
    }
  }

  async function onAvatar(key: "avatarIdle" | "avatarSpeak" | "avatarThink", slot: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("slot", slot);
    const res = await fetch("/api/teacher/avatar", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "이미지를 올리지 못했습니다.");
      return;
    }
    setV((p) => ({ ...p, [key]: data.url }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(id ? `/api/teacher/persona/${id}` : "/api/teacher/persona", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "저장하지 못했습니다.");
      router.push("/teacher/personas");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장하지 못했습니다.");
      setLoading(false);
    }
  }

  async function onDelete() {
    if (!id || loading) return;
    if (!window.confirm("이 인물을 삭제할까요?")) return;
    setLoading(true);
    setError("");
    const res = await fetch(`/api/teacher/persona/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "삭제하지 못했습니다.");
      setLoading(false);
      return;
    }
    router.push("/teacher/personas");
    router.refresh();
  }

  return (
    <form className="card" onSubmit={onSubmit}>
      <label htmlFor="name">인물 이름</label>
      <input id="name" value={v.name} onChange={set("name")} maxLength={40} placeholder="예: 에드윈 허블" />

      <label htmlFor="intro">인물 소개 (누구이고, 지금 어떤 상황인지)</label>
      <textarea
        id="intro"
        rows={3}
        value={v.intro}
        onChange={set("intro")}
        maxLength={500}
        placeholder="예: 1920년대 미국 윌슨산 천문대에서 먼 은하까지의 거리를 재고 있는 천문학자입니다."
      />

      <label htmlFor="opening">처음 건넬 말 (학생이 입장하면 가장 먼저 보입니다)</label>
      <textarea id="opening" rows={2} value={v.opening} onChange={set("opening")} maxLength={300} />

      <label htmlFor="style">말투 (비워 두면 친근한 존댓말)</label>
      <input
        id="style"
        value={v.speakingStyle}
        onChange={set("speakingStyle")}
        maxLength={300}
        placeholder="예: 차분하고 신중한 관측자처럼, 근거를 먼저 말합니다."
      />

      <label htmlFor="limits">이 인물이 모르는 것 (선택)</label>
      <input
        id="limits"
        value={v.knowledgeLimits}
        onChange={set("knowledgeLimits")}
        maxLength={300}
        placeholder="예: 빅뱅 우주론, 현대의 우주망원경"
      />

      <label htmlFor="materials">
        자료 ({v.materials.length.toLocaleString()} / {MAX_MATERIALS.toLocaleString()}자)
      </label>
      <textarea
        id="materials"
        rows={10}
        value={v.materials}
        onChange={set("materials")}
        maxLength={MAX_MATERIALS}
        placeholder="인물이 근거로 삼을 교과서 내용, 관측 자료, 일화 등을 붙여 넣으세요. 인물은 이 자료 안에서만 단서를 줍니다."
      />
      <div style={{ marginTop: 8 }}>
        <input id="file" type="file" accept=".txt,.md,.csv,.json" multiple onChange={onFiles} style={{ display: "none" }} />
        <label htmlFor="file" className="button ghost" style={{ margin: 0 }}>
          파일에서 불러오기 (txt, md, csv)
        </label>
      </div>
      {note && <p className="muted small" style={{ marginTop: 8 }}>{note}</p>}
      <p className="muted small" style={{ marginTop: 8 }}>
        자료는 학생이 대화할 때마다 인물에게 함께 전달되고, 평가 때 개념 정확성을 판단하는 참고로도 쓰입니다. 자료가 길수록 응답이 느려지고 API 사용량이 늘어납니다.
      </p>

      <label>캐릭터 이미지 (같은 크기·구도의 PNG/WebP/JPG, 1.5MB 이하)</label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
        {AVATAR_SLOTS.map((a) => (
          <div key={a.key} className="avatar-slot">
            <div className="avatar-preview">
              {v[a.key] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={v[a.key]} alt={a.label} />
              ) : (
                <span className="muted small">없음</span>
              )}
            </div>
            <div className="small">
              {a.label} <span className="muted">({a.hint})</span>
            </div>
            <input id={`av-${a.slot}`} type="file" accept="image/png,image/webp,image/jpeg" onChange={(e) => onAvatar(a.key, a.slot, e)} style={{ display: "none" }} />
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              <label htmlFor={`av-${a.slot}`} className="button ghost" style={{ margin: 0, height: 32, padding: "0 14px", fontSize: 14 }}>
                올리기
              </label>
              {v[a.key] && (
                <button type="button" className="ghost" style={{ height: 32, padding: "0 14px", fontSize: 14 }} onClick={() => setV((p) => ({ ...p, [a.key]: "" }))}>
                  지우기
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="muted small" style={{ marginTop: 8 }}>
        이미지를 올리지 않으면 기본 일러스트가 나옵니다. 말하는 동안 기본 ↔ 말하는 모습이 번갈아 보이고, 학생 질문을 기다리는 동안은 생각하는 모습이 보입니다.
      </p>

      <label htmlFor="goals">기본 학습 목표 (이 인물로 활동을 만들 때 채워집니다)</label>
      <textarea
        id="goals"
        rows={4}
        value={v.learningGoals}
        onChange={set("learningGoals")}
        maxLength={1500}
        placeholder="- 학생이 ...을 자기 말로 설명한다."
      />

      {error && <div className="error">{error}</div>}
      <div style={{ marginTop: 20, display: "flex", gap: 8, justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={loading || !v.name.trim()}>
            {loading ? "저장 중..." : id ? "저장하기" : "인물 만들기"}
          </button>
          <button type="button" className="ghost" onClick={() => router.push("/teacher/personas")} disabled={loading}>
            취소
          </button>
        </div>
        {id && (
          <button type="button" className="ghost" onClick={onDelete} disabled={loading}>
            삭제
          </button>
        )}
      </div>
    </form>
  );
}
