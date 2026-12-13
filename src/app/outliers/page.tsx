import type { Metadata } from "next";
import { OutliersWorkspace } from "@/components/outliers/OutliersWorkspace";

export const metadata: Metadata = {
  title: "Niche Outlier Finder",
  description:
    "Discover high-performing YouTube outlier videos compared against channel median views, and test your thumbnail directly beside them.",
};

export default function OutliersPage() {
  return <OutliersWorkspace />;
}
