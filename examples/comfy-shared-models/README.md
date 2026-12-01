# Find shared models from a remote ComfyUI client

For a manual ComfyUI install on Linux, the server looks for model files on its own filesystem. When a missing-model link opens a normal browser download, the file lands on the computer running that browser. A desktop app or model manager may handle downloads differently. Start by checking where the file actually landed. [ComfyUI model download guide](https://docs.comfy.org/get_started/first_generation#download-a-missing-model)

## Put the file where the server can read it

1. If ComfyUI can use its default model folders, copy the downloaded file to the server under `ComfyUI/models/checkpoints/` for a checkpoint or `ComfyUI/models/loras/` for a LoRA. Use your existing file transfer method or mount. Refresh the remote client and choose the matching loader. You can stop here if the model appears.
2. For an existing shared directory on the server, save [model-paths.yaml](model-paths.yaml) on the server and set `base_path` to its absolute path. The example expects checkpoints in `/srv/comfy-models/checkpoints/` and LoRAs in `/srv/comfy-models/loras/`. The account running ComfyUI needs to be able to traverse the directories and read the files. Keep a shared mount available to that account when ComfyUI starts.
3. Add `--extra-model-paths-config /absolute/path/to/model-paths.yaml` to the server's existing launch command, keeping your other options. For example, from the ComfyUI checkout with its Python environment active.

   ```sh
   python main.py --extra-model-paths-config /srv/comfy-config/model-paths.yaml
   ```

   If you already use `extra_model_paths.yaml` next to `main.py`, add the `shared_models` entry there instead. ComfyUI loads this file at startup. The entry adds search paths and keeps the default model folders. [ComfyUI extra model paths](https://docs.comfy.org/development/core-concepts/models)
4. Restart ComfyUI on the server and refresh the client. Open **Load Checkpoint** for a checkpoint or **Load LoRA** for a LoRA. Select the model by the name the server lists.

If the file still does not appear, run the following on the server. Adjust the port to match your ComfyUI launch command.

```sh
curl --fail --silent --show-error http://127.0.0.1:8188/models/checkpoints
```

For a LoRA, use `/models/loras`. If the filename is absent, check the model type, mount, file permissions and startup log for the registered path. If the filename is listed, make sure your client is connected to that server, refresh and check the corresponding loader. Relative folder entries in the YAML are joined to `base_path`. For example, use `models/checkpoints` when your shared checkpoint directory is actually `/srv/comfy-models/models/checkpoints`.

## Optional coffee

If this saved you some time, you're welcome to buy me a coffee. It's entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
