<p align="center"><img src="docs/logo.svg" width="68" alt=""></p>
<h1 align="center">NetScope</h1>
<p align="center">Check an internet connection, compare two routes and save the result.</p>
<p align="center"><a href="README.fa.md">راهنمای فارسی</a> · <a href="#quick-start">Quick start</a> · <a href="#your-own-server">Self-hosting</a> · <a href="LICENSE">MIT</a></p>

![The English dashboard showing a completed example run](screenshots/english.png)

*Illustrative data. See the [Persian desktop](screenshots/persian.png) and [mobile layout](screenshots/mobile.png).*

## Quick start

1. [Download the source](https://github.com/mahdifp1/NetScope/archive/refs/heads/main.zip) and extract the folder.
2. Open **docs/index.html** in a recent browser. Use **EN** to switch from Persian to English.
3. Choose **Start test**. By default this sends test traffic to [Cloudflare](https://github.com/cloudflare/speedtest). Budget up to 16 MB down and 8 MB up, plus protocol overhead.
4. Save a PNG or run another test. In **Compare**, select any two saved runs. Try the same endpoint at different times of day or before and after changing networks.

Browser storage for local files varies. For consistent history, serve the dashboard locally with Node.js 20+ (no dependency installation required).

```sh
git clone https://github.com/mahdifp1/NetScope.git
cd NetScope
npm start
```

Open [127.0.0.1:8787](http://127.0.0.1:8787). The default test server is still Cloudflare.

## Reading the numbers

| Metric | What NetScope measures |
| --- | --- |
| Download and upload | Payload bits divided by total elapsed request time per direction, in decimal Mbps. Requests run sequentially and adapt in size. The graph shows each request separately by sample number. |
| Latency | Median of successful HTTP round trips over ten probes after a warm-up. Includes browser and server processing. |
| Jitter | Mean absolute difference between consecutive successful round trips. |
| Failed HTTP probes | Timeouts or failed responses in the latency phase. Three consecutive failures stop a test. |

Short, single-stream transfers can underestimate a fast connection, especially on high-latency paths. The dial tops out at 1,000 Mbps. Read the numeric result for faster transfers. Use the same browser and endpoint when comparing networks.

### ICMP packet loss

Run `node tools/loss.js your-server.example` with the hostname or IP of a server you control. This uses the operating system's `ping` command for ten echo requests. The terminal prints the native summary. A firewall may block or rate-limit ICMP even when HTTP works. The browser reports HTTP failures separately.

## Your own server

Run `npm start` on your server and proxy an HTTPS origin to `127.0.0.1:8787`. Keep the original Host header. Disable caching, buffering and compression on the measurement routes. Limit traffic and restrict access at the proxy before exposing the service. It has no built-in authentication.

| Setting | Default | Use |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Network interface to bind |
| `PORT` | `8787` | Listening port |
| `UI_ORIGIN` | unset | Optional exact origin of a separate dashboard, e.g. `http://127.0.0.1:8787` |

Open the hosted dashboard and change **Cloudflare** to your server's HTTPS origin. To compare several servers, serve one dashboard from a stable origin and set that same `UI_ORIGIN` on each test server. CORS controls browser access only. Selecting localhost measures a local loopback path.

The endpoint implements `GET /__down?bytes=N` (0–4,000,000 bytes) and `POST /__up` (up to 2,000,000 bytes). Uploaded bytes are counted in memory and discarded.

## Privacy and development

The app stores up to 30 completed runs, server choice and language in browser storage. The selected endpoint sees your IP and request metadata. Only random bytes are uploaded. PNGs contain a timestamp and the server name. There is no analytics script. Use **History → Clear history** to remove saved results.

Run `npm test` for the calculation, cancellation, input validation, byte limits and local integration tests. The browser app is plain HTML, CSS and JavaScript. No build step is required.

Code is [MIT](LICENSE). Bundled [Vazirmatn](docs/fonts/vazirmatn-LICENSE.txt) and [Space Grotesk](docs/fonts/space-grotesk-LICENSE.txt) are distributed under SIL OFL 1.1.
