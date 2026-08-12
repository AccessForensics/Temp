import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, '..');

let hasErrors = false;

// Forbidden exact strings in any production file (excluding this test script)
const FORBIDDEN_EXACT_STRINGS = [
  'URLSearchParams',
  'MOCK_STOREKIT_RECEIPT',
  'setIsPremium(true)',
  'user-prod',
  'current-user',
  'payment:',
  "currentScreen === 'payment'",
  'currentScreen === "payment"',
  "case 'payment'",
  'case "payment"',
  "id: 'payment'",
  'id: "payment"',
  'onNavigateToPayment',
  'cardNumber',
  'cvv',
  'Google Pay',
  'PayPal'
];

// Forbidden vocabulary anywhere in production-facing source (case-insensitive)
const FORBIDDEN_VOCABULARY = [
  'attachment',
  'attachments',
  'proof',
  'proofs',
  'proof snippets',
  'evidence',
  'relationship tracker',
  'private entry',
  'context block',
  'connections',
  'connection',
  'journal',
  'mood',
  'therapy',
  'vault',
  'Premium Feature Only',
  'Patterns & Analytics',
  'Observations',
  'Reflections',
  'Supporting excerpts',
  'receipt snippets'
];

// Disallowed record collections
const FORBIDDEN_COLLECTIONS = [
  'boxes', 'notes', 'people', 'receipts', 'addMores',
  'categories', 'storeCategories', 'displayBoxes', 'rawBoxNotes',
  'catBoxes', 'allPeople', 'allNotes', 'allBoxes', 'rawBoxes',
  'rawNotes', 'rawPeople', 'rawReceipts'
];

// Regex for forbidden array filter or find on these collections
// Matches "collection . filter" or "collection . find" with any whitespace (including newlines)
const buildForbiddenCollectionRegex = () => {
  const collectionGroup = FORBIDDEN_COLLECTIONS.join('|');
  return new RegExp(`\\b(${collectionGroup})\\s*\\.\\s*(filter|find)\\b`, 'i');
};

const BANNED_COLLECTION_METHOD_REGEX = buildForbiddenCollectionRegex();

function scanFile(filePath) {
  const relativePath = path.relative(ROOT_DIR, filePath);
  
  // Skip the test script itself to avoid false positives
  if (relativePath === 'scripts/run-tests.js') {
    return;
  }

  const content = fs.readFileSync(filePath, 'utf8');

  // Normalize content: replace all whitespace (newlines, tabs, multiple spaces) with a single space
  const normalizedContent = content.replace(/\s+/g, ' ');
  const normalizedContentLower = normalizedContent.toLowerCase();

  const isUIFile = 
    relativePath === 'src/App.tsx' ||
    relativePath.startsWith('src/screens/') ||
    relativePath.startsWith('src/components/') ||
    relativePath.startsWith('src/modals/') ||
    relativePath.startsWith('src/navigation/');

  // 1. Raw record collection filter/find in production UI files (checks normalized content)
  if (isUIFile) {
    const rawMatch = BANNED_COLLECTION_METHOD_REGEX.exec(normalizedContent);
    if (rawMatch) {
      console.error(
        `\x1b[31m[ERROR]\x1b[0m File "${relativePath}" contains forbidden raw array filtering/lookup: "${rawMatch[0]}"`
      );
      hasErrors = true;
    }
  }

  // 2. Exact forbidden strings (checks normalized content or original)
  for (const str of FORBIDDEN_EXACT_STRINGS) {
    if (content.includes(str) || normalizedContent.includes(str)) {
      console.error(
        `\x1b[31m[ERROR]\x1b[0m File "${relativePath}" contains forbidden exact string "${str}".`
      );
      hasErrors = true;
    }
  }

  // 3. Forbidden vocabulary (case-insensitive checks on normalized content)
  for (const term of FORBIDDEN_VOCABULARY) {
    const termLower = term.toLowerCase();
    if (normalizedContentLower.includes(termLower)) {
      console.error(
        `\x1b[31m[ERROR]\x1b[0m File "${relativePath}" contains forbidden vocabulary term "${term}".`
      );
      hasErrors = true;
    }
  }

  // Drift check: specific files must import/call resolveEntitlementAccess
  const REQUIRED_RESOLVER_FILES = [
    'src/screens/NoteComposer.tsx',
    'src/screens/PatternsPreview.tsx',
    'src/screens/Profile.tsx',
    'src/screens/Upgrade.tsx',
    'src/modals/PerspectiveExpandedModal.tsx'
  ];

  if (REQUIRED_RESOLVER_FILES.includes(relativePath)) {
    if (!content.includes('resolveEntitlementAccess')) {
      console.error(
        `\x1b[31m[ERROR]\x1b[0m File "${relativePath}" is required to import and call "resolveEntitlementAccess".`
      );
      hasErrors = true;
    }
  }

  // Reject direct entitlement reconstruction in unauthorized files
  const isAllowedDirectCheck =
    relativePath === 'src/domain/entitlementAccess.ts' ||
    relativePath.startsWith('src/bootstrap') ||
    relativePath === 'src/App.tsx' ||
    relativePath === 'src/screens/CreateBox.tsx';

  if (!isAllowedDirectCheck) {
    const directCheckRegex = /entitlementStatus\s*===\s*['"](available|backend_dependency|failed)['"]/g;
    if (directCheckRegex.test(content)) {
      console.error(
        `\x1b[31m[ERROR]\x1b[0m File "${relativePath}" contains forbidden direct entitlement status reconstruction check.`
      );
      hasErrors = true;
    }
  }

  if (relativePath === 'src/App.tsx') {
    const requiredPrototypeEntitlementMarkers = [
      'getInitialEntitlementState(',
      'getPrototypeEntitlement('
    ];

    for (
      const marker of
      requiredPrototypeEntitlementMarkers
    ) {
      if (!content.includes(marker)) {
        console.error(
          `\x1b[31m[ERROR]\x1b[0m App.tsx must use canonical prototype entitlement helper "${marker}".`
        );

        hasErrors = true;
      }
    }

    if (
      content.includes(
        'const [isPremium, setIsPremium]'
      )
    ) {
      console.error(
        '\x1b[31m[ERROR]\x1b[0m App.tsx must not restore mutable premium Boolean state.'
      );

      hasErrors = true;
    }
  }
}

function walkDir(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath);
    } else if (stat.isFile() && (file.endsWith('.ts') || file.endsWith('.tsx'))) {
      scanFile(fullPath);
    }
  }
}

console.log('--- STARTING ARCHITECTURAL PORTABILITY & CONCEPTUAL INTEGRITY TESTS ---');

const PATHS_TO_SCAN = [
  'src/App.tsx',
  'src/screens',
  'src/components',
  'src/modals',
  'src/navigation',
  'src/services',
  'src/shared',
  'src/state',
  'src/domain',
  'src/types.ts',
  'shared'
];

for (const p of PATHS_TO_SCAN) {
  const fullPath = path.join(ROOT_DIR, p);
  if (fs.existsSync(fullPath)) {
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath);
    } else if (stat.isFile()) {
      scanFile(fullPath);
    }
  }
}

if (hasErrors) {
  console.log('\n\x1b[31m[FAIL]\x1b[0m Portability, vocabulary, or route guard checks failed. See errors above.');
  process.exit(1);
} else {
  console.log('\n\x1b[32m[PASS]\x1b[0m All production screens and App.tsx satisfy NoteBox architectural standards!');
}

// ==========================================
// ENVIRONMENT HYGIENE CHECKS
// ==========================================

function performEnvironmentHygieneChecks() {
  const envPath = path.join(ROOT_DIR, '.env');
  const envExamplePath = path.join(ROOT_DIR, '.env.example');

  // 1. Fail if .env exists
  if (fs.existsSync(envPath)) {
    console.error('\x1b[31m[ERROR]\x1b[0m Environment Hygiene Check Failed: .env file must not exist in the migration handoff!');
    process.exit(1);
  }

  // 2. Fail if .env.example does not exist
  if (!fs.existsSync(envExamplePath)) {
    console.error('\x1b[31m[ERROR]\x1b[0m Environment Hygiene Check Failed: .env.example file must exist!');
    process.exit(1);
  }

  const envExampleContent = fs.readFileSync(envExamplePath, 'utf8');

  // 3. Fail if .env.example does not contain VITE_NOTEBOX_PROTOTYPE_MODE=false
  if (!envExampleContent.includes('VITE_NOTEBOX_PROTOTYPE_MODE=false')) {
    console.error('\x1b[31m[ERROR]\x1b[0m Environment Hygiene Check Failed: .env.example must default to VITE_NOTEBOX_PROTOTYPE_MODE=false!');
    process.exit(1);
  }

  // 4. Fail if .env.example does not contain VITE_NOTEBOX_API_BASE_URL=
  if (!envExampleContent.includes('VITE_NOTEBOX_API_BASE_URL=')) {
    console.error('\x1b[31m[ERROR]\x1b[0m Environment Hygiene Check Failed: .env.example must contain a placeholder for VITE_NOTEBOX_API_BASE_URL=!');
    process.exit(1);
  }

  console.log('[PASS] Environment Hygiene Checks satisfy clean default standards!');
}

performEnvironmentHygieneChecks();

// ==========================================
// STARTUP ENTITLEMENT CHECKS
// ==========================================

function performStartupEntitlementChecks() {
  const appPath = path.join(ROOT_DIR, 'src/App.tsx');
  if (!fs.existsSync(appPath)) {
    console.error('\x1b[31m[ERROR]\x1b[0m Startup Entitlement Check Failed: src/App.tsx does not exist!');
    process.exit(1);
  }

  const content = fs.readFileSync(appPath, 'utf8');

  // Find occurrences of useEffect that contain refreshEntitlements
  const useEffectRegex = /useEffect\s*\(\s*\(\s*\)\s*=>\s*\{([\s\S]*?)\},\s*\[\s*isAuthenticated\s*\]\s*\)/g;
  let match;
  let foundUnconditional = false;
  while ((match = useEffectRegex.exec(content)) !== null) {
    const body = match[1];
    if (body.includes('refreshEntitlements')) {
      if (!body.includes('isPrototypeMode')) {
        foundUnconditional = true;
      }
    }
  }

  if (foundUnconditional) {
    console.error('\x1b[31m[ERROR]\x1b[0m Startup Entitlement Check Failed: App.tsx calls refreshEntitlements() inside useEffect without an isPrototypeMode guard!');
    process.exit(1);
  }

  // App.tsx must not contain the string "Failed to fetch entitlements"
  if (content.includes("Failed to fetch entitlements")) {
    console.error('\x1b[31m[ERROR]\x1b[0m Startup Entitlement Check Failed: App.tsx must not contain the string "Failed to fetch entitlements"!');
    process.exit(1);
  }

  console.log('[PASS] Startup Entitlement Checks satisfy non-blocking default standards!');
}

performStartupEntitlementChecks();

// ==========================================
// HOSTILE ENVIRONMENT AND ISOLATION CHECKS
// ==========================================

function performHostileEnvironmentAndIsolationChecks() {
  const appPath = path.join(ROOT_DIR, 'src/App.tsx');
  const appContent = fs.readFileSync(appPath, 'utf8');

  // 1. Verify setPrototypeMode is never called or imported in App.tsx
  if (appContent.includes('setPrototypeMode')) {
    console.error('\x1b[31m[ERROR]\x1b[0m Hostile Environment Check Failed: App.tsx must not import or call setPrototypeMode!');
    process.exit(1);
  }

  // 2. Verify we never cast import.meta to any or use import.meta as any in the source code
  const srcDir = path.join(ROOT_DIR, 'src');
  function checkAnyCasting(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        checkAnyCasting(fullPath);
      } else if (stat.isFile() && (file.endsWith('.ts') || file.endsWith('.tsx'))) {
        const fileContent = fs.readFileSync(fullPath, 'utf8');
        if (fileContent.includes('import.meta as any') || fileContent.includes('(import.meta as any)')) {
          console.error(`\x1b[31m[ERROR]\x1b[0m Hostile Environment Check Failed: File "${file}" contains forbidden "(import.meta as any)" casting!`);
          process.exit(1);
        }
      }
    }
  }
  checkAnyCasting(srcDir);

  console.log('[PASS] Hostile Environment and Isolation Checks satisfy secure, production-safe boundaries!');
}

performHostileEnvironmentAndIsolationChecks();

// ==========================================
// HOSTILE ROUTE FIXTURES
// ==========================================

function normalizeBackendEndpoint(endpointText) {
  let endpoint = endpointText;
  if (endpoint.startsWith("'") && endpoint.endsWith("'")) {
    endpoint = endpoint.slice(1, -1);
  } else if (endpoint.startsWith('"') && endpoint.endsWith('"')) {
    endpoint = endpoint.slice(1, -1);
  } else if (endpoint.startsWith('`') && endpoint.endsWith('`')) {
    endpoint = endpoint.slice(1, -1);
  }
  if (endpoint.includes('?')) {
    endpoint = endpoint.split('?')[0];
  }
  endpoint = endpoint.replace(/\$\{[^}]+\}/g, ':id');
  endpoint = endpoint.replace(/^\//, '');
  if (!endpoint.startsWith('v1/')) {
    endpoint = 'v1/' + endpoint;
  }
  return '/' + endpoint;
}

function stripQuotes(str) {
  if (!str) return '';
  str = str.trim();
  if (str.startsWith("'") && str.endsWith("'")) {
    return str.slice(1, -1);
  }
  if (str.startsWith('"') && str.endsWith('"')) {
    return str.slice(1, -1);
  }
  if (str.startsWith('`') && str.endsWith('`')) {
    return str.slice(1, -1);
  }
  return str;
}

function splitTopLevelCommas(str) {
  const parts = [];
  let current = '';
  let parenCount = 0;
  let braceCount = 0;
  let bracketCount = 0;
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inTemplateLiteral = false;
  
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const prevChar = i > 0 ? str[i - 1] : '';
    
    if (char === "'" && prevChar !== '\\' && !inDoubleQuote && !inTemplateLiteral) {
      inSingleQuote = !inSingleQuote;
    } else if (char === '"' && prevChar !== '\\' && !inSingleQuote && !inTemplateLiteral) {
      inDoubleQuote = !inDoubleQuote;
    } else if (char === '`' && prevChar !== '\\' && !inSingleQuote && !inDoubleQuote) {
      inTemplateLiteral = !inTemplateLiteral;
    }
    
    if (!inSingleQuote && !inDoubleQuote && !inTemplateLiteral) {
      if (char === '(') parenCount++;
      else if (char === ')') parenCount--;
      else if (char === '{') braceCount++;
      else if (char === '}') braceCount--;
      else if (char === '[') bracketCount++;
      else if (char === ']') bracketCount--;
    }
    
    if (char === ',' && parenCount === 0 && braceCount === 0 && bracketCount === 0 && !inSingleQuote && !inDoubleQuote && !inTemplateLiteral) {
      parts.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts.map(p => p.trim());
}

function extractAllBackendRequestCalls(methodBody) {
  const cleanBody = methodBody
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map(line => line.replace(/\/\/.*$/, ''))
    .join('\n');

  const regex = /\bbackendRequest\s*(?:<[\s\S]*?>)?\s*\(/g;
  const calls = [];
  let match;
  while ((match = regex.exec(cleanBody)) !== null) {
    const startIdx = match.index;
    const openParenIdx = cleanBody.indexOf('(', startIdx);
    if (openParenIdx === -1) continue;

    let parenCount = 1;
    let scanIdx = openParenIdx + 1;
    while (parenCount > 0 && scanIdx < cleanBody.length) {
      const char = cleanBody[scanIdx];
      if (char === '(') {
        parenCount++;
      } else if (char === ')') {
        parenCount--;
      }
      scanIdx++;
    }

    if (parenCount === 0) {
      const argsString = cleanBody.slice(openParenIdx + 1, scanIdx - 1);
      const args = splitTopLevelCommas(argsString);
      if (args.length >= 2) {
        const rawEndpoint = args[0];
        const rawMethod = args[1];
        const endpoint = stripQuotes(rawEndpoint);
        const httpMethod = stripQuotes(rawMethod);
        calls.push({
          endpoint,
          normalizedRoute: normalizeBackendEndpoint(rawEndpoint),
          httpMethod
        });
      }
    }
  }
  return calls;
}

function extractBackendRequestCalls(methodBody) {
  const calls = extractAllBackendRequestCalls(methodBody);
  return calls[0] || null;
}

function assertWrongRouteFixtureFails() {
  const fakeMethodBody = `async signInWithApple(identityToken: string) {
if (!isPrototypeMode()) {
return backendRequest<AuthSessionResponse>('wrong/apple', 'POST', { token: identityToken });
}
}`;

  const fakeRegistryEntry = {
    "file": "src/services/apiAdapter.ts",
    "methodName": "signInWithApple",
    "httpMethod": "POST",
    "route": "/v1/auth/apple",
    "status": "implemented_backend_route",
    "notes": "fixture"
  };

  const call = extractBackendRequestCalls(fakeMethodBody);
  if (!call) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: No backendRequest call extracted from fakeMethodBody!');
    process.exit(1);
  }

  const actualRoute = call.normalizedRoute;
  const registryRoute = fakeRegistryEntry.route;

  if (actualRoute === registryRoute) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: Mismatch not detected!');
    process.exit(1);
  }

  console.log('[PASS] HOSTILE ROUTE FIXTURES: wrong actual route fails');
}

function assertWrongHttpMethodFixtureFails() {
  const fakeMethodBody = `async createBox(req: CreateBoxRequest) {
if (!isPrototypeMode()) {
return backendRequest<CreateBoxResponse>('boxes', 'GET', req);
}
}`;

  const fakeRegistryEntry = {
    "file": "src/services/apiAdapter.ts",
    "methodName": "createBox",
    "httpMethod": "POST",
    "route": "/v1/boxes",
    "status": "implemented_backend_route",
    "notes": "fixture"
  };

  const call = extractBackendRequestCalls(fakeMethodBody);
  if (!call) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: No backendRequest call extracted from fakeMethodBody!');
    process.exit(1);
  }

  const actualMethod = call.httpMethod;
  const registryMethod = fakeRegistryEntry.httpMethod;

  if (actualMethod === registryMethod) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: HTTP method mismatch not detected!');
    process.exit(1);
  }

  console.log('[PASS] HOSTILE ROUTE FIXTURES: wrong actual HTTP method fails');
}

function assertDynamicRouteNormalizationPasses() {
  const fakeMethodBody = `async deleteBox(id: string) {
if (!isPrototypeMode()) {
return backendRequest<void>(\`boxes/\${id}\`, 'DELETE');
}
}`;

  const fakeRegistryEntry = {
    "file": "src/services/apiAdapter.ts",
    "methodName": "deleteBox",
    "httpMethod": "DELETE",
    "route": "/v1/boxes/:id",
    "status": "implemented_backend_route",
    "notes": "fixture"
  };

  const call = extractBackendRequestCalls(fakeMethodBody);
  if (!call) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: No backendRequest call extracted from fakeMethodBody!');
    process.exit(1);
  }

  const actualMethod = call.httpMethod;
  const registryMethod = fakeRegistryEntry.httpMethod;
  const actualRoute = call.normalizedRoute;
  const registryRoute = fakeRegistryEntry.route;

  if (actualMethod !== registryMethod) {
    console.error(`\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: HTTP method mismatch: expected ${registryMethod}, got ${actualMethod}`);
    process.exit(1);
  }

  if (actualRoute !== registryRoute) {
    console.error(`\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: Route mismatch: expected ${registryRoute}, got ${actualRoute}`);
    process.exit(1);
  }

  console.log('[PASS] HOSTILE ROUTE FIXTURES: dynamic route normalization passes');
}

function assertQueryStringNormalizationPasses() {
  const fakeMethodBody = `async search(req: SearchRequest) {
if (!isPrototypeMode()) {
return backendRequest<SearchResponse>(
\`search?query=\${encodeURIComponent(req.query)}\`,
'GET'
);
}
}`;

  const fakeRegistryEntry = {
    "file": "src/services/apiAdapter.ts",
    "methodName": "search",
    "httpMethod": "GET",
    "route": "/v1/search",
    "status": "implemented_backend_route",
    "notes": "fixture"
  };

  const call = extractBackendRequestCalls(fakeMethodBody);
  if (!call) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: No backendRequest call extracted from fakeMethodBody!');
    process.exit(1);
  }

  const actualMethod = call.httpMethod;
  const registryMethod = fakeRegistryEntry.httpMethod;
  const actualRoute = call.normalizedRoute;
  const registryRoute = fakeRegistryEntry.route;

  if (actualMethod !== registryMethod) {
    console.error(`\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: HTTP method mismatch: expected ${registryMethod}, got ${actualMethod}`);
    process.exit(1);
  }

  if (actualRoute !== registryRoute) {
    console.error(`\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: Route mismatch: expected ${registryRoute}, got ${actualRoute}`);
    process.exit(1);
  }

  console.log('[PASS] HOSTILE ROUTE FIXTURES: query string normalization passes');
}

function extractApiAdapterDelegate(methodBody) {
  const cleanBody = methodBody
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*/g, '');
  const delegateRegex = /apiAdapter\.([a-zA-Z0-9_]+)\s*\(/;
  const match = delegateRegex.exec(cleanBody);
  if (match) {
    return {
      methodName: match[1]
    };
  }
  return null;
}

function extractAllApiAdapterDelegates(methodBody) {
  const cleanBody = methodBody
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map(line => line.replace(/\/\/.*$/, ''))
    .join('\n');

  const regex = /\bapiAdapter\.([a-zA-Z0-9_]+)\s*\(/g;
  const delegates = [];
  let match;
  while ((match = regex.exec(cleanBody)) !== null) {
    delegates.push({
      methodName: match[1]
    });
  }
  return delegates;
}

function assertWrapperDelegateMismatchFails() {
  const fakeWrapperMethodBody = `async confirmReceipt(input: ConfirmReceiptRequest) {
return apiAdapter.confirmReceipt(input);
}`;

  const fakeWrapperRegistryEntry = {
    "file": "src/services/receiptService.ts",
    "methodName": "confirmReceipt",
    "httpMethod": "POST",
    "route": "/v1/receipts/upload-url",
    "status": "implemented_backend_route",
    "notes": "fixture"
  };

  const fakeApiAdapterRegistryEntry = {
    "file": "src/services/apiAdapter.ts",
    "methodName": "confirmReceipt",
    "httpMethod": "POST",
    "route": "/v1/receipts/confirm",
    "status": "implemented_backend_route",
    "notes": "fixture"
  };

  const delegate = extractApiAdapterDelegate(fakeWrapperMethodBody);
  if (!delegate) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: No apiAdapter delegate extracted from fakeWrapperMethodBody!');
    process.exit(1);
  }

  if (delegate.methodName !== 'confirmReceipt') {
    console.error(`\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: Extracted incorrect delegate method name. Expected confirmReceipt, got ${delegate.methodName}`);
    process.exit(1);
  }

  const routeMismatch = fakeWrapperRegistryEntry.route !== fakeApiAdapterRegistryEntry.route;
  const methodMismatch = fakeWrapperRegistryEntry.httpMethod !== fakeApiAdapterRegistryEntry.httpMethod;

  if (!routeMismatch && !methodMismatch) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: Wrapper delegate mismatch not detected!');
    process.exit(1);
  }

  console.log('[PASS] HOSTILE ROUTE FIXTURES: wrapper delegate mismatch fails');
}

function assertWrapperDelegateMatchPasses() {
  const fakeWrapperMethodBody = `async confirmReceipt(input: ConfirmReceiptRequest) {
return apiAdapter.confirmReceipt(input);
}`;

  const fakeWrapperRegistryEntry = {
    "file": "src/services/receiptService.ts",
    "methodName": "confirmReceipt",
    "httpMethod": "POST",
    "route": "/v1/receipts/confirm",
    "status": "implemented_backend_route",
    "notes": "fixture"
  };

  const fakeApiAdapterRegistryEntry = {
    "file": "src/services/apiAdapter.ts",
    "methodName": "confirmReceipt",
    "httpMethod": "POST",
    "route": "/v1/receipts/confirm",
    "status": "implemented_backend_route",
    "notes": "fixture"
  };

  const delegate = extractApiAdapterDelegate(fakeWrapperMethodBody);
  if (!delegate) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: No apiAdapter delegate extracted from fakeWrapperMethodBody!');
    process.exit(1);
  }

  if (delegate.methodName !== 'confirmReceipt') {
    console.error(`\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: Extracted incorrect delegate method name. Expected confirmReceipt, got ${delegate.methodName}`);
    process.exit(1);
  }

  const routeMatches = fakeWrapperRegistryEntry.route === fakeApiAdapterRegistryEntry.route;
  const methodMatches = fakeWrapperRegistryEntry.httpMethod === fakeApiAdapterRegistryEntry.httpMethod;

  if (!routeMatches) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: Wrapper delegate match failed: route mismatch!');
    process.exit(1);
  }

  if (!methodMatches) {
    console.error('\x1b[31m[ERROR]\x1b[0m HOSTILE ROUTE FIXTURES: Wrapper delegate match failed: HTTP method mismatch!');
    process.exit(1);
  }

  console.log('[PASS] HOSTILE ROUTE FIXTURES: wrapper delegate match passes');
}

function extractObjectMethodBody(sourceText, objectName, methodName) {
  const objRegex = new RegExp(`(?:export\\s+)?const\\s+${objectName}\\s*=\\s*\\{`);
  const objMatch = objRegex.exec(sourceText);
  if (!objMatch) return null;
  const objStartIndex = objMatch.index;

  const methodRegex = new RegExp(`\\b${methodName}\\s*\\(`);
  const searchSlice = sourceText.slice(objStartIndex);
  const methodMatch = methodRegex.exec(searchSlice);
  if (!methodMatch) return null;

  const methodIndex = objStartIndex + methodMatch.index;

  const sliceBefore = sourceText.slice(Math.max(objStartIndex, methodIndex - 30), methodIndex);
  const asyncMatch = /\basync\s+$/.exec(sliceBefore);
  let methodStartPos = methodIndex;
  if (asyncMatch) {
    methodStartPos = methodIndex - (sliceBefore.length - asyncMatch.index);
  }

  // Find the open paren of the method arguments
  const openParenIdx = sourceText.indexOf('(', methodIndex);
  if (openParenIdx === -1) return null;

  // Find the closing paren of the method arguments
  let parenCount = 1;
  let scanParenIdx = openParenIdx + 1;
  while (parenCount > 0 && scanParenIdx < sourceText.length) {
    const char = sourceText[scanParenIdx];
    if (char === '(') parenCount++;
    else if (char === ')') parenCount--;
    scanParenIdx++;
  }

  // From scanParenIdx, scan for the actual method body opening brace
  let angleCount = 0;
  let typeBraceCount = 0;
  let braceIndex = -1;
  for (let i = scanParenIdx; i < sourceText.length; i++) {
    const char = sourceText[i];
    if (char === '<') {
      angleCount++;
    } else if (char === '>') {
      angleCount--;
    } else if (char === '{') {
      if (angleCount > 0 || typeBraceCount > 0) {
        typeBraceCount++;
      } else {
        braceIndex = i;
        break;
      }
    } else if (char === '}') {
      typeBraceCount--;
    }
  }

  if (braceIndex === -1) return null;

  let braceCount = 1;
  let scanIndex = braceIndex + 1;
  while (braceCount > 0 && scanIndex < sourceText.length) {
    const char = sourceText[scanIndex];
    if (char === '{') {
      braceCount++;
    } else if (char === '}') {
      braceCount--;
    }
    scanIndex++;
  }

  if (braceCount > 0) return null;

  return sourceText.slice(methodStartPos, scanIndex);
}

