"use client";

import { Editor } from "@/components/screen/editor";
import { useShow } from "@/lib/screen/store";

// The view answers: what is on the screen, in what order, and for how long?
export default function ScreenDisplayPage() {
  const show = useShow();
  // the show is saved in the browser, so the server has nothing to draw yet
  return show ? <Editor show={show} /> : <span className="tc-skel tc-screen-view" role="status" aria-label="Loading the screen display" />;
}
