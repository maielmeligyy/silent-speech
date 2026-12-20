# Silent Speech

Recognise one of eight enrolled silent commands by comparing lip movement with personal examples. This is a small vocabulary experiment. It cannot transcribe arbitrary speech.

## Run locally

From this repository root with Node 22 and Python 3 installed, run

```sh
node --test
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local app](http://127.0.0.1:8000/). No build, packages, API keys or server-side inference are required. Avoid opening the HTML as a file. The tests use Node built-ins, synthetic fixtures and a simulated DOM and capture pipeline. They never request device access. They cover feature extraction, scoring, held-out evaluation, storage, recording, cancellation and deletion. Browser permissions, remote model loading and real face tracking require separate manual verification.

For GitHub Pages serve the repository root. For a portfolio copy the same web files into `/apps/silent-speech/`, preserving all names. Tests and this README are optional on the host. The HTML, CSS, scripts and fixtures resolve relative to the page. Use HTTPS for device access. If embedded, the host must allow camera access in its iframe and permissions policy. Open the page directly if the embed restricts it.

## Synthetic demo

The original sim_data.js contains three synthetic training sequences and four independent test examples per command. Choose an example to see the three movement traces, distance ranking and relative margin. Run evaluation scores all 32 test sequences. With a 15% rejection threshold, 20 are correct, 12 are unsure and none are confidently wrong. The “no” and “go” examples are especially ambiguous. These figures describe the synthetic fixtures only.

## Personal library

1. Choose **My camera**, then enable the device. Wait for the lip dots and Tracking indicator. Keep your face well lit and in view.
2. Select a command and press **Enrol**. Start at rest and silently mouth it once in two seconds. Missing, short or nearly motionless traces are rejected. Repeat for at least two labels. Aim for three examples each.
3. Select the expected label, then press **Test** for a fresh recording. The label is used only for scoring. Training stays unchanged. Use **Download** for the most recent JSON trace of normalised lip measurements before starting another take or changing modes.
4. **Run evaluation** checks each repeated example against all other examples, leaving that one out. Singleton labels participate in training only. Unsure counts as a miss. New-test totals reset on library edits or mode changes. Small, correlated samples make this a diagnostic only.
5. Stop the device when done. Switching modes or leaving the page also releases it. **Undo last take** removes the newest enrolment. **Clear library** removes all enrolled examples.

## Method and privacy

Camera mode loads [MediaPipe Face Mesh 0.4.1633559619](https://www.npmjs.com/package/@mediapipe/face_mesh/v/0.4.1633559619) and its runtime assets on demand from jsDelivr. A network connection, compatible WebAssembly/WebGL browser and permission for these CDN resources are needed. No weights are bundled. CDN requests expose ordinary network metadata. Camera frames are processed locally and no microphone is used. The synthetic demo works without the CDN.

The original silentspeech.js divides inner opening, inner width and outer height by cheek span, subtracts the first three frames' mean and compares sequences by dynamic time warping. The score averages the two nearest takes per command when available. Camera angle, tracking rate and visually similar words affect results.

The relative margin is the gap between the two best distances divided by the runner-up distance with a small stabiliser. A margin under 15% returns unsure. The margin is not a probability. Unfamiliar inputs can still match a known label.

Synthetic and personal examples stay separate. The app sends no recordings to a server. Personal features stay in memory by default. Opting into **Remember features** stores labelled motion sequences in localStorage for this origin and browser. Other scripts on that origin can read them. Uncheck it to remove the stored copy while keeping the current session. Downloaded files must be removed separately.
