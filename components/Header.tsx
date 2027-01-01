import Link from "next/link";
import { fullName, sections } from "@/content/portfolio";
import { JumpLink } from "./JumpLink";
import { Menu } from "./Menu";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.name}>
        {fullName}
      </Link>
      <nav aria-label="Main" className={styles.nav}>
        <ul>
          {sections.map(({ id, label }) => (
            <li key={id}><JumpLink href={`/#${id}`}>{label}</JumpLink></li>
          ))}
        </ul>
      </nav>
      <Menu />
    </header>
  );
}
