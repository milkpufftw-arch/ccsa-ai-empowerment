import { ArrowUpRight, Megaphone } from "lucide-react";
import { Link } from "react-router-dom";
import type { PublicAnnouncement } from "../data/public-contract.mjs";
import { useContent } from "../data/repository";
import PublicIntro from "./PublicIntro";
import styles from "./Announcements.module.css";
import publicStyles from "./PublicPages.module.css";

export function sortAnnouncementsByDate(announcements: readonly PublicAnnouncement[]) {
  return [...announcements].sort((a, b) => b.date.localeCompare(a.date));
}

export default function Announcements() {
  const { data, loading, error } = useContent();
  const announcements = sortAnnouncementsByDate(data?.announcements ?? []);

  return (
    <div className={publicStyles.page}>
      <PublicIntro
        label="計畫新鮮事"
        title="最新公告"
        description="從招募到共學，和我們一起跟上計畫的每一步。"
        icon={Megaphone}
        tone="orange"
      />
      <div className={`container section ${styles.feed}`}>
        {loading && <p role="status">公告載入中…</p>}
        {error && <p role="alert">公告暫時無法載入，請稍後重新整理。</p>}
        {!loading && !error && !announcements.length && <p>最新公告將陸續更新。</p>}
        {announcements.length > 0 && (
          <ul className={styles.list} role="list">
            {announcements.map((item) => (
              <li key={item.id}>
                <article className={styles.entry}>
                  <p className={styles.meta}>
                    <time dateTime={item.date}>{item.date}</time> ／ {item.category}
                  </p>
                  <h2>
                    <Link to={`/announcements/${item.id}`}>
                      {item.title} <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </h2>
                  <p className={styles.summary}>{item.summary}</p>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
