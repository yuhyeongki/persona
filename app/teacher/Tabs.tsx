import Link from "next/link";

export default function TeacherTabs({ active }: { active: "activities" | "personas" }) {
  return (
    <nav className="tabs" aria-label="교사 메뉴">
      <Link href="/teacher" className={active === "activities" ? "on" : ""}>
        활동
      </Link>
      <Link href="/teacher/personas" className={active === "personas" ? "on" : ""}>
        인물
      </Link>
    </nav>
  );
}
