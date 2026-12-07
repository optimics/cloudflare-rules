// Cloudflare Snippet: metrics-proxy
// Forwards www.example.com/s3vn/... to events.example.com/s3vn/...,
// the hostname of the server-side Tag Manager container.
// Rule: rules/s3vn.txt

export default {
  async fetch(request) {
    const url = new URL(request.url);
    // www.example.com/s3vn/... -> events.example.com/s3vn/...
    url.hostname = url.hostname.replace(/^www\./, "events.");
    const forwarded = new Request(url, request);
    // The server container reads the visitor IP from the first X-Forwarded-For entry.
    forwarded.headers.set("X-Forwarded-For", request.headers.get("CF-Connecting-IP"));
    return fetch(forwarded);
  },
};
