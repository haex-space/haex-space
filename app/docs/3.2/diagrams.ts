// The data of the connection diagram: structure only, every visible word is in the translation files
// (specs/001-sync-diagrams/contracts/i18n-keys.md). Ids are the contract between this file, the
// translation keys and the picture file names.
import type { Diagram } from "../../lib/diagrams/model.ts";

export const connectDiagram: Diagram = {
  id: "connect",
  size: [950, 280],
  parts: [
    { id: "phone", role: "device", at: [24, 109] },
    { id: "nostr", role: "relay", at: [380, 24] },
    { id: "iroh", role: "relay", at: [380, 194] },
    { id: "desktop", role: "device", at: [736, 109] },
  ],
  connections: [
    { id: "announce", from: "phone", to: "nostr", kind: "presence", lane: -20, label: true },
    { id: "hear", from: "nostr", to: "desktop", kind: "presence", lane: -20, label: true },
    { id: "direct", from: "desktop", to: "phone", kind: "direct", lane: 0, label: true },
    { id: "toRelay", from: "desktop", to: "iroh", kind: "relay", lane: 20, label: false },
    { id: "fromRelay", from: "iroh", to: "phone", kind: "relay", lane: 20, label: true },
  ],
  steps: [
    { id: "announce", uses: ["announce"], both: false, failed: [] },
    { id: "hear", uses: ["hear"], both: false, failed: [] },
    { id: "connectDirect", uses: ["direct"], both: false, failed: [] },
    { id: "connectRelay", uses: ["toRelay", "fromRelay"], both: false, failed: [] },
    { id: "moveDirect", uses: ["direct"], both: false, failed: [] },
    { id: "blockedDirect", uses: [], both: false, failed: ["direct"] },
    { id: "proveDirect", uses: ["direct"], both: true, failed: [] },
    { id: "stayRelay", uses: ["toRelay", "fromRelay"], both: true, failed: [] },
  ],
  flows: [
    { id: "same", steps: ["announce", "hear", "connectDirect", "proveDirect"] },
    { id: "networks", steps: ["announce", "hear", "connectRelay", "moveDirect", "proveDirect"] },
    { id: "blocked", steps: ["announce", "hear", "connectRelay", "blockedDirect", "stayRelay"] },
  ],
};

/** Every diagram of this version by the key the component's `diagram` prop takes. */
export const diagrams: Record<string, Diagram> = { connect: connectDiagram };
