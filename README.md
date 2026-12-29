# The Bulletin

**[Open the live demo](https://the-bulletin-bay.vercel.app/)** · [How it works](#how-it-works) · [Run locally](#run-locally)

The Bulletin is a React news reader that summarizes stories and estimates their tone in your browser. Search across technology, sports, business and health, listen to a summary, or save a story for later.

[![The Bulletin homepage with category navigation and four technology stories](docs/screenshots/home.png)](https://the-bulletin-bay.vercel.app/)

## Try it in a minute

1. Open **Quick Summary** on the first card. Compare the two selected sentences with **Read Full Story**, or choose **Read Aloud**.
2. Select **Analyze Mood** on two different stories. Each card shows its own tone estimate.
3. Search for **caption** to find the story about offline classroom captions.
4. Open the account icon and use the prefilled demo login. Star a story, refresh the page and open **Bookmarks**.

The first analysis loads roughly 45 MB of model and runtime files. Subsequent requests reuse the worker. Reading and searching work without signing in.

| Quick Summary | Keyword search |
| --- | --- |
| ![Summary dialog with a Read Aloud control](docs/screenshots/summary.png) | ![Search results for caption](docs/screenshots/search.png) |

### Comparing article tone

![Sports stories with individual mood estimates below the cards](docs/screenshots/mood.png)

## How it works

| Component | Implementation |
| --- | --- |
| Reader | React and Tailwind CSS render category feeds, search results and bookmarked articles. |
| Browser inference | A [Web Worker](public/inference.js) runs quantized MiniLM through Transformers.js and ONNX Runtime WebAssembly, keeping model execution off the UI thread. |
| Summary | The worker retains the opening sentence and ranks the remaining sentences by relevance to the article, with a penalty for repeating the lead. |
| Mood | The worker compares article embeddings with three example tones and adjusts the score using positive and negative word cues. These labels are estimates. |
| Responsiveness | The [analysis service](src/services/analysis.js) shares results between both buttons and caches them in memory. A labeled preview appears if the model cannot load. |
| Bookmarks | Browser storage keeps saved stories separate for each simulated profile on that device. |

## Demo scope

This repository contains the public portfolio version. Its [16 fictional stories](src/services/stories.json) use remote Unsplash photos. The demo runs without a news API key or paid AI credits. The login is simulated. Use only the supplied sample details.

Live reporting would require a licensed news feed, permission to process its content and server-side credentials. Cloud inference would also require available quota or credits. The deployed demo processes article text locally.

## Run locally

Use Node.js 20 and npm. The first start or build downloads the quantized model from Hugging Face, verifies its SHA-256 checksum and copies the browser runtime from the installed Transformers.js package. Subsequent builds reuse the verified model.

```bash
git clone https://github.com/bhuvan123468/the-bulletin.git
cd the-bulletin
npm ci --legacy-peer-deps
npm start
```

Open [localhost:3000](http://localhost:3000). Run `npm run build` to produce the static site in `build/`. Serve it from the domain root over HTTPS or localhost. The [Vercel demo](https://the-bulletin-bay.vercel.app/) was deployed from that build directory.

## Credits

- [MiniLM model and tokenizer](https://huggingface.co/Xenova/all-MiniLM-L6-v2) and [Transformers.js](https://github.com/huggingface/transformers.js) · [Apache 2.0](docs/Apache-2.0.txt)
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) · [MIT license](docs/ONNX-LICENSE.txt)
- Article photography from [Unsplash](https://unsplash.com/). Screenshots captured on the live site.
