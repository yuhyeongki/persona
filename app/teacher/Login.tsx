import { usesAccounts } from "@/lib/teacher-auth";
import { TeacherLoginForm } from "./components";

export function TeacherLogin() {
  return <TeacherLoginForm accountMode={usesAccounts()} />;
}
