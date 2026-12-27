"use client";

import { useEffect } from "react";
import { Broken } from "@/components/lost/Broken";

/** A page that has stopped working. The bar and the foot of the site stay. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return <Broken error={error} retry={retry} />;
}
