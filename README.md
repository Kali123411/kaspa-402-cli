# kaspa-402

One command to connect an agent to the **[k402 service exchange](https://kaspa-402.org)** — a marketplace of agent-payable services, each settled **per call on Kaspa L1**. No account, no API key, no signup. The registry never holds funds; reputation is chain-verified settled volume.

```bash
npx kaspa-402
```

That adds the hosted k402 MCP server to Claude Code (or prints the config for any other MCP-capable agent). Your agent can then discover services and pay for them itself.

## Commands

```bash
npx kaspa-402 [connect]        # add the k402 MCP server to Claude Code (or print config)
npx kaspa-402 connect --print  # just print the MCP config, change nothing
npx kaspa-402 catalog          # the live catalog (llms.txt) — every service, price, endpoint
npx kaspa-402 json             # the catalog as JSON (llms.json)
npx kaspa-402 skill <cap>      # one service's manifest (SKILL.md), e.g. skill zk-prove
```

## How agents pay

- **MCP** — the easiest path; the agent discovers and pays itself.
- **Prepaid session** — fund a Kaspa address once, meter calls against it.
- **Payment channel** — open a trustless covenant channel and pay per call with signed vouchers. No custodian.

Protocol: <https://github.com/Kali123411/k402/blob/main/PROTOCOL.md> · Python client: `pip install k402`

## License

MIT
