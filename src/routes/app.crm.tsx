import { createFileRoute } from "@tanstack/react-router";
import { CRMPage } from "@/components/ryzion-app/crm";

export const Route = createFileRoute("/app/crm")({
  head: () => ({
    meta: [
      { title: "CRM — Ryzion Studio" },
      {
        name: "description",
        content:
          "Pipeline kanban, lead list, AI-scored insights and split-view drawer for wedding studio CRM.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CRMPage,
});
