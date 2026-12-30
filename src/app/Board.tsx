const shapes = [
  "M-34 7Q-34-12-8-20T32-10Q43 1 18 11T-17 20Q-32 19-34 7",
  "M-23-8Q-21-26 7-20Q28-14 25 6Q21 27 3 28T-23-8",
  "M-30 6Q-27-1-7-19Q13-38 21-4Q29 19 18 17T-20 21Q-38 19-30 6",
  "M-34 1Q-34-13-19-13L26-15Q39-13 34 1Q26 15 0 14T-34 1",
];
export default function Board({ focus }: { focus: number }) {
  const routes = [
    [5, 19, 30, 44, 55, 67],
    [4, 23, 36, 51, 62, 69],
    [3, 12, 22, 32, 41, 50, 59, 68],
    [5, 18, 39, 47, 58, 66],
  ];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 680 860"
      preserveAspectRatio="xMidYMid slice"
      width="100%"
      height="100%"
    >
      <defs>
        <linearGradient id="stone" x2="0.35" y2="1">
          <stop stopColor="#989994" />
          <stop offset=".34" stopColor="#595b56" />
          <stop offset="1" stopColor="#232421" />
        </linearGradient>
        <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
          <circle cx="25" cy="25" r="3" stroke="#42433e" fill="#080808" />
        </pattern>
        <filter id="grain">
          <feTurbulence
            baseFrequency=".7"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <g transform="translate(340 430) rotate(13) translate(-475 -575)">
        <rect width="980" height="1200" fill="#232520" />
        <rect width="980" height="1200" fill="url(#grid)" />
        {Array.from({ length: 108 }, (_, i) => {
          const lit = routes[focus].includes(i),
            x = 75 + (i % 9) * 100,
            y = 75 + Math.floor(i / 9) * 100;
          const shape = shapes[(i * i + Math.floor(i / 7)) % 4];
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              {lit && (
                <circle
                  r="43"
                  fill="#c0ff381f"
                  stroke="#c0ff38"
                  strokeWidth="4"
                  style={{ filter: "drop-shadow(0 0 9px #baff00)" }}
                />
              )}
              <g
                transform={`rotate(${((i * 53) % 150) - 75}) scale(${0.7 + ((i * 29) % 39) / 100})`}
              >
                <path d={shape} transform="translate(5 8)" fill="#080905" />
                <path
                  d={shape}
                  fill="url(#stone)"
                  stroke={lit ? "#b9cf86" : "#64655e"}
                />
                <circle r="5" fill="#10110d" stroke="#868781" />
                <circle r="2" fill="#54564d" />
              </g>
            </g>
          );
        })}
      </g>
      <rect
        width="100%"
        height="100%"
        filter="url(#grain)"
        opacity=".16"
        style={{ mixBlendMode: "overlay" }}
      />
    </svg>
  );
}
