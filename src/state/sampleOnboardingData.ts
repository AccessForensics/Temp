type Box = any;
type Note = any;

export interface SampleReceipt {
  id: string;
  type: 'screenshot' | 'receipt';
  label: string;
  isSample: boolean;
  countsTowardLimits: boolean;
  syncToBackend: boolean;
  previewLines: string[];
}

export const sampleBox: Box = {
  id: "sample-birthday-dinner",
  name: "Birthday Dinner",
  category: "Personal",
  displayStyle: "initial",
  isSample: true,
  countsTowardLimits: false,
  syncToBackend: false,
  canDelete: true,
  sampleContentVersion: "v1"
};

export const sampleScreenshotReceipt: SampleReceipt = {
  id: "sample-screenshot-thread",
  type: "screenshot",
  label: "Text thread",
  isSample: true,
  countsTowardLimits: false,
  syncToBackend: false,
  previewLines: [
    "You: Can you confirm what time we are meeting Saturday?",
    "Maya: I’ll let you know tomorrow.",
    "You: Checking again before I book it.",
    "Maya: Why are you making this complicated?"
  ]
};

export const sampleReservationReceipt: SampleReceipt = {
  id: "sample-reservation-receipt",
  type: "receipt",
  label: "Reservation",
  isSample: true,
  countsTowardLimits: false,
  syncToBackend: false,
  previewLines: [
    "Reservation confirmed",
    "Saturday, 7:30 PM",
    "Deposit paid: $40"
  ]
};

export const sampleNote: Note = {
  id: "sample-note-birthday-dinner",
  boxId: "sample-birthday-dinner",
  text: "Maya said I was making the dinner complicated when I asked what time we were meeting. But I had already asked twice, booked the reservation, and paid the deposit.",
  people: ["Maya", "Jess"],
  receipts: ["sample-screenshot-thread", "sample-reservation-receipt"],
  addMoreBlocks: [
    {
      text: "Jess texted later that she also never got the final time.",
      timestamp: "Saturday, 6:45 PM",
      receipts: [],
      people: ["Jess"]
    }
  ],
  isSample: true,
  countsTowardLimits: false,
  syncToBackend: false,
  perspectives: {
    aligned: "You were not being difficult. You were trying to get basic information after already doing the organizing. It makes sense that Maya’s response bothered you, because the screenshot and receipt show you were carrying the logistics, not creating the problem.",
    objective: "A fair outside read is that Maya may have felt pressured or annoyed in the moment, especially if she did not realize you had already handled the reservation and deposit. But the saved context still matters: your question was practical, repeated because it had not been answered, and tied to an actual plan you were managing.",
    unfiltered: "No, this is not you “making it complicated.” This is you doing the invisible work, then getting blamed for asking for the information required to finish the work. The screenshot is the whole point, because without it, she gets to make you sound dramatic. With it, the context is sitting right there."
  },
  timestamp: "Saturday, 5:12 PM"
};

export const getSampleReceiptById = (id: string): SampleReceipt | undefined => {
  if (id === 'sample-screenshot-thread') return sampleScreenshotReceipt;
  if (id === 'sample-reservation-receipt') return sampleReservationReceipt;
  return undefined;
};
