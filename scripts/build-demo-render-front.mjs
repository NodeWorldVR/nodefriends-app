import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { resolve, join } from "node:path";
import { tmpdir } from "node:os";
import { demoPool, demoClient } from "../tests/fixtures/demo-nodeworld-auth.mjs";

const checkout = resolve(process.argv[2]), output = resolve(process.argv[3]);
const marker = "https://nodeworld-demo.invalid";
const tmp = await mkdtemp(join(tmpdir(), "nf-render-front-"));
try {
  const pkg = JSON.parse(await readFile(join(checkout, "package.json"), "utf8"));
  if (pkg.name !== "@nodeworldvr/app") throw Error("Le checkout doit être NodeWorldVR/app.");
  for (const name of ["src", "public", "package.json", "tsconfig.json", "vite.config.ts", "react-router.config.ts"]) {
    await cp(join(checkout, name), join(tmp, name), { recursive: true, dereference: true });
  }
  await symlink(join(checkout, "node_modules"), join(tmp, "node_modules"), process.platform === "win32" ? "junction" : "dir");
  const file = join(tmp, "src/lib/env.ts");
  let env = await readFile(file, "utf8");
  env = 'const demoOrigin = (value: string) => typeof window === "undefined" ? value : value.replace(' + JSON.stringify(marker) + ', window.location.origin);\n' + env;
  for (const key of ["apiUrl", "webUrl", "cognitoEndpoint", "posthogHost"]) {
    const pattern = new RegExp("^  " + key + ": (.*),$", "m");
    if (!pattern.test(env)) throw Error("Configuration NodeWorld modifiée : " + key);
    env = env.replace(pattern, "  " + key + ": demoOrigin($1),");
  }
  await writeFile(file, env);
  const job = spawn(process.execPath, [join(tmp, "node_modules/@react-router/dev/bin.cjs"), "build"], {
    cwd: tmp, stdio: "inherit", env: {
      PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP, TMP: process.env.TMP,
      VITE_API_URL: marker + "/__api", VITE_WEB_URL: marker,
      VITE_COGNITO_USER_POOL_ID: demoPool, VITE_COGNITO_CLIENT_ID: demoClient,
      VITE_COGNITO_ENDPOINT: marker + "/__demo/cognito", VITE_POSTHOG_HOST: marker,
    },
  });
  const [code] = await once(job, "exit");
  if (code !== 0) throw Error("Build du front NodeWorld impossible.");
  await mkdir(output, { recursive: true });
  await cp(join(tmp, "build/client"), output, { recursive: true });
} finally { await rm(tmp, { recursive: true, force: true }); }
