import { writeFile } from "node:fs/promises";

let start = performance.now();

const markers: Record<string, number> = {};

// call first thing in the test: the video starts with the page, right before the test body
export function startMarkers() {
  start = performance.now();
}

export function mark(name: string) {
  markers[name] = (performance.now() - start) / 1000; // in seconds
}

export async function saveMarkers() {
  await writeFile("out/markers.json", JSON.stringify(markers, null, 2));
}
