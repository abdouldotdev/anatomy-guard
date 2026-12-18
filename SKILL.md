---
name: anatomy-guard
description: |
  Realistic human body and human anatomy for any AI character animation, in any style (three.js, SVG, canvas, Remotion, sprites, cel shading).
  Poses arms, legs, spine, hands and fingers within published human joint limits, solves limbs so wrists, elbows and knees never break, closes hands on any object, keeps feet planted and moves bodies like people do (weight, timing, follow-through, breathing).
  A checker reads the joints of any page and refuses the export when a human body is impossible.
  Use when animating, posing or rigging a character or human figure: gestures, walking, running, sitting, lying, jumping, dancing, sports and exercise, holding or carrying objects, inverse kinematics, joint limits, or fixing a body that looks wrong (broken wrist, elbow bent backwards, sliding feet, robotic or frozen motion).
  Triggers: human figure, human body, character rig, pose, gesture, hands, fingers, grip, joints, wrists, elbows, knees, feet, walk cycle, run, sit, jump, dance, exercise, inverse kinematics, three.js, SVG, canvas, Remotion.
---

# Realistic bodies for character animation

Pose every body with `anatomy.js`, never by hand. Expose the joints to the checker. Refuse the export while it finds a fault. Then look at the frames.

The module only deals in points and angles, so it works the same for a three.js rig, an SVG puppet, a canvas stick figure or a Remotion composition.

## When to use

- Any animation or still where a human body moves, holds something or gestures.
- A rig whose hands, wrists, elbows or feet look wrong.
- Before exporting a video with characters: gate the export with the checker.

Not for: faces and lip sync, hair, cloth simulation, animals. The checker reads joints, not shapes.

## Files

| File | Role |
|---|---|
| `anatomy.js` | The library: limits, arm and leg solvers, hands, grips, gestures, motion. One ES module, no dependency, pure functions |
| `scripts/body-check.cjs` | The checker: `node scripts/body-check.cjs page.html`, exit 0 / 1 / 2 |
| `scripts/body-probe.js` | Runs inside the page for the checker; reads `window.bodyJoints(t)` |
| `examples/squat-2d.html` | A flat canvas figure doing squats; `?fault=1` breaks it on purpose |
| `examples/phone-3d.html` | A three.js figure lifting a phone to the camera; `?fault=1` breaks the wrist |
| `references/rules.md` | All the rules, grips, props, composition traps, common mistakes |
| `references/api.md` | Every function of `anatomy.js` |
| `references/wiring.md` | What a page must expose, what is checked in 3D and in 2D, gating |
| `references/sources.md` | Where every limit comes from |

## Workflow

### 1. Pose with the module

Copy `anatomy.js` next to the scene and import it. Never place an elbow, a knee or a hand orientation by hand.

```js
import * as A from "./anatomy.js";
const os = A.proportions(1.7);                          // segment lengths for a height (metres, or your unit)
const torso = [0, 0, 0, 1], neckBase = [0, 1.39, 0];   // rotation of the rib cage, middle of the shoulders
const g = A.GESTURES.offer(1, .8);                      // a named gesture for the left arm (s = 1), 80 % of the way
const arm = A.solveArm({
  s: 1, chest: torso, C: [.03, 1.41, 0], S0: [os.shoulder, 1.39, 0], a: os.upper, b: os.fore,
  W: A.mad(neckBase, g.W, os.upper + os.fore), f: g.f, n: g.n, pole: g.pole, polar: g.polar });
// draw arm.S → arm.E → arm.W; the hand points along arm.f, palm along arm.n
const pose = A.HANDS[g.hand];                           // fingers: A.finger(i, A.fingerOf(pose, i)), A.thumb(pose.t)
```

- Flat drawing: `A.arm2D(shoulder, wristWanted, upper, fore, ±1)` gives the elbow; `A.solveLeg({ H, A, a, b, knee })` the knee.
- Animator style: `A.armFrom({ lift, plane, turn, elbow, pron, flex, dev })` keeps every angle in range.
- Props: `gripHand` → `solveArm` → `gripPhone`: the arm is solved from the prop, then the prop is put back into the hand, so it turns with the hand if the wrist had to give way. `gripFingers` closes the fingers on it.
- Motion: `minJerk` for every move, `follow` for the delay between joints, `reps` for squats, `jog` for running on the spot, `breathe` and `drift` so nothing is ever frozen. Every frame is a function of time only.

### 2. Expose the joints

```js
window.bodyJoints = t => ({ unit: 1 / pixelsPerMetre, down: true, flat: true, facing: 90, floor: groundY,
  pelvis, neck, head, right: { shoulder, elbow, wrist, finger, hip, knee, ankle, heel, toe }, left: { /* same */ } });
window.cuts = () => [["shot", 0, 4.5]];   // or window.bodyLength = 4.5
```

