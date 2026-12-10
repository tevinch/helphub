# Open a HeroUI modal with a long press

Use the button’s press lifecycle to measure the hold. Start a timer in `onPressStart` for mouse, pen or touch. Clear it in `onPressEnd`, which also runs when the pointer leaves the pressed button. When the timer reaches 550 ms, open a controlled `Modal.Backdrop`. A quick click leaves it closed.

Copy [HoldForDetails.jsx](./HoldForDetails.jsx) into a HeroUI v3 React application with the HeroUI stylesheet already loaded. Render `<HoldForDetails />`. The button sits outside the modal so a normal click does not also activate a default dialog trigger. Keyboard and assistive-technology activation have a direct path through `onPress` without the hold delay. [HeroUI Modal](https://heroui.com/en/docs/react/components/modal) · [HeroUI Button](https://heroui.com/en/docs/react/components/button)

## Run the browser checks

With Node 22 or later, npm and Google Chrome installed, run these commands in this folder.

```sh
npm install
npm test
```

Set `CHROME_PATH` to an executable path to use a different Chromium installation. The check uses a temporary browser profile and a local server. It exercises quick clicks, a pointer leaving the button, a canceled touch, repeated holds, Enter, Space, Escape and focus returning to the button. Touch events are emulated in Chromium. The example was checked with HeroUI 3.2.9 and React 19.3.1.

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
