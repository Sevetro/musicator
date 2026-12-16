import { execFileSync, spawn } from "node:child_process";

const mode = process.argv[2] === "dev" ? "dev" : "start";
const port = 3988;
const base = `http://localhost:${port}`;

// path, expected status, text the page must contain
const routes = [
  ["/", 200],
  ["/projects", 200],
  ["/projects/new", 200],
  ["/projects/0", 200],
  ["/login", 200],
  ["/register", 200],
  ["/email_sent/jan%40example.com", 200, "jan@example.com"],
  ["/confirmation_success", 200],
  ["/api/health", 200, '"ok"'],
  ["/does-not-exist", 404],
];

const isUp = () =>
  fetch(base).then(
    () => true,
    () => false,
  );

if (await isUp()) {
  console.error(`Port ${port} is already in use`);
  process.exit(1);
}

let log = "";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", mode, "-p", String(port)],
  { env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } },
);
server.stdout.on("data", (chunk) => (log += chunk));
server.stderr.on("data", (chunk) => (log += chunk));

function stopServer() {
  if (server.exitCode !== null) return;
  if (process.platform === "win32") {
    // Next.js starts child processes, so stop the whole tree.
    execFileSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], {
      stdio: "ignore",
    });
  } else {
    server.kill();
  }
}

let failures = 0;
try {
  const deadline = Date.now() + 60_000;
  while (!(await isUp())) {
    if (server.exitCode !== null || Date.now() > deadline) {
      throw new Error(`Server did not start:\n${log}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  for (const [path, status, text] of routes) {
    const response = await fetch(base + path, {
      signal: AbortSignal.timeout(60_000),
    });
    const body = await response.text();
    const ok = response.status === status && (!text || body.includes(text));
    if (!ok) failures++;
    console.log(`${ok ? "ok  " : "FAIL"} ${response.status} ${path}`);
  }
} catch (error) {
  failures++;
  console.error(error.message);
} finally {
  stopServer();
}

console.log(failures ? `${failures} failed` : "All routes passed");
process.exitCode = failures ? 1 : 0;
