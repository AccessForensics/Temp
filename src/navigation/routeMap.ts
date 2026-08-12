import { RouteConfig } from './routeTypes';

export const routeMap: Record<string, RouteConfig> = {
  splash: {
    name: 'splash',
    title: '1. Splash Screen',
    purpose: 'Introductory landing screen for the application.',
    actions: 'Start / authenticate.',
    next: 'Sign In or Home depending on lock status'
  },
  valueIntro: {
    name: 'valueIntro',
    title: 'Value Intro',
    purpose: 'Explain why NoteBox exists before asking the user to create anything.',
    actions: 'Show me how it works -> Sample Box Demo',
    next: 'sampleBoxDemo or signIn'
  },
  sampleBoxDemo: {
    name: 'sampleBoxDemo',
    title: 'Sample Box Demo',
    purpose: 'Show what a Box does without making the user create one yet.',
    actions: 'Continue -> Sample Note Demo',
    next: 'sampleNoteDemo'
  },
  sampleNoteDemo: {
    name: 'sampleNoteDemo',
    title: 'Sample Note Demo',
    purpose: 'Show the original Note entering the Box.',
    actions: 'Add the update -> Screenshot Added Demo',
    next: 'sampleScreenshotDemo'
  },
  sampleScreenshotDemo: {
    name: 'sampleScreenshotDemo',
    title: 'Sample Screenshot Demo',
    purpose: 'Show that screenshots become Receipts attached to the Note.',
    actions: 'Add receipt -> Reservation Receipt Demo',
    next: 'sampleReceiptDemo'
  },
  sampleReceiptDemo: {
    name: 'sampleReceiptDemo',
    title: 'Sample Receipt Demo',
    purpose: 'Show that receipts and confirmations can live with the Note too.',
    actions: 'Tag People -> People Tagged Demo',
    next: 'samplePeopleDemo'
  },
  samplePeopleDemo: {
    name: 'samplePeopleDemo',
    title: 'Sample People Demo',
    purpose: 'Show People tags without making it feel like a contact manager.',
    actions: 'Add more -> Add More Demo',
    next: 'sampleAddMoreDemo'
  },
  sampleAddMoreDemo: {
    name: 'sampleAddMoreDemo',
    title: 'Sample Add More Demo',
    purpose: 'Show that later updates can be added without changing the original Note.',
    actions: 'See the perspectives -> Perspective Payoff Demo',
    next: 'samplePerspectivePayoff'
  },
  samplePerspectivePayoff: {
    name: 'samplePerspectivePayoff',
    title: 'Sample Perspective Payoff',
    purpose: 'This is the key onboarding payoff showing all 3 perspectives together.',
    actions: 'Try with this sample Box, Create my own Box, or Sign in first.',
    next: 'signIn'
  },
  setupChoice: {
    name: 'setupChoice',
    title: 'Setup Choice',
    purpose: 'Let the user choose sample or real setup after authentication and eligibility.',
    actions: 'Choose try with sample or create my own Box.',
    next: 'createFirstBox or home'
  },
  signIn: {
    name: 'signIn',
    title: '2. Sign In',
    purpose: 'Authentication landing page.',
    actions: 'Apple ID log-in.',
    next: 'Gate A: Adult Eligibility'
  },
  adultEligibility: {
    name: 'adultEligibility',
    title: 'Gate A: Adult Eligibility',
    purpose: 'Mandatory adult content and privacy warning gate.',
    actions: 'Age check box confirmation.',
    next: 'Create First Box'
  },
  createFirstBox: {
    name: 'createFirstBox',
    title: '3. Create First Box',
    purpose: 'Create the first Box.',
    actions: 'Enter Box Name & display style select.',
    next: 'First Note Composer'
  },
  firstNoteComposer: {
    name: 'firstNoteComposer',
    title: '4. First Note Composer',
    purpose: 'Create original Note with drafted Receipts.',
    actions: 'Save note, attach receipts/people sheets.',
    next: 'Save Success & Perspective Intro'
  },
  saveSuccessPerspectiveIntro: {
    name: 'saveSuccessPerspectiveIntro',
    title: '7. Save Success & Intro',
    purpose: 'Confirm note creation and introduce generated perspectives.',
    actions: 'View generated perspectives or back to home.',
    next: 'Note Detail or Home'
  },
  noteDetail: {
    name: 'noteDetail',
    title: '8. Note Detail',
    purpose: 'View private note text, associated people, receipts and perspectives.',
    actions: 'View Aligned/Objective/Unfiltered tabs, trigger add more.',
    next: 'Home or Add More'
  },
  home: {
    name: 'home',
    title: 'Home',
    purpose: 'Emotional command center for Boxes, Search, Recent Notes, Add Note, Categories, and Profile.',
    actions: 'Select Box, Search, View Categories, View Profile, Add Note.',
    next: 'Box Detail, Search, Profile, Categories'
  },
  search: {
    name: 'search',
    title: '11. Search',
    purpose: 'Filter and find notes and boxes across the space.',
    actions: 'Type keyword queries, review results.',
    next: 'Note Detail or Box Detail'
  },
  categories: {
    name: 'categories',
    title: '12. Categories',
    purpose: 'Manage Box groups.',
    actions: 'Filter categories, navigate to a category.',
    next: 'Category Detail'
  },
  categoryDetail: {
    name: 'categoryDetail',
    title: '13. Category Detail',
    purpose: 'View all boxes and notes categorized under a specific topic.',
    actions: 'Navigate to Box, select note.',
    next: 'Box Detail or Note Detail'
  },
  boxDetail: {
    name: 'boxDetail',
    title: '14. Box Detail',
    purpose: 'Show continuity inside one Box.',
    actions: 'View Notes, add Note, search this Box, open Patterns preview.',
    next: 'First Note Composer or Patterns Preview'
  },
  upgrade: {
    name: 'upgrade',
    title: '17. Upgrade Screen',
    purpose: 'Explain paid value clearly and ethically.',
    actions: 'Upgrade account, restore purchases, close.',
    next: 'Home or Profile'
  },
  patternsPreview: {
    name: 'patternsPreview',
    title: '18. Patterns Preview',
    purpose: 'List recurring patterns found across Notes.',
    actions: 'View pattern breakdown, see supporting receipts.',
    next: 'Pattern Detail'
  },
  patternDetail: {
    name: 'patternDetail',
    title: '19. Pattern Detail',
    purpose: 'In-depth explanation of a specific identified pattern.',
    actions: 'Review supporting snippets, view related Notes, view through Perspective.',
    next: 'Patterns Preview'
  },
  profile: {
    name: 'profile',
    title: '20. Profile Screen',
    purpose: 'Plan, privacy, data, and app controls.',
    actions: 'Manage privacy/security, upgrade account, sign out.',
    next: 'Privacy and Security, Upgrade, Sign In'
  },
  privacySecurity: {
    name: 'privacySecurity',
    title: '21. Privacy and Security',
    purpose: 'Privacy lock, passcode, auto-lock, app switcher blur, and panic close controls.',
    actions: 'Toggle FaceID requirements, toggle Local passcode.',
    next: 'Profile'
  },
  privacyReturn: {
    name: 'privacyReturn',
    title: '22. Privacy Return Gate',
    purpose: 'Privacy return screen shown when the app is locked.',
    actions: 'Tap to reveal or return after privacy lock.',
    next: 'Home'
  },
  viewAllBoxes: {
    name: 'viewAllBoxes',
    title: '23. View All Boxes',
    purpose: 'Browse complete list of boxes with search filter.',
    actions: 'Navigate to Box Detail, add new Box.',
    next: 'Box Detail'
  },
  viewAllRecentNotes: {
    name: 'viewAllRecentNotes',
    title: '24. View All Recent Notes',
    purpose: 'Browse chronological history of all saved notes.',
    actions: 'Filter notes, navigate to Note Detail.',
    next: 'Note Detail'
  },
  createBox: {
    name: 'createBox',
    title: 'Create Box',
    purpose: 'Allows adding a new designated Box space.',
    actions: 'Define box name, select category and layout style.',
    next: 'Box Detail'
  },
  noteComposer: {
    name: 'noteComposer',
    title: 'Note Composer',
    purpose: 'Write notes and capture Receipts for a specific Box.',
    actions: 'Input text, add receipts or people, and trigger perspective creation.',
    next: 'Save Success'
  },
  peopleDirectory: {
    name: 'peopleDirectory',
    title: 'People Directory',
    purpose: 'View and manage all people contacts tracked across your boxes.',
    actions: 'Search people, navigate to details.',
    next: 'Person Detail'
  },
  personDetail: {
    name: 'personDetail',
    title: 'Person Detail',
    purpose: 'See all boxes and notes connected to a specific person.',
    actions: 'Examine common occurrences, read notes, browse mutual boxes.',
    next: 'peopleDirectory'
  }
};
