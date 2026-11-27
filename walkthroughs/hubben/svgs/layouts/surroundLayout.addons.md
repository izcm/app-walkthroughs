## Layout Improvements

- [ ] **Connector endpoints:** Take an optional hub size and return a `from`/`to` point for each item where the line meets the hub's edge and the card's edge. The lines would then stop at the cards instead of running under them. This is the one I'd add first.

- [x] **Angle span:** An optional `endAngle` so the items can sit on an arc, like only the top half, while the default stays a full turn.

- [x] **Weights:** Accept `values` instead of `count`, like `radialLayout` does, so some items can get more room than others.

- [x] **Reach the corners:** On an ellipse, items at 45° are pulled inward, as you can see in the screenshot. A `shape: "ellipse" | "box"` variant could place them along the edge of the bounds, so diagonal items reach the corners.
