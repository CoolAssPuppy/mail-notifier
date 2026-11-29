// The one clock for the Mail Notifier launch clip. The picture (launch.mjs), the music
// (soundtrack.mjs) and reel's motion check all read this list, so a change here moves all
// three together. Times are seconds from the start of the video.
//
// The script is the approved one from the stylized cut (marketing/README.md), shown flat:
// Mail Notifier is a simple utility, so the UI is never tilted. Every shot is a "hold" for
// reel's motion check; the interface and the type are the motion.
//
// shots    what is on screen; `caption` is its line (*words* in the accent color, {name}
//          from brand.json); `events` are moments inside the shot, in seconds from its start
// hits     beats the music lands on
// stills   times for `reel build --stills` (3840x2160 PNGs for Twitter image posts)

const shots = [
  { id: "notify", start: 0, end: 3.4, move: "hold", caption: "Receive native macOS notifications whenever you get *new mail.*", events: { banner: 0.35 } },
  { id: "providers", start: 3.4, end: 6.8, move: "hold", caption: "Works with *Gmail* and *Outlook.*", events: { banner: 0.3, gmail: 0.55, outlook: 0.85 } },
  { id: "unlimited", start: 6.8, end: 10.0, move: "hold", caption: "*Unlimited* accounts.", events: { banner: 0.3, stack1: 0.75, stack2: 0.95 } },
  { id: "close", start: 10.0, end: 14.2, move: "hold", caption: "You don’t have to keep your mail client or browser *open.*", events: { exit: 0, envelope: 0.25, two: 1.35, three: 2.35, captionOut: 3.3, menubar: 3.45, fly: 3.7 } },
  { id: "checks", start: 14.2, end: 19.0, move: "hold", caption: "Checks Gmail and Outlook directly from your Mac. *No {name} server handles your email.*", long: true, events: { land: 0.05, open: 0.3, arrive: 2.0 } },
  { id: "end", start: 19.0, end: 23.0, move: "hold", kind: "end" },
];

const at = (id, event) => {
  const s = shots.find((x) => x.id === id);
  return Math.round((s.start + s.events[event]) * 1000) / 1000;
};

export default {
  duration: 23.0,
  bpm: 120,
  shots,
  at,
  hits: [
    { t: at("notify", "banner"), kind: "banner" },
    { t: 3.4, kind: "line" },
    { t: at("providers", "banner"), kind: "banner" },
    { t: at("providers", "gmail"), kind: "pop" },
    { t: at("providers", "outlook"), kind: "pop" },
    { t: 6.8, kind: "line" },
    { t: at("unlimited", "banner"), kind: "banner" },
    { t: at("unlimited", "stack1"), kind: "tap" },
    { t: at("unlimited", "stack2"), kind: "tap" },
    { t: at("close", "exit"), kind: "whoosh" },
    { t: at("close", "envelope"), kind: "pop" },
    { t: at("close", "two"), kind: "tick", note: 79 },
    { t: at("close", "three"), kind: "tick", note: 84 },
    { t: at("close", "fly"), kind: "whoosh" },
    { t: at("checks", "land"), kind: "tap" },
    { t: at("checks", "open"), kind: "open" },
    { t: at("checks", "arrive"), kind: "arrive" },
    { t: 19.0, kind: "line" },
    { t: 19.26, kind: "logo" },
  ],
  stills: [2.4, 5.8, 9.4, 13.0, 17.6, 22.4],
};
