import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import ManageClient from "./ManageClient";

export const dynamic = "force-dynamic";

export default async function Manage() {
  if (!(await isAdmin())) redirect("/login");
  return <ManageClient />;
}
