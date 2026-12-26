// "Orqly" in Geist SemiBold, one outline per letter. Draw these again if APP_NAME changes.
const LETTERS = [
  "M228.6 459.6Q292.2 459.6 337.8 432.6Q383.4 405.6 407.7 356.1Q432 306.6 432 237.6Q432 168.6 407.7 118.5Q383.4 68.4 337.8 41.4Q292.2 14.4 228.6 14.4Q165.6 14.4 120 41.4Q74.4 68.4 50.1 118.5Q25.8 168.6 25.8 237.6Q25.8 306.6 50.1 356.1Q74.4 405.6 120 432.6Q165.6 459.6 228.6 459.6ZM228.6 391.8Q171.6 391.8 138.9 351.3Q106.2 310.8 106.2 237.6Q106.2 164.4 138.9 123.3Q171.6 82.2 228.6 82.2Q286.8 82.2 319.2 123.3Q351.6 164.4 351.6 237.6Q351.6 310.8 319.2 351.3Q286.8 391.8 228.6 391.8Z",
  "M487.8 450H564.6V265.2Q564.6 228.6 582.9 212.1Q601.2 195.6 637.8 195.6H667.8V129.6H638.4Q608.4 129.6 589.8 144.6Q571.2 159.6 561.6 192L559.8 129.6H487.8Z",
  "M1009.8 540V129.6H936L934.8 177.6Q921 150.6 895.8 136.5Q870.6 122.4 838.8 122.4Q793.2 122.4 762.9 144.9Q732.6 167.4 717.6 205.5Q702.6 243.6 702.6 289.8Q702.6 336 717.9 373.8Q733.2 411.6 763.5 434.4Q793.8 457.2 839.4 457.2Q870 457.2 894.9 443.7Q919.8 430.2 933 406.2V540ZM857.4 394.8Q822.6 394.8 802.5 366.9Q782.4 339 782.4 289.8Q782.4 240.6 802.5 212.7Q822.6 184.8 857.4 184.8Q892.2 184.8 912.6 211.2Q933 237.6 933 289.8Q933 342 912.9 368.4Q892.8 394.8 857.4 394.8Z",
  "M1158.6 450H1206V390.6H1182.6Q1158.6 390.6 1158.6 366.6V24H1081.8V374.4Q1081.8 414 1102.5 432Q1123.2 450 1158.6 450Z",
  "M1270.8 540H1325.4Q1360.2 540 1379.7 526.8Q1399.2 513.6 1410 483.6L1535.4 129.6H1455.6L1378.8 365.4L1298.4 129.6H1218.6L1333.2 437.4H1355.4L1346.4 459.6Q1342.2 471 1334.7 475.8Q1327.2 480.6 1311.6 480.6H1270.8Z",
];

/** The name as a line drawing. A signal runs through it letter by letter, like a run going from step to step. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="16 4 1530 546" aria-hidden className={className}>
      <defs>
        <linearGradient id="wordmark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgb(var(--foreground))" stopOpacity="0.14" />
          <stop offset="1" stopColor="rgb(var(--foreground))" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {LETTERS.map((d) => <path key={d} d={d} fill="url(#wordmark-fill)" stroke="rgb(var(--border-strong))" strokeWidth="2" />)}
      {LETTERS.map((d, i) => (
        <path
          key={d} d={d} pathLength="100" strokeDasharray="14 200" fill="none" stroke="rgb(var(--accent))" strokeWidth="5" strokeLinecap="round"
          className="animate-trace motion-reduce:hidden" style={{ animationDelay: `${i * 1.1}s`, animationFillMode: "backwards" }}
        />
      ))}
    </svg>
  );
}
