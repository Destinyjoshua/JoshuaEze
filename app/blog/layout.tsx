import type { Metadata } from "next";
import { socialImage } from "@/lib/social-image";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Frameworks and honest reflections on business strategy, African contexts, and building under real constraints.",
  alternates: {
    canonical: "https://www.joshuaeze.com/blog",
  },
  openGraph: {
    title: "Writing • Joshua Eze",
    description:
      "Frameworks and honest reflections on business strategy, African contexts, and building under real constraints.",
    url: "https://www.joshuaeze.com/blog",
    images: [socialImage],
  },
  twitter: {
    images: [socialImage],
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
