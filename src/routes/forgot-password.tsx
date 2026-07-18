import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/ryzion-app/login";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset Password · Ryzion" }] }),
  component: () => <LoginPage initialMode="forgot" />,
});
