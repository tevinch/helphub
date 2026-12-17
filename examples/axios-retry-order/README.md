# See which headers survive an Axios retry

An interceptor can run three times and still send the same stale value three times. This check records what an Axios request interceptor sees on entry and what a local HTTP server actually receives.

## Run the check

This reproduces an existing integration with Axios 1.22.0 and axios-retry 4.5.0. The [retry package](https://github.com/softonic/axios-retry) is now archived and deprecated. Use an isolated directory for the check. The example only sends GETs to its own temporary loopback server.

```sh
npm install --ignore-scripts
npm test
```

The server returns 503 twice and then 200. Before each retry, an asynchronous `onRetry` callback advances a sample revision number. A [request interceptor](https://axios-http.com/docs/interceptors) reads that number on the same Axios instance.

| Interceptor behavior | X-Revision at entry | Server receives |
| --- | --- | --- |
| Set it on every pass | missing, 1, 2 | 1, 2, 3 |
| Only set it when absent | missing, 1, 1 | 1, 1, 1 |
| Skip later passes with `runWhen` | missing on the only pass | 1, 1, 1 |

## Where to put the update

Keep `retryCondition` for deciding whether to try again. If the value is already up to date elsewhere, read it inside the interceptor on every pass.

```js
client.interceptors.request.use(config => {
  config.headers.set('X-Revision', String(currentRevision()))
  return config
})
```

If the value needs to change between attempts, return the promise for that work from `onRetry`. In [4.5.0's retry handler](https://github.com/softonic/axios-retry/blob/v4.5.0/src/index.ts#L252-L290), the callback finishes before the plugin passes the failed request's config back to the instance. That explains both the repeated calls and the old header on entry. Changing the instance defaults alone can leave a value on the individual request.

[check.mjs](./check.mjs) also checks a repeated run, three consecutive 503s, an ordinary 200 and a 404. The last two stop at one request under the default policy. The outcome depends on the retry library, configuration and registered interceptors. This example covers one request at a time.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
