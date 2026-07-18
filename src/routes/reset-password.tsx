import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/ryzion-app/login";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set New Password · Ryzion" }] }),
  component: () => <LoginPage initialMode="reset" />,
});
