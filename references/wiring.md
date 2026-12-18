# Wiring a page to the checker

The checker opens your page in a headless browser and calls `window.bodyJoints(t)` 60 times per second over the whole film. It does not care how the character is drawn: three.js, SVG, canvas, Remotion, sprites. It only needs the joints.

## 1. What the page must expose

```js
window.bodyJoints = t => ({            // one character, or an array of them. May be async
  name: "hero",                        // optional, used in the messages
  unit: 0.0011,                        // metres per unit of your coordinates (real height ÷ drawn height)
  down: true,                          // y grows downwards (canvas, SVG); omit for y up
  flat: true,                          // a drawing without depth (z = 0)
  facing: 90,                          // degrees: 0 = facing the viewer, 90 = profile looking right, -90 = looking left, 180 = back
                                       // or { pelvis, chest, head } when they differ (a head turned to the camera on a body in profile)
  floor: 1700,                         // height of the ground when the character stands on it; omit when there is none
  pelvis: [x, y], neck: [x, y], head: [x, y],                              // middle of the hips, base of the neck, top of the skull
  chest: [x, y],                                                           // optional: middle of the rib cage, when the spine bends
  right: { shoulder, elbow, wrist, finger, hip, knee, ankle, heel, toe },  // the CHARACTER's right side. finger = tip of the middle finger
  left:  { shoulder, elbow, wrist, finger, hip, knee, ankle, heel, toe },
  bones: { upper, fore, thigh, shin }  // optional: true lengths, to catch a stretched bone in a flat drawing
});
window.cuts = () => [["shot name", 0, 2.4], ["next shot", 2.4, 5]];       // or: window.bodyLength = 5 (seconds)
window.__ready = true;                 // optional: set it to false while assets load, true when the page is ready
```

**3D rigs:** points are `[x, y, z]`, y up, z towards the camera. Add `hand` (direction of the fingers) and `palm` (direction the palm faces) to each side for an exact wrist check, and give `turn: { pelvis, chest, head }` as quaternions `[x, y, z, w]` instead of `facing`. Without `turn`, the frames are rebuilt from the spine and from the line between the shoulders and between the hips.

**Fingers:** add `fingers` to a side, as a hand from `HANDS` (`{ f, fan, t }` in degrees), to have them checked too.

**Partial bodies:** what is missing is not checked. A bust shot can give only the arms; a shot of the legs only the legs.

**Several characters:** return an array. Each fault is prefixed with the character's `name`.

**Units:** everything is converted to metres with `unit`. Speeds and accelerations are compared with real limits, so `unit` must be right: measure a known length (a thigh, the whole height) in your coordinates and divide.

## 2. Checks only your rig can make

Penetrations depend on shapes the checker does not know: a hand through a phone, a foot through a bed. Add them yourself:

```js
window.bodyFaults = t => [                                   // called 10 times per second, after window.renderAt(t) when the page has it
  { what: "right hand inside the phone (mm)", value: 6.1, limit: 4.6 },
];                                                           // return [] when all is well
```

## 3. Run it

```bash
npm i -D playwright && npx playwright install chromium      # once, in your project
node path/to/skill/scripts/body-check.cjs path/to/page.html
node path/to/skill/scripts/body-check.cjs "path/to/page.html?variant=2" "shot name"   # a query and one shot only
```

Exit code: `0` nothing impossible, `1` faults found, `2` the page cannot be checked (no `bodyJoints`, no duration, no browser). `JSON=out.json` writes the raw list.

The script serves the smallest folder that contains both the page and the skill, so the page can import `anatomy.js` with a relative path. If `playwright` is not installed but `playwright-core` is, it uses an installed Google Chrome.

## 4. Gate the export

Put the check before the render, in the same script, so that nobody can export an impossible body by accident:

```bash
node skill/scripts/body-check.cjs page.html | tail -30
[ ${PIPESTATUS[0]} -eq 0 ] || { echo "EXPORT REFUSED: body to fix"; exit 4; }
# … render the video here
```

## 5. What is checked

| Check | 3D | Flat drawing |
|---|---|---|
| Elbow, knee, neck, back, shoulder lift within human range | yes | yes |
| Joint bent the wrong way round | yes | in profile |
| Wrist | exact, with `hand` and `palm` | total angle, 80° at most |
| Twist of shoulder, hip, forearm | yes | no: the depth is unknown |
| Hand speed, acceleration, jerk; head turn; hips falling faster than gravity | yes | yes |
| Feet that slide or are not flat while carrying weight | yes, with `floor`, `heel`, `toe` | yes |
| A bone that changes length | yes | with `bones` |
| Arms through the trunk, a hand through a thigh | yes | no |
| Elbows, hands, feet below the floor | with `floor` | with `floor` |
| Head and trunk frozen for 0.7 s (no breathing, no life) | yes | yes |
| Fingers outside their range | with `fingers` (a hand from `HANDS`) | same |
| A hand through a prop, a body through furniture | with `bodyFaults` | with `bodyFaults` |

## 6. When it says 2

- "the page does not give window.bodyJoints(t)": the function is missing, or `window.__ready` stays `false`.
- "… is missing": a required point (`unit`, `pelvis`, `neck`, `facing` in a flat drawing).
- "the film has no duration": neither `window.cuts()` nor `window.bodyLength`.
- "no browser could start": run `npx playwright install chromium`.
