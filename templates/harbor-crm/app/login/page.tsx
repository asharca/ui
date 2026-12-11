import type { Metadata } from "next";
import { LoginView } from "@/features/login/login-view";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return <LoginView />;
}
