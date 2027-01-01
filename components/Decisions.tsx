import type { Decision } from "@/content/portfolio";
import styles from "./Decisions.module.css";

/** The reasoning, one row each: the problem, what was chosen, and what that costs. */
export function Decisions({ decisions }: { decisions: Decision[] }) {
  return (
    <ol className={styles.decisions}>
      {decisions.map(({ title, challenge, decision, tradeoff }) => (
        <li key={title}>
          <h3>{title}</h3>
          <dl>
            <div><dt className="note">Challenge</dt><dd>{challenge}</dd></div>
            <div><dt className="note">Decision</dt><dd>{decision}</dd></div>
            <div><dt className="note">Trade-off</dt><dd>{tradeoff}</dd></div>
          </dl>
        </li>
      ))}
    </ol>
  );
}
