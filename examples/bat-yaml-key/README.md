# Show one YAML subtree with bat

To inspect a service without printing the rest of a Compose file, copy [bat-key.rb](bat-key.rb) and run it with Ruby and `bat` on your path. It uses Ruby’s bundled Psych parser. No extra gems or shell pipeline are required.

```sh
ruby bat-key.rb --key services.web compose.yaml
ruby bat-key.rb --key services.web.ports.1 compose.yaml
ruby bat-key.rb --key services.web.ports.1.published compose.yaml
```

The first command keeps the `web:` key and its contents. The second shows the second item of `ports`. The last prints `published: "9001"`. A missing key or out-of-range index exits with an error. Existing `false` and `null` values display normally.

## How it works

The script locates the key and value in [Psych’s syntax tree](https://docs.ruby-lang.org/en/master/Psych.html), then copies their original text into `bat --language=yaml -`. It removes the shared indentation so the key starts at the left margin. The original order, quotes, internal comments and literal `${REGION}` stay visible. Comments outside the span, including lines above the key, are left out.

Use a single UTF-8 document and simple dot-separated keys. A numeric segment on a sequence is a zero-based index. Keys containing dots and complex keys are outside this path syntax. This is a source preview. It does not resolve aliases, apply merge keys or expand environment variables. An alias may point outside the displayed excerpt.

## Check the example

Run `python3 verify.py -v` here with Ruby and bat available. The tests compare the excerpt with direct bat rendering, including color, and check that the input file stays unchanged. Tested with bat 0.27.0, Ruby 3.3.4 and Psych 5.1.2.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