3D rigs give `[x, y, z]`, `hand` and `palm` directions and `turn: { pelvis, chest, head }` quaternions. Full format: `references/wiring.md`.

### 3. Run the checker

```bash
npm i -D playwright && npx playwright install chromium     # once
node <skill>/scripts/body-check.cjs path/to/page.html
```

It reads 60 poses per second and lists every fault with its time and value: joint out of range, joint bent the wrong way, broken wrist, stretched bone, arm through the trunk, limb through the floor, sliding or tilted foot under weight, speed, acceleration and jerk beyond human, hips falling faster than gravity, a body frozen for 0.7 s. Exit code `0` nothing impossible, `1` faults, `2` page not checkable.

### 4. Gate the export

```bash
node <skill>/scripts/body-check.cjs page.html | tail -30
[ ${PIPESTATUS[0]} -eq 0 ] || { echo "EXPORT REFUSED: body to fix"; exit 4; }
```

### 5. Look

A legal pose can still be ugly. Look at hands, elbows, shoulders and knees in close-up, then at eight frames in a row. Fix the shot, never the limit.

## Core rules

**Arms**
1. Place the wrist, not the elbow. Give only the side the elbow hangs towards (`pole`).
2. The wrist never breaks. Too far or badly turned: move the prop, the shoulder or the trunk.
3. The hand follows the forearm: about 15° off is comfortable; at most 70° back, 80° forward, 20° to the thumb side, 30° to the little finger side, never two at once.
4. The elbow bends one way, never locks straight, stays on the body's side under the hand.
5. The shoulder rises and comes forward with the arm.
6. A twist spreads over the whole forearm.

**Hands**
7. A resting hand closes more from the index to the little finger. Never four parallel fingers.
8. The fingertip bends with the middle joint, about two thirds of it.
9. A fist: the thumb wraps in front of the fingers.

**Legs**
10. A foot that carries weight is flat and does not slide. Move the hips, plant the feet first.
11. The knee follows the toes and never bends forward.
12. Nobody goes down faster than gravity: a full squat takes at least 0.4 s.

**Movement**
13. Nothing starts or stops dead: minimum jerk, never linear.
14. Hips, shoulder, elbow, wrist, fingers: each a little later.
15. A small step back before a move, a small overshoot after. Hands travel on arcs.
16. Nothing is frozen: breathing, a slow sway, living fingers.
17. No randomness and no memory: every frame from its time.

## Holding a phone, screen to the viewer

Palm behind the phone. Fingers slanted towards the far edge (about 30° standing, 45° sitting, 50° lying). Index along the back; middle, ring and little fingers round the far edge; thumb along the near edge. The bottom of the phone rests in the hollow of the palm, forearm almost vertical, elbow low. No finger on the glass. If the wrist must give way, the phone turns with the hand.

## Props follow the scene's logic

A prop is where the story puts it; the body works around it. Example: when an app counts an exercise with the phone's camera (squats, push-ups, jumping jacks), the phone is **propped up in front of the person, facing them**, never in their hand. Show what its camera sees: the whole body, hands free, the app in a small inset. More cases: `references/rules.md`, section 7.

## Common mistakes

| You see | Cause | Fix |
|---|---|---|
| Broken wrist, a lump under the hand | hand aimed at the camera without looking at the forearm | solve the arm from the grip, lower the elbow |
| Arm that looks cut off | forearm pointing at the camera, its base visible | an edge (blanket, table) leaning on the forearm, or the elbow out of frame |
| Elbow in the middle of the belly when standing | fingers too slanted behind the phone | `lean: 30` |
| Sliding feet | hips and legs solved together | plant the feet first |
| Puppet | every joint moves at once | `follow`, one delay per joint |
| Statue | nothing moves between two lines | `breathe`, `drift` |
| Robot | linear interpolation | `minJerk`, `move`, `arc` |
| Half a hand at the frame's edge | gesture too wide for the shot | bring it in clearly, or take it out |

## What the checker does not see

- Shapes: a sleeve that balloons, cloth through skin, a hand through a prop (add your own with `window.bodyFaults(t)`).
- Beauty: an awkward but possible pose, a dull silhouette, an unreadable gesture.
- Depth in flat drawings: twists and wrist direction are judged only as far as the picture shows them.
- Anything you do not give it: a missing limb is not checked.

Always look at the frames after it passes.

## Conventions

Points `[x, y, z]`, any unit. Rotations `[x, y, z, w]`. Angles in degrees. Body frame: x towards the character's left, y up, z to the front. Side `s = -1` is the character's right limb. Hand: `f` fingers, `n` palm, `t` thumb side.
