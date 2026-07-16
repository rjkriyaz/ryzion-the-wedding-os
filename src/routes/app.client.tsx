import { createFileRoute } from "@tanstack/react-router";
import { ClientPortalPage } from "@/components/ryzion-app/client-portal";

export const Route = createFileRoute("/app/client")({
  head: () => ({ meta: [{ title: "Client Portal · Ryzion" }] }),
  component: ClientPortalPage,
});
