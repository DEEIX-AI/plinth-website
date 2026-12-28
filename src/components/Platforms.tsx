import { faApple } from "@fortawesome/free-brands-svg-icons/faApple";
import { faLinux } from "@fortawesome/free-brands-svg-icons/faLinux";
import { faWindows } from "@fortawesome/free-brands-svg-icons/faWindows";
import { sitePaths, type SiteLocale } from "@/lib/content";

// Font Awesome Free 6 brand icons, CC BY 4.0. https://fontawesome.com/license/free
const marks = { macos: faApple, windows: faWindows, linux: faLinux };
const names = { macos: "macOS", windows: "Windows", linux: "Linux" };
type Platform = keyof typeof marks;

export function PlatformLogo({ os }: { os: Platform }) {
  const [width, height, , , path] = marks[os].icon;
  return (
    <svg
      width="1em"
      height="1em"
      viewBox={`0 0 ${width} ${height}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={String(path)} />
    </svg>
  );
}

export function Platforms({ locale }: { locale: SiteLocale }) {
  return (
    <small className="platforms">
      {(Object.keys(marks) as Platform[]).map((os) => (
        <a key={os} href={sitePaths(locale).downloads + "#" + os}>
          <PlatformLogo os={os} />
          {names[os]}
        </a>
      ))}
    </small>
  );
}
