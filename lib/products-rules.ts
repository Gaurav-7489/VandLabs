/**
 * The risk rules of VandLabs Intelligence, as the product applies them to a sheet of promises and tasks
 * (rules.py there). Plain rules over records, no AI: the same sheet always gives the same findings, and
 * each one names the records it came from.
 */
export type Promise_ = { key: string; title: string; customer?: string; owner?: string; due?: string; status: "open" | "done" | "cancelled"; dependsOn: string[] };
export type Task = { key: string; title: string; owner?: string; due?: string; status: "todo" | "in_progress" | "blocked" | "done" | "cancelled" };
export type Finding = {
  rule: "overdue" | "blocked" | "unowned";
  severity: "high" | "medium";
  title: string;
  summary: string;
  step: string;
  /** keys of the records it rests on, the promise first */
  evidence: string[];
};

const closed = (s: string) => s === "done" || s === "cancelled";
const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;

export function findRisks(promises: Promise_[], tasks: Task[], today: string, dueSoonDays = 14): Finding[] {
  const byKey = new Map(tasks.map((t) => [t.key, t]));
  const out: Finding[] = [];
  for (const c of promises) {
    if (closed(c.status) || !c.due) continue;
    const left = day(c.due) - day(today);
    const near = left <= dueSoonDays;
    if (left < 0)
      out.push({
        rule: "overdue", severity: "high", evidence: [c.key], title: `Overdue commitment: ${c.title}`,
        summary: `Commitment '${c.title}' was due ${c.due} (${-left} day(s) ago) and is still '${c.status}'.`,
        step: `Confirm status with ${c.owner || "the responsible owner"} and agree a revised delivery date with ${c.customer || "the customer"}.`,
      });

    const blockers: { t: Task; why: string[] }[] = [];
    for (const key of c.dependsOn) {
      const t = byKey.get(key);
      if (!t || closed(t.status)) continue;
      const why: string[] = [];
      if (t.due && t.due < today) why.push(`overdue since ${t.due}`);
      if (t.status === "blocked") why.push("marked blocked");
      if (t.due && t.due > c.due) why.push(`due ${t.due}, after the commitment deadline`);
      if (why.length) blockers.push({ t, why });
    }
    if (blockers.length && near)
      out.push({
        rule: "blocked", severity: left <= 7 ? "high" : "medium", evidence: [c.key, ...blockers.map((b) => b.t.key)], title: `At risk: ${c.title}`,
        summary: `Commitment '${c.title}' is due ${c.due} (${left} day(s) from ${today}) but depends on: ${blockers.map((b) => `'${b.t.title}' (${b.why.join(", ")})`).join("; ")}.`,
        step: `Escalate '${blockers[0].t.title}' to ${blockers[0].t.owner || "an owner"} and decide whether to re-plan or renegotiate the commitment.`,
      });

    if (near && !c.owner)
      out.push({
        rule: "unowned", severity: "medium", evidence: [c.key], title: `No owner for: ${c.title}`,
        summary: `Commitment '${c.title}' is due ${c.due} and has no responsible owner recorded.`,
        step: "Assign an accountable owner.",
      });
  }
  return out;
}
