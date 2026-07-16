import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/ryzion-app/shell";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title: "Ryzion Studio — App Redesign Reference" },
      {
        name: "description",
        content:
          "Live redesign reference for the Ryzion studio workspace: sidebar, command palette, KPI bento, pipeline, activity, and tables.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AppShellRoute,
});

function AppShellRoute() {
  return <AppShell />;
}
