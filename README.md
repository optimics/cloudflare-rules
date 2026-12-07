# Cloudflare rules for a same-origin Google tag setup

Two Cloudflare Snippets that serve Google tags and collect tracking data on the website's own domain.

| Path on the website | Cloudflare sends it to | Code |
| --- | --- | --- |
| `/g7tz/…` | Google tag gateway, `gtm-<container>.fps.goog` | [`snippets/google-tag-gateway.js`](snippets/google-tag-gateway.js) |
| `/s3vn/…` | Server-side Tag Manager at `events.<domain>` | [`snippets/s3vn-proxy.js`](snippets/s3vn-proxy.js) |

The examples use `www.example.com`, with `/g7tz` for Google tags and `/s3vn` for the server container. Replace the domains, container IDs and paths with your own. Google's setup guide suggests short random paths like these: they are less likely to clash with existing pages and harder for blockers to target. Change a path in the rules, the website snippet and the server container URL together.

## Cloudflare (each zone)

1. **Snippet `metrics-proxy`:** code [`snippets/s3vn-proxy.js`](snippets/s3vn-proxy.js), rule [`rules/s3vn.txt`](rules/s3vn.txt).
2. **Snippet `google-tag-gateway`:** code [`snippets/google-tag-gateway.js`](snippets/google-tag-gateway.js), with one `GATEWAY` line per website, and rule [`rules/g7tz.txt`](rules/g7tz.txt).
3. **Cache rule:** Bypass cache, Browser Cache TTL on "Respect origin", expression [`rules/cache-and-waf.txt`](rules/cache-and-waf.txt).
4. **WAF custom rule:** Skip bot protection, rate limiting and managed rules, with the same expression. Tracking requests run in the background and can't answer a bot challenge, so a challenged request is a lost event.
5. **DNS:** keep the `events.<domain>` record proxied. It is the target of `/s3vn`.

Snippets need the Pro plan or higher. On the Free plan, use a Worker with the same code.

## Website

- Replace the current Tag Manager snippet with [`website/gtm-snippet.html`](website/gtm-snippet.html), below the consent mode defaults.
- If `/g7tz` fails, the snippet loads Tag Manager from googletagmanager.com.
- With consent mode, keep Cloudflare's automatic tag insertion off.
- Before go-live, check that the site doesn't use `/g7tz` or `/s3vn`, and that `/g7tz/` returns 404 when the rule is off, so the fallback works.
- If the site has a Content Security Policy, allow `'self'` in `script-src` and `connect-src`.

## Tag Manager

- **Server container:** in Admin > Container Settings, the server container URLs are `https://www.example.com/s3vn`, one per domain, all with the same path.
- **Web container:**
    - Google tags that send to the server container use `server_container_url` = `https://www.example.com/s3vn`.
    - Google Ads Google tags have no `server_container_url`, so their scripts load through `/g7tz`.

## Health checks

Each URL returns `ok`:

- `https://www.example.com/s3vn/healthy`
- `https://www.example.com/g7tz/healthy`
- `https://www.example.com/g7tz/?validate_geo=healthy`

The geo check fails with an error (500) when the request has no `X-Forwarded-Country` header. The gateway snippet sets `X-Forwarded-Country` and `X-Forwarded-Region` from Cloudflare, as Google's setup guide requires.

## Notes

- The gateway snippet forwards cookies, as Google's setup guide asks. The gateway uses only Google's own first-party cookies and drops the rest.
- Both snippets set `X-Forwarded-For` from `CF-Connecting-IP`, so a value sent by the browser can't replace the visitor's IP.
- `/s3vn` and `/g7tz` must not overlap: Google tag gateway and the server container each need their own path.
