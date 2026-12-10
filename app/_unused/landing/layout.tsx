import { redirect } from "next/navigation"

export default function LandingPageLayout() {
  redirect("/auth/login/")
}
