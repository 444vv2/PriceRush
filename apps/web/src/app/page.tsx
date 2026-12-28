import { redirect } from "next/navigation";

export default function HomePage() {
  // AuthGate there sends a guest on to /login.
  redirect("/dashboard");
}