function assertRealSignInWithAppleMatchesRegistry() {
  const registryPath = path.join(ROOT_DIR, 'scripts/frontend-service-registry.json');
  const registryContent = fs.readFileSync(registryPath, 'utf8');
  const registry = JSON.parse(registryContent);

  const matchedEntries = registry.filter(entry => entry.file === 'src/services/apiAdapter.ts' && entry.methodName === 'signInWithApple');
  if (matchedEntries.length === 0) {
    console.error('\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: No registry entry found for apiAdapter.signInWithApple!');
    process.exit(1);
  }
  if (matchedEntries.length > 1) {
    console.error('\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: Multiple registry entries found for apiAdapter.signInWithApple!');
    process.exit(1);
  }

  const registryEntry = matchedEntries[0];

  if (registryEntry.status !== 'implemented_backend_route') {
    console.error(`\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: Registry entry status is not implemented_backend_route: ${registryEntry.status}`);
    process.exit(1);
  }

  const apiAdapterPath = path.join(ROOT_DIR, 'src/services/apiAdapter.ts');
  const apiAdapterSource = fs.readFileSync(apiAdapterPath, 'utf8');
  const realMethodBody = extractObjectMethodBody(apiAdapterSource, 'apiAdapter', 'signInWithApple');
  if (!realMethodBody) {
    console.error('\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: Failed to extract method body for apiAdapter.signInWithApple!');
    process.exit(1);
  }

  const requestRegex = /backendRequest\s*(?:<\s*[^>]*\s*>\s*)?\(\s*['"`]([^'"`]+)['"`]\s*,\s*['"`]([^'"`]+)['"`]/g;
  const calls = [];
  let match;
  while ((match = requestRegex.exec(realMethodBody)) !== null) {
    calls.push({
      endpoint: match[1],
      normalizedRoute: normalizeBackendEndpoint(match[1]),
      httpMethod: match[2]
    });
  }

  if (calls.length === 0) {
    console.error('\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: No backendRequest call found in signInWithApple!');
    process.exit(1);
  }
  if (calls.length > 1) {
    console.error('\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: More than one production backendRequest call found in signInWithApple!');
    process.exit(1);
  }

  const call = calls[0];
  const actualMethod = call.httpMethod;
  const registryMethod = registryEntry.httpMethod;
  const actualRoute = call.normalizedRoute;
  const registryRoute = registryEntry.route;

  if (actualMethod !== registryMethod || actualRoute !== registryRoute) {
    console.error(`\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT mismatch for apiAdapter.signInWithApple:\nexpected ${registryMethod} ${registryRoute}\ngot ${actualMethod} ${actualRoute}`);
    process.exit(1);
  }

  console.log('[PASS] REAL SOURCE CONTRACT: apiAdapter.signInWithApple matches registry');
}

function assertAllImplementedApiAdapterMethodsMatchRegistry() {
  const registryPath = path.join(ROOT_DIR, 'scripts/frontend-service-registry.json');
  const registryContent = fs.readFileSync(registryPath, 'utf8');
  const registry = JSON.parse(registryContent);

  const manifestPath = path.join(ROOT_DIR, 'scripts/backend-route-manifest.json');
  const manifestContent = fs.readFileSync(manifestPath, 'utf8');
  const manifest = JSON.parse(manifestContent);

  const apiAdapterPath = path.join(ROOT_DIR, 'src/services/apiAdapter.ts');
  const apiAdapterSource = fs.readFileSync(apiAdapterPath, 'utf8');

  const selectedEntries = registry.filter(entry => 
    entry.file === 'src/services/apiAdapter.ts' && entry.status === 'implemented_backend_route'
  );

  if (selectedEntries.length !== 35) {
    console.error(`\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: Expected exactly 35 implemented apiAdapter methods, but found ${selectedEntries.length}!`);
    process.exit(1);
  }

  let checkedCount = 0;
  let routeMismatches = 0;
  let methodMismatches = 0;
  let manifestMismatches = 0;

  for (const registryEntry of selectedEntries) {
    const methodName = registryEntry.methodName;
    const realMethodBody = extractObjectMethodBody(apiAdapterSource, 'apiAdapter', methodName);
    if (!realMethodBody) {
      console.error(`\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: Failed to extract method body for apiAdapter.${methodName}`);
      process.exit(1);
    }

    const calls = extractAllBackendRequestCalls(realMethodBody);

    if (calls.length === 0) {
      console.error(`\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: no backendRequest call found for apiAdapter.${methodName}`);
      process.exit(1);
    }
    if (calls.length > 1) {
      console.error(`\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT: expected one backendRequest call for apiAdapter.${methodName}, found ${calls.length}`);
      process.exit(1);
    }

    const call = calls[0];
    const actualMethod = call.httpMethod;
    const registryMethod = registryEntry.httpMethod;
    const actualRoute = call.normalizedRoute;
    const registryRoute = registryEntry.route;

    if (actualMethod !== registryMethod || actualRoute !== registryRoute) {
      if (actualMethod !== registryMethod) {
        methodMismatches++;
      }
      if (actualRoute !== registryRoute) {
        routeMismatches++;
      }
      console.error(`\x1b[31m[ERROR]\x1b[0m REAL SOURCE CONTRACT mismatch for apiAdapter.${methodName}:\nexpected ${registryMethod} ${registryRoute}\ngot ${actualMethod} ${actualRoute}`);
      process.exit(1);
    }

    // Compare registryEntry.httpMethod and registryEntry.route against the backend route manifest.
    const manifestEntry = manifest.routes.find(r => r.method === registryMethod && r.path === registryRoute);
    if (!manifestEntry) {
      manifestMismatches++;
      console.error(`\x1b[31m[ERROR]\x1b[0m REGISTRY TO MANIFEST mismatch for apiAdapter.${methodName}:\n${registryMethod} ${registryRoute} is not present in backend-route-manifest.json`);
      process.exit(1);
    }

    checkedCount++;
  }

  console.log('[PASS] REAL SOURCE CONTRACT: all 35 implemented apiAdapter methods match registry and backend manifest');
  // Implemented apiAdapter methods checked: 35
  console.log(`Implemented apiAdapter methods checked: ${checkedCount}`);
  console.log(`Actual route mismatches: ${routeMismatches}`);
  console.log(`Actual HTTP method mismatches: ${methodMismatches}`);
  // Registry to manifest mismatches: 0
  console.log(`Registry to manifest mismatches: ${manifestMismatches}`);
}

function assertAllRealWrapperDelegatesMatchRegistry() {
  const registryPath = path.join(ROOT_DIR, 'scripts/frontend-service-registry.json');
  const registryContent = fs.readFileSync(registryPath, 'utf8');
  const registry = JSON.parse(registryContent);

  const nonApiAdapter = registry.filter(entry => entry.file !== 'src/services/apiAdapter.ts');

  const exclusions = [
    { file: 'src/services/receiptService.ts', methodName: 'uploadToSignedUrl' },
    { file: 'src/services/storeKitService.ts', methodName: 'purchasePlusAndGetReceipt' },
    { file: 'src/services/storeKitService.ts', methodName: 'restorePurchasesAndGetReceipt' }
  ];

  const selectedEntries = nonApiAdapter.filter(entry => 
    !exclusions.some(exc => exc.file === entry.file && exc.methodName === entry.methodName)
  );

  if (selectedEntries.length !== 37) {
    console.error(`\x1b[31m[ERROR]\x1b[0m REAL WRAPPER CONTRACT: Expected exactly 37 wrapper delegate methods, but found ${selectedEntries.length}!`);
    process.exit(1);
  }

  let checkedCount = 0;
  let extractionFailures = 0;
  let routeMismatches = 0;
  let methodMismatches = 0;
  let statusMismatches = 0;

  for (const registryEntry of selectedEntries) {
    const fileName = path.basename(registryEntry.file);
    const serviceObject = fileName.slice(0, -3); // remove .ts
    const wrapperMethod = registryEntry.methodName;

    const sourcePath = path.join(ROOT_DIR, registryEntry.file);
    const sourceText = fs.readFileSync(sourcePath, 'utf8');

    // Extract the method body
    const realMethodBody = extractObjectMethodBody(sourceText, serviceObject, wrapperMethod);
    if (!realMethodBody) {
      console.error(`\x1b[31m[ERROR]\x1b[0m REAL WRAPPER CONTRACT: Failed to extract method body for ${serviceObject}.${wrapperMethod}`);
      process.exit(1);
    }

    const delegates = extractAllApiAdapterDelegates(realMethodBody);

    if (delegates.length === 0) {
      extractionFailures++;
      console.error(`REAL WRAPPER CONTRACT: no apiAdapter delegate found for ${serviceObject}.${wrapperMethod}`);
      process.exit(1);
    }

    if (delegates.length > 1) {
      extractionFailures++;
      console.error(`REAL WRAPPER CONTRACT: expected one apiAdapter delegate for ${serviceObject}.${wrapperMethod}, found ${delegates.length}`);
      process.exit(1);
    }

    const delegatedMethod = delegates[0].methodName;

    // Find exactly one registry entry for apiAdapter with this methodName
    const adapterRegistryEntry = registry.find(r => r.file === 'src/services/apiAdapter.ts' && r.methodName === delegatedMethod);

    if (!adapterRegistryEntry) {
      console.error(`REAL WRAPPER CONTRACT: no apiAdapter registry entry found for delegated method ${delegatedMethod}`);
      process.exit(1);
    }

    const wrapperStatus = registryEntry.status;
    const adapterStatus = adapterRegistryEntry.status;
    const wrapperMethodHttp = registryEntry.httpMethod;
    const adapterMethodHttp = adapterRegistryEntry.httpMethod;
    const wrapperRoute = registryEntry.route;
    const adapterRoute = adapterRegistryEntry.route;

    if (wrapperStatus !== adapterStatus || wrapperMethodHttp !== adapterMethodHttp || wrapperRoute !== adapterRoute) {
      if (wrapperRoute !== adapterRoute) {
        routeMismatches++;
      }
      if (wrapperMethodHttp !== adapterMethodHttp) {
        methodMismatches++;
      }
      if (wrapperStatus !== adapterStatus) {
        statusMismatches++;
      }

      console.error(`REAL WRAPPER CONTRACT mismatch for ${serviceObject}.${wrapperMethod} -> apiAdapter.${delegatedMethod}:`);
      console.error(`wrapper: ${wrapperStatus} ${wrapperMethodHttp} ${wrapperRoute}`);
      console.error(`adapter: ${adapterStatus} ${adapterMethodHttp} ${adapterRoute}`);
      process.exit(1);
    }

    checkedCount++;
  }

  console.log('[PASS] REAL WRAPPER CONTRACT: all 37 apiAdapter delegates match registry');
  console.log(`Wrapper delegate methods checked: ${checkedCount}`);
  console.log(`Delegate extraction failures: ${extractionFailures}`);
  console.log(`Wrapper to adapter route mismatches: ${routeMismatches}`);
  console.log(`Wrapper to adapter HTTP method mismatches: ${methodMismatches}`);
  console.log(`Wrapper to adapter status mismatches: ${statusMismatches}`);
}

function assertReceiptUploadUrlDtoMatchesBackend() {
  const contractsPath = path.join(ROOT_DIR, 'src/shared/contracts.ts');
  const contractsText = fs.readFileSync(contractsPath, 'utf8');

  // Helper to extract interface body (handles flat structures)
  function extractInterfaceBody(sourceText, interfaceName) {
    const regex = new RegExp(`export\\s+interface\\s+${interfaceName}\\s*\\{([^}]*)\\}`);
    const match = regex.exec(sourceText);
    return match ? match[1] : null;
  }

  // Helper to get fields
  function getInterfaceFields(interfaceBody) {
    if (!interfaceBody) return [];
    const lines = interfaceBody.split('\n');
    const fields = [];
    for (const line of lines) {
      const clean = line.replace(/\/\/.*$/, '').trim();
      if (!clean) continue;
      const match = /^([a-zA-Z0-9_]+)\??\s*:/.exec(clean);
      if (match) {
        fields.push(match[1]);
      }
    }
    return fields;
  }

  // 1. RequestReceiptUploadUrlRequest exists
  const reqBody = extractInterfaceBody(contractsText, 'RequestReceiptUploadUrlRequest');
  if (!reqBody) {
    console.error('RECEIPT DTO CONTRACT: RequestReceiptUploadUrlRequest does not exist in contracts.ts');
    process.exit(1);
  }

  const reqFields = getInterfaceFields(reqBody);

  // 2. Its required fields are exactly noteId, contentType, sizeBytes
  const expectedReqFields = ['noteId', 'contentType', 'sizeBytes'];
  const hasAllReqFields = expectedReqFields.every(f => reqFields.includes(f)) && reqFields.length === expectedReqFields.length;
  if (!hasAllReqFields) {
    console.error(`RECEIPT DTO CONTRACT: RequestReceiptUploadUrlRequest fields are incorrect. Expected exactly noteId, contentType, sizeBytes. Found: ${reqFields.join(', ')}`);
    process.exit(1);
  }

  // 3. Its request interface does not contain title, receiptId, uploadUrl, storageKey
  const forbiddenReqFields = ['title', 'receiptId', 'uploadUrl', 'storageKey'];
  const foundForbiddenReq = forbiddenReqFields.filter(f => reqFields.includes(f));
  if (foundForbiddenReq.length > 0) {
    console.error(`RECEIPT DTO CONTRACT: RequestReceiptUploadUrlRequest contains forbidden fields: ${foundForbiddenReq.join(', ')}`);
    process.exit(1);
  }

  // 4. RequestReceiptUploadUrlResponse exists
  const respBody = extractInterfaceBody(contractsText, 'RequestReceiptUploadUrlResponse');
  if (!respBody) {
    console.error('RECEIPT DTO CONTRACT: RequestReceiptUploadUrlResponse does not exist in contracts.ts');
    process.exit(1);
  }

  const respFields = getInterfaceFields(respBody);

  // 5. Its required fields are exactly success, storageKey, uploadUrl, plan, quotaLimit, currentUsage
  const expectedRespFields = ['success', 'storageKey', 'uploadUrl', 'plan', 'quotaLimit', 'currentUsage'];
  const hasAllRespFields = expectedRespFields.every(f => respFields.includes(f)) && respFields.length === expectedRespFields.length;
  if (!hasAllRespFields) {
    console.error(`RECEIPT DTO CONTRACT: RequestReceiptUploadUrlResponse fields are incorrect. Expected exactly success, storageKey, uploadUrl, plan, quotaLimit, currentUsage. Found: ${respFields.join(', ')}`);
    process.exit(1);
  }

  // 6. Its response interface does not contain receiptId
  if (respFields.includes('receiptId')) {
    console.error('RECEIPT DTO CONTRACT: RequestReceiptUploadUrlResponse contains forbidden field receiptId');
    process.exit(1);
  }

  // 7. The real apiAdapter.requestUploadUrl method body is extracted
  const apiAdapterPath = path.join(ROOT_DIR, 'src/services/apiAdapter.ts');
  const apiAdapterText = fs.readFileSync(apiAdapterPath, 'utf8');
  const adapterBody = extractObjectMethodBody(apiAdapterText, 'apiAdapter', 'requestUploadUrl');
  if (!adapterBody) {
    console.error('RECEIPT DTO CONTRACT: Failed to extract apiAdapter.requestUploadUrl method body');
    process.exit(1);
  }

  const cleanAdapterBody = adapterBody
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map(line => line.replace(/\/\/.*$/, ''))
    .join('\n');

  // 8. It contains exactly one backendRequest call
  const backendRequestMatches = cleanAdapterBody.match(/\bbackendRequest\s*(?:<[^>]+>)?\s*\(/g) || [];
  if (backendRequestMatches.length !== 1) {
    console.error(`RECEIPT DTO CONTRACT: expected exactly 1 backendRequest call in apiAdapter.requestUploadUrl, found ${backendRequestMatches.length}`);
    process.exit(1);
  }

  // 9. The call is POST /v1/receipts/upload-url
  const backendRequestRegex = /\bbackendRequest\s*(?:<[^>]+>)?\s*\(\s*(['"`])(.*?)\1\s*,\s*(['"`])(.*?)\3\s*(?:,\s*(.*?))?\s*\)/s;
  const reqMatch = backendRequestRegex.exec(cleanAdapterBody);
  if (!reqMatch) {
    console.error('RECEIPT DTO CONTRACT: could not parse backendRequest arguments in apiAdapter.requestUploadUrl');
    process.exit(1);
  }

  let route = reqMatch[2];
  let httpMethod = reqMatch[4];
  let bodyArg = reqMatch[5] ? reqMatch[5].trim() : '';

  if (!route.startsWith('/')) {
    route = '/' + route;
  }
  if (!route.startsWith('/v1/')) {
    route = '/v1' + route;
  }

  if (httpMethod !== 'POST' || route !== '/v1/receipts/upload-url') {
    console.error(`RECEIPT DTO CONTRACT mismatch: expected POST /v1/receipts/upload-url, found ${httpMethod} ${route}`);
    process.exit(1);
  }

  // 10. The backendRequest body argument is the canonical req object
  if (bodyArg !== 'req') {
    console.error(`RECEIPT DTO CONTRACT mismatch: expected body argument to be 'req', found '${bodyArg}'`);
    process.exit(1);
  }

  // 11. The real receiptService.requestUploadUrl method delegates to: apiAdapter.requestUploadUrl(req)
  const receiptServicePath = path.join(ROOT_DIR, 'src/services/receiptService.ts');
  const receiptServiceText = fs.readFileSync(receiptServicePath, 'utf8');
  const receiptServiceBody = extractObjectMethodBody(receiptServiceText, 'receiptService', 'requestUploadUrl');
  if (!receiptServiceBody) {
    console.error('RECEIPT DTO CONTRACT: Failed to extract receiptService.requestUploadUrl method body');
    process.exit(1);
  }

  const cleanReceiptServiceBody = receiptServiceBody
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map(line => line.replace(/\/\/.*$/, ''))
    .join('\n');

  if (!cleanReceiptServiceBody.includes('apiAdapter.requestUploadUrl(req)')) {
    console.error('RECEIPT DTO CONTRACT: receiptService.requestUploadUrl does not delegate to apiAdapter.requestUploadUrl(req)');
    process.exit(1);
  }

  // 12. The prototype response includes storageKey
  if (!cleanAdapterBody.includes('storageKey')) {
    console.error('RECEIPT DTO CONTRACT: prototype response does not include storageKey');
    process.exit(1);
  }

  // 13. The prototype response does not include receiptId
  if (cleanAdapterBody.includes('receiptId')) {
    console.error('RECEIPT DTO CONTRACT: prototype response contains receiptId');
    process.exit(1);
  }

  console.log('[PASS] RECEIPT DTO CONTRACT: upload-url request and response match backend');
  console.log('Receipt upload request fields checked: 3');
  console.log('Receipt upload response fields checked: 6');
  console.log('Receipt upload forbidden fields found: 0');
}

function assertReceiptConfirmationDtoMatchesBackend() {
  const contractsPath = path.join(ROOT_DIR, 'src/shared/contracts.ts');
  const contractsText = fs.readFileSync(contractsPath, 'utf8');

  // Helper to extract interface body (handles flat structures)
  function extractInterfaceBody(sourceText, interfaceName) {
    const regex = new RegExp(`export\\s+interface\\s+${interfaceName}\\s*\\{([^}]*)\\}`);
    const match = regex.exec(sourceText);
    return match ? match[1] : null;
  }

  function parseInterfaceFields(interfaceBody) {
    if (!interfaceBody) return [];
    const lines = interfaceBody.split('\n');
    const fields = [];
    for (const line of lines) {
      const clean = line.replace(/\/\/.*$/, '').trim();
      if (!clean) continue;
      const match = /^([a-zA-Z0-9_]+)(\??)\s*:\s*([^;]+)/.exec(clean);
      if (match) {
        const name = match[1];
        const optional = match[2] === '?';
        let typeVal = match[3].trim();
        if (typeVal.endsWith(';')) {
          typeVal = typeVal.slice(0, -1).trim();
        }
        typeVal = typeVal.replace(/\s+/g, ' ');
        typeVal = typeVal.replace(/'/g, '"');
        fields.push({
          name,
          optional,
          type: typeVal
        });
      }
    }
    return fields;
  }

  function assertField(fields, name, expectedType, expectedOptional) {
    const f = fields.find(field => field.name === name);
    if (!f) {
      console.error(`RECEIPT DTO CONTRACT: Field ${name} does not exist`);
      process.exit(1);
    }
    if (f.optional !== expectedOptional) {
      console.error(`RECEIPT DTO CONTRACT: Field ${name} optional status is incorrect. Expected: ${expectedOptional}, found: ${f.optional}`);
      process.exit(1);
    }
    if (f.type !== expectedType) {
      console.error(`RECEIPT DTO CONTRACT: Field ${name} type is incorrect. Expected: ${expectedType}, found: ${f.type}`);
      process.exit(1);
    }
  }

  // 1. ConfirmReceiptRequest exists
  const reqBody = extractInterfaceBody(contractsText, 'ConfirmReceiptRequest');
  if (!reqBody) {
    console.error('RECEIPT DTO CONTRACT: ConfirmReceiptRequest does not exist in contracts.ts');
    process.exit(1);
  }

  const reqFields = parseInterfaceFields(reqBody);

  // 2. It has exactly five fields: noteId, storageKey, contentType, sizeBytes, sha256
  if (reqFields.length !== 5) {
    console.error(`RECEIPT DTO CONTRACT: ConfirmReceiptRequest has ${reqFields.length} fields instead of exactly 5.`);
    process.exit(1);
  }

  // 3. Every request field is required and type is correct
  assertField(reqFields, 'noteId', 'string', false);
  assertField(reqFields, 'storageKey', 'string', false);
  assertField(reqFields, 'contentType', 'string', false);
  assertField(reqFields, 'sizeBytes', 'number', false);
  assertField(reqFields, 'sha256', 'string', false);

  // 4. The request does not contain: uploadUrl, title, receiptId, uri, useInResponse
  const forbiddenReqFields = ['uploadUrl', 'title', 'receiptId', 'uri', 'useInResponse'];
  const foundForbiddenReq = forbiddenReqFields.filter(f => reqFields.some(rf => rf.name === f));
  if (foundForbiddenReq.length > 0) {
    console.error(`RECEIPT DTO CONTRACT: ConfirmReceiptRequest contains forbidden fields: ${foundForbiddenReq.join(', ')}`);
    process.exit(1);
  }

  // 5. ConfirmedReceiptRecord exists
  const recordBody = extractInterfaceBody(contractsText, 'ConfirmedReceiptRecord');
  if (!recordBody) {
    console.error('RECEIPT DTO CONTRACT: ConfirmedReceiptRecord does not exist in contracts.ts');
    process.exit(1);
  }

  const recordFields = parseInterfaceFields(recordBody);

  // 6. It has exactly nine fields
  if (recordFields.length !== 9) {
    console.error(`RECEIPT DTO CONTRACT: ConfirmedReceiptRecord has ${recordFields.length} fields instead of exactly 9.`);
    process.exit(1);
  }

  // 7. Every ConfirmedReceiptRecord field is required
  assertField(recordFields, 'id', 'string', false);
  assertField(recordFields, 'noteId', 'string', false);
  assertField(recordFields, 'userId', 'string', false);
  assertField(recordFields, 'storageKey', 'string', false);
  assertField(recordFields, 'contentType', 'string', false);
  assertField(recordFields, 'sha256', 'string', false);
  assertField(recordFields, 'sizeBytes', 'string', false);
  assertField(recordFields, 'scanStatus', '"pending" | "clean" | "rejected"', false);
  assertField(recordFields, 'createdAt', 'string', false);

  // 8. ConfirmReceiptResponse exists
  const respBody = extractInterfaceBody(contractsText, 'ConfirmReceiptResponse');
  if (!respBody) {
    console.error('RECEIPT DTO CONTRACT: ConfirmReceiptResponse does not exist in contracts.ts');
    process.exit(1);
  }

  const respFields = parseInterfaceFields(respBody);

  // 9. It has exactly three fields
  if (respFields.length !== 3) {
    console.error(`RECEIPT DTO CONTRACT: ConfirmReceiptResponse has ${respFields.length} fields instead of exactly 3.`);
    process.exit(1);
  }

  // 10. Every response field is required
  assertField(respFields, 'success', 'boolean', false);
  assertField(respFields, 'receipt', 'ConfirmedReceiptRecord', false);
  assertField(respFields, 'ocrProcessed', 'boolean', false);

  // Real method assertions:
  // 1. Extract the real apiAdapter.confirmReceipt method body.
  const apiAdapterPath = path.join(ROOT_DIR, 'src/services/apiAdapter.ts');
  const apiAdapterText = fs.readFileSync(apiAdapterPath, 'utf8');
  const adapterBody = extractObjectMethodBody(apiAdapterText, 'apiAdapter', 'confirmReceipt');
  if (!adapterBody) {
    console.error('RECEIPT DTO CONTRACT: Failed to extract apiAdapter.confirmReceipt method body');
    process.exit(1);
  }

  const cleanAdapterBody = adapterBody
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map(line => line.replace(/\/\/.*$/, ''))
    .join('\n');

  // 2. Verify it contains exactly one backendRequest call.
  const backendRequestMatches = cleanAdapterBody.match(/\bbackendRequest\s*(?:<[^>]+>)?\s*\(/g) || [];
  if (backendRequestMatches.length !== 1) {
    console.error(`RECEIPT DTO CONTRACT: expected exactly 1 backendRequest call in apiAdapter.confirmReceipt, found ${backendRequestMatches.length}`);
    process.exit(1);
  }

  // 3. Verify the actual call is: POST /v1/receipts/confirm
  const backendRequestRegex = /\bbackendRequest\s*(?:<[^>]+>)?\s*\(\s*(['"`])(.*?)\1\s*,\s*(['"`])(.*?)\3\s*(?:,\s*(.*?))?\s*\)/s;
  const reqMatch = backendRequestRegex.exec(cleanAdapterBody);
  if (!reqMatch) {
    console.error('RECEIPT DTO CONTRACT: could not parse backendRequest arguments in apiAdapter.confirmReceipt');
    process.exit(1);
  }

  let route = reqMatch[2];
  let httpMethod = reqMatch[4];
  let bodyArg = reqMatch[5] ? reqMatch[5].trim() : '';

  if (!route.startsWith('/')) {
    route = '/' + route;
  }
  if (!route.startsWith('/v1/')) {
    route = '/v1' + route;
  }

  if (httpMethod !== 'POST' || route !== '/v1/receipts/confirm') {
    console.error(`RECEIPT DTO CONTRACT mismatch: expected POST /v1/receipts/confirm, found ${httpMethod} ${route}`);
    process.exit(1);
  }

  // 4. Verify the backendRequest body argument is exactly: req
  if (bodyArg !== 'req') {
    console.error(`RECEIPT DTO CONTRACT mismatch: expected body argument to be 'req', found '${bodyArg}'`);
    process.exit(1);
  }

  // 5. Verify the adapter method accepts one canonical ConfirmReceiptRequest argument.
  const sigMatch = /confirmReceipt\s*\(\s*req\s*:\s*ConfirmReceiptRequest\s*\)/.test(apiAdapterText);
  if (!sigMatch) {
    console.error("RECEIPT DTO CONTRACT: apiAdapter.confirmReceipt must accept exactly 'req: ConfirmReceiptRequest'");
    process.exit(1);
  }

  // 6. Verify no uploadUrl identifier appears inside the real confirmReceipt method.
  if (/\buploadUrl\b/.test(cleanAdapterBody)) {
    console.error("RECEIPT DTO CONTRACT: apiAdapter.confirmReceipt must not contain 'uploadUrl'");
    process.exit(1);
  }

  // 7. Verify no title identifier appears inside the real confirmReceipt method.
  if (/\btitle\b/.test(cleanAdapterBody)) {
    console.error("RECEIPT DTO CONTRACT: apiAdapter.confirmReceipt must not contain 'title'");
    process.exit(1);
  }

  // 8. Verify the prototype branch includes: success, receipt, ocrProcessed, storageKey, sha256, sizeBytes, scanStatus, createdAt
  const requiredProto = ['success', 'receipt', 'ocrProcessed', 'storageKey', 'sha256', 'sizeBytes', 'scanStatus', 'createdAt'];
  for (const field of requiredProto) {
    if (!cleanAdapterBody.includes(field)) {
      console.error(`RECEIPT DTO CONTRACT: prototype branch does not include required field '${field}'`);
      process.exit(1);
    }
  }

  // 9. Verify the prototype branch does not create the old product Receipt fields: title, type, hasExtractedText, useInResponse
  const forbiddenProto = ['title', 'type', 'hasExtractedText', 'useInResponse'];
  for (const field of forbiddenProto) {
    if (new RegExp('\\b' + field + '\\b').test(cleanAdapterBody)) {
      console.error(`RECEIPT DTO CONTRACT: prototype branch must not contain forbidden field '${field}'`);
      process.exit(1);
    }
  }

  // Required wrapper assertions:
  // 1. Extract the real receiptService.confirmReceipt method body.
  const receiptServicePath = path.join(ROOT_DIR, 'src/services/receiptService.ts');
  const receiptServiceText = fs.readFileSync(receiptServicePath, 'utf8');
  const receiptServiceBody = extractObjectMethodBody(receiptServiceText, 'receiptService', 'confirmReceipt');
  if (!receiptServiceBody) {
    console.error('RECEIPT DTO CONTRACT: Failed to extract receiptService.confirmReceipt method body');
    process.exit(1);
  }

  const cleanReceiptServiceBody = receiptServiceBody
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map(line => line.replace(/\/\/.*$/, ''))
    .join('\n');

  // 2. Verify it delegates exactly to: apiAdapter.confirmReceipt(req)
  if (!cleanReceiptServiceBody.includes('apiAdapter.confirmReceipt(req)')) {
    console.error('RECEIPT DTO CONTRACT: receiptService.confirmReceipt does not delegate exactly to apiAdapter.confirmReceipt(req)');
    process.exit(1);
  }

  // 3. Verify it does not call setStoreReceipts.
  if (/setStoreReceipts/.test(cleanReceiptServiceBody)) {
    console.error('RECEIPT DTO CONTRACT: receiptService.confirmReceipt must not call setStoreReceipts');
    process.exit(1);
  }

  // 4. Verify it does not call getReceipts.
  if (/getReceipts/.test(cleanReceiptServiceBody)) {
    console.error('RECEIPT DTO CONTRACT: receiptService.confirmReceipt must not call getReceipts');
    process.exit(1);
  }

  // 5. Verify it does not pass separate arguments.
  const confirmCalls = cleanReceiptServiceBody.match(/apiAdapter\.confirmReceipt\s*\(([^)]*)\)/);
  if (confirmCalls) {
    const args = confirmCalls[1].split(',').map(a => a.trim());
    if (args.length !== 1 || args[0] !== 'req') {
      console.error(`RECEIPT DTO CONTRACT: receiptService.confirmReceipt must only pass 'req', found arguments: ${confirmCalls[1]}`);
      process.exit(1);
    }
  }

  console.log('[PASS] RECEIPT DTO CONTRACT: confirm request and response match backend');
  console.log('Receipt confirmation request fields checked: 5');
  console.log('Confirmed backend receipt fields checked: 9');
  console.log('Receipt confirmation response fields checked: 3');
  console.log('Raw backend receipt store insertions found: 0');
}

function extractFunctionBody(sourceText, functionName) {
  const methodRegex = new RegExp(`\\b${functionName}\\s*\\(`);
  const match = methodRegex.exec(sourceText);
  if (!match) return null;

  const methodIndex = match.index;
  const sliceBefore = sourceText.slice(Math.max(0, methodIndex - 30), methodIndex);
  const asyncMatch = /\basync\s+$/.exec(sliceBefore);
  let methodStartPos = methodIndex;
  if (asyncMatch) {
    methodStartPos = methodIndex - (sliceBefore.length - asyncMatch.index);
  }

  const openParenIdx = sourceText.indexOf('(', methodIndex);
  if (openParenIdx === -1) return null;

  let parenCount = 1;
  let scanParenIdx = openParenIdx + 1;
  while (parenCount > 0 && scanParenIdx < sourceText.length) {
    const char = sourceText[scanParenIdx];
    if (char === '(') parenCount++;
    else if (char === ')') parenCount--;
    scanParenIdx++;
  }

  let angleCount = 0;
  let typeBraceCount = 0;
  let braceIndex = -1;
  for (let i = scanParenIdx; i < sourceText.length; i++) {
    const char = sourceText[i];
    if (char === '<') {
      angleCount++;
    } else if (char === '>') {
      angleCount--;
    } else if (char === '{') {
      if (angleCount > 0 || typeBraceCount > 0) {
        typeBraceCount++;
      } else {
        braceIndex = i;
        break;
      }
    } else if (char === '}') {
      typeBraceCount--;
    }
  }

  if (braceIndex === -1) return null;

  let braceCount = 1;
  let scanIndex = braceIndex + 1;
  while (braceCount > 0 && scanIndex < sourceText.length) {
    const char = sourceText[scanIndex];
    if (char === '{') {
      braceCount++;
    } else if (char === '}') {
      braceCount--;
    }
    scanIndex++;
  }

  if (braceCount > 0) return null;

  return sourceText.slice(methodStartPos, scanIndex);
}

function assertReceiptUploadOrchestrationIsCanonical() {
  const servicePath = path.join(ROOT_DIR, 'src/services/receiptService.ts');
  const text = fs.readFileSync(servicePath, 'utf8');

  // 1. computeBlobSha256 exists
  if (!text.includes('async function computeBlobSha256')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: computeBlobSha256 does not exist');
    process.exit(1);
  }

  // 2. It calls fileOrBlob.arrayBuffer()
  const computeBody = extractFunctionBody(text, 'computeBlobSha256');
  if (!computeBody || !computeBody.includes('.arrayBuffer()')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: computeBlobSha256 must call arrayBuffer()');
    process.exit(1);
  }

  // 3. It calls crypto.subtle.digest with SHA-256
  if (!computeBody.includes('crypto.subtle.digest') || !/SHA-256/i.test(computeBody)) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: computeBlobSha256 must call crypto.subtle.digest with SHA-256');
    process.exit(1);
  }

  // 4. It converts the digest to lowercase hexadecimal
  if (!computeBody.includes('toString(16)') || !computeBody.includes('toLowerCase()')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: computeBlobSha256 must convert digest to lowercase hexadecimal');
    process.exit(1);
  }

  // 5. uploadAndConfirmReceipt exists as a top-level exported function
  if (!text.includes('export async function uploadAndConfirmReceipt')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt top-level export does not exist');
    process.exit(1);
  }

  const orchBody = extractFunctionBody(text, 'uploadAndConfirmReceipt');
  if (!orchBody) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: Failed to extract uploadAndConfirmReceipt body');
    process.exit(1);
  }

  const cleanOrch = orchBody
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map(line => line.replace(/\/\/.*$/, ''))
    .join('\n');

  // 6. uploadAndConfirmReceipt accepts noteId: string and draft: ReceiptDraft
  const sigMatch = /export\s+async\s+function\s+uploadAndConfirmReceipt\s*\(\s*noteId\s*:\s*string\s*,\s*draft\s*:\s*ReceiptDraft\s*\)/.test(text);
  if (!sigMatch) {
    console.error("RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt must accept exactly 'noteId: string, draft: ReceiptDraft'");
    process.exit(1);
  }

  // 7. It requires draft.file
  if (!cleanOrch.includes('draft.file')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt must require draft.file');
    process.exit(1);
  }

  // 8. It uses draft.file.size for the backend sizeBytes value
  if (!cleanOrch.includes('sizeBytes: draft.file.size')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt must use draft.file.size for sizeBytes value');
    process.exit(1);
  }

  // 9. It compares draft.sizeBytes with draft.file.size
  if (!cleanOrch.includes('draft.sizeBytes !== draft.file.size') && !cleanOrch.includes('draft.sizeBytes === draft.file.size')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt must compare draft.sizeBytes with draft.file.size');
    process.exit(1);
  }

  // 10. It compares non-empty draft.file.type with draft.contentType
  if (!cleanOrch.includes('draft.file.type !== draft.contentType') && !cleanOrch.includes('draft.file.type === draft.contentType')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt must compare draft.file.type with draft.contentType');
    process.exit(1);
  }

  // 11. It calls the three operations in this exact source order
  const reqIdx = cleanOrch.indexOf('requestUploadUrl');
  const uploadIdx = cleanOrch.indexOf('uploadToSignedUrl');
  const confirmIdx = cleanOrch.indexOf('confirmReceipt');

  if (reqIdx === -1 || uploadIdx === -1 || confirmIdx === -1) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: must call requestUploadUrl, uploadToSignedUrl, and confirmReceipt');
    process.exit(1);
  }

  if (!(reqIdx < uploadIdx && uploadIdx < confirmIdx)) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: execution order is incorrect. Expected: requestUploadUrl -> uploadToSignedUrl -> confirmReceipt');
    process.exit(1);
  }

  // 12. It calls each operation exactly once
  const reqCount = (cleanOrch.match(/requestUploadUrl/g) || []).length;
  const uploadCount = (cleanOrch.match(/uploadToSignedUrl/g) || []).length;
  const confirmCount = (cleanOrch.match(/confirmReceipt/g) || []).length;

  if (reqCount !== 1 || uploadCount !== 1 || confirmCount !== 1) {
    console.error(`RECEIPT ORCHESTRATION CONTRACT: each operation must be called exactly once. Found: requestUploadUrl x${reqCount}, uploadToSignedUrl x${uploadCount}, confirmReceipt x${confirmCount}`);
    process.exit(1);
  }

  // 13. The upload URL request object contains exactly: noteId, contentType, sizeBytes
  const uploadUrlCallMatch = /requestUploadUrl\s*\(\s*\{([\s\S]*?)\}\s*\)/.exec(cleanOrch);
  if (!uploadUrlCallMatch) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: could not parse requestUploadUrl arguments');
    process.exit(1);
  }
  const uploadUrlArgLines = uploadUrlCallMatch[1].split(',').map(l => l.trim()).filter(Boolean);
  const uploadUrlKeys = uploadUrlArgLines.map(line => {
    const key = line.split(':')[0].trim();
    return key;
  });
  const expectedUploadUrlKeys = ['noteId', 'contentType', 'sizeBytes'];
  const hasExactlyUploadUrlKeys = expectedUploadUrlKeys.every(k => uploadUrlKeys.includes(k)) && uploadUrlKeys.length === expectedUploadUrlKeys.length;
  if (!hasExactlyUploadUrlKeys) {
    console.error(`RECEIPT ORCHESTRATION CONTRACT: requestUploadUrl arguments are incorrect. Expected exactly: ${expectedUploadUrlKeys.join(', ')}. Found: ${uploadUrlKeys.join(', ')}`);
    process.exit(1);
  }

  // 14. The signed URL upload uses uploadUrlResponse.data.uploadUrl and draft.file
  const uploadToSignedUrlCallMatch = /uploadToSignedUrl\s*\(([^)]+)\)/.exec(cleanOrch);
  if (!uploadToSignedUrlCallMatch) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: could not parse uploadToSignedUrl arguments');
    process.exit(1);
  }
  const uploadToSignedArgs = uploadToSignedUrlCallMatch[1].split(',').map(a => a.trim());
  if (uploadToSignedArgs.length !== 2) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadToSignedUrl must accept exactly 2 arguments');
    process.exit(1);
  }
  const isCorrectUrl = uploadToSignedArgs[0].includes('uploadUrlResponse.data.uploadUrl') || uploadToSignedArgs[0].includes('uploadUrlResponse?.data?.uploadUrl');
  const isCorrectFile = uploadToSignedArgs[1] === 'draft.file';
  if (!isCorrectUrl || !isCorrectFile) {
    console.error(`RECEIPT ORCHESTRATION CONTRACT: uploadToSignedUrl arguments are incorrect. Found: ${uploadToSignedArgs.join(', ')}`);
    process.exit(1);
  }

  // 15. The confirmation object contains exactly: noteId, storageKey, contentType, sizeBytes, sha256
  const confirmCallMatch = /confirmReceipt\s*\(\s*\{([\s\S]*?)\}\s*\)/.exec(cleanOrch);
  if (!confirmCallMatch) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: could not parse confirmReceipt arguments');
    process.exit(1);
  }
  const confirmArgLines = confirmCallMatch[1].split(',').map(l => l.trim()).filter(Boolean);
  const confirmKeys = confirmArgLines.map(line => {
    const key = line.split(':')[0].trim();
    return key;
  });
  const expectedConfirmKeys = ['noteId', 'storageKey', 'contentType', 'sizeBytes', 'sha256'];
  const hasExactlyConfirmKeys = expectedConfirmKeys.every(k => confirmKeys.includes(k)) && confirmKeys.length === expectedConfirmKeys.length;
  if (!hasExactlyConfirmKeys) {
    console.error(`RECEIPT ORCHESTRATION CONTRACT: confirmReceipt arguments are incorrect. Expected exactly: ${expectedConfirmKeys.join(', ')}. Found: ${confirmKeys.join(', ')}`);
    process.exit(1);
  }

  // 16. The confirmation storageKey comes from uploadUrlResponse.data.storageKey
  const storageLine = confirmArgLines.find(l => l.startsWith('storageKey'));
  if (!storageLine || (!storageLine.includes('uploadUrlResponse.data.storageKey') && !storageLine.includes('uploadUrlResponse?.data?.storageKey'))) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: storageKey must come from uploadUrlResponse.data.storageKey');
    process.exit(1);
  }

  // 17. The confirmation sizeBytes comes from draft.file.size
  const sizeLine = confirmArgLines.find(l => l.startsWith('sizeBytes'));
  if (!sizeLine || !sizeLine.includes('draft.file.size')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: sizeBytes must come from draft.file.size');
    process.exit(1);
  }

  // 18. The function does not use uploadUrl in the confirmation object
  if (confirmKeys.includes('uploadUrl')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: confirmReceipt must not contain uploadUrl');
    process.exit(1);
  }

  // 19. The function does not generate a local Receipt ID
  if (cleanOrch.includes('receipt-') || cleanOrch.includes('Math.random()')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt must not generate a local Receipt ID');
    process.exit(1);
  }

  // 20. The function does not call setStoreReceipts
  if (cleanOrch.includes('setStoreReceipts')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt must not call setStoreReceipts');
    process.exit(1);
  }

  // 21. The function does not call getReceipts
  if (cleanOrch.includes('getReceipts')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt must not call getReceipts');
    process.exit(1);
  }

  // 22. The function returns the result of confirmReceipt unchanged
  if (!/return\s+(?:await\s+)?(?:receiptService\.)?confirmReceipt/.test(cleanOrch)) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: uploadAndConfirmReceipt must return the result of confirmReceipt');
    process.exit(1);
  }

  // PART 6: Hostile orchestration fixtures:
  // 4. draft.sizeBytes sent instead of draft.file.size
  if (cleanOrch.includes('sizeBytes: draft.sizeBytes')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: draft.sizeBytes must not be sent instead of draft.file.size');
    process.exit(1);
  }
  // 5. draft.sha256 is trusted instead of hashing the actual Blob
  if (cleanOrch.includes('sha256: draft.sha256')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: draft.sha256 must not be trusted. SHA-256 must be calculated from the actual Blob');
    process.exit(1);
  }
  // 6. a different Blob is uploaded than the Blob that was hashed.
  const hasExactBlobHashed = /computeBlobSha256\s*\(\s*draft\.file\s*\)/.test(cleanOrch);
  if (!hasExactBlobHashed) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: computeBlobSha256 must be called with draft.file');
    process.exit(1);
  }
  // 7. confirmation executes inside a catch block after upload failure
  if (cleanOrch.includes('catch') && !cleanOrch.includes('throw')) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: confirmReceipt must not execute in a catch block that suppresses upload failures');
    process.exit(1);
  }
  // 10. SHA-256 is calculated from title, URI, or metadata instead of Blob bytes
  if (/computeBlobSha256\s*\(\s*draft\.(title|uri|contentType|localId)/.test(cleanOrch)) {
    console.error('RECEIPT ORCHESTRATION CONTRACT: SHA-256 must be calculated from Blob bytes, not metadata');
    process.exit(1);
  }

  console.log('[PASS] RECEIPT ORCHESTRATION: hash, authorize, upload, and confirm order is canonical');
  console.log('Receipt orchestration stages checked: 4');
  console.log('Receipt orchestration duplicate stages: 0');
  console.log('Receipt confirmation forbidden fields found: 0');
  console.log('Receipt orchestration store writes found: 0');
}

