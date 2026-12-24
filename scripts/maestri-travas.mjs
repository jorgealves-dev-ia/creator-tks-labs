// Locks for the Maestri terminals. Each one runs from `.maestri/roles/<id>`, and Claude Code
// does not read the repository's `.claude/settings.json` from there (measured on 24/12/2026).
// This copies the repository's deny list into every role and leaves the database to one of them.
// Safe to run again: it merges with what each terminal already has. Run from the repository root.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const DATABASE_ROLE = "TKS Backend";
const DATABASE_DENY = ["mcp__supabase", "Bash(npm run db:push:*)"];
const ROLES = ".maestri/roles";

const read = (path, fallback) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    if (fallback && error.code === "ENOENT") return fallback;
    throw error;
  }
};

// "./x" would mean the role's own folder; "//**/x" means anywhere on disk.
const repositoryDeny = read(".claude/settings.json").permissions.deny.map((rule) =>
  rule.replace(/\(\.\/(\*\*\/)?/, "(//**/"),
);

for (const id of readdirSync(ROLES)) {
  const { name } = read(`${ROLES}/${id}/role.json`);
  const path = `${ROLES}/${id}/.claude/settings.local.json`;
  const settings = read(path, {});
  const ownsDatabase = name === DATABASE_ROLE;

  const deny = [...repositoryDeny, ...(ownsDatabase ? [] : DATABASE_DENY)];
  settings.permissions = {
    ...settings.permissions,
    deny: [...new Set([...(settings.permissions?.deny ?? []), ...deny])],
  };
  if (!ownsDatabase) {
    settings.enabledMcpjsonServers = ["vercel"];
    settings.disabledMcpjsonServers = ["supabase"];
  }

  mkdirSync(`${ROLES}/${id}/.claude`, { recursive: true });
  writeFileSync(path, `${JSON.stringify(settings, null, 2)}\n`);
  console.log(`${name}: ${settings.permissions.deny.length} proibições · banco ${ownsDatabase ? "ligado" : "desligado"}`);
}
