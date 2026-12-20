# Violet Sketch

Download [index.html](index.html) and open it offline. Draw with a pen, finger or mouse. The round well beside the marker sets the active tool’s width. Undo and redo work on whole strokes. Tools opens seven more inks and a local tracing guide. The guide stays off the saved drawing.

Save opens the gallery and stores a 1080 × 1872 PNG in this browser. Tap the cross to browse drawings. Reopen a drawing to add strokes on top. If storage is full or disabled, new drawings only last for this session. Moving the file or clearing browser data can make saved pages unavailable.

## Development

Run these commands in this folder using Node 22 and npm. The browser test uses installed Google Chrome.

```sh
npm ci
npm run build
npm test
```

[Sketch](src/sketch.js) handles canvas input, pressure, history and the gallery. [Tools](src/brushes.js) provides the second palette and tracing. [The standalone host](src/main.js) handles sizing and local storage. [Inter](src/inter-license.txt) is bundled with its license.