function assertReceiptListUsesBackendRecordModel() {
  const contractsPath =
    path.join(
      ROOT_DIR,
      'src/shared/contracts.ts'
    );

  const contractsText =
    fs.readFileSync(
      contractsPath,
      'utf8'
    );

  const hydratedRegex =
    /export\s+interface\s+HydratedReceiptRecord[\s\S]*?\{([\s\S]*?)\}/;

  const hydratedMatch =
    hydratedRegex.exec(
      contractsText
    );

  if (!hydratedMatch) {
    console.error(
      'RECEIPT LIST CONTRACT: HydratedReceiptRecord interface not found'
    );
    process.exit(1);
  }

  const hydratedBody =
    hydratedMatch[1];

  for (const field of [
    'receiptType: ReceiptType',
    'hasExtractedText: boolean',
    'useInResponse: boolean'
  ]) {
    if (
      !hydratedBody
        .replace(/\s+/g, '')
        .includes(
          field.replace(
            /\s+/g,
            ''
          )
        )
    ) {
      console.error(
        `RECEIPT LIST CONTRACT: HydratedReceiptRecord missing ${field}`
      );
      process.exit(1);
    }
  }

  const interfaceRegex =
    /export\s+interface\s+ListReceiptsResponse\s*\{([\s\S]*?)\}/;

  const listMatch =
    interfaceRegex.exec(
      contractsText
    );

  if (!listMatch) {
    console.error(
      'RECEIPT LIST CONTRACT: ListReceiptsResponse interface not found'
    );
    process.exit(1);
  }

  const fields =
    listMatch[1]
      .trim()
      .split('\n')
      .map(
        line => line.trim()
      )
      .filter(Boolean);

  if (
    fields.length !== 1 ||
    fields[0]
      .replace(/\s+/g, '') !==
      'receipts:HydratedReceiptRecord[];'
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: ListReceiptsResponse must contain exactly receipts: HydratedReceiptRecord[]'
    );
    process.exit(1);
  }

  if (
    !contractsText.includes(
      'export type ReceiptListRecord'
    )
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: ReceiptListRecord boundary type is missing'
    );
    process.exit(1);
  }

  const adapterPath =
    path.join(
      ROOT_DIR,
      'src/services/apiAdapter.ts'
    );

  const adapterText =
    fs.readFileSync(
      adapterPath,
      'utf8'
    );

  if (
    !adapterText.includes(
      'confirmedReceiptRecords: [] as HydratedReceiptRecord[]'
    )
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: prototype confirmed records must be hydrated'
    );
    process.exit(1);
  }

  const confirmReceiptBody =
    extractFunctionBody(
      adapterText,
      'confirmReceipt'
    );

  if (!confirmReceiptBody) {
    console.error(
      'RECEIPT LIST CONTRACT: confirmReceipt not found'
    );
    process.exit(1);
  }

  if (
    !confirmReceiptBody.includes(
      'hydrateReceiptRecord(confirmedReceipt)'
    )
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: confirmed prototype Receipts must be hydrated before storage'
    );
    process.exit(1);
  }

  const confirmPushes =
    (
      confirmReceiptBody.match(
        /mockBackendState\.confirmedReceiptRecords\.push/g
      ) ||
      []
    ).length;

  if (confirmPushes !== 1) {
    console.error(
      'RECEIPT LIST CONTRACT: confirmReceipt must push exactly once'
    );
    process.exit(1);
  }

  const listReceiptsBody =
    extractFunctionBody(
      adapterText,
      'listReceipts'
    );

  if (!listReceiptsBody) {
    console.error(
      'RECEIPT LIST CONTRACT: listReceipts not found'
    );
    process.exit(1);
  }

  if (
    !listReceiptsBody.includes(
      'Promise<APIResponseDTO<ListReceiptsResponse>>'
    )
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: listReceipts must return ListReceiptsResponse'
    );
    process.exit(1);
  }

  if (
    !listReceiptsBody.includes(
      'backendRequest<ReceiptListRecord[]>'
    )
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: production list must request ReceiptListRecord[]'
    );
    process.exit(1);
  }

  if (
    !listReceiptsBody.includes(
      'records.map(hydrateReceiptRecord)'
    )
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: production list must hydrate every record'
    );
    process.exit(1);
  }

  if (
    !listReceiptsBody.includes(
      'mockBackendState.confirmedReceiptRecords'
    )
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: prototype list must use confirmed hydrated records'
    );
    process.exit(1);
  }

  const hydrationPath =
    path.join(
      ROOT_DIR,
      'src/utils/receiptHydration.ts'
    );

  if (
    !fs.existsSync(
      hydrationPath
    )
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: receiptHydration.ts is missing'
    );
    process.exit(1);
  }

  const hydrationText =
    fs.readFileSync(
      hydrationPath,
      'utf8'
    );

  if (
    !hydrationText.includes(
      'record.useInResponse === true'
    )
  ) {
    console.error(
      'RECEIPT CONSENT: only explicit true may enable AI use'
    );
    process.exit(1);
  }

  if (
    hydrationText.includes(
      'useInResponse: true'
    ) ||
    hydrationText.includes(
      'useInResponse !== false'
    )
  ) {
    console.error(
      'RECEIPT CONSENT: missing consent must never resolve to true'
    );
    process.exit(1);
  }

  const servicePath =
    path.join(
      ROOT_DIR,
      'src/services/receiptService.ts'
    );

  const serviceText =
    fs.readFileSync(
      servicePath,
      'utf8'
    );

  const svcListReceiptsBody =
    extractFunctionBody(
      serviceText,
      'listReceipts'
    );

  if (
    !svcListReceiptsBody ||
    !svcListReceiptsBody.includes(
      'apiAdapter.listReceipts(noteId)'
    )
  ) {
    console.error(
      'RECEIPT LIST CONTRACT: receiptService must delegate listing to apiAdapter'
    );
    process.exit(1);
  }

  console.log(
    '[PASS] RECEIPT DTO CONTRACT: hydrated records preserve typed consent and OCR state'
  );
}

function assertNoteComposerUsesCanonicalReceiptDrafts() {
  const contractsPath = path.join(ROOT_DIR, 'src/shared/contracts.ts');
  const contractsText = fs.readFileSync(contractsPath, 'utf8');

  // 1. Shared ReceiptDraft exists
  if (!contractsText.includes('export interface ReceiptDraft')) {
    console.error('RECEIPT COMPOSER CONTRACT: Shared ReceiptDraft does not exist in contracts.ts');
    process.exit(1);
  }

  // 2. It has exactly six required fields
  const draftInterfaceRegex = /export\s+interface\s+ReceiptDraft\s*\{([\s\S]*?)\}/;
  const draftMatch = draftInterfaceRegex.exec(contractsText);
  if (!draftMatch) {
    console.error('RECEIPT COMPOSER CONTRACT: ReceiptDraft interface not found in contracts.ts');
    process.exit(1);
  }
  const draftBody = draftMatch[1].trim();
  const draftFields = draftBody.split('\n').map(l => l.trim()).filter(Boolean);
  if (draftFields.length !== 6) {
    console.error(`RECEIPT COMPOSER CONTRACT: ReceiptDraft must have exactly 6 fields, found ${draftFields.length}`);
    process.exit(1);
  }
  const requiredFields = [
    'draftId: string',
    'file: File | Blob',
    'title: string',
    'contentType: string',
    'sizeBytes: number',
    'useInResponse: boolean'
  ];
  for (const field of requiredFields) {
    const sanitizedField = field.replace(/\s+/g, '');
    const found = draftFields.some(f => f.replace(/\s+/g, '').startsWith(sanitizedField));
    if (!found) {
      console.error(`RECEIPT COMPOSER CONTRACT: ReceiptDraft missing required field: ${field}`);
      process.exit(1);
    }
  }

  // 3. ReceiptDraft contains none of the forbidden fields
  const forbiddenFields = [
    'id', 'receiptId', 'noteId', 'uri', 'storageKey', 'uploadUrl',
    'sha256', 'pendingSha256', 'scanStatus', 'createdAt'
  ];
  for (const f of forbiddenFields) {
    if (draftBody.includes(f + ':') || draftBody.includes(f + '?')) {
      console.error(`RECEIPT COMPOSER CONTRACT: ReceiptDraft contains forbidden field: ${f}`);
      process.exit(1);
    }
  }

  // 4. receiptService.ts imports ReceiptDraft from shared contracts
  const receiptServicePath = path.join(ROOT_DIR, 'src/services/receiptService.ts');
  const receiptServiceText = fs.readFileSync(receiptServicePath, 'utf8');
  if (!receiptServiceText.includes('ReceiptDraft') || !receiptServiceText.includes('../shared/contracts')) {
    console.error('RECEIPT COMPOSER CONTRACT: receiptService.ts must import ReceiptDraft from shared contracts');
    process.exit(1);
  }

  // 5. receiptService.ts does not declare its own ReceiptDraft interface
  if (receiptServiceText.includes('interface ReceiptDraft') || receiptServiceText.includes('type ReceiptDraft')) {
    console.error('RECEIPT COMPOSER CONTRACT: receiptService.ts must not declare its own ReceiptDraft');
    process.exit(1);
  }

  // 6. NoteComposer imports ReceiptDraft
  const composerPath = path.join(ROOT_DIR, 'src/screens/NoteComposer.tsx');
  const composerText = fs.readFileSync(composerPath, 'utf8');
  if (!composerText.includes('ReceiptDraft') || !composerText.includes('../shared/contracts')) {
    console.error('RECEIPT COMPOSER CONTRACT: NoteComposer.tsx must import ReceiptDraft');
    process.exit(1);
  }

  // 7. selectedReceipts is typed as ReceiptDraft[]
  if (!composerText.includes('useState<ReceiptDraft[]>')) {
    console.error('RECEIPT COMPOSER CONTRACT: selectedReceipts must be typed as ReceiptDraft[]');
    process.exit(1);
  }

  // 8. NoteComposer contains a real input with type="file"
  if (!composerText.includes('type="file"') && !composerText.includes("type='file'")) {
    console.error('RECEIPT COMPOSER CONTRACT: NoteComposer must contain a file input');
    process.exit(1);
  }

  // 9. The file-selection handler reads an actual File from the input event
  if (!composerText.includes('const file = e.target.files?.[0]') && !composerText.includes('e.target.files')) {
    console.error('RECEIPT COMPOSER CONTRACT: File-selection handler must read file from input event');
    process.exit(1);
  }

  // 10. The created draft uses: file, file.name, file.type, file.size
  if (!composerText.includes('file.name') || !composerText.includes('file.type') || !composerText.includes('file.size')) {
    console.error('RECEIPT COMPOSER CONTRACT: Created draft must use name, type, and size from file');
    process.exit(1);
  }

  // 12. The handler does not create another Blob
  const handlerBody = extractFunctionBody(composerText, 'handleReceiptFileSelected');
  if (!handlerBody) {
    console.error('RECEIPT COMPOSER CONTRACT: handleReceiptFileSelected handler not found');
    process.exit(1);
  }

  if (
    !handlerBody.includes(
      'useInResponse: false'
    )
  ) {
    console.error(
      'RECEIPT CONSENT: newly selected Receipt drafts must default to false'
    );
    process.exit(1);
  }

  if (
    handlerBody.includes(
      'useInResponse: true'
    )
  ) {
    console.error(
      'RECEIPT CONSENT: newly selected Receipt drafts must not default to true'
    );
    process.exit(1);
  }
  if (handlerBody.includes('new Blob')) {
    console.error('RECEIPT COMPOSER CONTRACT: Handler must not create another Blob');
    process.exit(1);
  }

  // 13. The handler does not call a Receipt service
  if (handlerBody.includes('receiptService') || handlerBody.includes('uploadAndConfirmReceipt')) {
    console.error('RECEIPT COMPOSER CONTRACT: Handler must not call a Receipt service');
    process.exit(1);
  }

  // 14. The handler does not calculate SHA-256
  if (handlerBody.includes('sha256') || handlerBody.includes('SHA-256') || handlerBody.includes('crypto.subtle')) {
    console.error('RECEIPT COMPOSER CONTRACT: Handler must not calculate SHA-256');
    process.exit(1);
  }

  // 15. The handler rejects empty files
  if (!handlerBody.includes('file.size === 0')) {
    console.error('RECEIPT COMPOSER CONTRACT: Handler must reject empty files');
    process.exit(1);
  }

  // 16. The handler rejects a missing MIME type
  if (!handlerBody.includes('!file.type')) {
    console.error('RECEIPT COMPOSER CONTRACT: Handler must reject missing MIME type');
    process.exit(1);
  }

  // 17. attachSampleReceipt no longer exists
  if (composerText.includes('attachSampleReceipt')) {
    console.error('RECEIPT COMPOSER CONTRACT: attachSampleReceipt must not exist');
    process.exit(1);
  }

  // 18. No hardcoded sample Receipt filenames remain
  const hardcodedFilenames = ['screenshot_chat.png', 'invoice_confirm.pdf', 'voice_memo.m4a'];
  for (const hf of hardcodedFilenames) {
    if (composerText.includes(hf)) {
      console.error(`RECEIPT COMPOSER CONTRACT: Hardcoded selected filename ${hf} must not exist`);
      process.exit(1);
    }
  }

  // 19. No local ID beginning only with receipt- is represented as a saved Receipt ID
  if (composerText.includes("'receipt-'") || composerText.includes('"receipt-"')) {
    if (!composerText.includes("'receipt-draft-'") && !composerText.includes('"receipt-draft-"')) {
      console.error('RECEIPT COMPOSER CONTRACT: Local IDs must use receipt-draft- prefix, not receipt-');
      process.exit(1);
    }
  }

  // 20. The onSave contract contains receiptDrafts: ReceiptDraft[]
  if (!composerText.includes('receiptDrafts: ReceiptDraft[]')) {
    console.error('RECEIPT COMPOSER CONTRACT: onSave contract must contain receiptDrafts: ReceiptDraft[]');
    process.exit(1);
  }

  // 21. The onSave contract does not contain receiptIds: string[] at top level
  const onSaveRegex = /onSave:\s*\(\s*noteData:\s*\{([\s\S]*?)addMores:/;
  const onSaveMatch = onSaveRegex.exec(composerText);
  if (!onSaveMatch) {
    console.error('RECEIPT COMPOSER CONTRACT: onSave contract not found or missing addMores');
    process.exit(1);
  }
  const onSaveTopLevel = onSaveMatch[1];
  if (onSaveTopLevel.includes('receiptIds:') || onSaveTopLevel.includes('receipts:')) {
    console.error('RECEIPT COMPOSER CONTRACT: NoteComposerProps onSave contract must not contain receiptIds or receipts at top level');
    process.exit(1);
  }

  // 22. handleSave passes receiptDrafts: selectedReceipts
  const handleSaveBody = extractFunctionBody(composerText, 'handleSave');
  if (!handleSaveBody) {
    console.error('RECEIPT COMPOSER CONTRACT: handleSave not found');
    process.exit(1);
  }
  if (!handleSaveBody.includes('receiptDrafts: selectedReceipts')) {
    console.error('RECEIPT COMPOSER CONTRACT: handleSave must pass receiptDrafts: selectedReceipts');
    process.exit(1);
  }

  // 23. handleSave does not map drafts into Receipt IDs
  if (handleSaveBody.includes('selectedReceipts.map')) {
    console.error('RECEIPT COMPOSER CONTRACT: handleSave must not map selectedReceipts into IDs');
    process.exit(1);
  }

  // 24. NoteComposer does not call uploadAndConfirmReceipt
  if (composerText.includes('uploadAndConfirmReceipt')) {
    console.error('RECEIPT COMPOSER CONTRACT: NoteComposer must not call uploadAndConfirmReceipt');
    process.exit(1);
  }

  // 25. NoteComposer does not call receiptService
  if (composerText.includes('receiptService')) {
    console.error('RECEIPT COMPOSER CONTRACT: NoteComposer must not call receiptService');
    process.exit(1);
  }

  console.log('[PASS] RECEIPT COMPOSER CONTRACT: real files remain unsaved Receipt drafts');
  console.log('ReceiptDraft fields checked: 6');
  console.log('Fake composer Receipt IDs found: 0');
  console.log('Hardcoded selected Receipt filenames found: 0');
  console.log('Composer upload calls found: 0');
}

function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^:]|^)\/\/.*$/gm, '$1');
}

function getIfCondition(text, ifIndex) {
  const startParen = text.indexOf('(', ifIndex);
  if (startParen === -1) return null;
  let open = 1;
  let cond = '';
  let i = startParen + 1;
  while (i < text.length && open > 0) {
    if (text[i] === '(') open++;
    else if (text[i] === ')') open--;
    if (open === 0) break;
    cond += text[i];
    i++;
  }
  return { condition: cond, endIndex: i };
}

