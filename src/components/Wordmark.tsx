import type { Dictionary } from "@/i18n/dictionaries";

type WordmarkProps = {
  dictionary: Dictionary;
  size?: "header" | "footer";
};

export function Wordmark({ dictionary, size = "header" }: WordmarkProps) {
  return (
    <a className={`wordmark wordmark-${size}`} href="#top">
      <span className="wordmark-lead">{dictionary.wordmark.lead}</span>
      <span className="wordmark-badge">{dictionary.wordmark.badge}</span>
    </a>
  );
}
