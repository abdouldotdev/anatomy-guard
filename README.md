# anatomy-guard: realistic human bodies for AI character animation

> Animated characters break their wrists. This skill stops that, in any style, and refuses the export when a body is impossible.

An Agent Skill for coding agents that animate people, with realistic human anatomy: hands, fingers, wrists, elbows, knees, feet and the whole human body in motion. It works in three.js, SVG, canvas, Remotion, sprites, low poly, cel shading. It ships a dependency-free JavaScript module that poses bodies within published human joint limits, and a checker that reads the joints of any page 60 times per second and fails when something no human could do happens on screen.

## Why this exists

When an agent animates a character, it usually places the hands and feet where the shot needs them and lets the arms and legs follow. A typical case: a hand aimed at the camera while it holds an object. The result looks fine in one frame and wrong when paused: the wrist folds at an angle no wrist reaches, a lump appears under the hand, the sleeve balloons, the elbow points into the belly. Feet slide under squatting bodies, bodies drop faster than gravity, everything moves at once like a puppet, and between two lines the character freezes into a statue.

**Before:** the hand is placed for the camera; the forearm, elbow and sleeve absorb the impossible. In one real case, the wrist was bent to 2.8 times its limit and the hand sank 9 mm into the phone.

**After:** the phone's place decides where the hand goes; the elbow is solved from the hand within the human range; the shoulder lifts with the arm; the phone turns with the hand if the wrist has to give way; fingers close on the phone and stay there; feet stay planted; every move starts and stops smoothly; the body breathes. The checker proves it on every frame, and the export script refuses to run otherwise.

## What you get

- **`anatomy.js`**: joint limits with sources; arm solver (wrist → elbow, with the collarbone and shoulder blade moving); leg solver with planted feet; joint-angle arms for animators; a flat-drawing solver; named hands (relaxed, open, fist, point, grab, cup, thumbs up, pinch…); grips that close the fingers on a phone; ten named gestures (clap, offer, raise a finger, shake a fist, hand on heart, hands on head, stop, wave, bang on a wall, thumbs up); motion helpers (minimum jerk, anticipation and overshoot, follow-through, arcs, squats limited by gravity, running on the spot, breathing, slow drift, blinks).
- **`scripts/body-check.cjs`**: the checker. Exit 0 when nothing is impossible, 1 with the list of faults (time, value, limit), 2 when the page cannot be checked.
- **Two examples** that pass, each with a broken variant the checker catches.
- **References**: the full rules, every function, the page format, the sources.

## Install

```bash
npx skills add abdouldotdev/anatomy-guard
```

Or copy this folder into your agent's skills folder. The checker needs Playwright in the project where you run it:

```bash
npm i -D playwright && npx playwright install chromium
```

## Quick start

```bash
node scripts/body-check.cjs examples/squat-2d.html              # nothing impossible
node scripts/body-check.cjs "examples/squat-2d.html?fault=1"    # 6 faults: wrists, a knee bent backwards, sliding feet
node scripts/body-check.cjs examples/phone-3d.html              # nothing impossible (three.js from a CDN)
node scripts/body-check.cjs "examples/phone-3d.html?fault=1"    # the classic broken wrist
```

Then ask your agent to animate a character: the skill tells it to pose with `anatomy.js`, expose the joints and run the checker before exporting.

## Wiring another format

Any page can be checked once it tells where the joints are:

```js
window.bodyJoints = t => ({
  unit: 0.0011, down: true, flat: true, facing: 90, floor: 1700,     // metres per unit, y down, flat drawing, profile, ground
  pelvis, neck, head,
  right: { shoulder, elbow, wrist, finger, hip, knee, ankle, heel, toe },
  left:  { shoulder, elbow, wrist, finger, hip, knee, ankle, heel, toe },
});
window.cuts = () => [["shot", 0, 4.5]];
```

3D rigs add depth, hand and palm directions and the rotations of pelvis, chest and head. Checks only your rig can make (a hand through a prop) go in `window.bodyFaults(t)`. Details: [`references/wiring.md`](references/wiring.md).

## Layout

```
SKILL.md                  agent instructions
anatomy.js                the library
scripts/body-check.cjs    the checker (Node + Playwright)
scripts/body-probe.js     runs inside the page for the checker
examples/                 squat-2d.html, phone-3d.html
references/               rules.md, api.md, wiring.md, sources.md
```

## Limits

The checker judges joints and motion, not shapes or taste: cloth, hair and props need eyes or your own checks. In flat drawings, twists hidden by the missing depth are not judged. Only the CDC range-of-motion table was re-read at the source; the other references are cited as commonly reported (see `references/sources.md`).

## License

MIT

---
Keywords: human body, human anatomy, realistic human, character animation, AI animation, agent skill, Claude Code skill, hands, fingers, wrist, elbow, knee, feet, joints, joint limits, range of motion, inverse kinematics, IK, rig, rigging, pose, motion, walk cycle, squat, three.js, SVG, canvas, Remotion.