function validateReceiptSaveFlowSource(appText, composerText) {
  // 1. App imports useRef and uploadAndConfirmReceipt
  if (!appText.includes('useRef') || !appText.includes('uploadAndConfirmReceipt')) {
    throw new Error('RECEIPT SAVE FLOW: App.tsx must import useRef and uploadAndConfirmReceipt');
  }

  // 2. App does not call these individual Receipt operations
  const forbiddenAppCalls = ['requestUploadUrl', 'uploadToSignedUrl', 'confirmReceipt'];
  for (const call of forbiddenAppCalls) {
    if (appText.includes(call + '(')) {
      throw new Error(`RECEIPT SAVE FLOW: App.tsx must not call ${call} directly`);
    }
  }

  // 3. composerSaveInFlightRef exists
  if (!appText.includes('composerSaveInFlightRef')) {
    throw new Error('RECEIPT SAVE FLOW: composerSaveInFlightRef must exist in App.tsx');
  }

  const cleanAppText = stripComments(appText);

  // Locate the onSave block
  const onSaveStartIndex = cleanAppText.indexOf('onSave={async ({ boxId, text, personIds, receiptDrafts })');
  if (onSaveStartIndex === -1) {
    throw new Error('RECEIPT SAVE FLOW: onSave handler with expected receiptDrafts parameter destructuring not found in App.tsx');
  }

  // Balance curly braces to find the body
  let openBraces = 0;
  let bodyStartIndex = cleanAppText.indexOf('{', onSaveStartIndex);
  let bodyEndIndex = -1;
  for (let i = bodyStartIndex; i < cleanAppText.length; i++) {
    if (cleanAppText[i] === '{') {
      openBraces++;
    } else if (cleanAppText[i] === '}') {
      openBraces--;
      if (openBraces === 0) {
        bodyEndIndex = i;
        break;
      }
    }
  }
  if (bodyEndIndex === -1) {
    throw new Error('RECEIPT SAVE FLOW: Could not extract body of NoteComposer onSave handler in App.tsx');
  }
  const outerBody = cleanAppText.substring(bodyStartIndex, bodyEndIndex + 1);

  // 4. The save handler checks composerSaveInFlightRef.current before createNote
  const setTrueIndex = outerBody.indexOf('composerSaveInFlightRef.current = true');
  const createNoteIndex = outerBody.indexOf('createNote');

  let guardFound = false;
  let searchIndex = 0;
  while (true) {
    const nextIfIndex = outerBody.indexOf('if', searchIndex);
    if (nextIfIndex === -1) break;
    const charBefore = nextIfIndex > 0 ? outerBody[nextIfIndex - 1] : '';
    const charAfter = nextIfIndex + 2 < outerBody.length ? outerBody[nextIfIndex + 2] : '';
    if (/[a-zA-Z0-9_]/.test(charBefore) || /[a-zA-Z0-9_]/.test(charAfter)) {
      searchIndex = nextIfIndex + 2;
      continue;
    }

    const condResult = getIfCondition(outerBody, nextIfIndex);
    if (condResult) {
      const cleanCond = condResult.condition.replace(/\s+/g, '');
      let unwrapped = cleanCond;
      while (unwrapped.startsWith('(') && unwrapped.endsWith(')')) {
        unwrapped = unwrapped.substring(1, unwrapped.length - 1);
      }
      if (unwrapped === 'composerSaveInFlightRef.current') {
        guardFound = true;
        if (setTrueIndex === -1 || nextIfIndex > setTrueIndex || createNoteIndex === -1 || nextIfIndex > createNoteIndex) {
          throw new Error('RECEIPT SAVE FLOW: duplicate-save guard must return when composerSaveInFlightRef.current is true');
        }

        const bodyStart = outerBody.indexOf('{', condResult.endIndex);
        let guardBody = '';
        if (bodyStart !== -1 && bodyStart - condResult.endIndex < 10) {
          let open = 1;
          let i = bodyStart + 1;
          while (i < outerBody.length && open > 0) {
            if (outerBody[i] === '{') open++;
            else if (outerBody[i] === '}') open--;
            if (open === 0) break;
            guardBody += outerBody[i];
            i++;
          }
        } else {
          const nextSemi = outerBody.indexOf(';', condResult.endIndex);
          if (nextSemi !== -1) {
            guardBody = outerBody.substring(condResult.endIndex, nextSemi + 1);
          } else {
            guardBody = outerBody.substring(condResult.endIndex, condResult.endIndex + 50);
          }
        }

        const normalizedBody = guardBody.trim().replace(/;$/, '').trim();
        if (normalizedBody !== 'return') {
          throw new Error('RECEIPT SAVE FLOW: duplicate-save guard must return when composerSaveInFlightRef.current is true');
        }
        break;
      }
    }
    searchIndex = nextIfIndex + 2;
  }

  if (!guardFound) {
    throw new Error('RECEIPT SAVE FLOW: duplicate-save guard must return when composerSaveInFlightRef.current is true');
  }

  if (setTrueIndex === -1 || createNoteIndex === -1) {
    throw new Error('RECEIPT SAVE FLOW: handler must set composerSaveInFlightRef.current to true before createNote');
  }

  // 6. A finally block resets the ref to false
  const finallyIndex = outerBody.indexOf('finally');
  const setFalseIndex = outerBody.indexOf('composerSaveInFlightRef.current = false');
  if (finallyIndex === -1 || setFalseIndex === -1 || setFalseIndex < finallyIndex) {
    throw new Error('RECEIPT SAVE FLOW: finally block must reset composerSaveInFlightRef.current to false');
  }

  // 7. The NoteComposer onSave callback receives receiptDrafts
  if (!outerBody.includes('receiptDrafts')) {
    throw new Error('RECEIPT SAVE FLOW: onSave callback must receive receiptDrafts');
  }

  // 8. createNote occurs before uploadAndConfirmReceipt in the real handler source
  const uploadAndConfirmIndex = outerBody.indexOf('uploadAndConfirmReceipt');
  if (uploadAndConfirmIndex === -1 || createNoteIndex > uploadAndConfirmIndex) {
    throw new Error('RECEIPT SAVE FLOW: createNote must occur before uploadAndConfirmReceipt');
  }

  // 9. createNote continues to send receiptIds: []
  if (!outerBody.includes('receiptIds: []')) {
    throw new Error('RECEIPT SAVE FLOW: createNote must continue to send receiptIds: []');
  }

  // 10. createNote does not receive forbidden fields
  const createNoteStartIndex = outerBody.indexOf('createNote');
  let createNoteEndIndex = -1;
  let cnOpenBraces = 0;
  for (let i = outerBody.indexOf('{', createNoteStartIndex); i < outerBody.length; i++) {
    if (outerBody[i] === '{') {
      cnOpenBraces++;
    } else if (outerBody[i] === '}') {
      cnOpenBraces--;
      if (cnOpenBraces === 0) {
        createNoteEndIndex = i;
        break;
      }
    }
  }
  if (createNoteEndIndex === -1) {
    throw new Error('RECEIPT SAVE FLOW: Could not extract createNote call content');
  }
  const createNoteBody = outerBody.substring(createNoteStartIndex, createNoteEndIndex + 1);
  const forbiddenCreateNoteParams = ['receiptDrafts', 'draftId', 'File', 'storageKey', 'sha256'];
  for (const p of forbiddenCreateNoteParams) {
    if (createNoteBody.includes(p)) {
      throw new Error(`RECEIPT SAVE FLOW: createNote must not receive ${p}`);
    }
  }

  // 11. The handler requires a real returned Note before upload begins
  const checkNoteIndex = outerBody.indexOf('!res.data || !res.data.note');
  if (checkNoteIndex === -1 || checkNoteIndex > uploadAndConfirmIndex) {
    throw new Error('RECEIPT SAVE FLOW: real note must be required and validated before any upload starts');
  }

  // 12. It iterates receiptDrafts
  const loopRegex = /for\s*\(\s*const\s+draft\s+of\s+receiptDrafts\s*\)/;
  const loopMatch = outerBody.match(loopRegex);
  if (!loopMatch) {
    throw new Error('RECEIPT SAVE FLOW: handler must iterate receiptDrafts sequentially');
  }

  // PART 3: Require the missing-Note branch to terminate
  const missingNoteRegex = /if\s*\(\s*!res\.data\s*\|\|\s*!res\.data\.note\s*\)/;
  const missingNoteMatch = outerBody.match(missingNoteRegex);
  if (!missingNoteMatch) {
    throw new Error('RECEIPT SAVE FLOW: missing Note response branch must return before Receipt uploads');
  }
  const missingCondResult = getIfCondition(outerBody, missingNoteMatch.index);
  if (!missingCondResult) {
    throw new Error('RECEIPT SAVE FLOW: missing Note response branch must return before Receipt uploads');
  }
  const missingBlockStart = outerBody.indexOf('{', missingCondResult.endIndex);
  if (missingBlockStart === -1) {
    throw new Error('RECEIPT SAVE FLOW: missing Note response branch must return before Receipt uploads');
  }
  let missingOpenBraces = 1;
  let mi = missingBlockStart + 1;
  let missingBlockBody = '';
  while (mi < outerBody.length && missingOpenBraces > 0) {
    if (outerBody[mi] === '{') missingOpenBraces++;
    else if (outerBody[mi] === '}') missingOpenBraces--;
    if (missingOpenBraces === 0) break;
    missingBlockBody += outerBody[mi];
    mi++;
  }
  const missingBlockEndIndex = mi;

  const hasToast = missingBlockBody.includes('setToastMessage("Note could not be saved.")') || missingBlockBody.includes("setToastMessage('Note could not be saved.')");
  if (!hasToast) {
    throw new Error('RECEIPT SAVE FLOW: handler must set toast message: Note could not be saved.');
  }
  const hasReturn = /\breturn\b/.test(missingBlockBody);
  if (!hasReturn) {
    throw new Error('RECEIPT SAVE FLOW: missing Note response branch must return before Receipt uploads');
  }

  if (loopMatch.index < missingBlockEndIndex) {
    throw new Error('RECEIPT SAVE FLOW: missing Note response branch must return before Receipt uploads');
  }

  // 13. It calls uploadAndConfirmReceipt(newNote.id, draft)
  if (!outerBody.includes('uploadAndConfirmReceipt(newNote.id, draft)') && !outerBody.replace(/\s+/g, '').includes('uploadAndConfirmReceipt(newNote.id,draft)')) {
    throw new Error('RECEIPT SAVE FLOW: handler must call uploadAndConfirmReceipt(newNote.id, draft)');
  }

  // 14. It does not call uploadAndConfirmReceipt with forbidden parameters
  const forbiddenUploadParams = ['draft.draftId', 'boxId', 'selectedNoteId'];
  for (const p of forbiddenUploadParams) {
    const uploadCheckSegment = outerBody.substring(uploadAndConfirmIndex, uploadAndConfirmIndex + 100);
    if (uploadCheckSegment.includes(p)) {
      throw new Error(`RECEIPT SAVE FLOW: uploadAndConfirmReceipt must not be called with ${p}`);
    }
  }

  // 15 & 16. It validates confirmation.data.success and confirmation.data.receipt.id
  if (!outerBody.includes('confirmation.data?.success') && !outerBody.includes('confirmation.data.success')) {
    throw new Error('RECEIPT SAVE FLOW: handler must validate confirmation.data.success');
  }
  if (!outerBody.includes('confirmation.data.receipt?.id') && !outerBody.includes('confirmation.data.receipt.id')) {
    throw new Error('RECEIPT SAVE FLOW: handler must validate confirmation.data.receipt.id');
  }

  // PART 4: Require every failed draft to allow later drafts
  const loopBodyStart = outerBody.indexOf('{', loopMatch.index);
  let loopOpen = 1;
  let lj = loopBodyStart + 1;
  let loopBody = '';
  while (lj < outerBody.length && loopOpen > 0) {
    if (outerBody[lj] === '{') loopOpen++;
    else if (outerBody[lj] === '}') loopOpen--;
    if (loopOpen === 0) break;
    loopBody += outerBody[lj];
    lj++;
  }
  const loopEndIndex = lj;

  const tryInsideLoop = loopBody.indexOf('try');
  const catchInsideLoop = loopBody.indexOf('catch', tryInsideLoop);
  if (tryInsideLoop === -1 || catchInsideLoop === -1) {
    throw new Error('RECEIPT SAVE FLOW: try/catch must be inside the receiptDrafts iteration loop');
  }

  const catchStart = loopBody.indexOf('{', catchInsideLoop);
  let catchOpen = 1;
  let ck = catchStart + 1;
  let catchBody = '';
  while (ck < loopBody.length && catchOpen > 0) {
    if (loopBody[ck] === '{') catchOpen++;
    else if (loopBody[ck] === '}') catchOpen--;
    if (catchOpen === 0) break;
    catchBody += loopBody[ck];
    ck++;
  }

  if (!catchBody.includes('failedReceiptTitles.push(draft.title)')) {
    throw new Error('RECEIPT SAVE FLOW: handler must record failed draft titles');
  }

  const hasBreak = /\bbreak\b/.test(catchBody);
  const hasReturnInCatch = /\breturn\b/.test(catchBody);
  const hasThrow = /\bthrow\b/.test(catchBody);
  const hasContinue = /\bcontinue\b/.test(catchBody);
  const hasNavigationInCatch = catchBody.includes('navigateTo');
  if (hasBreak || hasReturnInCatch || hasThrow || hasContinue || hasNavigationInCatch) {
    throw new Error('RECEIPT SAVE FLOW: individual Receipt failure must not stop later drafts');
  }

  // PART 5: Require the partial-failure branch to terminate
  const pfRegex = /if\s*\(\s*failedReceiptTitles\.length\s*>\s*0\s*\)/;
  const pfMatch = outerBody.match(pfRegex);
  if (!pfMatch) {
    throw new Error('RECEIPT SAVE FLOW: partial-failure branch not found');
  }
  const pfBodyStart = outerBody.indexOf('{', pfMatch.index);
  let pfOpen = 1;
  let pl = pfBodyStart + 1;
  let pfBody = '';
  while (pl < outerBody.length && pfOpen > 0) {
    if (outerBody[pl] === '{') pfOpen++;
    else if (outerBody[pl] === '}') pfOpen--;
    if (pfOpen === 0) break;
    pfBody += outerBody[pl];
    pl++;
  }
  const pfEndIndex = pl;

  if (!pfBody.includes("navigateTo('noteDetail')") && !pfBody.includes('navigateTo("noteDetail")')) {
    throw new Error('RECEIPT SAVE FLOW: partial-failure branch must navigate to noteDetail');
  }
  if (!pfBody.includes('setNoteDetailInitialTab("Receipts")') && !pfBody.includes("setNoteDetailInitialTab('Receipts')")) {
    throw new Error('RECEIPT SAVE FLOW: partial-failure branch must set initial tab to Receipts');
  }
  if (!pfBody.includes('Note saved, but')) {
    throw new Error('RECEIPT SAVE FLOW: partial-failure branch must notify user that note was saved but some receipts failed');
  }
  if (pfBody.includes('saveSuccessPerspectiveIntro')) {
    throw new Error('RECEIPT SAVE FLOW: partial-failure branch must not navigate to success screen');
  }

  const navIndexInBody = pfBody.indexOf("navigateTo('noteDetail')") !== -1 ? pfBody.indexOf("navigateTo('noteDetail')") : pfBody.indexOf('navigateTo("noteDetail")');
  const returnMatch = pfBody.match(/\breturn\b/);
  const returnIndexInBody = returnMatch ? returnMatch.index : -1;
  if (returnIndexInBody === -1 || returnIndexInBody < navIndexInBody) {
    throw new Error('RECEIPT SAVE FLOW: partial Receipt failure branch must return before success navigation');
  }

  const successNavIndex = outerBody.indexOf("navigateTo('saveSuccessPerspectiveIntro')") !== -1 ? outerBody.indexOf("navigateTo('saveSuccessPerspectiveIntro')") : outerBody.indexOf('navigateTo("saveSuccessPerspectiveIntro")');
  if (successNavIndex === -1 || successNavIndex < loopEndIndex) {
    throw new Error('RECEIPT SAVE FLOW: success navigation must occur after the Receipt loop finishes');
  }
  if (successNavIndex < pfEndIndex) {
    throw new Error('RECEIPT SAVE FLOW: partial Receipt failure branch must return before success navigation');
  }

  if (successNavIndex > finallyIndex) {
    throw new Error('RECEIPT SAVE FLOW: success navigation must not be inside the finally block');
  }

  if (outerBody.includes('"receipt-') || outerBody.includes("'receipt-")) {
    throw new Error('RECEIPT SAVE FLOW: App must not create local Receipt IDs starting with receipt-');
  }

  if (outerBody.includes('setStoreReceipts') || outerBody.includes('setStoreNotes')) {
    throw new Error('RECEIPT SAVE FLOW: App must not write confirmation records into local product store state');
  }

  if (!composerText.includes('receiptDrafts: selectedReceipts')) {
    throw new Error('RECEIPT SAVE FLOW: NoteComposer must still submit receiptDrafts: selectedReceipts');
  }
}

