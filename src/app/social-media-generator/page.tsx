import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SocialMediaTitleGenerator from "@/components/SocialMediaTitleGenerator";

// The view answers: what do I paste on YouTube, Facebook and Instagram for this auction?
export default function SocialMediaGeneratorPage() {
  return (
    <>
      <div className="tc-objectbar">
        <Link href="/" className="tc-btn" data-variant="icon" aria-label="Back to tools">
          <ArrowLeft aria-hidden="true" />
        </Link>
        <h1>Content generator</h1>
      </div>
      <div style={{ maxWidth: 1162 }}>
        <SocialMediaTitleGenerator />
      </div>
    </>
  );
}
