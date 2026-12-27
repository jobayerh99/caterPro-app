import type { ReactNode } from "react";

export interface SectionHeadingProps {
    eyebrow?: string;
    title: string;
    description?: string;
    align?: "left" | "center";
}

export interface DashboardNavItem {
    label: string;
    href: string;
}

export interface StatCardProps {
    label: string;
    value: ReactNode;
    hint?: string;
}
