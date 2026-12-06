import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import LoginForm from "./LoginForm";

export default async function Login() {
  if (await isAdmin()) redirect("/manage");
  return <LoginForm />;
}
