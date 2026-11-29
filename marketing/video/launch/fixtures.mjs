// The mail the launch clip shows. Taken from Demo Mode (Source/Services/Providers/DemoProvider.swift),
// with every address moved to a reserved example domain (example.com, .org, .net) and real
// company senders left out. Change the clip's mail here, never in the rendered video.

export const CLOCK = { day: "Tue Nov 24", before: "9:41 AM", after: "9:42 AM" };

/** The native notification banners, in the order they land. */
export const BANNERS = [
  { id: "a", from: "Maya Okonkwo", subject: "Re: the Lisbon photos", body: "These came out so much better than the ones from last summer." },
  { id: "b", from: "Priya Raghunathan", subject: "Thursday's review, moved", body: "Pushing to 4pm so the Berlin folks can make it. Same link." },
  { id: "c", from: "Yuki Tanaka", subject: "Translation pass on the release notes", body: "Japanese and Korean are done. I have questions about the Klingon." },
];

/** The accounts in the popover, top to bottom. `rows` are shown when the card is open. */
export const ACCOUNTS = [
  {
    id: "personal",
    provider: "gmail",
    email: "you@example.com",
    unread: 2,
    open: true,
    rows: [
      { from: "Maya Okonkwo", subject: "Re: the Lisbon photos", time: "9:37 AM" },
      { from: "Yuki Tanaka", subject: "Translation pass on the release notes", time: "9:12 AM" },
    ],
  },
  { id: "work", provider: "outlook", email: "you@example.net", unread: 1 },
  { id: "studio", provider: "gmail", email: "studio@example.org", unread: 0 },
];

/** The message that arrives while the popover is open, at the top of the open card. */
export const ARRIVING = { from: "Ana Sofia Reis", subject: "Chaves novas", time: "9:42 AM" };
