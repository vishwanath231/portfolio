import Link from "next/link";
import { fullName } from "@/content/portfolio";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.name}>
        {fullName}
      </Link>
      <nav aria-label="Main">
        <ul className={styles.nav}>
          <li><Link href="/#work">Work</Link></li>
          <li><Link href="/#about">About</Link></li>
          <li className={styles.optional}><Link href="/#capabilities">Capabilities</Link></li>
          <li className={styles.optional}><Link href="/#experience">Experience</Link></li>
          <li><Link href="/#contact">Contact</Link></li>
        </ul>
      </nav>
    </header>
  );
}
