# Connect the BioBloom tutor to ChatGPT

BioBloom uses its own read-only MCP endpoint to choose the next question during review and lab practice. After a choice, the learner gets a question about the biological evidence she used. She can tap a reason or add a few words. A missed answer leads to a smaller check and a retry. A correct guess also gets a smaller check. The next question depends on the first answer, the stated reasoning, and how the learner handled the smaller check. If the endpoint is unavailable, the round continues in authored order. This on-page behavior works without a ChatGPT subscription.

BioBloom’s **Copy question for ChatGPT** button includes the current question, choices and the learner’s submitted reasoning. Paste it in a chat and select the BioBloom plugin to let ChatGPT retrieve the same authored item, check a choice and ask its specific follow-up. The local server reads the review curriculum. Learner records, textbook scans and browser notes stay outside the server. The browser shares only what the learner chooses to copy and paste.

## Run and test the server

From this directory, use Node.js 22.18 or newer. The web app and the local plugin share the same tools, dependencies and curriculum.

```sh
npm ci --prefix ..
npm test
```

The server command is `node /absolute/path/to/biobloom/web/tutor-mcp/server.mjs`. A Model Context Protocol client launches it over standard input and output. The server needs no model API key.

## Connect a private ChatGPT account

1. Install OpenAI’s tunnel client and create a Secure MCP Tunnel associated with the ChatGPT workspace that will use the tutor. Obtain a runtime credential for that tunnel and supply it to the client through the `CONTROL_PLANE_API_KEY` environment variable. [OpenAI tunnel setup](https://developers.openai.com/api/docs/guides/secure-mcp-tunnels)
2. From this directory, replace `YOUR_TUNNEL_ID` with the assigned ID and run the commands below. Keep the tunnel client running while using the plugin.

```sh
tunnel-client init --sample sample_mcp_stdio_local --profile biobloom --tunnel-id YOUR_TUNNEL_ID --mcp-command "node \"$PWD/server.mjs\""
tunnel-client doctor --profile biobloom --explain
tunnel-client run --profile biobloom
```

3. In ChatGPT, open **Plugins → Add custom MCP server → Tunnel**, select that tunnel, review the three read-only tools and install the plugin. Start a chat, select the plugin with `@`, then paste a packet from BioBloom. ChatGPT Pro supports read-only custom connections. ChatGPT and API usage have separate billing. [ChatGPT connection guide](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) · [Billing](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)

To verify discovery, ask ChatGPT to retrieve question 1 of `lab/lab-complement-antibodies` and check that its wording and letters match the lab. Turning off the tunnel or changing subscription leaves the authored questions, hints, feedback, and retries available in BioBloom.
