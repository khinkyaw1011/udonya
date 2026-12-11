import type { Metadata } from "next";
import OishiiDesignSystem from "@/components/oishii-design-system";

export const metadata: Metadata = {
  title: "おいしい うどん屋 | Design System",
  description: "Oishii Udon-ya brand foundations, tokens, and reusable UI components.",
};

export default function DesignSystemRoute() {
  return <OishiiDesignSystem />;
}
