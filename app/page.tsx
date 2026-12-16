import { usesAccounts } from "@/lib/teacher-auth";
import Landing from "./Landing";

export default function Home() {
  return <Landing accountMode={usesAccounts()} />;
}
