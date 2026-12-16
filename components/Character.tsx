"use client";

import { useEffect, useState } from "react";

export type CharState = "idle" | "thinking" | "speaking";
export type Avatars = { idle?: string; speak?: string; think?: string };

/**
 * 대화 상대 캐릭터.
 * - 이미지가 있으면: 기본 / 말하는 모습 / 생각하는 모습을 상태에 맞춰 바꿔 보여 줍니다.
 * - 이미지가 없으면: 기본 일러스트(학자)가 눈을 깜빡이고, 말할 때 입을 움직입니다.
 */
export default function Character({ state, name, avatars }: { state: CharState; name: string; avatars?: Avatars }) {
  const [open, setOpen] = useState(false);

  // 말하는 동안 입 모양을 번갈아 바꿉니다.
  useEffect(() => {
    if (state !== "speaking") {
      setOpen(false);
      return;
    }
    const t = setInterval(() => setOpen((o) => !o), 150);
    return () => clearInterval(t);
  }, [state]);

  const hasImages = !!avatars?.idle;
  let src = avatars?.idle;
  if (state === "speaking" && open && avatars?.speak) src = avatars.speak;
  if (state === "thinking" && avatars?.think) src = avatars.think;

  return (
    <div className={`character ${state}`} role="img" aria-label={`${name}${state === "speaking" ? " (말하는 중)" : state === "thinking" ? " (생각하는 중)" : ""}`}>
      <div className="character-glow" />
      <div className="character-body">
        {hasImages ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" draggable={false} />
        ) : (
          <Scholar mouthOpen={open} thinking={state === "thinking"} />
        )}
      </div>
      {state === "thinking" && (
        <div className="dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      )}
      <div className="character-name">{name}</div>
    </div>
  );
}

/** 기본 일러스트: 수염과 모자의 옛 학자. */
function Scholar({ mouthOpen, thinking }: { mouthOpen: boolean; thinking: boolean }) {
  const eyeY = thinking ? 104 : 108;
  return (
    <svg viewBox="0 0 200 240" width="100%" height="100%" aria-hidden="true">
      {/* 어깨와 옷깃 */}
      <path d="M20 240 C24 190 60 176 100 176 C140 176 176 190 180 240 Z" fill="#2c2f4a" />
      <path d="M78 178 L100 214 L122 178 L112 174 L100 190 L88 174 Z" fill="#ededf3" />
      {/* 목 */}
      <rect x="86" y="150" width="28" height="30" rx="8" fill="#e8c3a0" />
      {/* 수염 */}
      <path d="M52 112 C48 160 78 188 100 188 C122 188 152 160 148 112 C140 134 124 140 100 140 C76 140 60 134 52 112 Z" fill="#6b4a2f" />
      {/* 얼굴 */}
      <ellipse cx="100" cy="106" rx="46" ry="52" fill="#f0cfae" />
      {/* 모자 */}
      <path d="M48 84 C50 44 78 28 100 28 C122 28 150 44 152 84 C136 70 64 70 48 84 Z" fill="#2c2f4a" />
      <rect x="44" y="80" width="112" height="9" rx="4.5" fill="#3b3f63" />
      {/* 눈썹 */}
      <path d="M68 96 Q78 90 88 95" stroke="#5a3e27" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M112 95 Q122 90 132 96" stroke="#5a3e27" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {/* 눈 (깜빡임) */}
      <g className="eyes" style={{ transformOrigin: "100px 108px" }}>
        <ellipse cx="78" cy={eyeY} rx="5.5" ry="6.5" fill="#23243a" />
        <ellipse cx="122" cy={eyeY} rx="5.5" ry="6.5" fill="#23243a" />
        <circle cx="80" cy={eyeY - 2} r="1.8" fill="#fff" />
        <circle cx="124" cy={eyeY - 2} r="1.8" fill="#fff" />
      </g>
      {/* 코 */}
      <path d="M100 112 Q95 126 102 128" stroke="#c99a76" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* 입 */}
      {mouthOpen ? (
        <ellipse cx="100" cy="146" rx="11" ry="7.5" fill="#4a2326" />
      ) : (
        <path d="M88 145 Q100 151 112 145" stroke="#4a2326" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}