function assertAppUploadsReceiptDraftsAfterNoteCreation() {
  const appPath = path.join(ROOT_DIR, 'src/App.tsx');
  const composerPath = path.join(ROOT_DIR, 'src/screens/NoteComposer.tsx');

  const appText = fs.readFileSync(appPath, 'utf8');
  const composerText = fs.readFileSync(composerPath, 'utf8');

  try {
    validateReceiptSaveFlowSource(appText, composerText);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  console.log('[PASS] RECEIPT SAVE FLOW: Note is created before every Receipt draft upload');
  console.log('Receipt save-flow parent creation checks: 1');
  console.log('Receipt draft upload loops checked: 1');
  console.log('Premature success navigations found: 0');
  console.log('Local Receipt IDs created by App: 0');
}

function assertReceiptSaveFlowControlFlowFixturesFail() {
  const appPath = path.join(ROOT_DIR, 'src/App.tsx');
  const composerPath = path.join(ROOT_DIR, 'src/screens/NoteComposer.tsx');

  const appText = fs.readFileSync(appPath, 'utf8');
  const composerText = fs.readFileSync(composerPath, 'utf8');

  // Confirm the clean real source passes
  try {
    validateReceiptSaveFlowSource(appText, composerText);
  } catch (error) {
    console.error("RECEIPT SAVE FLOW HOSTILE FIXTURES ERROR: clean real source failed validation:", error.message);
    process.exit(1);
  }

  const mutations = [
    {
      name: "Mutation 1, remove the complete guard block",
      pattern: `            if (composerSaveInFlightRef.current) {\n              return;\n            }`,
      replacement: ""
    },
    {
      name: "Mutation 2, disable the guard condition",
      pattern: `            if (composerSaveInFlightRef.current) {`,
      replacement: `            if (false && composerSaveInFlightRef.current) {`
    },
    {
      name: "Mutation 3, remove return after navigateTo('noteDetail')",
      pattern: `                navigateTo('noteDetail');\n                return;`,
      replacement: `                navigateTo('noteDetail');`
    },
    {
      name: "Mutation 4, remove return from the missing-Note branch",
      pattern: `              if (!res.data || !res.data.note) {\n                setToastMessage("Note could not be saved.");\n                return;\n              }`,
      replacement: `              if (!res.data || !res.data.note) {\n                setToastMessage("Note could not be saved.");\n              }`
    },
    {
      name: "Mutation 5, add break after failedReceiptTitles.push",
      pattern: `                  failedReceiptTitles.push(draft.title);`,
      replacement: `                  failedReceiptTitles.push(draft.title);\n                  break;`
    }
  ];

  let mutationsChecked = 0;
  let guardRegressionsAccepted = 0;
  let prematureSuccessAccepted = 0;
  let earlyLoopExitsAccepted = 0;

  for (const m of mutations) {
    // Verify expected pattern exists
    if (!appText.includes(m.pattern)) {
      const lfPattern = m.pattern;
      const crlfPattern = lfPattern.replace(/\n/g, '\r\n');
      if (appText.includes(crlfPattern)) {
        m.pattern = crlfPattern;
        m.replacement = m.replacement.replace(/\n/g, '\r\n');
      } else {
        console.error(`RECEIPT SAVE FLOW HOSTILE FIXTURES ERROR: Pattern for '${m.name}' not found in App.tsx`);
        process.exit(1);
      }
    }

    // Apply mutation in-memory
    const mutatedAppText = appText.replace(m.pattern, m.replacement);
    mutationsChecked++;

    let accepted = false;
    try {
      validateReceiptSaveFlowSource(mutatedAppText, composerText);
      accepted = true;
    } catch (e) {
      // expected failure
    }

    if (accepted) {
      if (m.name.includes("guard")) {
        guardRegressionsAccepted++;
      } else if (m.name.includes("noteDetail") || m.name.includes("missing-Note")) {
        prematureSuccessAccepted++;
      } else if (m.name.includes("break")) {
        earlyLoopExitsAccepted++;
      }
    }
  }

  if (guardRegressionsAccepted > 0 || prematureSuccessAccepted > 0 || earlyLoopExitsAccepted > 0) {
    console.error(`RECEIPT SAVE FLOW HOSTILE FIXTURES ERROR: Mutated source passed validation!`);
    process.exit(1);
  }

  console.log('[PASS] RECEIPT SAVE FLOW HOSTILE FIXTURES: control-flow regressions fail');
  console.log(`Receipt save-flow hostile mutations checked: ${mutationsChecked}`);
  console.log(`Duplicate-save guard regressions accepted: ${guardRegressionsAccepted}`);
  console.log(`Premature success fallthroughs accepted: ${prematureSuccessAccepted}`);
  console.log(`Early Receipt-loop exits accepted: ${earlyLoopExitsAccepted}`);
}

function extractReceiptLoadingEffect(noteDetailText) {
  const matches = [];
  let index = 0;
  while (true) {
    index = noteDetailText.indexOf('useEffect', index);
    if (index === -1) break;
    
    const openParenIndex = noteDetailText.indexOf('(', index + 9);
    if (openParenIndex !== -1 && openParenIndex < index + 20) {
      let depth = 1;
      let i = openParenIndex + 1;
      while (i < noteDetailText.length && depth > 0) {
        if (noteDetailText[i] === '(') depth++;
        else if (noteDetailText[i] === ')') depth--;
        i++;
      }
      if (depth === 0) {
        const fullEffectText = noteDetailText.substring(openParenIndex, i);
        if (fullEffectText.includes('receiptService.listReceipts')) {
          matches.push({ startIndex: openParenIndex, endIndex: i, fullText: fullEffectText });
        }
      }
    }
    index += 9;
  }

  if (matches.length === 0) {
    throw new Error('No matching useEffect found for receipt loading');
  }
  if (matches.length > 1) {
    throw new Error('More than one matching useEffect found for receipt loading');
  }

  const { fullText } = matches[0];
  const lastCloseBracket = fullText.lastIndexOf(']');
  if (lastCloseBracket === -1) {
    throw new Error('The dependency array cannot be extracted');
  }
  const lastOpenBracket = fullText.lastIndexOf('[', lastCloseBracket);
  if (lastOpenBracket === -1) {
    throw new Error('The dependency array cannot be extracted');
  }
  const dependencyText = fullText.substring(lastOpenBracket, lastCloseBracket + 1);

  const firstOpenBrace = fullText.indexOf('{');
  if (firstOpenBrace === -1) {
    throw new Error('the effect body cannot be balanced');
  }
  let braceDepth = 1;
  let braceIndex = firstOpenBrace + 1;
  while (braceIndex < fullText.length && braceDepth > 0) {
    if (fullText[braceIndex] === '{') braceDepth++;
    else if (fullText[braceIndex] === '}') braceDepth--;
    braceIndex++;
  }
  if (braceDepth > 0) {
    throw new Error('the effect body cannot be balanced');
  }
  const effectBody = fullText.substring(firstOpenBrace, braceIndex);

  return {
    effectBody,
    dependencyText
  };
}

function extractReceiptsTabRenderBranch(noteDetailText) {
  let index = noteDetailText.indexOf("activeSegment === 'Receipts' &&");
  if (index === -1) {
    index = noteDetailText.indexOf('activeSegment === "Receipts" &&');
  }
  if (index === -1) {
    index = noteDetailText.indexOf("activeSegment === 'Receipts'&&");
  }
  if (index === -1) {
    index = noteDetailText.indexOf('activeSegment === "Receipts"&&');
  }
  if (index === -1) {
    throw new Error('Could not find activeSegment === "Receipts" && in NoteDetail');
  }

  const andIndex = index + "activeSegment === 'Receipts'".length;

  const openParenIndex = noteDetailText.indexOf('(', andIndex);
  const openTagIndex = noteDetailText.indexOf('<', andIndex);
  let startIdx = -1;
  let useParen = false;

  if (openParenIndex !== -1 && (openTagIndex === -1 || openParenIndex < openTagIndex)) {
    startIdx = openParenIndex;
    useParen = true;
  } else if (openTagIndex !== -1) {
    startIdx = openTagIndex;
    useParen = false;
  } else {
    throw new Error('Could not find start of JSX branch');
  }

  if (useParen) {
    let depth = 1;
    let i = startIdx + 1;
    while (i < noteDetailText.length && depth > 0) {
      if (noteDetailText[i] === '(') depth++;
      else if (noteDetailText[i] === ')') depth--;
      i++;
    }
    if (depth === 0) {
      return noteDetailText.substring(startIdx, i);
    }
  }

  throw new Error('The Receipts branch cannot be uniquely extracted');
}

function validateNoteDetailReceiptSource(
  noteDetailText,
  contractsText,
  receiptServiceText
) {
  // 1. NoteDetail imports ConfirmedReceiptRecord.
  if (!noteDetailText.includes('ConfirmedReceiptRecord')) {
    throw new Error('NoteDetail must import ConfirmedReceiptRecord');
  }
  // 2. NoteDetail imports receiptService.
  if (!noteDetailText.includes('receiptService')) {
    throw new Error('NoteDetail must import receiptService');
  }
  // 3. confirmedReceipts is typed as ConfirmedReceiptRecord[].
  if (!noteDetailText.includes('useState<ConfirmedReceiptRecord[]>')) {
    throw new Error('confirmedReceipts state must be typed as ConfirmedReceiptRecord[]');
  }
  // 4. receiptLoadState contains exactly: idle, loading, loaded, error
  if (!noteDetailText.includes('useState<"idle" | "loading" | "loaded" | "error">') &&
      !noteDetailText.includes('useState<\'idle\' | \'loading\' | \'loaded\' | \'error\'>')) {
    throw new Error('receiptLoadState must contain exactly: idle, loading, loaded, error');
  }
  // 5. RECEIPTS_PER_PAGE equals 3.
  if (!noteDetailText.includes('const RECEIPTS_PER_PAGE = 3')) {
    throw new Error('RECEIPTS_PER_PAGE must equal 3');
  }
  // 6. NoteDetail calls receiptService.listReceipts(note.id)
  if (!noteDetailText.includes('receiptService.listReceipts(note.id)') && !noteDetailText.includes('receiptService.listReceipts(note?.id)')) {
    throw new Error('NoteDetail must call receiptService.listReceipts(note.id)');
  }
  // 7. The call occurs only inside logic gated by activeSegment === "Receipts"
  if (!noteDetailText.includes('activeSegment === \'Receipts\'') && !noteDetailText.includes('activeSegment === "Receipts"')) {
    throw new Error('NoteDetail must gate receipt loading with activeSegment === "Receipts"');
  }
  // 8. The loading effect depends on activeSegment and note.id
  const effectDepRegex = /\[\s*activeSegment\s*,\s*note\s*\??\.\s*id\s*\]/;
  if (!effectDepRegex.test(noteDetailText)) {
    throw new Error('loading effect must depend on activeSegment and note.id');
  }
  // 9. A cancellation flag exists.
  if (!noteDetailText.includes('cancelled = false')) {
    throw new Error('cancellation flag must exist');
  }
  // 10. The effect cleanup sets the cancellation flag.
  if (!noteDetailText.includes('cancelled = true')) {
    throw new Error('effect cleanup must set cancellation flag to true');
  }
  // 11. Async state updates are protected by the cancellation flag.
  if (!noteDetailText.includes('if (cancelled)')) {
    throw new Error('async state updates must check cancellation flag');
  }
  // 12. Failure sets confirmedReceipts to [] and receiptLoadState to error
  if (!noteDetailText.includes('setConfirmedReceipts([])') ||
      (!noteDetailText.includes('setReceiptLoadState("error")') && !noteDetailText.includes("setReceiptLoadState('error')"))) {
    throw new Error('Failure must set confirmedReceipts to [] and receiptLoadState to error');
  }
  // 13. Success reads response.data?.receipts
  if (!noteDetailText.includes('response.data?.receipts')) {
    throw new Error('Success branch must read response.data?.receipts');
  }
  // 14. The Receipts tab does not use note.receiptIds
  const receiptsTabSegmentStart = noteDetailText.indexOf('activeSegment === \'Receipts\'');
  if (receiptsTabSegmentStart !== -1) {
    const receiptsTabSegment = noteDetailText.substring(receiptsTabSegmentStart, receiptsTabSegmentStart + 3500);
    if (receiptsTabSegment.includes('note.receiptIds')) {
      throw new Error('The Receipts tab must not use note.receiptIds');
    }
  }
  // 15. NoteDetail does not import or call: setStoreReceipts, getReceipts, getReceiptsForNote
  const forbiddenStoreCalls = ['setStoreReceipts', 'getReceipts', 'getReceiptsForNote'];
  for (const call of forbiddenStoreCalls) {
    if (noteDetailText.includes(call)) {
      throw new Error(`NoteDetail must not reference ${call}`);
    }
  }
  // 16. Receipt-list state is not typed as Receipt[]
  if (noteDetailText.includes('useState<Receipt[]>')) {
    throw new Error('Receipt-list state must not be typed as Receipt[]');
  }
  // 17. The rendered list uses receipt.id as the key
  if (!noteDetailText.includes('key={receipt.id}') && !noteDetailText.includes('key={ receipt.id }')) {
    throw new Error('Rendered list must use receipt.id as the key');
  }
  // 18. The UI displays: receipt.contentType, receipt.scanStatus, receipt.createdAt through getFriendlyDate
  if (!noteDetailText.includes('receipt.contentType') ||
      !noteDetailText.includes('receipt.scanStatus') ||
      !noteDetailText.includes('receipt.createdAt') ||
      !noteDetailText.includes('getFriendlyDate(receipt.createdAt)')) {
    throw new Error('UI must display receipt.contentType, receipt.scanStatus, and receipt.createdAt formatted');
  }
  // 19. The UI does not display old product fields: receipt.title, receipt.type, receipt.uri, receipt.extractedText, receipt.hasExtractedText, receipt.useInResponse
  const forbiddenOldFields = ['receipt.title', 'receipt.type', 'receipt.uri', 'receipt.extractedText', 'receipt.hasExtractedText', 'receipt.useInResponse'];
  for (const f of forbiddenOldFields) {
    if (noteDetailText.includes(f)) {
      throw new Error(`UI must not render old product field ${f}`);
    }
  }
  // 20. The UI does not parse Receipt IDs using includes("pdf"), includes("memo"), includes("voice"), split("-")
  const forbiddenParsers = ['includes("pdf")', 'includes(\'pdf\')', 'includes("memo")', 'includes(\'memo\')', 'includes("voice")', 'includes(\'voice\')', 'split("-")', 'split(\'-\')'];
  for (const parser of forbiddenParsers) {
    if (noteDetailText.includes(parser)) {
      throw new Error(`UI must not parse Receipt IDs using ${parser}`);
    }
  }
  // 21. The old hardcoded descriptions are absent
  const forbiddenDescs = [
    'Image Screenshot context attached',
    'PDF/Email transaction context details verified',
    'Audio Voice memo recorded context'
  ];
  for (const desc of forbiddenDescs) {
    if (noteDetailText.includes(desc)) {
      throw new Error(`UI must not contain old description: ${desc}`);
    }
  }
  // 22. The Receipts tab does not contain overflow-y-auto
  if (receiptsTabSegmentStart !== -1) {
    const receiptsTabSegment = noteDetailText.substring(receiptsTabSegmentStart, receiptsTabSegmentStart + 2000);
    if (receiptsTabSegment.includes('overflow-y-auto')) {
      throw new Error('The Receipts tab container must not contain overflow-y-auto');
    }
  }
  // 23. The visible list uses slice with RECEIPTS_PER_PAGE
  if (!noteDetailText.includes('slice(') || !noteDetailText.includes('RECEIPTS_PER_PAGE')) {
    throw new Error('The visible list must use slice with RECEIPTS_PER_PAGE');
  }
  // 24. Previous and Next controls are present
  if (!noteDetailText.includes('Previous') || !noteDetailText.includes('Next')) {
    throw new Error('Previous and Next pagination controls must be present');
  }
  // 25. Loading, empty, and error messages are distinct
  if (!noteDetailText.includes('Loading Receipts...') ||
      !noteDetailText.includes('No Receipts attached yet.') ||
      !noteDetailText.includes('Receipts could not be loaded.')) {
    throw new Error('Loading, empty, and error messages must be distinct and exactly match specified strings');
  }
  // 26. NoteDetail does not call extractText, uploadAndConfirmReceipt, requestUploadUrl, confirmReceipt
  const forbiddenServiceCalls = ['extractText', 'uploadAndConfirmReceipt', 'requestUploadUrl', 'confirmReceipt'];
  for (const sc of forbiddenServiceCalls) {
    if (noteDetailText.includes('receiptService.' + sc) || noteDetailText.includes(sc + '(')) {
      if (sc !== 'confirmReceipt') {
        throw new Error(`NoteDetail must not call ${sc}`);
      }
    }
  }

  // --- STRUCTURAL ENFORCEMENT OF LOADING, CANCELLATION, STATE AND PAGINATION ---
  const { effectBody, dependencyText } = extractReceiptLoadingEffect(noteDetailText);
  const cleanEffectBody = stripComments(effectBody);
  const cleanListReceiptsIndex = cleanEffectBody.indexOf('receiptService.listReceipts');

  if (cleanListReceiptsIndex === -1) {
    throw new Error('RECEIPT NOTE DETAIL: loading effect must call receiptService.listReceipts(note.id)');
  }

  // Part 2: Enforce the exact active-segment gate
  let hasActiveSegmentGate = false;
  let searchIndex = 0;
  while (true) {
    const ifIndex = cleanEffectBody.indexOf('if', searchIndex);
    if (ifIndex === -1 || ifIndex >= cleanListReceiptsIndex) {
      break;
    }
    const openParen = cleanEffectBody.indexOf('(', ifIndex);
    if (openParen !== -1 && openParen < ifIndex + 10) {
      let depth = 1;
      let i = openParen + 1;
      while (i < cleanEffectBody.length && depth > 0) {
        if (cleanEffectBody[i] === '(') depth++;
        else if (cleanEffectBody[i] === ')') depth--;
        i++;
      }
      if (depth === 0) {
        const condition = cleanEffectBody.substring(openParen + 1, i - 1).trim();
        const normalizedCond = condition.replace(/\s+/g, '').replace(/'/g, '"');
        if (normalizedCond === 'activeSegment!=="Receipts"') {
          const afterParen = cleanEffectBody.substring(i).trim();
          let ifBody = '';
          if (afterParen.startsWith('{')) {
            let bDepth = 1;
            let bIndex = 1;
            while (bIndex < afterParen.length && bDepth > 0) {
              if (afterParen[bIndex] === '{') bDepth++;
              else if (afterParen[bIndex] === '}') bDepth--;
              bIndex++;
            }
            ifBody = afterParen.substring(1, bIndex - 1).trim();
          } else {
            const semi = afterParen.indexOf(';');
            if (semi !== -1) {
              ifBody = afterParen.substring(0, semi + 1).trim();
            }
          }
          const cleanIfBody = ifBody.replace(/\s+/g, '');
          if (cleanIfBody === 'return;' || cleanIfBody === 'return') {
            hasActiveSegmentGate = true;
          }
        }
      }
    }
    searchIndex = ifIndex + 2;
  }

  if (!hasActiveSegmentGate) {
    throw new Error('RECEIPT NOTE DETAIL: loading effect must return unless activeSegment is Receipts');
  }

  // Part 3: Enforce the Note ID guard
  let hasNoteIdGuard = false;
  searchIndex = 0;
  while (true) {
    const ifIndex = cleanEffectBody.indexOf('if', searchIndex);
    if (ifIndex === -1 || ifIndex >= cleanListReceiptsIndex) {
      break;
    }
    const openParen = cleanEffectBody.indexOf('(', ifIndex);
    if (openParen !== -1 && openParen < ifIndex + 10) {
      let depth = 1;
      let i = openParen + 1;
      while (i < cleanEffectBody.length && depth > 0) {
        if (cleanEffectBody[i] === '(') depth++;
        else if (cleanEffectBody[i] === ')') depth--;
        i++;
      }
      if (depth === 0) {
        const condition = cleanEffectBody.substring(openParen + 1, i - 1).trim();
        const normalizedCond = condition.replace(/\s+/g, '');
        if (normalizedCond === '!note?.id' || normalizedCond === '!note.id') {
          const afterParen = cleanEffectBody.substring(i).trim();
          let ifBody = '';
          if (afterParen.startsWith('{')) {
            let bDepth = 1;
            let bIndex = 1;
            while (bIndex < afterParen.length && bDepth > 0) {
              if (afterParen[bIndex] === '{') bDepth++;
              else if (afterParen[bIndex] === '}') bDepth--;
              bIndex++;
            }
            ifBody = afterParen.substring(1, bIndex - 1).trim();
          } else {
            const semi = afterParen.indexOf(';');
            if (semi !== -1) {
              ifBody = afterParen.substring(0, semi + 1).trim();
            }
          }
          const cleanIfBody = ifBody.replace(/\s+/g, '');
          if (cleanIfBody === 'return;' || cleanIfBody === 'return') {
            hasNoteIdGuard = true;
          }
        }
      }
    }
    searchIndex = ifIndex + 2;
  }

  if (!hasNoteIdGuard) {
    throw new Error('RECEIPT NOTE DETAIL: loading effect must return when the Note ID is missing');
  }

  // Part 4: Enforce success-path cancellation protection
  const stateUpdates = ['setConfirmedReceipts', 'setReceiptLoadState', 'setReceiptPage'];
  let minStateUpdateIndex = Infinity;
  for (const update of stateUpdates) {
    const idx = cleanEffectBody.indexOf(update, cleanListReceiptsIndex);
    if (idx !== -1 && idx < minStateUpdateIndex) {
      minStateUpdateIndex = idx;
    }
  }

  if (minStateUpdateIndex === Infinity) {
    throw new Error('RECEIPT NOTE DETAIL: successful Receipt response must check cancellation before state updates');
  }

  const midText = cleanEffectBody.substring(cleanListReceiptsIndex, minStateUpdateIndex);
  let hasSuccessCancellation = false;
  searchIndex = 0;
  while (true) {
    const ifIndex = midText.indexOf('if', searchIndex);
    if (ifIndex === -1) {
      break;
    }
    const openParen = midText.indexOf('(', ifIndex);
    if (openParen !== -1 && openParen < ifIndex + 10) {
      let depth = 1;
      let i = openParen + 1;
      while (i < midText.length && depth > 0) {
        if (midText[i] === '(') depth++;
        else if (midText[i] === ')') depth--;
        i++;
      }
      if (depth === 0) {
        const condition = midText.substring(openParen + 1, i - 1).trim();
        const normalizedCond = condition.replace(/\s+/g, '');
        if (normalizedCond === 'cancelled') {
          const afterParen = midText.substring(i).trim();
          let ifBody = '';
          if (afterParen.startsWith('{')) {
            let bDepth = 1;
            let bIndex = 1;
            while (bIndex < afterParen.length && bDepth > 0) {
              if (afterParen[bIndex] === '{') bDepth++;
              else if (afterParen[bIndex] === '}') bDepth--;
              bIndex++;
            }
            ifBody = afterParen.substring(1, bIndex - 1).trim();
          } else {
            const semi = afterParen.indexOf(';');
            if (semi !== -1) {
              ifBody = afterParen.substring(0, semi + 1).trim();
            }
          }
          const cleanIfBody = ifBody.replace(/\s+/g, '');
          if (cleanIfBody === 'return;' || cleanIfBody === 'return') {
            hasSuccessCancellation = true;
          }
        }
      }
    }
    searchIndex = ifIndex + 2;
  }

  if (!hasSuccessCancellation) {
    throw new Error('RECEIPT NOTE DETAIL: successful Receipt response must check cancellation before state updates');
  }

  // Part 5: Enforce error-path cancellation protection
  const catchIndex = cleanEffectBody.indexOf('catch');
  if (catchIndex === -1) {
    throw new Error('RECEIPT NOTE DETAIL: failed Receipt response must check cancellation before state updates');
  }
  const catchOpenBrace = cleanEffectBody.indexOf('{', catchIndex);
  if (catchOpenBrace === -1) {
    throw new Error('RECEIPT NOTE DETAIL: failed Receipt response must check cancellation before state updates');
  }
  let catchBraceDepth = 1;
  let catchBraceIndex = catchOpenBrace + 1;
  while (catchBraceIndex < cleanEffectBody.length && catchBraceDepth > 0) {
    if (cleanEffectBody[catchBraceIndex] === '{') catchBraceDepth++;
    else if (cleanEffectBody[catchBraceIndex] === '}') catchBraceDepth--;
    catchBraceIndex++;
  }
  if (catchBraceDepth > 0) {
    throw new Error('RECEIPT NOTE DETAIL: failed Receipt response must check cancellation before state updates');
  }
  const catchBlockText = cleanEffectBody.substring(catchOpenBrace + 1, catchBraceIndex - 1);

  const errorStatements = ['console.error', 'setConfirmedReceipts', 'setReceiptLoadState'];
  let minErrorStmtIndex = Infinity;
  for (const stmt of errorStatements) {
    const idx = catchBlockText.indexOf(stmt);
    if (idx !== -1 && idx < minErrorStmtIndex) {
      minErrorStmtIndex = idx;
    }
  }

  if (minErrorStmtIndex === Infinity) {
    throw new Error('RECEIPT NOTE DETAIL: failed Receipt response must check cancellation before state updates');
  }

  const catchPreText = catchBlockText.substring(0, minErrorStmtIndex);
  let hasErrorCancellation = false;
  searchIndex = 0;
  while (true) {
    const ifIndex = catchPreText.indexOf('if', searchIndex);
    if (ifIndex === -1) {
      break;
    }
    const openParen = catchPreText.indexOf('(', ifIndex);
    if (openParen !== -1 && openParen < ifIndex + 10) {
      let depth = 1;
      let i = openParen + 1;
      while (i < catchPreText.length && depth > 0) {
        if (catchPreText[i] === '(') depth++;
        else if (catchPreText[i] === ')') depth--;
        i++;
      }
      if (depth === 0) {
        const condition = catchPreText.substring(openParen + 1, i - 1).trim();
        const normalizedCond = condition.replace(/\s+/g, '');
        if (normalizedCond === 'cancelled') {
          const afterParen = catchPreText.substring(i).trim();
          let ifBody = '';
          if (afterParen.startsWith('{')) {
            let bDepth = 1;
            let bIndex = 1;
            while (bIndex < afterParen.length && bDepth > 0) {
              if (afterParen[bIndex] === '{') bDepth++;
              else if (afterParen[bIndex] === '}') bDepth--;
              bIndex++;
            }
            ifBody = afterParen.substring(1, bIndex - 1).trim();
          } else {
            const semi = afterParen.indexOf(';');
            if (semi !== -1) {
              ifBody = afterParen.substring(0, semi + 1).trim();
            }
          }
          const cleanIfBody = ifBody.replace(/\s+/g, '');
          if (cleanIfBody === 'return;' || cleanIfBody === 'return') {
            hasErrorCancellation = true;
          }
        }
      }
    }
    searchIndex = ifIndex + 2;
  }

  if (!hasErrorCancellation) {
    throw new Error('RECEIPT NOTE DETAIL: failed Receipt response must check cancellation before state updates');
  }

  // Part 6: Enforce cleanup and dependencies structurally
  const lastReturnIndex = cleanEffectBody.lastIndexOf('return');
  if (lastReturnIndex === -1) {
    throw new Error('RECEIPT NOTE DETAIL: Receipt effect cleanup must cancel stale requests');
  }
  const cleanupText = cleanEffectBody.substring(lastReturnIndex);
  const cleanCleanupText = cleanupText.replace(/\s+/g, '');
  if (!cleanCleanupText.includes('cancelled=true')) {
    throw new Error('RECEIPT NOTE DETAIL: Receipt effect cleanup must cancel stale requests');
  }

  const cleanEffectBodyNoSpace = cleanEffectBody.replace(/\s+/g, '');
  const matchesCancelledAssignment = cleanEffectBodyNoSpace.match(/cancelled=true/g);
  if (!matchesCancelledAssignment || matchesCancelledAssignment.length !== 1) {
    throw new Error('RECEIPT NOTE DETAIL: Receipt effect cleanup must cancel stale requests');
  }

  const depContent = dependencyText.replace(/[\[\]\s]/g, '');
  const depParts = depContent.split(',');
  const hasActiveSegment = depParts.includes('activeSegment');
  const hasNoteId = depParts.includes('note?.id') || depParts.includes('note.id');
  if (depParts.length !== 2 || !hasActiveSegment || !hasNoteId) {
    throw new Error('RECEIPT NOTE DETAIL: Receipt effect dependencies must be activeSegment and note.id');
  }

  // Part 7: Extract the real Receipts-tab JSX branch
  const receiptsTabBranch = extractReceiptsTabRenderBranch(noteDetailText);

  // Part 8: Enforce mutually exclusive load states
  const normalizedBranch = stripComments(receiptsTabBranch)
    .replace(/\s+/g, '')
    .replace(/'/g, '"');

  const hasLoadingCond = normalizedBranch.includes('receiptLoadState==="loading"');
  const hasErrorCond = normalizedBranch.includes('receiptLoadState==="error"');

  const hasEmptyCond = normalizedBranch.includes('receiptLoadState==="loaded"&&confirmedReceipts.length===0') ||
                       normalizedBranch.includes('confirmedReceipts.length===0&&receiptLoadState==="loaded"');

  const hasPopulatedCond = normalizedBranch.includes('receiptLoadState==="loaded"&&confirmedReceipts.length>0') ||
                           normalizedBranch.includes('confirmedReceipts.length>0&&receiptLoadState==="loaded"');

  const hasNotLoading = normalizedBranch.includes('receiptLoadState!=="loading"') || normalizedBranch.includes('receiptLoadState!="loading"');
  const hasNotError = normalizedBranch.includes('receiptLoadState!=="error"') || normalizedBranch.includes('receiptLoadState!="error"');

  if (!hasLoadingCond || !hasErrorCond || !hasEmptyCond || !hasPopulatedCond || hasNotLoading || hasNotError) {
    throw new Error('RECEIPT NOTE DETAIL: loading, error, empty, and populated states must be mutually exclusive');
  }

  // Part 9: Enforce the exact page slice
  const normalizedBranchNoSpace = receiptsTabBranch.replace(/\s+/g, '');
  if (!normalizedBranchNoSpace.includes('confirmedReceipts.slice(receiptPage*RECEIPTS_PER_PAGE,receiptPage*RECEIPTS_PER_PAGE+RECEIPTS_PER_PAGE)')) {
    throw new Error('RECEIPT NOTE DETAIL: visible Receipts must use the current three-record page slice');
  }

  // Part 10: Enforce Previous control behavior
  const prevIdx = receiptsTabBranch.indexOf('Previous');
  if (prevIdx === -1) {
    throw new Error('RECEIPT NOTE DETAIL: Previous must decrement the Receipt page without going below zero');
  }
  const buttonStartIdx = receiptsTabBranch.lastIndexOf('<button', prevIdx);
  if (buttonStartIdx === -1) {
    throw new Error('RECEIPT NOTE DETAIL: Previous must decrement the Receipt page without going below zero');
  }
  const buttonEndIdx = receiptsTabBranch.indexOf('</button>', prevIdx);
  const prevButtonText = receiptsTabBranch.substring(buttonStartIdx, buttonEndIdx === -1 ? prevIdx + 20 : buttonEndIdx + 9);

  const normPrevButton = prevButtonText.replace(/\s+/g, '').replace(/'/g, '"');
  const hasDisabledCond = normPrevButton.includes('disabled={receiptPage===0}');
  const hasOnClick = normPrevButton.includes('onClick={()=>setReceiptPage(Math.max(0,receiptPage-1))}');

  if (!hasDisabledCond || !hasOnClick) {
    throw new Error('RECEIPT NOTE DETAIL: Previous must decrement the Receipt page without going below zero');
  }

  // Part 11: Enforce Next control behavior
  const nextIdx = receiptsTabBranch.indexOf('Next');
  if (nextIdx === -1) {
    throw new Error('RECEIPT NOTE DETAIL: Next must increment the Receipt page without exceeding the final page');
  }
  const nextButtonStartIdx = receiptsTabBranch.lastIndexOf('<button', nextIdx);
  if (nextButtonStartIdx === -1) {
    throw new Error('RECEIPT NOTE DETAIL: Next must increment the Receipt page without exceeding the final page');
  }
  const nextButtonEndIdx = receiptsTabBranch.indexOf('</button>', nextIdx);
  const nextButtonText = receiptsTabBranch.substring(nextButtonStartIdx, nextButtonEndIdx === -1 ? nextIdx + 20 : nextButtonEndIdx + 9);

  const normNextButton = nextButtonText.replace(/\s+/g, '').replace(/'/g, '"');
  const hasNextDisabledCond = normNextButton.includes('disabled={receiptPage===receiptPageCount-1}');
  const hasNextOnClick = normNextButton.includes('onClick={()=>setReceiptPage(Math.min(receiptPageCount-1,receiptPage+1))}');

  if (!hasNextDisabledCond || !hasNextOnClick) {
    throw new Error('RECEIPT NOTE DETAIL: Next must increment the Receipt page without exceeding the final page');
  }
}

function assertNoteDetailLoadsCanonicalReceiptRecords() {
  const noteDetailPath = path.join(ROOT_DIR, 'src/screens/NoteDetail.tsx');
  const contractsPath = path.join(ROOT_DIR, 'src/shared/contracts.ts');
  const receiptServicePath = path.join(ROOT_DIR, 'src/services/receiptService.ts');

  const noteDetailText = fs.readFileSync(noteDetailPath, 'utf8');
  const contractsText = fs.readFileSync(contractsPath, 'utf8');
  const receiptServiceText = fs.readFileSync(receiptServicePath, 'utf8');

  try {
    validateNoteDetailReceiptSource(noteDetailText, contractsText, receiptServiceText);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  console.log('[PASS] RECEIPT NOTE DETAIL: canonical backend records are loaded and displayed');
  console.log('Canonical Receipt list states checked: 4');
  console.log('Receipt records visible per page: 3');
  console.log('Opaque Receipt ID parsing found: 0');
  console.log('Product Receipt fields rendered: 0');
  console.log('Receipt product-store writes found: 0');
}

function assertNoteDetailReceiptHostileFixturesFail() {
  const noteDetailPath = path.join(ROOT_DIR, 'src/screens/NoteDetail.tsx');
  const contractsPath = path.join(ROOT_DIR, 'src/shared/contracts.ts');
  const receiptServicePath = path.join(ROOT_DIR, 'src/services/receiptService.ts');

  const noteDetailText = fs.readFileSync(noteDetailPath, 'utf8');
  const contractsText = fs.readFileSync(contractsPath, 'utf8');
  const receiptServiceText = fs.readFileSync(receiptServicePath, 'utf8');

  // Confirm the clean real source passes
  try {
    validateNoteDetailReceiptSource(noteDetailText, contractsText, receiptServiceText);
  } catch (error) {
    console.error("RECEIPT NOTE DETAIL HOSTILE FIXTURES ERROR: clean real source failed validation:", error.message);
    process.exit(1);
  }

  const mutations = [
    {
      name: "Mutation 1, replace canonical service response with note.receiptIds",
      pattern: "receiptService.listReceipts(note.id)",
      replacement: "note.receiptIds"
    },
    {
      name: "Mutation 2, Change ConfirmedReceiptRecord[] to Receipt[] for state",
      pattern: "useState<ConfirmedReceiptRecord[]>([]);",
      replacement: "useState<Receipt[]>([]);"
    },
    {
      name: "Mutation 3, Add setStoreReceipts(receipts); after a successful load",
      pattern: "setConfirmedReceipts(receipts);",
      replacement: "setConfirmedReceipts(receipts); setStoreReceipts(receipts);"
    },
    {
      name: "Mutation 4, Remove the request-cancellation cleanup",
      pattern: "cancelled = true;",
      replacement: ""
    },
    {
      name: "Mutation 5, Restore opaque-ID parsing using receipt.id.includes('pdf')",
      pattern: "getFriendlyDate(receipt.createdAt)",
      replacement: "receipt.id.includes('pdf') ? 'pdf' : getFriendlyDate(receipt.createdAt)"
    },
    {
      name: "Mutation 6, replace if (activeSegment !== 'Receipts') with false && activeSegment",
      pattern: "if (activeSegment !== 'Receipts') {\n      return;\n    }",
      replacement: "if (false && activeSegment !== 'Receipts') {\n      return;\n    }"
    },
    {
      name: "Mutation 7, Disable success cancellation check",
      pattern: "        if (cancelled) {\n          return;\n        }\n        const receipts = Array.isArray(response.data?.receipts)",
      replacement: "        if (false && cancelled) {\n          return;\n        }\n        const receipts = Array.isArray(response.data?.receipts)"
    },
    {
      name: "Mutation 8, Disable catch cancellation check",
      pattern: "        if (cancelled) {\n          return;\n        }\n        console.error(\"Failed to load Receipts:\", error);",
      replacement: "        if (false && cancelled) {\n          return;\n        }\n        console.error(\"Failed to load Receipts:\", error);"
    },
    {
      name: "Mutation 9, Replace page slice with .slice(0, confirmedReceipts.length)",
      pattern: ".slice(receiptPage * RECEIPTS_PER_PAGE, receiptPage * RECEIPTS_PER_PAGE + RECEIPTS_PER_PAGE)",
      replacement: ".slice(0, confirmedReceipts.length)"
    },
    {
      name: "Mutation 10, Replace loaded-empty condition",
      pattern: "{receiptLoadState === 'loaded' && confirmedReceipts.length === 0 && (",
      replacement: "{receiptLoadState !== 'loading' && confirmedReceipts.length === 0 && ("
    },
    {
      name: "Mutation 11, Change Next control to setReceiptPage(0)",
      pattern: "onClick={() => setReceiptPage(Math.min(receiptPageCount - 1, receiptPage + 1))}\n                        className=\"px-3 py-1.5 text-[10px] font-bold bg-white border border-[#dfd7d0]/40 rounded-full text-[var(--nb-charcoal)] disabled:opacity-30 cursor-pointer\"\n                      >\n                        Next",
      replacement: "onClick={() => setReceiptPage(0)}\n                        className=\"px-3 py-1.5 text-[10px] font-bold bg-white border border-[#dfd7d0]/40 rounded-full text-[var(--nb-charcoal)] disabled:opacity-30 cursor-pointer\"\n                      >\n                        Next"
    }
  ];

  let mutationsChecked = 0;
  let staleReceiptIdsAccepted = 0;
  let productModelAccepted = 0;
  let staleRequestAccepted = 0;
  let receiptTabGateAccepted = 0;
  let receiptStateAccepted = 0;
  let receiptPaginationAccepted = 0;
  let opaqueIdParsingAccepted = 0;

  for (const m of mutations) {
    let targetPattern = m.pattern;
    if (!noteDetailText.includes(targetPattern)) {
      const crlfPattern = targetPattern.replace(/\n/g, '\r\n');
      if (noteDetailText.includes(crlfPattern)) {
        targetPattern = crlfPattern;
        m.replacement = m.replacement.replace(/\n/g, '\r\n');
      } else {
        if (targetPattern === "receiptService.listReceipts(note.id)") {
          if (noteDetailText.includes("receiptService.listReceipts(note?.id)")) {
            targetPattern = "receiptService.listReceipts(note?.id)";
          }
        }
      }
    }

    if (!noteDetailText.includes(targetPattern)) {
      console.error(`RECEIPT NOTE DETAIL HOSTILE FIXTURES ERROR: Pattern for '${m.name}' not found in NoteDetail.tsx`);
      process.exit(1);
    }

    const mutatedText = noteDetailText.replace(targetPattern, m.replacement);
    mutationsChecked++;

    let accepted = false;
    try {
      validateNoteDetailReceiptSource(mutatedText, contractsText, receiptServiceText);
      accepted = true;
    } catch (e) {
      // expected failure
    }

    if (accepted) {
      if (m.name.includes("receiptIds")) {
        staleReceiptIdsAccepted++;
      } else if (m.name.includes("Receipt[]")) {
        productModelAccepted++;
      } else if (m.name.includes("setStoreReceipts")) {
        productModelAccepted++;
      } else if (m.name.includes("cancellation") || m.name.includes("Disable success") || m.name.includes("Disable catch")) {
        staleRequestAccepted++;
      } else if (m.name.includes("pdf")) {
        opaqueIdParsingAccepted++;
      } else if (m.name.includes("activeSegment")) {
        receiptTabGateAccepted++;
      } else if (m.name.includes("loaded-empty")) {
        receiptStateAccepted++;
      } else if (m.name.includes("slice") || m.name.includes("Next")) {
        receiptPaginationAccepted++;
      }
    }
  }

  if (
    staleReceiptIdsAccepted > 0 ||
    productModelAccepted > 0 ||
    staleRequestAccepted > 0 ||
    receiptTabGateAccepted > 0 ||
    receiptStateAccepted > 0 ||
    receiptPaginationAccepted > 0 ||
    opaqueIdParsingAccepted > 0
  ) {
    console.error(`RECEIPT NOTE DETAIL HOSTILE FIXTURES ERROR: Mutated source passed validation!`);
    process.exit(1);
  }

  console.log('[PASS] RECEIPT NOTE DETAIL HOSTILE FIXTURES: stale Receipt display regressions fail');
  console.log(`Receipt Note Detail hostile mutations checked: ${mutationsChecked}`);
  console.log(`Stale receiptIds regressions accepted: ${staleReceiptIdsAccepted}`);
  console.log(`Product-model regressions accepted: ${productModelAccepted}`);
  console.log(`Stale-request regressions accepted: ${staleRequestAccepted}`);
  console.log(`Receipt-tab gate regressions accepted: ${receiptTabGateAccepted}`);
  console.log(`Receipt-state regressions accepted: ${receiptStateAccepted}`);
  console.log(`Receipt-pagination regressions accepted: ${receiptPaginationAccepted}`);
  console.log(`Opaque-ID parsing regressions accepted: ${opaqueIdParsingAccepted}`);
}

assertWrongRouteFixtureFails();
assertWrongHttpMethodFixtureFails();
assertDynamicRouteNormalizationPasses();
assertQueryStringNormalizationPasses();
assertWrapperDelegateMismatchFails();
assertWrapperDelegateMatchPasses();
assertRealSignInWithAppleMatchesRegistry();
assertAllImplementedApiAdapterMethodsMatchRegistry();
assertAllRealWrapperDelegatesMatchRegistry();
assertReceiptUploadUrlDtoMatchesBackend();
assertReceiptConfirmationDtoMatchesBackend();
assertReceiptUploadOrchestrationIsCanonical();
assertReceiptListUsesBackendRecordModel();
assertNoteComposerUsesCanonicalReceiptDrafts();
assertAppUploadsReceiptDraftsAfterNoteCreation();
assertReceiptSaveFlowControlFlowFixturesFail();
assertNoteDetailLoadsCanonicalReceiptRecords();
assertNoteDetailReceiptHostileFixturesFail();

function validateLocalSessionCleanupSource(
  backendClientText,
  sessionServiceText,
  appText
) {
  // --- backendClient.ts checks ---
  // 1. Exports clearLocalSessionSecrets
  if (!backendClientText.includes('export function clearLocalSessionSecrets')) {
    throw new Error('backendClient.ts must export clearLocalSessionSecrets function.');
  }

  // Extract clearLocalSessionSecrets body
  const clearStart = backendClientText.indexOf('export function clearLocalSessionSecrets');
  const clearOpenBrace = backendClientText.indexOf('{', clearStart);
  if (clearOpenBrace === -1) {
    throw new Error('Could not find opening brace of clearLocalSessionSecrets.');
  }
  let depth = 1;
  let idx = clearOpenBrace + 1;
  while (idx < backendClientText.length && depth > 0) {
    if (backendClientText[idx] === '{') depth++;
    else if (backendClientText[idx] === '}') depth--;
    idx++;
  }
  const clearBody = backendClientText.substring(clearOpenBrace, idx);
  const normClearBody = clearBody.replace(/\s+/g, '');

  // 2. Removes nb_access_token and nb_refresh_token
  if (!normClearBody.includes('removeItem("nb_access_token")') && !normClearBody.includes("removeItem('nb_access_token')")) {
    throw new Error('clearLocalSessionSecrets must remove nb_access_token.');
  }
  if (!normClearBody.includes('removeItem("nb_refresh_token")') && !normClearBody.includes("removeItem('nb_refresh_token')")) {
    throw new Error('clearLocalSessionSecrets must remove nb_refresh_token.');
  }

  // 3. Resets: isRefreshing to false, refreshSubscribers to []
  if (!normClearBody.includes('isRefreshing=false')) {
    throw new Error('clearLocalSessionSecrets must reset isRefreshing to false.');
  }
  const subResetCount = (backendClientText.match(/refreshSubscribers\s*=\s*\[\]/g) || []).length;
  if (subResetCount < 2) {
    throw new Error('backendClient.ts must reset refreshSubscribers to [] in both success and rejection paths.');
  }

  // 4. Does not call localStorage.clear()
  if (normClearBody.includes('localStorage.clear(')) {
    throw new Error('clearLocalSessionSecrets must not call localStorage.clear().');
  }

  // 5. The failed-refresh catch calls clearLocalSessionSecrets
  const normBC = backendClientText.replace(/\s+/g, '').replace(/'/g, '"');
  if (!normBC.includes('catch(err){clearLocalSessionSecrets();')) {
    throw new Error('Failed-refresh catch block must call clearLocalSessionSecrets().');
  }

  // 6. The failed-refresh catch does not independently duplicate both removeItem calls
  const tokenRemoveCount = (backendClientText.match(/removeItem\(['"]nb_access_token['"]\)/g) || []).length;
  if (tokenRemoveCount > 1) {
    throw new Error('Failed-refresh catch must not independently duplicate token-removal logic.');
  }

  // 7. The session-expired event occurs after clearLocalSessionSecrets
  const catchIndexBC = backendClientText.indexOf('catch (err)');
  if (catchIndexBC === -1) {
    throw new Error('Could not find catch (err) block in backendClient.ts.');
  }
  const catchClearIndexBC = backendClientText.indexOf('clearLocalSessionSecrets()', catchIndexBC);
  const catchEventIndexBC = backendClientText.indexOf('nb_session_expired', catchIndexBC);
  if (catchClearIndexBC === -1 || catchEventIndexBC === -1 || catchClearIndexBC > catchEventIndexBC) {
    throw new Error('The session-expired event must occur after clearLocalSessionSecrets inside the failed-refresh catch block.');
  }

  // --- sessionService.ts checks ---
  // 8. Imports clearLocalSessionSecrets from backendClient
  if (!sessionServiceText.includes('clearLocalSessionSecrets') || !sessionServiceText.includes('backendClient')) {
    throw new Error('sessionService.ts must import clearLocalSessionSecrets from backendClient.');
  }

  // Extract signOut body
  const signOutStart = sessionServiceText.indexOf('signOut(');
  if (signOutStart === -1) {
    throw new Error('Could not find signOut function in sessionService.ts.');
  }
  const genericEnd = sessionServiceText.indexOf('>>', signOutStart);
  const searchStart = genericEnd !== -1 ? genericEnd : signOutStart;
  const signOutOpenBrace = sessionServiceText.indexOf('{', searchStart);
  if (signOutOpenBrace === -1) {
    throw new Error('Could not find opening brace of signOut in sessionService.ts.');
  }
  let signOutDepth = 1;
  let signOutIdx = signOutOpenBrace + 1;
  while (signOutIdx < sessionServiceText.length && signOutDepth > 0) {
    if (sessionServiceText[signOutIdx] === '{') signOutDepth++;
    else if (sessionServiceText[signOutIdx] === '}') signOutDepth--;
    signOutIdx++;
  }
  const signOutBody = sessionServiceText.substring(signOutOpenBrace, signOutIdx);
  const normSignOutBody = signOutBody.replace(/\s+/g, '');

  // 9. sessionService.signOut calls apiAdapter.signOut exactly once
  const apiSignOutCount = (signOutBody.match(/apiAdapter\.signOut\(\)/g) || []).length;
  if (apiSignOutCount !== 1) {
    throw new Error('sessionService.signOut must call apiAdapter.signOut exactly once.');
  }

  // 10. sessionService.signOut contains a finally block
  if (!normSignOutBody.includes('finally{')) {
    throw new Error('sessionService.signOut must contain a finally block.');
  }

  // 11. clearLocalSessionSecrets is called inside that finally block
  if (!normSignOutBody.includes('clearLocalSessionSecrets()')) {
    throw new Error('clearLocalSessionSecrets must be called inside sessionService.signOut.');
  }

  // 12. clearLocalSessionSecrets is not called only after the awaited request
  const finallyStart = normSignOutBody.indexOf('finally{');
  const clearIdx = normSignOutBody.indexOf('clearLocalSessionSecrets()');
  if (clearIdx < finallyStart) {
    throw new Error('clearLocalSessionSecrets must be called inside/after the finally block.');
  }

  // 13. The API response is returned unchanged
  if (!signOutBody.includes('return await apiAdapter.signOut()') && !signOutBody.includes('return apiAdapter.signOut()')) {
    throw new Error('sessionService.signOut must return the API response unchanged.');
  }

  // --- App.tsx checks ---
  // 14. Imports sessionService
  if (!appText.includes('sessionService') || !appText.includes('services/sessionService')) {
    throw new Error('App.tsx must import sessionService.');
  }

  // Extract handleSignOut body
  const handleSignOutStart = appText.indexOf('handleSignOut =');
  if (handleSignOutStart === -1) {
    throw new Error('Could not find handleSignOut function in App.tsx.');
  }
  const handleSignOutOpenBrace = appText.indexOf('{', handleSignOutStart);
  if (handleSignOutOpenBrace === -1) {
    throw new Error('Could not find opening brace of handleSignOut in App.tsx.');
  }
  let handleSignOutDepth = 1;
  let handleSignOutIdx = handleSignOutOpenBrace + 1;
  while (handleSignOutIdx < appText.length && handleSignOutDepth > 0) {
    if (appText[handleSignOutIdx] === '{') handleSignOutDepth++;
    else if (appText[handleSignOutIdx] === '}') handleSignOutDepth--;
    handleSignOutIdx++;
  }
  const handleSignOutBody = appText.substring(handleSignOutOpenBrace, handleSignOutIdx);
  const normHandleSignOutBody = handleSignOutBody.replace(/\s+/g, '');

  // 15. handleSignOut calls sessionService.signOut
  if (!normHandleSignOutBody.includes('sessionService.signOut()')) {
    throw new Error('handleSignOut must call sessionService.signOut().');
  }

  // 16. handleSignOut does not call apiAdapter.signOut
  if (normHandleSignOutBody.includes('apiAdapter.signOut(')) {
    throw new Error('handleSignOut must not call apiAdapter.signOut().');
  }

  // 17. Canonical session-state cleanup occurs after the sign-out try/catch
  const catchIdxApp = handleSignOutBody.indexOf('catch');
  if (catchIdxApp === -1) {
    throw new Error('Could not find catch block in handleSignOut.');
  }
  const catchOpenBraceApp = handleSignOutBody.indexOf('{', catchIdxApp);
  if (catchOpenBraceApp === -1) {
    throw new Error('Could not find catch opening brace in handleSignOut.');
  }
  let braceDepthApp = 1;
  let catchEndIdxApp = catchOpenBraceApp + 1;
  while (catchEndIdxApp < handleSignOutBody.length && braceDepthApp > 0) {
    if (handleSignOutBody[catchEndIdxApp] === '{') braceDepthApp++;
    else if (handleSignOutBody[catchEndIdxApp] === '}') braceDepthApp--;
    catchEndIdxApp++;
  }
  const postCatchText = handleSignOutBody.substring(catchEndIdxApp);
  const normPostCatch = postCatchText.replace(/\s+/g, '');

  if (
    !normPostCatch.includes(
      "clearAuthenticatedSessionState('splash')"
    )
  ) {
    throw new Error(
      "handleSignOut must call clearAuthenticatedSessionState('splash') after the try/catch block."
    );
  }

  const privateStateStart =
    appText.indexOf(
      'clearPrivateRuntimeState ='
    );

  if (privateStateStart === -1) {
    throw new Error(
      'App.tsx must define clearPrivateRuntimeState.'
    );
  }

  const privateStateOpenBrace =
    appText.indexOf(
      '{',
      privateStateStart
    );

  let privateStateDepth = 1;
  let privateStateIdx =
    privateStateOpenBrace + 1;

  while (
    privateStateIdx < appText.length &&
    privateStateDepth > 0
  ) {
    if (
      appText[privateStateIdx] === '{'
    ) {
      privateStateDepth++;
    } else if (
      appText[privateStateIdx] === '}'
    ) {
      privateStateDepth--;
    }

    privateStateIdx++;
  }

  const privateStateBody =
    appText.substring(
      privateStateOpenBrace,
      privateStateIdx
    );

  const clearStateStart =
    appText.indexOf(
      'clearAuthenticatedSessionState ='
    );

  if (clearStateStart === -1) {
    throw new Error(
      'App.tsx must define clearAuthenticatedSessionState.'
    );
  }

  const clearStateOpenBrace =
    appText.indexOf(
      '{',
      clearStateStart
    );

  let clearStateDepth = 1;
  let clearStateIdx =
    clearStateOpenBrace + 1;

  while (
    clearStateIdx < appText.length &&
    clearStateDepth > 0
  ) {
    if (
      appText[clearStateIdx] === '{'
    ) {
      clearStateDepth++;
    } else if (
      appText[clearStateIdx] === '}'
    ) {
      clearStateDepth--;
    }

    clearStateIdx++;
  }

  const clearStateBody =
    appText.substring(
      clearStateOpenBrace,
      clearStateIdx
    );

  const normalizedClearStateBody =
    (
      privateStateBody +
      clearStateBody
    ).replace(
      /\s+/g,
      ''
    );

  for (
    const requiredCall of [
      'clearLocalSessionSecrets()',
      'resetStore()',
      'resetEntitlementState()',
      'setIsAuthenticated(false)',
      'setIsAdultConfirmed(false)',
      'setPrivacyLockRequired(false)',
      'setCurrentScreen(targetScreen)',
      "setSelectedBoxId('')",
      "setSelectedNoteId('')",
      "setComposerBoxId('')",
      'setAllPeople(',
      'setToastMessage(null)',
      'setToastActionLabel(null)',
      'setOnToastAction(null)',
      "setAutosaveNotice('')",
      'setOnboardingIntroDone(false)',
      'setSampleDemoDone(false)',
      'setSelectedSetupPathVal(null)',
      'setSetupChoiceDone(false)',
      'setSampleBoxDone(false)',
      'setRealBoxDone(false)',
      'setFirstNoteSetupDone(false)',
      'setHomeCoachmarkDone(false)'
    ]
  ) {
    if (
      !normalizedClearStateBody.includes(
        requiredCall.replace(
          /\s+/g,
          ''
        )
      )
    ) {
      throw new Error(
        `clearAuthenticatedSessionState must contain ${requiredCall}.`
      );
    }
  }

  if (
    appText.includes('activeUserId') ||
    appText.includes('setActiveUserId')
  ) {
    throw new Error(
      'App.tsx must not retain unused activeUserId session state.'
    );
  }

  if (
    !appText.includes(
      'onResetSession={clearAuthenticatedSessionState}'
    )
  ) {
    throw new Error(
      'AppShell must receive the canonical session reset callback.'
    );
  }


  const appShellPath =
    path.join(
      ROOT_DIR,
      'src/components/AppShell.tsx'
    );

  const appShellText =
    fs.readFileSync(
      appShellPath,
      'utf8'
    );

  if (
    /onResetSession\([^)]*\);[\s\S]{0,40}?navigateTo\(/.test(
      appShellText
    )
  ) {
    throw new Error(
      'AppShell must not navigate after canonical session reset.'
    );
  }

  if (
    !appText.includes(
      "clearAuthenticatedSessionState('signIn');"
    )
  ) {
    throw new Error(
      'Unauthenticated routing must clear canonical session state and target Sign In.'
    );
  }

  for (
    const forbiddenResetNavigation of [
      "clearAuthenticatedSessionState('splash');\n    navigateTo(",
      "clearAuthenticatedSessionState('signIn');\n    navigateTo(",
      "clearAuthenticatedSessionState();\n    navigateTo("
    ]
  ) {
    if (
      appText.includes(
        forbiddenResetNavigation
      )
    ) {
      throw new Error(
        'Session reset paths must not call navigateTo afterward because it repopulates private history.'
      );
    }
  }

  if (
    !appText.includes(
      "clearPrivateRuntimeState('splash');"
    )
  ) {
    throw new Error(
      'Non-auth bootstrap failures must clear private runtime state without clearing session secrets.'
    );
  }


  if (
    !appText.includes(
      "window.addEventListener('nb_session_expired'"
    ) &&
    !/window\.addEventListener\(\s*['"]nb_session_expired['"]/.test(
      appText
    )
  ) {
    throw new Error(
      'App.tsx must listen for nb_session_expired and clear private state.'
    );
  }

  if (
    !appText.includes(
      "window.removeEventListener("
    ) ||
    !appText.includes(
      "'nb_session_expired'"
    )
  ) {
    throw new Error(
      'App.tsx must remove the nb_session_expired listener during effect cleanup.'
    );
  }

  if (
    !/handleSessionExpired[\s\S]*?clearAuthenticatedSessionState\([\s\S]*?['"]signIn['"]/.test(
      appText
    )
  ) {
    throw new Error(
      'The session-expired listener must run canonical cleanup and land on Sign In.'
    );
  }

  if (
    appText.includes(
      "errMsg.includes('401')"
    ) ||
    appText.includes(
      'errMsg.includes("401")'
    )
  ) {
    throw new Error(
      'Bootstrap must not classify authentication failure from message text.'
    );
  }

  if (
    !appText.includes(
      'isAuthenticationFailure(err)'
    )
  ) {
    throw new Error(
      'Bootstrap must use the canonical authentication-failure classifier.'
    );
  }

  if (
    !appText.includes(
      'void handleSignOut();'
    )
  ) {
    throw new Error(
      'Adult eligibility decline must use the canonical sign-out path.'
    );
  }

  // 18. Local state cleanup is not conditional on backend logout succeeding
  // Since it is in post-catch block, this is guaranteed.

  // 19. Profile still receives onSignOut={handleSignOut}
  if (!appText.includes('onSignOut={handleSignOut}')) {
    throw new Error('App.tsx must pass onSignOut={handleSignOut} to Profile.');
  }
}

function assertLocalSessionCleanupIsCanonical() {
  const backendClientPath = path.join(ROOT_DIR, 'src/services/backendClient.ts');
  const sessionServicePath = path.join(ROOT_DIR, 'src/services/sessionService.ts');
  const appPath = path.join(ROOT_DIR, 'src/App.tsx');

  const backendClientText = fs.readFileSync(backendClientPath, 'utf8');
  const sessionServiceText = fs.readFileSync(sessionServicePath, 'utf8');
  const appText = fs.readFileSync(appPath, 'utf8');

  try {
    validateLocalSessionCleanupSource(backendClientText, sessionServiceText, appText);
  } catch (error) {
    console.error("SESSION CLEANUP ERROR:", error.message);
    process.exit(1);
  }

  console.log('[PASS] SESSION CLEANUP: sign-out always clears local authentication secrets');
  console.log('Authentication storage keys cleared: 2');
  console.log('Refresh-state fields reset: 2');
  console.log('Direct App apiAdapter sign-out calls found: 0');
  console.log('Cleanup paths protected by finally: 1');
}

function assertLocalSessionCleanupHostileFixturesFail() {
  const backendClientPath = path.join(ROOT_DIR, 'src/services/backendClient.ts');
  const sessionServicePath = path.join(ROOT_DIR, 'src/services/sessionService.ts');
  const appPath = path.join(ROOT_DIR, 'src/App.tsx');

  const backendClientText = fs.readFileSync(backendClientPath, 'utf8');
  const sessionServiceText = fs.readFileSync(sessionServicePath, 'utf8');
  const appText = fs.readFileSync(appPath, 'utf8');

  // Verify the clean real source passes
  try {
    validateLocalSessionCleanupSource(backendClientText, sessionServiceText, appText);
  } catch (error) {
    console.error("SESSION CLEANUP HOSTILE FIXTURES ERROR: clean real source failed validation:", error.message);
    process.exit(1);
  }

  const mutations = [
    {
      name: "Mutation 1: Remove access-token deletion",
      type: "access-token",
      modify: (bc, ss, app) => {
        return {
          bc: bc.replace(/localStorage\.removeItem\(['"]nb_access_token['"]\);?/, ''),
          ss,
          app
        };
      }
    },
    {
      name: "Mutation 2: Remove refresh-token deletion",
      type: "refresh-token",
      modify: (bc, ss, app) => {
        return {
          bc: bc.replace(/localStorage\.removeItem\(['"]nb_refresh_token['"]\);?/, ''),
          ss,
          app
        };
      }
    },
    {
      name: "Mutation 3: Remove refreshSubscribers reset",
      type: "refresh-queue",
      modify: (bc, ss, app) => {
        return {
          bc: bc.replace(/refreshSubscribers\s*=\s*\[\];?/, ''),
          ss,
          app
        };
      }
    },
    {
      name: "Mutation 4: Move clearLocalSessionSecrets outside finally block",
      type: "finally-removal",
      modify: (bc, ss, app) => {
        const originalSignOut = `async signOut(): Promise<APIResponseDTO<{ success: boolean }>> {
    try {
      return await apiAdapter.signOut();
    } finally {
      clearLocalSessionSecrets();
    }
  }`;
        const mutatedSignOut = `async signOut(): Promise<APIResponseDTO<{ success: boolean }>> {
    const res = await apiAdapter.signOut();
    clearLocalSessionSecrets();
    return res;
  }`;
        return {
          bc,
          ss: ss.includes(originalSignOut) ? ss.replace(originalSignOut, mutatedSignOut) : ss.replace(/try\s*\{\s*return\s*await\s*apiAdapter\.signOut\(\);\s*\}\s*finally\s*\{\s*clearLocalSessionSecrets\(\);\s*\}/, 'const res = await apiAdapter.signOut(); clearLocalSessionSecrets(); return res;'),
          app
        };
      }
    },
    {
      name: "Mutation 5: Change App back to direct apiAdapter.signOut()",
      type: "direct-adapter",
      modify: (bc, ss, app) => {
        return {
          bc,
          ss,
          app: app.replace('sessionService.signOut()', 'apiAdapter.signOut()')
        };
      }
    },
    {
      name: "Mutation 6: Replace clearLocalSessionSecrets body with localStorage.clear()",
      type: "localStorage-clear",
      modify: (bc, ss, app) => {
        const start = bc.indexOf('export function clearLocalSessionSecrets');
        const openBrace = bc.indexOf('{', start);
        let depth = 1;
        let idx = openBrace + 1;
        while (idx < bc.length && depth > 0) {
          if (bc[idx] === '{') depth++;
          else if (bc[idx] === '}') depth--;
          idx++;
        }
        const mutatedBc = bc.substring(0, openBrace) + `{\n  localStorage.clear();\n}` + bc.substring(idx);
        return {
          bc: mutatedBc,
          ss,
          app
        };
      }
    }
  ];

  let mutationsChecked = 0;
  let missingTokenRegressionsAccepted = 0;
  let refreshQueueRegressionsAccepted = 0;
  let failurePathCleanupRegressionsAccepted = 0;
  let directAdapterRegressionsAccepted = 0;
  let overbroadStorageClearingRegressionsAccepted = 0;

  for (const m of mutations) {
    const { bc: mutatedBc, ss: mutatedSs, app: mutatedApp } = m.modify(backendClientText, sessionServiceText, appText);
    mutationsChecked++;

    let accepted = false;
    try {
      validateLocalSessionCleanupSource(mutatedBc, mutatedSs, mutatedApp);
      accepted = true;
    } catch (e) {
      // expected failure
    }

    if (accepted) {
      if (m.type === "access-token" || m.type === "refresh-token") {
        missingTokenRegressionsAccepted++;
      } else if (m.type === "refresh-queue") {
        refreshQueueRegressionsAccepted++;
      } else if (m.type === "finally-removal") {
        failurePathCleanupRegressionsAccepted++;
      } else if (m.type === "direct-adapter") {
        directAdapterRegressionsAccepted++;
      } else if (m.type === "localStorage-clear") {
        overbroadStorageClearingRegressionsAccepted++;
      }
    }
  }

  if (
    missingTokenRegressionsAccepted > 0 ||
    refreshQueueRegressionsAccepted > 0 ||
    failurePathCleanupRegressionsAccepted > 0 ||
    directAdapterRegressionsAccepted > 0 ||
    overbroadStorageClearingRegressionsAccepted > 0
  ) {
    console.error("SESSION CLEANUP HOSTILE FIXTURES ERROR: Mutated source passed validation!");
    process.exit(1);
  }

  console.log('[PASS] SESSION CLEANUP HOSTILE FIXTURES: stale-session regressions fail');
  console.log(`Session cleanup hostile mutations checked: ${mutationsChecked}`);
  console.log(`Missing-token cleanup regressions accepted: ${missingTokenRegressionsAccepted}`);
  console.log(`Refresh-queue regressions accepted: ${refreshQueueRegressionsAccepted}`);
  console.log(`Failure-path cleanup regressions accepted: ${failurePathCleanupRegressionsAccepted}`);
  console.log(`Direct-adapter regressions accepted: ${directAdapterRegressionsAccepted}`);
  console.log(`Overbroad-storage-clearing regressions accepted: ${overbroadStorageClearingRegressionsAccepted}`);
}

function validateRefreshLifecycleSource(backendClientText) {
  const normBC = backendClientText.replace(/\s+/g, '').replace(/'/g, '"');

  // 1. Checks for sessionGeneration variable and its increment
  if (!backendClientText.includes('sessionGeneration') || !backendClientText.includes('sessionGeneration += 1')) {
    throw new Error('Must include sessionGeneration increment in clearLocalSessionSecrets.');
  }

  // 2. Checks for generation check before storing/publishing newToken
  if (!normBC.includes('refreshGeneration!==sessionGeneration')) {
    throw new Error('Must check refreshGeneration against sessionGeneration before using the new token.');
  }

  // 3. Checks for typed subscriber model containing both success and failure callbacks
  if (!backendClientText.includes('refreshSubscribers: RefreshSubscriber[]')) {
    throw new Error('Must declare refreshSubscribers with type RefreshSubscriber[].');
  }

  // 4. Checks for rejectRefreshSubscribers helper
  if (!backendClientText.includes('rejectRefreshSubscribers') || !normBC.includes('rejectRefreshSubscribers(error)')) {
    throw new Error('Must call rejectRefreshSubscribers helper during cleanup.');
  }

  // 5. Checks for direct retry of the initiating request
  if (!normBC.includes('returnawaitrequest<Res>(endpoint,method,body,options)')) {
    throw new Error('Must retry the initiating request directly.');
  }

  // 6. Checks for reject/failure callback being passed in queued requests
  if (!normBC.includes('subscribeTokenRefresh((newToken)=>{') || !normBC.includes(',(error)=>{')) {
    throw new Error('Must pass reject/failure callback in queued requests.');
  }

  // 7. requestGeneration is captured from sessionGeneration before the protected fetch
  if (!normBC.includes('constrequestGeneration=sessionGeneration;')) {
    throw new Error('Must capture requestGeneration from sessionGeneration before protected fetch.');
  }

  // 8. token-gated request-generation mismatch check immediately after protected fetch
  if (!normBC.includes('response=awaitfetch(url,fetchOptions);if(token&&requestGeneration!==sessionGeneration)')) {
    throw new Error('Must check requestGeneration against sessionGeneration immediately after protected fetch.');
  }

  // 9. That check throws HTTPError status 401
  if (!normBC.includes('thrownewHTTPError(401,"Unauthorized-Sessionwascleared",null);')) {
    throw new Error('Must throw HTTPError with status 401 on request generation mismatch.');
  }

  // 10. queued subscriber success callback calls request<Res>
  if (!normBC.includes('subscribeTokenRefresh((newToken)=>{request<Res>(endpoint,method,body,options)')) {
    throw new Error('Queued subscriber success callback must call request<Res>.');
  }

  // 11. queued subscriber success callback does not call raw fetch
  if (normBC.includes('subscribeTokenRefresh((newToken)=>{') && normBC.includes('fetch(url,fetchOptions)')) {
    const callbackPart = normBC.split('subscribeTokenRefresh((newToken)=>{')[1]?.split('},(error)=>{')[0];
    if (callbackPart && callbackPart.includes('fetch(')) {
      throw new Error('Queued subscriber success callback must not call raw fetch.');
    }
  }
}

function assertRefreshLifecycleHostileFixturesFail() {
  const backendClientPath = path.join(ROOT_DIR, 'src/services/backendClient.ts');
  const backendClientText = fs.readFileSync(backendClientPath, 'utf8');

  // Verify the clean real source passes
  try {
    validateRefreshLifecycleSource(backendClientText);
  } catch (error) {
    console.error("SESSION REFRESH HOSTILE FIXTURES ERROR: clean real source failed validation:", error.message);
    process.exit(1);
  }

  const mutations = [
    {
      name: "Mutation 1: Remove the session-generation increment from clearLocalSessionSecrets",
      type: "generation-increment",
      modify: (bc) => bc.replace(/sessionGeneration\s*\+=\s*1;?/, '')
    },
    {
      name: "Mutation 2: Remove the generation check before storing the refreshed token",
      type: "generation-check",
      modify: (bc) => bc.replace(/if\s*\(\s*refreshGeneration\s*!==\s*sessionGeneration\s*\)\s*\{[^}]*\}/, '')
    },
    {
      name: "Mutation 3: Restore the success-only subscriber array",
      type: "success-only-queue",
      modify: (bc) => bc.replace(/export type RefreshSubscriber =[\s\S]*?let refreshSubscribers: RefreshSubscriber\[\] = \[\];/, 'let refreshSubscribers: ((token: string) => void)[] = [];')
    },
    {
      name: "Mutation 4: Replace subscriber rejection with silent queue-clear",
      type: "silent-queue-clear",
      modify: (bc) => bc.replace(/rejectRefreshSubscribers\(error\);?/, 'refreshSubscribers = [];')
    },
    {
      name: "Mutation 5: Remove the initiating request's direct retry",
      type: "direct-retry-removal",
      modify: (bc) => bc.replace(/return\s+await\s+request<Res>\(endpoint,\s*method,\s*body,\s*options\);?/, '')
    },
    {
      name: "Mutation 6: Remove the queued subscriber rejection callback",
      type: "rejection-callback-removal",
      modify: (bc) => {
        // Remove the second argument to subscribeTokenRefresh
        return bc.replace(/\(error\)\s*=>\s*\{\s*reject\(error\);\s*\}/, '');
      }
    },
    {
      name: "Mutation 7: Remove requestGeneration capture",
      type: "request-generation-capture",
      modify: (bc) => bc.replace(/const\s+requestGeneration\s*=\s*sessionGeneration;?/, '')
    },
    {
      name: "Mutation 8: Remove response-generation check",
      type: "response-generation-check",
      modify: (bc) => bc.replace(/if\s*\(\s*token\s*&&\s*requestGeneration\s*!==\s*sessionGeneration\s*\)\s*\{\s*throw\s+new\s+HTTPError\(\s*401,\s*['"]Unauthorized\s*-\s*Session\s*was\s*cleared['"],\s*null\s*\);?\s*\}/, '')
    },
    {
      name: "Mutation 9: Misplace response-generation check after response.json()",
      type: "misplaced-check",
      modify: (bc) => {
        const checkRegex = /if\s*\(\s*token\s*&&\s*requestGeneration\s*!==\s*sessionGeneration\s*\)\s*\{\s*throw\s+new\s+HTTPError\(\s*401,\s*['"]Unauthorized\s*-\s*Session\s*was\s*cleared['"],\s*null\s*\);?\s*\}/;
        const checkStr = bc.match(checkRegex)?.[0] || '';
        const cleaned = bc.replace(checkRegex, '');
        return cleaned.replace('return response.json();', `return response.json();\n${checkStr}`);
      }
    },
    {
      name: "Mutation 10: Restore raw fetch inside queued subscriber success callback",
      type: "raw-queued-retry",
      modify: (bc) => {
        return bc.replace(
          /request<Res>\(endpoint,\s*method,\s*body,\s*options\)\s*\.then\(resolve\)\s*\.catch\(reject\);?/,
          `headers['Authorization'] = \`Bearer \${newToken}\`;\n            fetch(url, fetchOptions)\n              .then(async (res) => {\n                if (!res.ok) {\n                  const errBody = await res.json().catch(() => null);\n                  reject(new HTTPError(res.status, res.statusText, errBody));\n                } else {\n                  resolve(await res.json());\n                }\n              })\n              .catch(reject);`
        );
      }
    }
  ];

  let mutationsChecked = 0;
  let tokenResurrectionRegressionsAccepted = 0;
  let staleResponseRegressionsAccepted = 0;
  let pendingRequestRegressionsAccepted = 0;
  let duplicateRefreshRegressionsAccepted = 0;
  let rawRetryRegressionsAccepted = 0;

  for (const m of mutations) {
    const mutatedBc = m.modify(backendClientText);
    mutationsChecked++;

    let accepted = false;
    try {
      validateRefreshLifecycleSource(mutatedBc);
      accepted = true;
    } catch (e) {
      // expected failure
    }

    if (accepted) {
      if (m.type === "generation-increment" || m.type === "generation-check") {
        tokenResurrectionRegressionsAccepted++;
      } else if (m.type === "request-generation-capture" || m.type === "response-generation-check" || m.type === "misplaced-check") {
        staleResponseRegressionsAccepted++;
      } else if (m.type === "success-only-queue" || m.type === "silent-queue-clear" || m.type === "rejection-callback-removal") {
        pendingRequestRegressionsAccepted++;
      } else if (m.type === "direct-retry-removal") {
        duplicateRefreshRegressionsAccepted++;
      } else if (m.type === "raw-queued-retry") {
        rawRetryRegressionsAccepted++;
      }
    }
  }

  if (
    tokenResurrectionRegressionsAccepted > 0 ||
    staleResponseRegressionsAccepted > 0 ||
    pendingRequestRegressionsAccepted > 0 ||
    duplicateRefreshRegressionsAccepted > 0 ||
    rawRetryRegressionsAccepted > 0
  ) {
    console.error("SESSION REFRESH HOSTILE FIXTURES ERROR: Mutated source passed validation!");
    process.exit(1);
  }

  console.log('[PASS] SESSION REFRESH HOSTILE FIXTURES: token-race and pending-request regressions fail');
  console.log(`Session refresh hostile mutations checked: ${mutationsChecked}`);
  console.log(`Token-resurrection regressions accepted: ${tokenResurrectionRegressionsAccepted}`);
  console.log(`Stale-response regressions accepted: ${staleResponseRegressionsAccepted}`);
  console.log(`Pending-request regressions accepted: ${pendingRequestRegressionsAccepted}`);
  console.log(`Duplicate-refresh regressions accepted: ${duplicateRefreshRegressionsAccepted}`);
  console.log(`Raw-retry regressions accepted: ${rawRetryRegressionsAccepted}`);
}

function assertBackendRefreshLifecycleSettlesAtRuntime() {
  const testDir = path.join(ROOT_DIR, 'temp_refresh_test_dir');
  if (fs.existsSync(testDir)) {
    fs.rmSync(testDir, { recursive: true, force: true });
  }
  fs.mkdirSync(testDir, { recursive: true });

  // Copy backendClient.ts and mock config.ts
  const realBc = fs.readFileSync(path.join(ROOT_DIR, 'src/services/backendClient.ts'), 'utf8');
  fs.writeFileSync(path.join(testDir, 'backendClient.ts'), realBc, 'utf8');

  const mockConfig = `
export function isPrototypeMode() { return false; }
export function getApiBaseUrl() { return "http://mock-api.local"; }
`;
  fs.writeFileSync(path.join(testDir, 'config.ts'), mockConfig, 'utf8');

  const testScript = `
import { request, clearLocalSessionSecrets, HTTPError } from './backendClient';

// Storage Mock
const storage: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => storage[key] || null,
  setItem: (key: string, val: string) => { storage[key] = val; },
  removeItem: (key: string) => { delete storage[key]; },
  clear: () => { for (const k in storage) delete storage[k]; }
};

if (typeof global !== 'undefined') {
  (global as any).localStorage = localStorageMock;
  (global as any).window = {
    dispatchEvent: (event: any) => {
      windowEvents[event.type]?.forEach((cb: any) => cb(event));
      return true;
    },
    addEventListener: (type: string, cb: Function) => {
      if (!windowEvents[type]) windowEvents[type] = [];
      windowEvents[type].push(cb);
    },
    removeEventListener: (type: string, cb: Function) => {
      const list = windowEvents[type] || [];
      const idx = list.indexOf(cb);
      if (idx !== -1) list.splice(idx, 1);
    }
  };
  (global as any).Event = class {
    type: string;
    constructor(type: string) { this.type = type; }
  };
}

const windowEvents: Record<string, Function[]> = {};

// Fetch mock setup
let fetchHistory: any[] = [];
let fetchHandlers: ((url: string, init: any) => Promise<any> | undefined)[] = [];

(global as any).fetch = async (url: string, init: any = {}) => {
  const method = init.method || 'GET';
  const headers = init.headers || {};
  const body = init.body ? JSON.parse(init.body) : null;
  fetchHistory.push({ url, method, headers, body });

  for (const handler of fetchHandlers) {
    const res = await handler(url, init);
    if (res !== undefined) return res;
  }
  return {
    status: 404,
    ok: false,
    statusText: 'Not Found',
    json: async () => ({ error: "Not found" })
  };
};

function mockResponse(status: number, data: any) {
  return {
    status,
    ok: status >= 200 && status < 300,
    statusText: status === 200 ? "OK" : status === 401 ? "Unauthorized" : "Error",
    json: async () => data
  };
}

let refreshCalls = 0;
let requestsLeftPending = 0;
let tokensResurrected = 0;
let staleAuthenticatedResponsesAccepted = 0;
let duplicateRefreshCalls = 0;

async function withRuntimeTimeout<T>(
  promise: Promise<T>,
  label: string,
  timeoutMs = 500
): Promise<T> {
  let timeoutId: any;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      requestsLeftPending++;
      reject(new Error("Runtime timeout: " + label));
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([promise, timeoutPromise]);
    clearTimeout(timeoutId);
    return result;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

async function runTests() {
  // --- SCENARIO 1: Refresh initiator succeeds ---
  {
    fetchHistory = [];
    fetchHandlers = [];
    for (const k in storage) delete storage[k];
    storage['nb_access_token'] = 'old-token';
    storage['nb_refresh_token'] = 'old-refresh';

    let refreshCallCount = 0;
    let protectedCallCount = 0;

    fetchHandlers.push(async (url, init) => {
      if (url.includes('/v1/protected')) {
        protectedCallCount++;
        const authHeader = init.headers?.['Authorization'];
        if (protectedCallCount === 1) {
          if (authHeader !== 'Bearer old-token') throw new Error('S1: First request must use old-token');
          return mockResponse(401, { error: 'Unauthorized' });
        } else {
          if (authHeader !== 'Bearer new-token') throw new Error('S1: Retried request must use new-token');
          return mockResponse(200, { success: true, fromRetry: true });
        }
      }
      if (url.includes('/v1/auth/refresh')) {
        refreshCallCount++;
        refreshCalls++;
        const authHeader = init.headers?.['Authorization'];
        if (authHeader !== 'Bearer old-token') throw new Error('S1: Refresh must use old-token');
        return mockResponse(200, { accessToken: 'new-token' });
      }
    });

    const result = await withRuntimeTimeout(request<any>('protected', 'GET'), "successful refresh initiator");
    if (result?.fromRetry !== true) throw new Error('S1 failed: Request did not resolve with retried response');
    if (refreshCallCount !== 1) throw new Error('S1 failed: Expected exactly 1 refresh call');
    if (storage['nb_access_token'] !== 'new-token') throw new Error('S1 failed: New token was not stored');
  }

  // --- SCENARIO 2: Concurrent requests succeed ---
  {
    fetchHistory = [];
    fetchHandlers = [];
    for (const k in storage) delete storage[k];
    storage['nb_access_token'] = 'old-token';
    storage['nb_refresh_token'] = 'old-refresh';

    let refreshCallCount = 0;
    let resolveRefreshPromise: any;
    const refreshPromise = new Promise((resolve) => { resolveRefreshPromise = resolve; });

    fetchHandlers.push(async (url, init) => {
      if (url.includes('/v1/protected')) {
        const authHeader = init.headers?.['Authorization'];
        if (authHeader === 'Bearer old-token') {
          return mockResponse(401, { error: 'Unauthorized' });
        } else if (authHeader === 'Bearer new-token') {
          return mockResponse(200, { success: true, fromRetry: true });
        }
      }
      if (url.includes('/v1/auth/refresh')) {
        refreshCallCount++;
        refreshCalls++;
        if (refreshCallCount > 1) {
          duplicateRefreshCalls++;
        }
        await refreshPromise;
        return mockResponse(200, { accessToken: 'new-token' });
      }
    });

    const promiseA = request<any>('protected', 'GET');
    await new Promise(r => setTimeout(r, 10));
    const promiseB = request<any>('protected', 'GET');

    resolveRefreshPromise();

    const [resA, resB] = await withRuntimeTimeout(Promise.all([promiseA, promiseB]), "concurrent successful requests");
    if (resA?.fromRetry !== true || resB?.fromRetry !== true) throw new Error('S2 failed: Concurrent requests did not both resolve');
    if (refreshCallCount !== 1) throw new Error('S2 failed: Expected exactly 1 refresh call');
  }

  // --- SCENARIO 3: Refresh fails ---
  {
    fetchHistory = [];
    fetchHandlers = [];
    for (const k in storage) delete storage[k];
    storage['nb_access_token'] = 'old-token';
    storage['nb_refresh_token'] = 'old-refresh';

    let refreshCallCount = 0;
    let resolveRefreshPromise: any;
    const refreshPromise = new Promise((resolve) => { resolveRefreshPromise = resolve; });

    fetchHandlers.push(async (url, init) => {
      if (url.includes('/v1/protected')) {
        return mockResponse(401, { error: 'Unauthorized' });
      }
      if (url.includes('/v1/auth/refresh')) {
        refreshCallCount++;
        refreshCalls++;
        await refreshPromise;
        return mockResponse(400, { error: 'Invalid refresh' });
      }
    });

    const promiseA = request<any>('protected', 'GET');
    await new Promise(r => setTimeout(r, 10));
    const promiseB = request<any>('protected', 'GET');

    resolveRefreshPromise();

    let errA: any, errB: any;
    try { await withRuntimeTimeout(promiseA, "Scenario 3 Request A"); } catch (e) { errA = e; }
    try { await withRuntimeTimeout(promiseB, "Scenario 3 Request B"); } catch (e) { errB = e; }

    if (!errA || errA.status !== 401) throw new Error('S3 failed: Expected Request A to reject with 401');
    if (!errB || errB.status !== 401) throw new Error('S3 failed: Expected Request B to reject with 401');
    if (storage['nb_access_token'] !== undefined || storage['nb_refresh_token'] !== undefined) {
      throw new Error('S3 failed: Tokens should be deleted upon failed refresh');
    }
  }

  // --- SCENARIO 4: Cleanup during refresh ---
  {
    fetchHistory = [];
    fetchHandlers = [];
    for (const k in storage) delete storage[k];
    storage['nb_access_token'] = 'old-token';
    storage['nb_refresh_token'] = 'old-refresh';

    let refreshCallCount = 0;
    let protectedRetryCount = 0;
    let resolveRefreshPromise: any;
    const refreshPromise = new Promise((resolve) => { resolveRefreshPromise = resolve; });

    fetchHandlers.push(async (url, init) => {
      if (url.includes('/v1/protected')) {
        const authHeader = init.headers?.['Authorization'];
        if (authHeader === 'Bearer old-token') {
          return mockResponse(401, { error: 'Unauthorized' });
        } else {
          protectedRetryCount++;
          return mockResponse(200, { success: true });
        }
      }
      if (url.includes('/v1/auth/refresh')) {
        refreshCallCount++;
        refreshCalls++;
        await refreshPromise;
        return mockResponse(200, { accessToken: 'new-token' });
      }
    });

    const promiseA = request<any>('protected', 'GET');
    await new Promise(r => setTimeout(r, 10));

    // Sign out clears secrets
    clearLocalSessionSecrets();

    resolveRefreshPromise();

    let errA: any;
    try { await withRuntimeTimeout(promiseA, "cleanup-during-refresh request"); } catch (e) { errA = e; }

    if (!errA) throw new Error('S4 failed: Request A should have been rejected');
    if (protectedRetryCount > 0) throw new Error('S4 failed: No protected retry should occur');
    if (storage['nb_access_token'] !== undefined || storage['nb_refresh_token'] !== undefined) {
      tokensResurrected++;
      throw new Error('S4 failed: Stale refresh resurrected tokens');
    }
  }

  // --- SCENARIO 5: normal request response arrives after cleanup ---
  {
    fetchHistory = [];
    fetchHandlers = [];
    for (const k in storage) delete storage[k];
    storage['nb_access_token'] = 'live-token';
    storage['nb_refresh_token'] = 'live-refresh';

    let fetchResolve: any;
    const fetchPromise = new Promise((resolve) => { fetchResolve = resolve; });
    let refreshOccurred = false;
    let protectedRequestCount = 0;

    fetchHandlers.push(async (url, init) => {
      if (url.includes('/v1/protected')) {
        protectedRequestCount++;
        await fetchPromise;
        return mockResponse(200, { secretData: "confidential" });
      }
      if (url.includes('/v1/auth/refresh')) {
        refreshOccurred = true;
        return mockResponse(200, { accessToken: 'new-token' });
      }
    });

    const promise = request<any>('protected', 'GET');
    await new Promise(r => setTimeout(r, 10));

    // Sign out clears secrets
    clearLocalSessionSecrets();

    // Now resolve the protected fetch
    fetchResolve();

    let err: any;
    let data: any;
    try {
      data = await withRuntimeTimeout(promise, "Scenario 5 normal request");
    } catch (e) {
      err = e;
    }

    if (data !== undefined) {
      staleAuthenticatedResponsesAccepted++;
      throw new Error('S5 failed: response body was returned after cleanup!');
    }
    if (!err || err.status !== 401) throw new Error('S5 failed: request did not reject with 401');
    if (storage['nb_access_token'] !== undefined || storage['nb_refresh_token'] !== undefined) {
      throw new Error('S5 failed: storage tokens remained after cleanup');
    }
    if (refreshOccurred) throw new Error('S5 failed: refresh request occurred');
    if (protectedRequestCount !== 1) throw new Error('S5 failed: unexpected retry or additional request occurred');
  }

  // --- SCENARIO 6: queued retries invalidated by cleanup ---
  {
    fetchHistory = [];
    fetchHandlers = [];
    for (const k in storage) delete storage[k];
    storage['nb_access_token'] = 'old-token';
    storage['nb_refresh_token'] = 'old-refresh';

    let refreshCallCount = 0;
    let initialProtectedCalls = 0;
    let retryProtectedCalls = 0;

    let resolveRefreshPromise: any;
    const refreshPromise = new Promise((resolve) => { resolveRefreshPromise = resolve; });

    let resolveRetryPromises: any;
    const retryPromise = new Promise((resolve) => { resolveRetryPromises = resolve; });

    fetchHandlers.push(async (url, init) => {
      if (url.includes('/v1/protected')) {
        const authHeader = init.headers?.['Authorization'];
        if (authHeader === 'Bearer old-token') {
          initialProtectedCalls++;
          return mockResponse(401, { error: 'Unauthorized' });
        } else if (authHeader === 'Bearer new-token') {
          retryProtectedCalls++;
          await retryPromise;
          return mockResponse(200, { secretData: "confidential-retry" });
        }
      }
      if (url.includes('/v1/auth/refresh')) {
        refreshCallCount++;
        refreshCalls++;
        await refreshPromise;
        return mockResponse(200, { accessToken: 'new-token' });
      }
    });

    const promiseA = request<any>('protected', 'GET');
    await new Promise(r => setTimeout(r, 10));
    const promiseB = request<any>('protected', 'GET');

    // Resolve the token refresh so that retries can begin and block on retryPromise
    resolveRefreshPromise();
    await new Promise(r => setTimeout(r, 20)); // let retries start

    // Sign out clears secrets
    clearLocalSessionSecrets();

    // Now resolve the protected retries
    resolveRetryPromises();

    let errA: any, errB: any;
    let dataA: any, dataB: any;
    try {
      dataA = await withRuntimeTimeout(promiseA, "Scenario 6 Promise A");
    } catch (e) {
      errA = e;
    }
    try {
      dataB = await withRuntimeTimeout(promiseB, "Scenario 6 Promise B");
    } catch (e) {
      errB = e;
    }

    if (dataA !== undefined || dataB !== undefined) {
      staleAuthenticatedResponsesAccepted++;
      throw new Error('S6 failed: response body was returned after cleanup!');
    }
    if (!errA || errA.status !== 401) throw new Error('S6 failed: Request A did not reject with 401');
    if (!errB || errB.status !== 401) throw new Error('S6 failed: Request B did not reject with 401');
    if (storage['nb_access_token'] !== undefined || storage['nb_refresh_token'] !== undefined) {
      throw new Error('S6 failed: storage tokens remained after cleanup');
    }
    if (refreshCallCount !== 1) throw new Error('S6 failed: expected exactly 1 refresh call');
  }

  console.log('[PASS] SESSION REFRESH RUNTIME: refresh, queue, failure, and sign-out races settle safely');
  console.log('Refresh runtime scenarios checked: 6');
  console.log('Requests left pending: ' + requestsLeftPending);
  console.log('Tokens resurrected after cleanup: ' + tokensResurrected);
  console.log('Stale authenticated responses accepted: ' + staleAuthenticatedResponsesAccepted);
  console.log('Duplicate refresh calls: ' + duplicateRefreshCalls);
}

runTests().catch(err => {
  console.error('RUNTIME TEST RUNNER EXCEPTION:', err);
  process.exit(1);
});
`;

  fs.writeFileSync(path.join(testDir, 'temp-test.ts'), testScript, 'utf8');

  // Compile using esbuild
  try {
    execSync(`npx esbuild ${path.join(testDir, 'temp-test.ts')} --bundle --platform=node --define:import.meta.env.DEV=true --define:import.meta.env.VITE_DEV_OVERRIDE_DEVELOPER=\\"true\\" --define:import.meta.env.VITE_NOTEBOX_APP_ENV=\\"test\\" --define:import.meta.env.VITE_NOTEBOX_PROTOTYPE_MODE=\\"true\\" --define:import.meta.env.VITE_NOTEBOX_API_BASE_URL=\\"http://localhost:3000\\" --outfile=${path.join(testDir, 'temp-test.js')}`);
    // Run the compiled script
    const output = execSync(`node ${path.join(testDir, 'temp-test.js')}`, { encoding: 'utf8' });
    console.log(output.trim());
  } catch (err) {
    console.error("RUNTIME TEST FAILED:", err.message);
    if (err.stdout) console.error("STDOUT:", err.stdout);
    if (err.stderr) console.error("STDERR:", err.stderr);
    process.exit(1);
  } finally {
    // Clean up temporary directory
    fs.rmSync(testDir, { recursive: true, force: true });
  }
}

assertLocalSessionCleanupIsCanonical();
assertLocalSessionCleanupHostileFixturesFail();
assertRefreshLifecycleHostileFixturesFail();
assertBackendRefreshLifecycleSettlesAtRuntime();


// --- ROUTE PARITY & CONTRACT VALIDATION TESTS (GATE 3) ---
console.log('\n--- STARTING ROUTE PARITY & CONTRACT VALIDATION TESTS (GATE 3) ---');

const servicesDir = path.resolve(ROOT_DIR, 'src/services');
const serviceFiles = fs.readdirSync(servicesDir).filter(f => f.endsWith('.ts') && f !== 'config.ts' && f !== 'backendClient.ts');

const discoveredMethods = []; // list of { file, methodName }

for (const file of serviceFiles) {
  const filePath = path.join(servicesDir, file);
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  const fileRelative = `src/services/${file}`;

  if (file === 'storeKitService.ts') {
    const fnRegex = /export\s+(?:async\s+)?function\s+(\w+)/g;
    let match;
    while ((match = fnRegex.exec(content)) !== null) {
      discoveredMethods.push({ file: fileRelative, methodName: match[1] });
    }
  } else {
    const methodRegex = /^  (?:async\s+)?([a-zA-Z0-9_]+)\s*\(/;
    for (const line of lines) {
      const match = methodRegex.exec(line);
      if (match) {
        discoveredMethods.push({ file: fileRelative, methodName: match[1] });
      }
    }
  }
}

const registryPath = path.resolve(ROOT_DIR, 'scripts/frontend-service-registry.json');
if (!fs.existsSync(registryPath)) {
  console.error('\x1b[31m[ERROR]\x1b[0m Registry file scripts/frontend-service-registry.json is missing!');
  process.exit(1);
}

let registry;
try {
  registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
} catch (err) {
  console.error('\x1b[31m[ERROR]\x1b[0m Registry file is invalid JSON:', err.message);
  process.exit(1);
}

if (!Array.isArray(registry)) {
  console.error('\x1b[31m[ERROR]\x1b[0m Registry must be a JSON array!');
  process.exit(1);
}

const validStatuses = ['implemented_backend_route', 'backend_dependency', 'prototype_only'];
const validHttpMethods = ['GET', 'POST', 'PATCH', 'DELETE', 'NONE'];

for (let idx = 0; idx < registry.length; idx++) {
  const entry = registry[idx];
  const requiredFields = ['file', 'methodName', 'httpMethod', 'route', 'status', 'notes'];
  for (const field of requiredFields) {
    if (entry[field] === undefined) {
      console.error(`\x1b[31m[ERROR]\x1b[0m Registry entry at index ${idx} is missing required field "${field}".`);
      hasErrors = true;
    }
  }

  if (entry.status && !validStatuses.includes(entry.status)) {
    console.error(`\x1b[31m[ERROR]\x1b[0m Registry entry at index ${idx} has invalid status "${entry.status}".`);
    hasErrors = true;
  }

  if (entry.httpMethod && !validHttpMethods.includes(entry.httpMethod)) {
    console.error(`\x1b[31m[ERROR]\x1b[0m Registry entry at index ${idx} has invalid httpMethod "${entry.httpMethod}".`);
    hasErrors = true;
  }
}

// Map lists to keys for easy comparison
const discoveredKeys = discoveredMethods.map(m => `${m.file}#${m.methodName}`);
const registryKeys = registry.map(r => `${r.file}#${r.methodName}`);

// 1. Missing from registry
const missingFromRegistry = discoveredMethods.filter(m => !registryKeys.includes(`${m.file}#${m.methodName}`));
for (const m of missingFromRegistry) {
  console.error(`\x1b[31m[ERROR]\x1b[0m Exported service method ${m.methodName} in ${m.file} is missing from the registry.`);
  hasErrors = true;
}

// 2. Extra in registry (does not exist in source file)
const extraInRegistry = registry.filter(r => !discoveredKeys.includes(`${r.file}#${r.methodName}`));
for (const r of extraInRegistry) {
  console.error(`\x1b[31m[ERROR]\x1b[0m Registry lists extra/non-existent method ${r.methodName} for ${r.file}.`);
  hasErrors = true;
}

console.log(`Exported service method count: ${discoveredMethods.length}`);
console.log(`Registry entry count: ${registry.length}`);
console.log(`Missing method count: ${missingFromRegistry.length}`);
console.log(`Extra registry entry count: ${extraInRegistry.length}`);

// No /api routes validation
for (const entry of registry) {
  if (entry.route && entry.route.startsWith('/api')) {
    console.error(`\x1b[31m[ERROR]\x1b[0m Registry entry for ${entry.methodName} has forbidden /api route: "${entry.route}"`);
    hasErrors = true;
  }
}

for (const file of serviceFiles) {
  const filePath = path.join(servicesDir, file);
  const content = fs.readFileSync(filePath, 'utf8');
  if (content.includes("'/api/") || content.includes('"/api/')) {
    console.error(`\x1b[31m[ERROR]\x1b[0m Service file "src/services/${file}" contains forbidden /api/ call!`);
    hasErrors = true;
  }
}

// Route matching function
function routeMatches(pattern, actualPath) {
  const patternParts = pattern.split('/');
  const actualParts = actualPath.split('/');
  if (patternParts.length !== actualParts.length) return false;
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      continue;
    }
    if (patternParts[i] !== actualParts[i]) {
      return false;
    }
  }
  return true;
}

// Validate implemented backend routes against backend-route-manifest.json
const manifestPath = path.resolve(ROOT_DIR, 'scripts/backend-route-manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const manifestRoutes = manifest.routes;

for (const entry of registry) {
  if (entry.status === 'implemented_backend_route') {
    if (entry.httpMethod === 'NONE' || entry.route === 'NONE') {
      continue;
    }
    const matchFound = manifestRoutes.some(r => r.method === entry.httpMethod && routeMatches(r.path, entry.route));
    if (!matchFound) {
      console.error(`\x1b[31m[ERROR]\x1b[0m Method "${entry.methodName}" in ${entry.file} has status implemented_backend_route but its method and route (${entry.httpMethod} ${entry.route}) is not in backend-route-manifest.json.`);
      hasErrors = true;
    }
  }
}

// Helper to extract method body
function getMethodBody(fileContent, methodName) {
  const lines = fileContent.split('\n');
  let startIdx = -1;
  let endIdx = -1;
  let braceCount = 0;
  let insideMethod = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!insideMethod) {
      const methodRegex = new RegExp(`^(?:\\s\\s(?:async\\s+)?|export\\s+(?:async\\s+)?function\\s+)${methodName}\\b`);
      if (methodRegex.test(line)) {
        insideMethod = true;
        startIdx = i;
        braceCount = 0;
        const opens = (line.match(/\{/g) || []).length;
        const closes = (line.match(/\}/g) || []).length;
        braceCount += (opens - closes);
        if (braceCount === 0 && opens > 0) {
          endIdx = i;
          break;
        }
      }
    } else {
      const opens = (line.match(/\{/g) || []).length;
      const closes = (line.match(/\}/g) || []).length;
      braceCount += (opens - closes);
      if (braceCount <= 0) {
        endIdx = i;
        break;
      }
    }
  }

  if (startIdx !== -1 && endIdx !== -1) {
    return lines.slice(startIdx, endIdx + 1).join('\n');
  }
  return '';
}

// Validate backend dependency methods
let invalidDependencyCount = 0;
let backendDependencyCount = 0;

for (const entry of registry) {
  if (entry.status === 'backend_dependency') {
    backendDependencyCount++;
    const fileContent = fs.readFileSync(path.join(ROOT_DIR, entry.file), 'utf8');
    const body = getMethodBody(fileContent, entry.methodName);
    if (!body) {
      console.error(`\x1b[31m[ERROR]\x1b[0m Could not extract body for backend_dependency method ${entry.methodName} in ${entry.file}`);
      hasErrors = true;
      invalidDependencyCount++;
      continue;
    }

    if (entry.file.endsWith('apiAdapter.ts')) {
      if (!body.includes('throw new BackendRouteNotImplemented')) {
        console.error(`\x1b[31m[ERROR]\x1b[0m Method "${entry.methodName}" in apiAdapter.ts is marked backend_dependency but does not throw BackendRouteNotImplemented.`);
        hasErrors = true;
        invalidDependencyCount++;
      }
      const throwIdx = body.indexOf('throw new BackendRouteNotImplemented');
      const mutationKeywords = ['mockBackendState', 'localStorage', 'setStoreNotes', 'setStoreReceipts', 'setStoreBoxes', 'setStorePeople'];
      for (const keyword of mutationKeywords) {
        const mutIdx = body.indexOf(keyword);
        if (mutIdx !== -1 && mutIdx < throwIdx) {
          console.error(`\x1b[31m[ERROR]\x1b[0m Method "${entry.methodName}" in apiAdapter.ts mutates state/storage (keyword: "${keyword}") before throwing.`);
          hasErrors = true;
          invalidDependencyCount++;
        }
      }
      if (body.includes('backendRequest')) {
        console.error(`\x1b[31m[ERROR]\x1b[0m Method "${entry.methodName}" in apiAdapter.ts is marked backend_dependency but calls backendRequest.`);
        hasErrors = true;
        invalidDependencyCount++;
      }
    } else {
      const delegatesToAdapter = body.includes('apiAdapter.');
      const throwsDirectly = body.includes('throw new BackendRouteNotImplemented');
      if (!delegatesToAdapter && !throwsDirectly) {
        console.error(`\x1b[31m[ERROR]\x1b[0m Wrapper method "${entry.methodName}" in "${entry.file}" is marked backend_dependency but neither throws directly nor delegates to apiAdapter.`);
        hasErrors = true;
        invalidDependencyCount++;
      }
      const mutationKeywords = ['mockBackendState', 'localStorage', 'setStoreNotes', 'setStoreReceipts', 'setStoreBoxes', 'setStorePeople'];
      for (const keyword of mutationKeywords) {
        if (body.includes(keyword)) {
          console.error(`\x1b[31m[ERROR]\x1b[0m Wrapper method "${entry.methodName}" in "${entry.file}" is marked backend_dependency but contains mutation keyword "${keyword}".`);
          hasErrors = true;
          invalidDependencyCount++;
        }
      }
    }
  }
}

// Print counts for report parity
console.log(`backend_dependency count: ${backendDependencyCount}`);
console.log(`invalid dependency count: ${invalidDependencyCount}`);

// --- ACCOUNT DELETION TESTS (GATE 5, CHUNK 2) ---
console.log('\n--- STARTING ACCOUNT DELETION TESTS (GATE 5, CHUNK 2) ---');

function extractInterfaceBodyBalanced(text, interfaceName) {
  const index = text.indexOf(`interface ${interfaceName}`);
  if (index === -1) throw new Error(`Could not find interface ${interfaceName}`);
  const startBrace = text.indexOf('{', index);
  if (startBrace === -1) throw new Error(`Could not find opening brace for ${interfaceName}`);
  let braceCount = 1;
  let i = startBrace + 1;
  while (i < text.length && braceCount > 0) {
    if (text[i] === '{') braceCount++;
    else if (text[i] === '}') braceCount--;
    i++;
  }
  return text.substring(startBrace + 1, i - 1);
}

function extractMethodBodyBalanced(text, methodName) {
  const index = text.indexOf(methodName);
  if (index === -1) throw new Error(`Could not find method ${methodName}`);
  const startBrace = text.indexOf('{', index);
  if (startBrace === -1) throw new Error(`Could not find opening brace for ${methodName}`);
  let braceCount = 1;
  let i = startBrace + 1;
  while (i < text.length && braceCount > 0) {
    if (text[i] === '{') braceCount++;
    else if (text[i] === '}') braceCount--;
    i++;
  }
  return text.substring(startBrace + 1, i - 1);
}

function validateAccountDeletionSource(contractsText, apiAdapterText, profileText) {
  // PART 3: Validate the exact deletion response DTO
  const dtoBody = extractInterfaceBodyBalanced(contractsText, "CreateAccountDeletionJobResponse");
  const fields = [];
  const fieldRegex = /(\w+)\s*(\?)?\s*:/g;
  let match;
  while ((match = fieldRegex.exec(dtoBody)) !== null) {
    fields.push({ name: match[1], optional: !!match[2] });
  }

  // Reject additional fields or forbidden keywords
  const forbiddenKeywords = ['deletionJob', 'status', 'requestedAt', 'completedAt', 'userId'];
  for (const f of fields) {
    if (forbiddenKeywords.includes(f.name)) {
      throw new Error("ACCOUNT DELETION CONTRACT: response DTO must contain only success, message, and optional jobId");
    }
  }

  const successField = fields.find(f => f.name === 'success');
  const messageField = fields.find(f => f.name === 'message');
  const jobIdField = fields.find(f => f.name === 'jobId');

  if (fields.length !== 3 || !successField || successField.optional || !messageField || messageField.optional || !jobIdField || !jobIdField.optional) {
    throw new Error("ACCOUNT DELETION CONTRACT: response DTO must contain only success, message, and optional jobId");
  }

  // PART 4: Validate the exact adapter method
  const adapterMethodBody = extractMethodBodyBalanced(apiAdapterText, "createAccountDeletionJob");
  const normAdapterBody = adapterMethodBody.replace(/\s+/g, '').replace(/['"`]/g, '"').replace(/;/g, '');

  const reqCallNormalized = 'backendRequest<CreateAccountDeletionJobResponse>("account/delete","POST")';
  if (!normAdapterBody.includes(reqCallNormalized) || !normAdapterBody.includes('return{data:res}')) {
    throw new Error("ACCOUNT DELETION CONTRACT: adapter must return the flat implemented backend response");
  }

  if (normAdapterBody.includes('backendRequest<AccountDeletionJob>') || normAdapterBody.includes('deletionJob') || normAdapterBody.includes('getAccountDeletionJobStatus') || normAdapterBody.includes('setInterval') || normAdapterBody.includes('clearInterval')) {
    throw new Error("ACCOUNT DELETION CONTRACT: adapter must return the flat implemented backend response");
  }

  // PART 5: Validate prototype behavior
  if (!normAdapterBody.includes('success:true')) {
    throw new Error("ACCOUNT DELETION CONTRACT: prototype creation must not fabricate a deletion-job lifecycle");
  }
  if (adapterMethodBody.includes('mockBackendState.deletionJobs') || adapterMethodBody.includes('pending') || adapterMethodBody.includes('processing') || adapterMethodBody.includes('completed')) {
    throw new Error("ACCOUNT DELETION CONTRACT: prototype creation must not fabricate a deletion-job lifecycle");
  }

  // PART 6: Validate the Profile service boundary
  const hasImport = /import\s*\{\s*accountDeletionService\s*\}\s*from\s*['"].*accountDeletionService['"]/.test(profileText);
  if (!hasImport) {
    throw new Error("ACCOUNT DELETION CONTRACT: Profile must use the canonical accountDeletionService without polling");
  }

  if (/\bapiAdapter\b/.test(profileText)) {
    throw new Error("ACCOUNT DELETION CONTRACT: Profile must use the canonical accountDeletionService without polling");
  }

  const count = (profileText.match(/accountDeletionService\.createAccountDeletionJob/g) || []).length;
  if (count !== 1) {
    throw new Error("ACCOUNT DELETION CONTRACT: Profile must use the canonical accountDeletionService without polling");
  }

  const forbiddenInProfile = [
    'getAccountDeletionJobStatus',
    'setInterval',
    'clearInterval',
    'deleteIntervalRef',
    'deleteJobId',
    'deleteStatus',
    'isPrototypeMode'
  ];
  for (const kw of forbiddenInProfile) {
    if (profileText.includes(kw)) {
      throw new Error("ACCOUNT DELETION CONTRACT: Profile must use the canonical accountDeletionService without polling");
    }
  }

  // PART 7: Validate handleDeleteAccount control flow
  const handleIdx = profileText.indexOf('handleDeleteAccount');
  if (handleIdx === -1) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }
  const startBrace = profileText.indexOf('{', handleIdx);
  if (startBrace === -1) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }
  let braceCount = 1;
  let i = startBrace + 1;
  while (i < profileText.length && braceCount > 0) {
    if (profileText[i] === '{') braceCount++;
    else if (profileText[i] === '}') braceCount--;
    i++;
  }
  const handleDeleteAccountBody = profileText.substring(startBrace + 1, i - 1);
  const normHandleBody = handleDeleteAccountBody.replace(/\s+/g, '').replace(/['"`]/g, '"').replace(/;/g, '');

  const guardIdx = normHandleBody.indexOf('if(isDeleting)return');
  if (guardIdx === -1) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }

  const setDeletingIdx = normHandleBody.indexOf('setIsDeleting(true)');
  if (setDeletingIdx === -1 || setDeletingIdx < guardIdx) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }

  const callIdx = normHandleBody.indexOf('accountDeletionService.createAccountDeletionJob()');
  if (callIdx === -1 || callIdx < setDeletingIdx) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }

  const successIdx = normHandleBody.indexOf('res?.data?.success===true');
  const successIdx2 = normHandleBody.indexOf('response?.data?.success===true');
  const finalSuccessIdx = successIdx !== -1 ? successIdx : successIdx2;
  if (finalSuccessIdx === -1 || finalSuccessIdx < callIdx) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }

  const signOutIdx = normHandleBody.indexOf('onSignOut()');
  if (signOutIdx === -1 || signOutIdx < finalSuccessIdx) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }

  const catchIdx = normHandleBody.indexOf('catch(');
  const finallyIdx = normHandleBody.indexOf('finally{');

  if (catchIdx !== -1 && signOutIdx > catchIdx && (finallyIdx === -1 || signOutIdx < finallyIdx)) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }
  if (finallyIdx !== -1 && signOutIdx > finallyIdx) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }

  if (handleDeleteAccountBody.includes('resetStore') || handleDeleteAccountBody.includes('localStorage') || handleDeleteAccountBody.includes('clearLocalSessionSecrets')) {
    throw new Error("ACCOUNT DELETION CONTRACT: local sign-out must occur only after explicit backend success");
  }

  // PART 8: Validate button and copy
  const requiredCopy = "Deleting your NoteBox account permanently removes your private content. Your Apple subscription is managed separately by Apple.";
  if (!profileText.includes(requiredCopy)) {
    throw new Error("ACCOUNT DELETION CONTRACT: confirmation copy and duplicate-click protection are required");
  }
  if (profileText.includes("when the backend deletion job is connected")) {
    throw new Error("ACCOUNT DELETION CONTRACT: confirmation copy and duplicate-click protection are required");
  }
  const normProfileText = profileText.replace(/\s+/g, '').replace(/['"`]/g, '"');
  if (!normProfileText.includes('disabled={isDeleting}')) {
    throw new Error("ACCOUNT DELETION CONTRACT: confirmation copy and duplicate-click protection are required");
  }
  if (!normProfileText.includes('isDeleting?"Deleting...":"DeleteAccount"')) {
    throw new Error("ACCOUNT DELETION CONTRACT: confirmation copy and duplicate-click protection are required");
  }
}

function assertAccountDeletionUsesImplementedBackendContract() {
  const contractsPath = path.join(ROOT_DIR, 'src/shared/contracts.ts');
  const apiAdapterPath = path.join(ROOT_DIR, 'src/services/apiAdapter.ts');
  const profilePath = path.join(ROOT_DIR, 'src/screens/Profile.tsx');

  const contractsText = fs.readFileSync(contractsPath, 'utf8');
  const apiAdapterText = fs.readFileSync(apiAdapterPath, 'utf8');
  const profileText = fs.readFileSync(profilePath, 'utf8');

  try {
    validateAccountDeletionSource(contractsText, apiAdapterText, profileText);
  } catch (err) {
    console.error(`\x1b[31m[ERROR]\x1b[0m assertAccountDeletionUsesImplementedBackendContract failed: ${err.message}`);
    hasErrors = true;
    return;
  }

  console.log('[PASS] ACCOUNT DELETION CONTRACT: backend success is confirmed before local sign-out');
  console.log('Account deletion response fields checked: 3');
  console.log('Deletion polling calls found: 0');
  console.log('Prototype deletion-job records created: 0');
  console.log('Unconfirmed deletion sign-outs found: 0');
  console.log('Direct Profile apiAdapter calls found: 0');
}

function assertAccountDeletionHostileFixturesFail() {
  const contractsPath = path.join(ROOT_DIR, 'src/shared/contracts.ts');
  const apiAdapterPath = path.join(ROOT_DIR, 'src/services/apiAdapter.ts');
  const profilePath = path.join(ROOT_DIR, 'src/screens/Profile.tsx');

  const contractsText = fs.readFileSync(contractsPath, 'utf8');
  const apiAdapterText = fs.readFileSync(apiAdapterPath, 'utf8');
  const profileText = fs.readFileSync(profilePath, 'utf8');

  // Confirm the clean real source passes first
  try {
    validateAccountDeletionSource(contractsText, apiAdapterText, profileText);
  } catch (err) {
    console.error(`\x1b[31m[ERROR]\x1b[0m assertAccountDeletionHostileFixturesFail failed: Clean Profile.tsx was rejected by validator! Error: ${err.message}`);
    hasErrors = true;
    return;
  }

  // Set up counters
  let dtoAccepted = 0;
  let adapterResponseAccepted = 0;
  let fakePollingAccepted = 0;
  let prematureSignOutAccepted = 0;
  let staleCopyAccepted = 0;
  let directAdapterAccepted = 0;

  const hostileMutations = [
    {
      name: "1. Replace CreateAccountDeletionJobResponse with deletionJob",
      apply: () => {
        const target = "interface CreateAccountDeletionJobResponse";
        if (!contractsText.includes(target)) throw new Error("Target 1 not found");
        const startBrace = contractsText.indexOf('{', contractsText.indexOf(target));
        const endBrace = contractsText.indexOf('}', startBrace);
        const mutatedContracts = contractsText.substring(0, startBrace + 1) + "\n  deletionJob: AccountDeletionJob;\n" + contractsText.substring(endBrace);
        validateAccountDeletionSource(mutatedContracts, apiAdapterText, profileText);
      },
      category: "DTO"
    },
    {
      name: "2. Wrap the production response as deletionJob",
      apply: () => {
        const target = "return { data: res };";
        const idx = apiAdapterText.indexOf("createAccountDeletionJob");
        const targetIdx = apiAdapterText.indexOf(target, idx);
        if (targetIdx === -1) throw new Error("Target 2 not found");
        const mutatedAdapter = apiAdapterText.substring(0, targetIdx) + "return { data: { deletionJob: res } };" + apiAdapterText.substring(targetIdx + target.length);
        validateAccountDeletionSource(contractsText, mutatedAdapter, profileText);
      },
      category: "AdapterResponse"
    },
    {
      name: "3. Change production generic to backendRequest<AccountDeletionJob>",
      apply: () => {
        const target = "backendRequest<CreateAccountDeletionJobResponse>";
        const idx = apiAdapterText.indexOf("createAccountDeletionJob");
        const targetIdx = apiAdapterText.indexOf(target, idx);
        if (targetIdx === -1) throw new Error("Target 3 not found");
        const mutatedAdapter = apiAdapterText.substring(0, targetIdx) + "backendRequest<AccountDeletionJob>" + apiAdapterText.substring(targetIdx + target.length);
        validateAccountDeletionSource(contractsText, mutatedAdapter, profileText);
      },
      category: "AdapterResponse"
    },
    {
      name: "4. Add mockBackendState.deletionJobs.push inside prototype",
      apply: () => {
        const target = "Your NoteBox account and all associated data have been permanently deleted.";
        const idx = apiAdapterText.indexOf("createAccountDeletionJob");
        const targetIdx = apiAdapterText.indexOf(target, idx);
        if (targetIdx === -1) throw new Error("Target 4 not found");
        const mutatedAdapter = apiAdapterText.substring(0, targetIdx) + target + ' mockBackendState.deletionJobs.push({ id: "job-123" });' + apiAdapterText.substring(targetIdx + target.length);
        validateAccountDeletionSource(contractsText, mutatedAdapter, profileText);
      },
      category: "FakePolling"
    },
    {
      name: "5. Move await Promise.resolve(onSignOut()) before success validation",
      apply: () => {
        const idx = profileText.indexOf("handleDeleteAccount");
        const target1 = 'if (res?.data?.success === true) {';
        const target2 = 'await Promise.resolve(onSignOut());';
        const target1Idx = profileText.indexOf(target1, idx);
        const target2Idx = profileText.indexOf(target2, idx);
        if (target1Idx === -1 || target2Idx === -1) throw new Error("Target 5 not found");
        let mutatedProfile = profileText.substring(0, target2Idx) + profileText.substring(target2Idx + target2.length);
        const target1IdxNew = mutatedProfile.indexOf(target1, idx);
        mutatedProfile = mutatedProfile.substring(0, target1IdxNew) + 'await Promise.resolve(onSignOut());\n      if (res?.data?.success === true) {' + mutatedProfile.substring(target1IdxNew + target1.length);
        validateAccountDeletionSource(contractsText, apiAdapterText, mutatedProfile);
      },
      category: "PrematureSignOut"
    },
    {
      name: "6. Remove strict success validation",
      apply: () => {
        const target = "res?.data?.success === true";
        const idx = profileText.indexOf("handleDeleteAccount");
        const targetIdx = profileText.indexOf(target, idx);
        if (targetIdx === -1) throw new Error("Target 6 not found");
        const mutatedProfile = profileText.substring(0, targetIdx) + "res?.data" + profileText.substring(targetIdx + target.length);
        validateAccountDeletionSource(contractsText, apiAdapterText, mutatedProfile);
      },
      category: "PrematureSignOut"
    },
    {
      name: "7. Add a Profile call to getAccountDeletionJobStatus",
      apply: () => {
        const target = "const handleDeleteAccount = async () => {";
        const idx = profileText.indexOf(target);
        if (idx === -1) throw new Error("Target 7 not found");
        const mutatedProfile = profileText.substring(0, idx + target.length) + "\n    const status = getAccountDeletionJobStatus;\n" + profileText.substring(idx + target.length);
        validateAccountDeletionSource(contractsText, apiAdapterText, mutatedProfile);
      },
      category: "FakePolling"
    },
    {
      name: "8. Restore legacy copy with when backend deletion job is connected",
      apply: () => {
        const target = "Deleting your NoteBox account permanently removes your private content. Your Apple subscription is managed separately by Apple.";
        if (!profileText.includes(target)) throw new Error("Target 8 not found");
        const mutatedProfile = profileText.replace(target, "This will delete your NoteBox account and private content when the backend deletion job is connected. Account deletion does not cancel Apple subscription.");
        validateAccountDeletionSource(contractsText, apiAdapterText, mutatedProfile);
      },
      category: "StaleCopy"
    },
    {
      name: "9. Change Profile back to importing and calling apiAdapter directly",
      apply: () => {
        const target1 = "import { accountDeletionService } from '../services/accountDeletionService';";
        const target2 = "accountDeletionService.createAccountDeletionJob()";
        const target1Idx = profileText.indexOf(target1);
        const target2Idx = profileText.indexOf(target2);
        if (target1Idx === -1 || target2Idx === -1) throw new Error("Target 9 not found");
        const mutatedProfile = profileText
          .replace(target1, "import { apiAdapter } from '../services/apiAdapter';")
          .replace(target2, "apiAdapter.createAccountDeletionJob()");
        validateAccountDeletionSource(contractsText, apiAdapterText, mutatedProfile);
      },
      category: "DirectAdapter"
    }
  ];

  for (const m of hostileMutations) {
    try {
      m.apply();
      // If it did not throw, it was accepted (regression did not fail!)
      console.error(`\x1b[31m[ERROR]\x1b[0m Hostile mutation was accepted (failed to detect regression): ${m.name}`);
      hasErrors = true;
      if (m.category === "DTO") dtoAccepted++;
      else if (m.category === "AdapterResponse") adapterResponseAccepted++;
      else if (m.category === "FakePolling") fakePollingAccepted++;
      else if (m.category === "PrematureSignOut") prematureSignOutAccepted++;
      else if (m.category === "StaleCopy") staleCopyAccepted++;
      else if (m.category === "DirectAdapter") directAdapterAccepted++;
    } catch (err) {
      if (err.message.includes("not found")) {
        console.error(`\x1b[31m[ERROR]\x1b[0m Original source pattern was missing for: ${m.name}`);
        hasErrors = true;
      } else {
        // Correctly caught the regression!
      }
    }
  }

  console.log('[PASS] ACCOUNT DELETION HOSTILE FIXTURES: response and sign-out regressions fail');
  console.log(`Account deletion hostile mutations checked: ${hostileMutations.length}`);
  console.log(`DTO regressions accepted: ${dtoAccepted}`);
  console.log(`Adapter-response regressions accepted: ${adapterResponseAccepted}`);
  console.log(`Fake-polling regressions accepted: ${fakePollingAccepted}`);
  console.log(`Premature sign-out regressions accepted: ${prematureSignOutAccepted}`);
  console.log(`Stale-copy regressions accepted: ${staleCopyAccepted}`);
  console.log(`Direct-adapter regressions accepted: ${directAdapterAccepted}`);
}

function getOwningTopLevelStatement(hookCall, componentBody) {
  let current = hookCall;
  while (current) {
    const parent = current.parent;
    if (!parent) {
      throw new Error("NOTE DETAIL HOOK ORDER: the component body is never reached");
    }
    if (parent === componentBody) {
      return current;
    }
    if (ts.isArrowFunction(parent) ||
        ts.isFunctionExpression(parent) ||
        ts.isFunctionDeclaration(parent) ||
        ts.isMethodDeclaration(parent) ||
        (ts.isConstructorDeclaration && ts.isConstructorDeclaration(parent)) ||
        parent.kind === ts.SyntaxKind.Constructor ||
        parent.kind === ts.SyntaxKind.GetAccessor ||
        parent.kind === ts.SyntaxKind.SetAccessor) {
      throw new Error("NOTE DETAIL HOOK ORDER: the hook belongs to another function");
    }
    current = parent;
  }
  throw new Error("NOTE DETAIL HOOK ORDER: no owning statement can be established");
}

function containsComponentExit(node) {
  let hasExit = false;
  function traverse(n) {
    if (hasExit) return;
    if (ts.isReturnStatement(n) || ts.isThrowStatement(n)) {
      hasExit = true;
      return;
    }
    if (ts.isArrowFunction(n) ||
        ts.isFunctionExpression(n) ||
        ts.isFunctionDeclaration(n) ||
        ts.isMethodDeclaration(n) ||
        (ts.isConstructorDeclaration && ts.isConstructorDeclaration(n)) ||
        n.kind === ts.SyntaxKind.Constructor ||
        n.kind === ts.SyntaxKind.GetAccessor ||
        n.kind === ts.SyntaxKind.SetAccessor) {
      return;
    }
    ts.forEachChild(n, traverse);
  }
  traverse(node);
  return hasExit;
}

function insertBeforeTopLevelMissingNoteGuard(noteDetailText, insertionText) {
  const sourceFile = ts.createSourceFile(
    'NoteDetail.tsx',
    noteDetailText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );

  let noteDetailNode = null;
  function findNoteDetail(node) {
    if (ts.isVariableDeclaration(node)) {
      if (ts.isIdentifier(node.name) && node.name.text === 'NoteDetail') {
        noteDetailNode = node;
        return;
      }
    }
    ts.forEachChild(node, findNoteDetail);
  }
  findNoteDetail(sourceFile);

  if (!noteDetailNode) {
    throw new Error("insertBeforeTopLevelMissingNoteGuard: NoteDetail not found");
  }
  const initializer = noteDetailNode.initializer;
  if (!initializer || (!ts.isArrowFunction(initializer) && !ts.isFunctionExpression(initializer))) {
    throw new Error("insertBeforeTopLevelMissingNoteGuard: component body initializer not found");
  }
  const body = initializer.body;
  if (!body || !ts.isBlock(body)) {
    throw new Error("insertBeforeTopLevelMissingNoteGuard: component body block not found");
  }

  let missingNoteGuard = null;
  let missingNoteGuardCount = 0;
  for (const stmt of body.statements) {
    if (ts.isIfStatement(stmt)) {
      const cond = stmt.expression;
      if (ts.isPrefixUnaryExpression(cond) && cond.operator === ts.SyntaxKind.ExclamationToken && ts.isIdentifier(cond.operand) && cond.operand.text === 'note') {
        missingNoteGuard = stmt;
        missingNoteGuardCount++;
      }
    }
  }

  if (!missingNoteGuard || missingNoteGuardCount !== 1) {
    throw new Error("insertBeforeTopLevelMissingNoteGuard: missing-note guard not uniquely found");
  }

  const guardStart = missingNoteGuard.getStart(sourceFile);
  const mutatedText = noteDetailText.substring(0, guardStart) + insertionText + noteDetailText.substring(guardStart);
  if (mutatedText === noteDetailText) {
    throw new Error("insertBeforeTopLevelMissingNoteGuard: mutated text is identical");
  }
  return mutatedText;
}

function validateNoteDetailHookOrderSource(noteDetailText) {
  const sourceFile = ts.createSourceFile(
    'NoteDetail.tsx',
    noteDetailText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );

  // Set parents on all nodes recursively
  function setParents(node, parent) {
    if (parent) {
      node.parent = parent;
    }
    ts.forEachChild(node, child => setParents(child, node));
  }
  setParents(sourceFile, null);

  let noteDetailNode = null;
  function findNoteDetail(node) {
    if (ts.isVariableDeclaration(node)) {
      if (ts.isIdentifier(node.name) && node.name.text === 'NoteDetail') {
        noteDetailNode = node;
        return;
      }
    }
    ts.forEachChild(node, findNoteDetail);
  }
  findNoteDetail(sourceFile);

  if (!noteDetailNode) {
    throw new Error("NOTE DETAIL HOOK ORDER: NoteDetail cannot be found");
  }
  const initializer = noteDetailNode.initializer;
  if (!initializer || (!ts.isArrowFunction(initializer) && !ts.isFunctionExpression(initializer))) {
    throw new Error("NOTE DETAIL HOOK ORDER: the component body cannot be found");
  }
  const body = initializer.body;
  if (!body || !ts.isBlock(body)) {
    throw new Error("NOTE DETAIL HOOK ORDER: the component body cannot be found");
  }

  // Find the top-level missing-note guard equivalent to:
  // if (!note) {
  //   return ...
  // }
  let missingNoteGuard = null;
  let missingNoteGuardCount = 0;
  for (const stmt of body.statements) {
    if (ts.isIfStatement(stmt)) {
      const cond = stmt.expression;
      if (ts.isPrefixUnaryExpression(cond) && cond.operator === ts.SyntaxKind.ExclamationToken && ts.isIdentifier(cond.operand) && cond.operand.text === 'note') {
        missingNoteGuard = stmt;
        missingNoteGuardCount++;
      }
    }
  }

  if (!missingNoteGuard) {
    throw new Error("NOTE DETAIL HOOK ORDER: the missing-note guard cannot be found");
  }
  if (missingNoteGuardCount > 1) {
    throw new Error("NOTE DETAIL HOOK ORDER: more than one candidate missing-note guard exists");
  }

  // Identify every React hook call in the component
  const hookNames = new Set([
    'useState', 'useEffect', 'useMemo', 'useCallback', 'useRef', 'useReducer', 'useContext', 'useLayoutEffect'
  ]);

  function isHookCall(node) {
    if (!ts.isCallExpression(node)) return false;
    const expr = node.expression;
    if (ts.isIdentifier(expr)) {
      return hookNames.has(expr.text);
    }
    if (ts.isPropertyAccessExpression(expr)) {
      if (ts.isIdentifier(expr.expression) && expr.expression.text === 'React') {
        return hookNames.has(expr.name.text);
      }
    }
    return false;
  }

  const hookCalls = [];
  function collectHookCalls(node) {
    if (isHookCall(node)) {
      hookCalls.push(node);
    }
    ts.forEachChild(node, collectHookCalls);
  }
  collectHookCalls(body);

  const guardStart = missingNoteGuard.getStart(sourceFile);
  let totalHooksChecked = hookCalls.length;
  let hooksAfterMissingNoteGuard = 0;
  let hooksAfterEarlierComponentExit = 0;
  let nestedFunctionHooks = 0;
  let conditionalHooks = 0;
  let loopHooks = 0;

  function isConditional(node, currentChild) {
    if (ts.isIfStatement(node) ||
        ts.isConditionalExpression(node) ||
        ts.isSwitchStatement(node) ||
        node.kind === ts.SyntaxKind.CaseClause ||
        node.kind === ts.SyntaxKind.DefaultClause ||
        ts.isTryStatement(node) ||
        node.kind === ts.SyntaxKind.CatchClause) {
      return true;
    }
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if (op === ts.SyntaxKind.AmpersandAmpersandToken ||
          op === ts.SyntaxKind.BarBarToken ||
          op === ts.SyntaxKind.QuestionQuestionToken) {
        if (currentChild === node.right) {
          return true;
        }
      }
    }
    return false;
  }

  for (const hookCall of hookCalls) {
    if (hookCall.getStart(sourceFile) >= guardStart) {
      hooksAfterMissingNoteGuard++;
      throw new Error("NOTE DETAIL HOOK ORDER: every hook must execute before the missing-note return");
    }

    let current = hookCall;
    while (current && current !== initializer) {
      const parent = current.parent;
      if (!parent) {
        throw new Error("NOTE DETAIL HOOK ORDER: hooks must execute in the component top-level path");
      }

      // Check if parent is a function-like node (excluding NoteDetail initializer)
      if (parent !== initializer) {
        if (ts.isArrowFunction(parent) ||
            ts.isFunctionExpression(parent) ||
            ts.isFunctionDeclaration(parent) ||
            ts.isMethodDeclaration(parent) ||
            parent.kind === ts.SyntaxKind.GetAccessor ||
            parent.kind === ts.SyntaxKind.SetAccessor) {
          nestedFunctionHooks++;
          throw new Error("NOTE DETAIL HOOK ORDER: hooks must execute in the component top-level path");
        }
      }

      // Check if parent is conditional
      if (isConditional(parent, current)) {
        conditionalHooks++;
        throw new Error("NOTE DETAIL HOOK ORDER: hooks must not execute conditionally");
      }

      // Check if parent is a loop
      if (ts.isForStatement(parent) ||
          ts.isForInStatement(parent) ||
          ts.isForOfStatement(parent) ||
          ts.isWhileStatement(parent) ||
          ts.isDoStatement(parent)) {
        loopHooks++;
        throw new Error("NOTE DETAIL HOOK ORDER: hooks must not execute inside loops");
      }

      current = parent;
    }

    // AST-based evaluation of earlier component-scope exits
    const owningStmt = getOwningTopLevelStatement(hookCall, body);
    const stmtIndex = body.statements.indexOf(owningStmt);
    if (stmtIndex === -1) {
      throw new Error("NOTE DETAIL HOOK ORDER: statement index not found");
    }
    let hasEarlierExit = false;
    for (let i = 0; i < stmtIndex; i++) {
      if (containsComponentExit(body.statements[i])) {
        hasEarlierExit = true;
        break;
      }
    }
    if (hasEarlierExit) {
      hooksAfterEarlierComponentExit++;
      throw new Error("NOTE DETAIL HOOK ORDER: hooks must not follow an earlier component exit");
    }
  }

  // PART 5: VALIDATE confirmedPeople STRUCTURALLY
  let confirmedPeopleDecls = [];
  function findConfirmedPeople(node) {
    if (ts.isVariableDeclaration(node)) {
      if (ts.isIdentifier(node.name) && node.name.text === 'confirmedPeople') {
        confirmedPeopleDecls.push(node);
      }
    }
    ts.forEachChild(node, findConfirmedPeople);
  }
  findConfirmedPeople(body);

  if (confirmedPeopleDecls.length !== 1) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }
  const cpDecl = confirmedPeopleDecls[0];

  // Require its initializer to be a useMemo call.
  const cpInit = cpDecl.initializer;
  if (!cpInit || !ts.isCallExpression(cpInit)) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }
  const cpExpr = cpInit.expression;
  let isUseMemo = false;
  if (ts.isIdentifier(cpExpr) && cpExpr.text === 'useMemo') {
    isUseMemo = true;
  } else if (ts.isPropertyAccessExpression(cpExpr) && ts.isIdentifier(cpExpr.expression) && cpExpr.expression.text === 'React' && cpExpr.name.text === 'useMemo') {
    isUseMemo = true;
  }
  if (!isUseMemo) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }

  // Require that declaration to occur before the missing-note guard.
  if (cpDecl.getStart(sourceFile) >= guardStart) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }

  // Inspect the useMemo callback. Require it to contain a note-null guard equivalent to:
  // if (!note) { return []; }
  if (cpInit.arguments.length < 1) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }
  const callback = cpInit.arguments[0];
  if (!ts.isArrowFunction(callback) && !ts.isFunctionExpression(callback)) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }
  const cbBody = callback.body;
  if (!cbBody || !ts.isBlock(cbBody)) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }

  let nullGuardStmt = null;
  for (const stmt of cbBody.statements) {
    if (ts.isIfStatement(stmt)) {
      const cond = stmt.expression;
      if (ts.isPrefixUnaryExpression(cond) && cond.operator === ts.SyntaxKind.ExclamationToken && ts.isIdentifier(cond.operand) && cond.operand.text === 'note') {
        // Now check if it returns []
        let returnsEmptyArray = false;
        const thenStmt = stmt.thenStatement;
        if (ts.isBlock(thenStmt)) {
          if (thenStmt.statements.length === 1 && ts.isReturnStatement(thenStmt.statements[0])) {
            const retExpr = thenStmt.statements[0].expression;
            if (retExpr && ts.isArrayLiteralExpression(retExpr) && retExpr.elements.length === 0) {
              returnsEmptyArray = true;
            }
          }
        } else if (ts.isReturnStatement(thenStmt)) {
          const retExpr = thenStmt.expression;
          if (retExpr && ts.isArrayLiteralExpression(retExpr) && retExpr.elements.length === 0) {
            returnsEmptyArray = true;
          }
        }
        if (returnsEmptyArray) {
          nullGuardStmt = stmt;
          break;
        }
      }
    }
  }

  if (!nullGuardStmt) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }

  // Require the call: getPeopleForNote(note.id) to occur only after the null guard.
  let getPeopleCall = null;
  function findGetPeopleCall(node) {
    if (ts.isCallExpression(node)) {
      const expr = node.expression;
      if (ts.isIdentifier(expr) && expr.text === 'getPeopleForNote') {
        getPeopleCall = node;
        return;
      }
    }
    ts.forEachChild(node, findGetPeopleCall);
  }
  findGetPeopleCall(cbBody);

  if (!getPeopleCall) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }

  if (getPeopleCall.getStart(sourceFile) <= nullGuardStmt.getStart(sourceFile)) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }

  // Inspect the dependency array
  if (cpInit.arguments.length < 2) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }
  const depArray = cpInit.arguments[1];
  if (!ts.isArrayLiteralExpression(depArray)) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }
  const deps = [];
  for (const elem of depArray.elements) {
    if (ts.isIdentifier(elem)) {
      deps.push(elem.text);
    } else {
      throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
    }
  }

  if (deps.length !== 2 || !deps.includes('getPeopleForNote') || !deps.includes('note')) {
    throw new Error("NOTE DETAIL HOOK ORDER: confirmedPeople must use one null-safe memo before the missing-note return");
  }

  let confirmedPeopleMemosChecked = 1;

  // PART 6: VALIDATE isPerspectivesLocked
  let ipLockedDecls = [];
  function findIpLocked(node) {
    if (ts.isVariableDeclaration(node)) {
      if (ts.isIdentifier(node.name) && node.name.text === 'isPerspectivesLocked') {
        ipLockedDecls.push(node);
      }
    }
    ts.forEachChild(node, findIpLocked);
  }
  findIpLocked(body);

  if (ipLockedDecls.length !== 1) {
    throw new Error("NOTE DETAIL HOOK ORDER: the constant Perspective lock must not consume a React hook");
  }
  const ipLockedDecl = ipLockedDecls[0];
  const ipLockedInit = ipLockedDecl.initializer;

  let perspectiveLockHooks = 0;
  if (ipLockedInit) {
    let hasHook = false;
    function checkHookInInit(node) {
      if (isHookCall(node)) {
        hasHook = true;
      }
      ts.forEachChild(node, checkHookInInit);
    }
    checkHookInInit(ipLockedInit);
    if (hasHook) {
      perspectiveLockHooks = 1;
      throw new Error("NOTE DETAIL HOOK ORDER: the constant Perspective lock must not consume a React hook");
    }
  }

  if (!ipLockedInit || ipLockedInit.kind !== ts.SyntaxKind.FalseKeyword) {
    throw new Error("NOTE DETAIL HOOK ORDER: the constant Perspective lock must not consume a React hook");
  }

  return {
    totalHooksChecked,
    hooksAfterMissingNoteGuard,
    hooksAfterEarlierComponentExit,
    nestedFunctionHooks,
    conditionalHooks,
    loopHooks,
    confirmedPeopleMemosChecked,
    perspectiveLockHooks
  };
}

function assertNoteDetailHooksAreUnconditional() {
  const filePath = path.join(ROOT_DIR, 'src/screens/NoteDetail.tsx');
  const noteDetailText = fs.readFileSync(filePath, 'utf-8');
  const audit = validateNoteDetailHookOrderSource(noteDetailText);
  console.log('[PASS] NOTE DETAIL HOOK ORDER: missing-note transitions keep a stable hook sequence');
  console.log('');
  console.log(`Note Detail hooks checked: ${audit.totalHooksChecked}`);
  console.log(`Note Detail hooks after missing-note return: ${audit.hooksAfterMissingNoteGuard}`);
  console.log(`Note Detail hooks after earlier component exit: ${audit.hooksAfterEarlierComponentExit}`);
  console.log(`Nested-function hooks found: ${audit.nestedFunctionHooks}`);
  console.log(`Conditional hooks found: ${audit.conditionalHooks}`);
  console.log(`Loop hooks found: ${audit.loopHooks}`);
  console.log(`Null-safe confirmedPeople memos checked: ${audit.confirmedPeopleMemosChecked}`);
  console.log(`Unnecessary Perspective-lock hooks found: ${audit.perspectiveLockHooks}`);
}

function assertNoteDetailHookOrderHostileFixturesFail() {
  const filePath = path.join(ROOT_DIR, 'src/screens/NoteDetail.tsx');
  const noteDetailText = fs.readFileSync(filePath, 'utf-8');

  let hooksAfterReturnAccepted = 0;
  let earlierComponentExitAccepted = 0;
  let nullDereferenceAccepted = 0;
  let unsafeDependencyAccepted = 0;
  let unnecessaryHookAccepted = 0;
  let nestedHookAccepted = 0;
  let conditionalHookAccepted = 0;
  let loopHookAccepted = 0;

  const cpMemoText = `  const confirmedPeople = useMemo(() => {
    if (!note) {
      return [];
    }

    return getPeopleForNote(note.id);
  }, [getPeopleForNote, note]);`;

  const hostileMutations = [
    {
      name: "Mutation 1: Move confirmedPeople below missing-note return",
      category: "Hooks-after-return",
      apply: () => {
        const guardEnd = '      </AppScreen>\n    );\n  }';
        const idx = noteDetailText.indexOf(guardEnd);
        if (idx === -1) throw new Error("Mutation 1 clean target not found");
        if (!noteDetailText.includes(cpMemoText)) throw new Error("Mutation 1 clean cpMemoText not found");
        const cleaned = noteDetailText.replace(cpMemoText, "");
        const idxCleaned = cleaned.indexOf(guardEnd);
        const mutatedText = cleaned.substring(0, idxCleaned + guardEnd.length) + "\n\n" + cpMemoText + cleaned.substring(idxCleaned + guardEnd.length);
        if (mutatedText === noteDetailText) throw new Error("Mutation 1 did not change the source");
        validateNoteDetailHookOrderSource(mutatedText);
      }
    },
    {
      name: "Mutation 2: Restore isPerspectivesLocked useMemo hook",
      category: "Unnecessary-hook",
      apply: () => {
        const target = "const isPerspectivesLocked = false;";
        if (!noteDetailText.includes(target)) throw new Error("Mutation 2 clean target not found");
        const mutatedText = noteDetailText.replace(target, `const isPerspectivesLocked = useMemo(() => {\n    return false;\n  }, []);`);
        if (mutatedText === noteDetailText) throw new Error("Mutation 2 did not change the source");
        validateNoteDetailHookOrderSource(mutatedText);
      }
    },
    {
      name: "Mutation 3: Remove null guard from confirmedPeople",
      category: "Null-dereference",
      apply: () => {
        const target = `    if (!note) {\n      return [];\n    }`;
        if (!noteDetailText.includes(target)) throw new Error("Mutation 3 clean target not found");
        const mutatedText = noteDetailText.replace(target, "");
        if (mutatedText === noteDetailText) throw new Error("Mutation 3 did not change the source");
        validateNoteDetailHookOrderSource(mutatedText);
      }
    },
    {
      name: "Mutation 4: Change dependency array to use note.id",
      category: "Unsafe-dependency",
      apply: () => {
        const target = "[getPeopleForNote, note]";
        if (!noteDetailText.includes(target)) throw new Error("Mutation 4 clean target not found");
        const mutatedText = noteDetailText.replace(target, "[getPeopleForNote, note.id]");
        if (mutatedText === noteDetailText) throw new Error("Mutation 4 did not change the source");
        validateNoteDetailHookOrderSource(mutatedText);
      }
    },
    {
      name: "Mutation 5: Replace useMemo with direct note dereference",
      category: "Null-dereference",
      apply: () => {
        if (!noteDetailText.includes(cpMemoText)) throw new Error("Mutation 5 clean cpMemoText not found");
        const mutatedText = noteDetailText.replace(cpMemoText, "  const confirmedPeople = getPeopleForNote(note.id);");
        if (mutatedText === noteDetailText) throw new Error("Mutation 5 did not change the source");
        validateNoteDetailHookOrderSource(mutatedText);
      }
    },
    {
      name: "Mutation 6: Insert post-return hook",
      category: "Hooks-after-return",
      apply: () => {
        const guardEnd = '      </AppScreen>\n    );\n  }';
        const idx = noteDetailText.indexOf(guardEnd);
        if (idx === -1) throw new Error("Mutation 6 clean target not found");
        const mutatedText = noteDetailText.substring(0, idx + guardEnd.length) + "\n\n  const [hostileState] = useState(false);" + noteDetailText.substring(idx + guardEnd.length);
        if (mutatedText === noteDetailText) throw new Error("Mutation 6 did not change the source");
        validateNoteDetailHookOrderSource(mutatedText);
      }
    },
    {
      name: "Mutation 7: nested callback hook",
      category: "Nested-hook",
      apply: () => {
        const codeToInsert = `  const hostileCallback = () => {\n    useState(false);\n  };\n\n  `;
        const mutatedText = insertBeforeTopLevelMissingNoteGuard(noteDetailText, codeToInsert);
        let threwExpected = false;
        try {
          validateNoteDetailHookOrderSource(mutatedText);
        } catch (err) {
          if (err.message === "NOTE DETAIL HOOK ORDER: hooks must execute in the component top-level path") {
            threwExpected = true;
          } else {
            console.error(`Mutation 7 threw incorrect error: ${err.message}`);
          }
        }
        if (!threwExpected) {
        } else {
          throw new Error("Caught expected regression");
        }
      }
    },
    {
      name: "Mutation 8: conditional hook",
      category: "Conditional-hook",
      apply: () => {
        const codeToInsert = `  if (activeSegment === "hostile") {\n    useState(false);\n  }\n\n  `;
        const mutatedText = insertBeforeTopLevelMissingNoteGuard(noteDetailText, codeToInsert);
        let threwExpected = false;
        try {
          validateNoteDetailHookOrderSource(mutatedText);
        } catch (err) {
          if (err.message === "NOTE DETAIL HOOK ORDER: hooks must not execute conditionally") {
            threwExpected = true;
          } else {
            console.error(`Mutation 8 threw incorrect error: ${err.message}`);
          }
        }
        if (!threwExpected) {
        } else {
          throw new Error("Caught expected regression");
        }
      }
    },
    {
      name: "Mutation 9: logical short-circuit hook",
      category: "Conditional-hook",
      apply: () => {
        const codeToInsert = `  activeSegment === "hostile" &&\n    useState(false);\n\n  `;
        const mutatedText = insertBeforeTopLevelMissingNoteGuard(noteDetailText, codeToInsert);
        let threwExpected = false;
        try {
          validateNoteDetailHookOrderSource(mutatedText);
        } catch (err) {
          if (err.message === "NOTE DETAIL HOOK ORDER: hooks must not execute conditionally") {
            threwExpected = true;
          } else {
            console.error(`Mutation 9 threw incorrect error: ${err.message}`);
          }
        }
        if (!threwExpected) {
        } else {
          throw new Error("Caught expected regression");
        }
      }
    },
    {
      name: "Mutation 10: loop hook",
      category: "Loop-hook",
      apply: () => {
        const codeToInsert = `  for (const hostileItem of []) {\n    useState(hostileItem);\n  }\n\n  `;
        const mutatedText = insertBeforeTopLevelMissingNoteGuard(noteDetailText, codeToInsert);
        let threwExpected = false;
        try {
          validateNoteDetailHookOrderSource(mutatedText);
        } catch (err) {
          if (err.message === "NOTE DETAIL HOOK ORDER: hooks must not execute inside loops") {
            threwExpected = true;
          } else {
            console.error(`Mutation 10 threw incorrect error: ${err.message}`);
          }
        }
        if (!threwExpected) {
        } else {
          throw new Error("Caught expected regression");
        }
      }
    },
    {
      name: "Mutation 11: conditional return before hook",
      category: "Earlier-component-exit",
      apply: () => {
        const codeToInsert = `  if (activeSegment === "hostile") {\n    return null;\n  }\n  const [hostileAfterReturn] = useState(false);\n\n  `;
        const mutatedText = insertBeforeTopLevelMissingNoteGuard(noteDetailText, codeToInsert);
        let threwExpected = false;
        try {
          validateNoteDetailHookOrderSource(mutatedText);
        } catch (err) {
          if (err.message === "NOTE DETAIL HOOK ORDER: hooks must not follow an earlier component exit") {
            threwExpected = true;
          } else {
            console.error(`Mutation 11 threw incorrect error: ${err.message}`);
          }
        }
        if (!threwExpected) {
        } else {
          throw new Error("Caught expected regression");
        }
      }
    },
    {
      name: "Mutation 12: switch return before hook",
      category: "Earlier-component-exit",
      apply: () => {
        const codeToInsert = `  switch (activeSegment) {\n    case "hostile":\n      return null;\n    default:\n      break;\n  }\n  const [hostileAfterSwitch] = useState(false);\n\n  `;
        const mutatedText = insertBeforeTopLevelMissingNoteGuard(noteDetailText, codeToInsert);
        let threwExpected = false;
        try {
          validateNoteDetailHookOrderSource(mutatedText);
        } catch (err) {
          if (err.message === "NOTE DETAIL HOOK ORDER: hooks must not follow an earlier component exit") {
            threwExpected = true;
          } else {
            console.error(`Mutation 12 threw incorrect error: ${err.message}`);
          }
        }
        if (!threwExpected) {
        } else {
          throw new Error("Caught expected regression");
        }
      }
    },
    {
      name: "Mutation 13: loop return before hook",
      category: "Earlier-component-exit",
      apply: () => {
        const codeToInsert = `  for (const item of []) {\n    if (item) {\n      return null;\n    }\n  }\n  const [hostileAfterLoop] = useState(false);\n\n  `;
        const mutatedText = insertBeforeTopLevelMissingNoteGuard(noteDetailText, codeToInsert);
        let threwExpected = false;
        try {
          validateNoteDetailHookOrderSource(mutatedText);
        } catch (err) {
          if (err.message === "NOTE DETAIL HOOK ORDER: hooks must not follow an earlier component exit") {
            threwExpected = true;
          } else {
            console.error(`Mutation 13 threw incorrect error: ${err.message}`);
          }
        }
        if (!threwExpected) {
        } else {
          throw new Error("Caught expected regression");
        }
      }
    },
    {
      name: "Mutation 14: conditional throw before hook",
      category: "Earlier-component-exit",
      apply: () => {
        const codeToInsert = `  if (activeSegment === "hostile") {\n    throw new Error("hostile error");\n  }\n  const [hostileAfterThrow] = useState(false);\n\n  `;
        const mutatedText = insertBeforeTopLevelMissingNoteGuard(noteDetailText, codeToInsert);
        let threwExpected = false;
        try {
          validateNoteDetailHookOrderSource(mutatedText);
        } catch (err) {
          if (err.message === "NOTE DETAIL HOOK ORDER: hooks must not follow an earlier component exit") {
            threwExpected = true;
          } else {
            console.error(`Mutation 14 threw incorrect error: ${err.message}`);
          }
        }
        if (!threwExpected) {
        } else {
          throw new Error("Caught expected regression");
        }
      }
    }
  ];

  for (const m of hostileMutations) {
    try {
      m.apply();
      console.error(`\x1b[31m[ERROR]\x1b[0m Note Detail hostile mutation was accepted: ${m.name}`);
      hasErrors = true;
      if (m.category === "Hooks-after-return") hooksAfterReturnAccepted++;
      else if (m.category === "Earlier-component-exit") earlierComponentExitAccepted++;
      else if (m.category === "Null-dereference") nullDereferenceAccepted++;
      else if (m.category === "Unsafe-dependency") unsafeDependencyAccepted++;
      else if (m.category === "Unnecessary-hook") unnecessaryHookAccepted++;
      else if (m.category === "Nested-hook") nestedHookAccepted++;
      else if (m.category === "Conditional-hook") conditionalHookAccepted++;
      else if (m.category === "Loop-hook") loopHookAccepted++;
    } catch (err) {
      // Correctly caught the regression!
    }
  }

  console.log('[PASS] NOTE DETAIL HOOK HOSTILE FIXTURES: conditional-hook regressions fail');
  console.log('');
  console.log(`Note Detail hook hostile mutations checked: ${hostileMutations.length}`);
  console.log(`Hooks-after-return regressions accepted: ${hooksAfterReturnAccepted}`);
  console.log(`Earlier-component-exit regressions accepted: ${earlierComponentExitAccepted}`);
  console.log(`Null-dereference regressions accepted: ${nullDereferenceAccepted}`);
  console.log(`Unsafe-dependency regressions accepted: ${unsafeDependencyAccepted}`);
  console.log(`Unnecessary-hook regressions accepted: ${unnecessaryHookAccepted}`);
  console.log(`Nested-hook regressions accepted: ${nestedHookAccepted}`);
  console.log(`Conditional-hook regressions accepted: ${conditionalHookAccepted}`);
  console.log(`Loop-hook regressions accepted: ${loopHookAccepted}`);

  if (hooksAfterReturnAccepted > 0 ||
      earlierComponentExitAccepted > 0 ||
      nullDereferenceAccepted > 0 ||
      unsafeDependencyAccepted > 0 ||
      unnecessaryHookAccepted > 0 ||
      nestedHookAccepted > 0 ||
      conditionalHookAccepted > 0 ||
      loopHookAccepted > 0) {
    hasErrors = true;
  }
}

assertAccountDeletionUsesImplementedBackendContract();
assertAccountDeletionHostileFixturesFail();

assertNoteDetailHooksAreUnconditional();
assertNoteDetailHookOrderHostileFixturesFail();

if (hasErrors) {
  console.log('\n\x1b[31m[FAIL]\x1b[0m Route parity, service status, or account deletion checks failed.');
  process.exit(1);
} else {
  console.log('\n\x1b[32m[PASS]\x1b[0m All service files, route parity, and account deletion checks passed!');
  process.exit(0);
}
