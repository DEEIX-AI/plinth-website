// The lakeside scene continues the travel journal shown in the editor above.
export function ClosingLandscape() {
  return (
    <div className="closing-landscape" aria-hidden="true">
      <svg viewBox="0 0 1200 300" fill="currentColor">
        <defs>
          <path id="shore-pine" d="M0 0l-4 12 2-1-5 11 3-1-6 12 4-1-6 11 11-2v6h2v-6l11 2-6-11 4 1-6-12 3 1-5-11 2 1Z" />
          <g id="shore-grove">
            <use href="#shore-pine" transform="translate(0 12) scale(.64)" />
            <use href="#shore-pine" x="13" />
            <use href="#shore-pine" transform="translate(26 18) scale(.55)" />
            <use href="#shore-pine" transform="translate(36 9) scale(.78)" />
            <use href="#shore-pine" transform="translate(47 22) scale(.46)" />
          </g>
        </defs>
        <g className="closing-night" fill="var(--sky-light)">
          <path d="M181 85a29 29 0 1 0 29 39 33 33 0 0 1-29-39Z" />
          <path d="M260 103l2 7 6 2-6 2-2 7-2-7-6-2 6-2Zm769 34 2 6 5 2-5 1-2 6-2-6-5-1 5-2Z" />
          <circle cx="100" cy="103" r="1.7" />
          <circle cx="220" cy="130" r="1.4" />
          <circle cx="310" cy="151" r="1.5" />
          <circle cx="931" cy="161" r="1.5" />
          <circle cx="1110" cy="98" r="1.8" />
          <circle cx="1094" cy="125" r="1" />
        </g>
        <path className="closing-day" d="M147 140a37 37 0 1 1 67 30l-18-10-28-8Z" fill="var(--sky-light)" />
        <path className="closing-day" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
          d="M233 101q7-1 11 5 2-8 10-10m12 21q5-1 8 3 2-5 7-6m-21-29q4 0 7 3 1-4 5-5" />
        <path opacity=".12" d="M0 108l43 12 42 27 26-8 16-11 41 24 28 8 30 17 17-6 30 11 29 23 44 8 26 12 46 8 42 12H0Zm1200-14-41 11-52 37-43 11-32 19-48-22-28 20-20 5-34 23-42 6-28 20-68 13-40 8h476Z" />
        <path opacity=".19" d="M0 169l63 3 45-18 52 30 31 7 43 22 19-3 16 6 94 27H0Zm1200-29-62-6-36 18-40 8-52 31-19 6-31-7-59 35-68 18h367Z" />
        <path opacity=".26" d="M0 130q64 19 109 66l50 14 32 19 90 17H0Zm1200 48-42-18-37 19-46 30-61-2-28 15-75 24h289Z" />
        <path opacity=".1" d="M0 244h1200v56H0z" />
        <path opacity=".32" d="M0 180l45 12 26 23 60 16 31 14 67 7H0Zm1200-3-49 27-51 13-47 24-82 11h229Z" />
        <g opacity=".33" stroke="currentColor" strokeLinecap="round">
          <path d="M280 251h121m19 0h48m-96 8h39m118-6h62m90 1h69m-24 9h25m58-12h93m-48 9h72M273 277h84m45-7h20m65 14h63m108-9h50m103 3h60" />
        </g>
        <g fill="none" stroke="var(--sky-light)" strokeWidth="2" strokeLinecap="round">
          <path d="M188 256h50m-34 5h58m-21 5h40m-90 1h35m17 8h12" />
        </g>
        <g opacity=".72">
          <use href="#shore-grove" transform="translate(3 187) scale(1.25)" />
          <use href="#shore-grove" transform="translate(67 222) scale(.72)" />
          <use href="#shore-grove" transform="translate(104 239) scale(.53)" />
          <use href="#shore-grove" transform="translate(1193 172) scale(-1.55 1.55)" />
          <use href="#shore-grove" transform="translate(1118 211) scale(-1 1)" />
          <path d="M0 217q40 14 77 32l76 14 97 17L0 286Zm1200 4-76 19-70 24-123 14 269 7Z" />
        </g>
      </svg>
      <img src="/xi/read.webp" alt="" width="1024" height="1024" loading="lazy" />
      <svg viewBox="0 0 1200 300" fill="currentColor">
        <path d="M0 247q49 3 127 29t218 24H0ZM1200 249q-92-7-185 18t-213 33h398Z" />
        <use href="#shore-grove" transform="translate(15 194) scale(1.58)" />
        <use href="#shore-grove" transform="translate(91 245) scale(.85)" />
        <use href="#shore-grove" transform="translate(1187 217) scale(-1.1 1.1)" />
      </svg>
    </div>
  );
}
