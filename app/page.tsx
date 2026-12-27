import { Suspense } from "react";
import { NotesApp } from "@/components/notes-app";

export default function Page() {
  // The view comes from the URL, which is only known in the browser
  return (
    <Suspense>
      <NotesApp />
    </Suspense>
  );
}
