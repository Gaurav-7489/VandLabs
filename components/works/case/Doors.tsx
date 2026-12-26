import Image from "next/image";
import styles from "./NextProject.module.css";

/** Behind the door to Bhoomi Builders: the house. */
export function HouseDoor() {
  return <Image src="/images/work/bhoomi/house.webp" alt="" width={2000} height={1044} sizes="100vw" loading="lazy" className={styles.photo} />;
}

/** Behind the door to SimplYes: their green, and a few of their papers. */
export function PaperDoor() {
  return (
    <span className={styles.green}>
      <Image src="/images/work/simplyes-papers/certificate.webp" alt="" width={840} height={594} sizes="60vw" loading="lazy" />
      <Image src="/images/work/simplyes-papers/envelope.webp" alt="" width={720} height={463} sizes="50vw" loading="lazy" />
      <Image src="/images/work/simplyes-papers/checklist.webp" alt="" width={630} height={891} sizes="40vw" loading="lazy" />
      <Image src="/images/work/simplyes-papers/passport.webp" alt="" width={510} height={726} sizes="30vw" loading="lazy" />
    </span>
  );
}
