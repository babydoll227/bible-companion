kokoro.web.js — kokoro-js 1.2.1 (https://github.com/hexgrad/kokoro, npm "kokoro-js"), Apache License 2.0.
Bundles Transformers.js (Apache-2.0) and the npm "phonemizer" package (declared Apache-2.0), which is built on
eSpeak NG. eSpeak NG itself is GPL-3.0: have this reviewed before shipping the on-device voice in a store build.
The pre-recorded MP3s in /audio are output files and are not affected. Loaded only after the user taps
"Download natural voice" in More. Model weights: onnx-community/Kokoro-82M-v1.0-ONNX (Apache-2.0), fetched
from huggingface.co; the ONNX Runtime WebAssembly files are fetched from cdn.jsdelivr.net.
