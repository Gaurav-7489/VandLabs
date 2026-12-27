"use client";

import "./globals.css";
import { Broken } from "@/components/lost/Broken";

/** The last resort, when even the frame around the pages has stopped working: a document of its own. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" style={{ background: "#0b0c0f", color: "#f3f5f8" }}>
      <head>
        <title>Something broke — VandLabs</title>
      </head>
      <body className="bg-ink text-fg">
        <Broken error={error} retry={retry} />
      </body>
    </html>
  );
}
