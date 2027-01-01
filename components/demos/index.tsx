import type { Project } from "@/content/portfolio";
import { Intake } from "./Intake";
import { Roster } from "./Roster";
import { System } from "./System";
import { Telemetry } from "./Telemetry";

const demos = { intake: Intake, roster: Roster, telemetry: Telemetry, system: System };

export function Demo({ name }: { name: Project["demo"] }) {
  const Component = demos[name];
  return <Component />;
}
