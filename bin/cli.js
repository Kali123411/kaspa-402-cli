#!/usr/bin/env node
// kaspa-402 — one-command connect for the k402 service exchange.
// Zero dependencies: Node >=18 (global fetch), child_process, process only.
'use strict';

const { spawnSync } = require('node:child_process');

const SITE = 'https://kaspa-402.org';
const MCP_URL = 'https://x402-compute.68cxgfyr0.workers.dev/mcp';

const C = process.stdout.isTTY
  ? { c: (s) => `\x1b[36m${s}\x1b[0m`, b: (s) => `\x1b[1m${s}\x1b[0m`, d: (s) => `\x1b[2m${s}\x1b[0m`, g: (s) => `\x1b[32m${s}\x1b[0m`, y: (s) => `\x1b[33m${s}\x1b[0m` }
  : { c: (s) => s, b: (s) => s, d: (s) => s, g: (s) => s, y: (s) => s };

function has(cmd) {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'command', process.platform === 'win32' ? [cmd] : ['-v', cmd], { stdio: 'ignore', shell: true });
  return r.status === 0;
}

async function get(url, type) {
  const r = await fetch(url, { headers: { accept: type || 'text/plain' } });
  if (!r.ok) throw new Error(`${url} -> HTTP ${r.status}`);
  return r.text();
}

function printConfig() {
  console.log(C.b('\nMCP server config (paste into any MCP-capable agent):\n'));
  console.log(JSON.stringify({ mcpServers: { k402: { transport: 'http', url: MCP_URL } } }, null, 2));
  console.log('');
  console.log(C.d('Claude Code:   ') + `claude mcp add --transport http k402 ${MCP_URL}`);
  console.log(C.d('Catalog:       ') + `${SITE}/llms.txt   ${C.d('(or')} ${SITE}/llms.json${C.d(')')}`);
  console.log(C.d('One service:   ') + `${SITE}/skill/<capability>.md`);
}

async function connect(opts) {
  console.log(C.c('\n  k402 ') + C.d('· agent-payable services, settled per call on Kaspa L1\n'));
  if (!opts.print && has('claude')) {
    console.log(C.d('Found the Claude Code CLI — adding the hosted k402 MCP server…\n'));
    const r = spawnSync('claude', ['mcp', 'add', '--transport', 'http', 'k402', MCP_URL], { stdio: 'inherit', shell: false });
    if (r.status === 0) {
      console.log(C.g('\n✓ k402 connected.') + ' In your agent, try: ' + C.b('"use the k402 registry to find a cheap summarize service and pay for one call"'));
      console.log(C.d(`\nBrowse everything: ${SITE}`));
      return;
    }
    console.log(C.y('\nCouldn’t add it automatically — here’s the manual config instead.'));
  }
  printConfig();
  console.log(C.d(`\nBrowse everything: ${SITE}`));
}

async function catalog() {
  process.stdout.write(await get(`${SITE}/llms.txt`));
  process.stdout.write('\n');
}

async function json() {
  process.stdout.write(await get(`${SITE}/llms.json`, 'application/json'));
  process.stdout.write('\n');
}

async function skill(cap) {
  if (!cap) { console.error('usage: kaspa-402 skill <capability>   e.g. kaspa-402 skill chain:balance'); process.exit(1); }
  process.stdout.write(await get(`${SITE}/skill/${encodeURIComponent(cap)}.md`, 'text/markdown'));
  process.stdout.write('\n');
}

function help() {
  console.log(`${C.c('kaspa-402')} — connect an agent to the k402 service exchange (${SITE})

${C.b('Usage')}
  npx kaspa-402 [connect]        Add the hosted k402 MCP server to Claude Code (or print config)
  npx kaspa-402 connect --print  Just print the MCP config, don't touch anything
  npx kaspa-402 catalog          Print the live service catalog (llms.txt)
  npx kaspa-402 json             Print the catalog as JSON (llms.json)
  npx kaspa-402 skill <cap>      Print one service's manifest (SKILL.md), e.g. skill zk-prove
  npx kaspa-402 help             This help

No account, no API key. Services are paid per call in KAS via MCP, a prepaid session, or a
trustless covenant payment channel. The registry never holds funds.`);
}

(async () => {
  const [cmd, ...rest] = process.argv.slice(2);
  const opts = { print: rest.includes('--print') };
  try {
    switch (cmd) {
      case undefined:
      case 'connect': await connect(opts); break;
      case 'catalog': case 'llms': await catalog(); break;
      case 'json': await json(); break;
      case 'skill': await skill(rest.find((a) => !a.startsWith('-'))); break;
      case 'help': case '--help': case '-h': help(); break;
      default: console.error(`unknown command: ${cmd}\n`); help(); process.exit(1);
    }
  } catch (e) {
    console.error(C.y('error: ') + (e && e.message ? e.message : e));
    process.exit(1);
  }
})();
