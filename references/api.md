# anatomy.js reference

One ES module, no dependency, no state, no randomness. Every function is pure: the same input gives the same output, so a frame can be computed from its time alone.

## Conventions

- Points are `[x, y, z]` in any unit. Rotations are quaternions `[x, y, z, w]`. Angles are in **degrees** at the interface (`qturn` takes radians).
- Body frame: **x towards the character's left**, y up, z to the front.
- Side `s`: `-1` = the character's right limb (x < 0), `1` = the left one. Facing the viewer, the character's right arm is on the left of the picture.
- Hand: `f` = where the fingers point, `n` = where the palm faces, `t` = the thumb side (`handSide(s, f, n)`).
- A flat drawing uses the same functions with `z = 0`.

## 1. Maths

| Function | Returns |
|---|---|
| `clamp(x, a = 0, b = 1)`, `lerp(a, b, k)`, `smooth(a, b, x)` | numbers; `smooth` is a smoothstep from `a` to `b` |
| `add`, `sub`, `mul(a, k)`, `mad(a, b, k)` | vectors; `mad` = `a + b·k` |
| `dot`, `cross`, `len`, `dist`, `unit(a, fallback)`, `mix(a, b, k)` | the usual |
| `flatten(a, n)` | `a` without its component along `n` |
| `square(a, n, d)` | `a` made perpendicular to `n` (falls back on `d`) |
| `qmul`, `qinv`, `qrot(q, v)`, `qturn(axis, radians)`, `qfrom(a, b)`, `qbasis(x, y, z)`, `qslerp(a, b, k)`, `qangle(a, b)` | quaternions; `qfrom` turns direction `a` onto `b`, `qangle` is in degrees |

## 2. What a body can do

| Name | Meaning |
|---|---|
| `ROM` | `{ joint: [min, max, comfortable from, comfortable to] }` for neck, trunk, shoulder girdle, elbow, pronation, wrist, finger joints, thumb, hip, knee, ankle. Sources in `sources.md` |
| `DIP_PIP` | 0.62: the last finger joint bends about two thirds of the middle one |
| `liftMax(plane)` | how high the arm can rise in a plane (0 = to the side, 90 = in front, 135 = across the chest, -90 = behind), shoulder blade included |
| `turnRange(plane, lift)` | `[min, max]` rotation of the upper arm about itself for that position |
| `wristLoad(flex, dev)` | 0 = neutral, 1 = edge of the possible. Bending and side tilt share one envelope |
| `proportions(height, male = false)` | segment lengths in the unit of `height`: `head, neck, shoulder` (half width), `upper, fore, hand, palm, hip` (half width), `trunk, thigh, shin, ankle, foot` |

## 3. Reading a pose: positions → angles

| Function | Use |
|---|---|
| `armAngles({ s, chest, S, E, W, f, n, e })` | `{ lift, plane, turn, elbow, pron, flex, dev, fold }`. `chest` = rotation of the rib cage, `S E W` = shoulder, elbow, wrist, `e` = fold side when the arm is straight |
| `legAngles({ s, pelvis, H, K, A, foot })` | `{ hipFlex, hipOut, hipTurn, knee, ankle }`; `foot` = direction heel → toes |
| `neckAngles(chest, head)`, `trunkAngles(pelvis, chest)` | turn, nod, tilt |
| `impossible(angles, tol = 3)` | `[[name, value, limit, note]]`, empty when everything is human. `tol` forgives a goniometer's error |
| `discomfort(angles)` | per joint and `total`: 0 at ease, 1 at the limit, more beyond. Smooth, so a solver can walk down it |
| `handSide(s, f, n)` | the thumb side |
| `handFrom(s, u, w, fold, pron, flex, dev)` | the hand `{ f, n, t }` for given forearm and wrist angles |

## 4. Arms and legs

| Function | Use |
|---|---|
| `solveArm(o)` | **the main solver.** `o = { s, chest, C, S0, a, b, W, f, n, pole, polar, trunk, walls, down, limit }`: inner end of the collarbone `C`, shoulder at rest `S0`, upper arm and forearm lengths `a b`, wrist wanted `W`, hand wanted `f n` (optional), direction the elbow prefers `pole` and how much `polar` (0 to 1+), shapes to keep the elbow out of (`trunk`, `walls`), share of the wrist range allowed `limit` (0.8 to 0.92). Returns `{ S, E, W, f, n, t, u, w, fold, angles, girdle, cost, strain, turned, short }`: `turned` = degrees the hand had to give up, `short` = distance it could not reach. The shoulder girdle lifts and reaches by itself |
| `armFrom(o)` | the arm from joint angles, as an animator dials them: `lift, plane, turn, elbow, pron, flex, dev`. Every angle is brought back inside the human range first |
| `arm2D(S, W, a, b, side)` | flat drawing: elbow and wrist from shoulder and wrist wanted. `side` = 1 or -1, the way the elbow points. Same soft reach and fold limit |
| `solveLeg({ H, A, a, b, knee })` | knee and ankle from hip and ankle wanted; `knee` = the direction the knee points (the toes). A hinge: never folds forward |
| `girdle(lift, plane, reach)`, `shoulderAt(s, chest, C, S0, g)`, `fold(L, a, b)` | the pieces `solveArm` uses |

## 5. Hands

| Name | Use |
|---|---|
| `HAND` | the hand in its own axes, in shares of its length: `u` towards the thumb, `v` towards the fingertips, `w` out of the palm |
| `finger(i, { mcp, pip, dip, fan })` | the 4 joint centres of finger `i` (0 = index); `.back` = where the nail looks |
| `thumb({ out, front, mcp, ip, roll })` | the 4 joint centres of the thumb |
| `HANDS` | named hands in degrees: `relax open flat palm fist point grab flop cup thumbUp pinch` |
| `mixHand(a, b, k)`, `fingerOf(p, i)` | blend two hands; one finger of a hand |
| `aliveHand(p, t, k, seed)` | the same hand with each finger drifting a degree or so in time |
| `handFaults(p, tol)` | impossible finger angles |
| `closeOn(B, pads, base)`, `inBox(B, p)` | close the fingers on a box (phone, mug, edge of a pillow) |

To place a finger in the world: `world = W + (t·p[0] + f·p[1] + n·p[2]) × handLength` for each point `p`.

## 6. Grips: hand, wrist and prop belong together

| Name | Use |
|---|---|
| `GRIPS` | `show` (screen to the viewer), `read` (screen to oneself), `selfie`. `{ lean, cup, edge, pads }`: finger angle behind the phone, palm tilt, height where the middle finger comes round, where each fingertip lands |
| `gripHand(g, s, { p, R, U, N }, size, L)` | where the hand goes for a phone at `p` with axes `R` (its right), `U` (its top), `N` (out of the glass). → `{ W, f, n, t }`, feed it to `solveArm` |
| `gripPhone(g, s, hand, size, L)` | the reverse: the phone that goes with a hand. Use it after the solve, so the phone turns **with** the hand when the wrist had to give way |
| `gripFingers(g, s, size, L)` | the fingers closed on that phone, constant while held. `.miss` = how far each fingertip stays from its place |

`size = { w, h, back, front }`: width and height of the phone in its case, distance of its back and of its glass from its origin. `L` = hand length.

## 7. Gestures

`GESTURES.name(s, k)` → `{ W, f, n, pole, polar, hand }` for one arm, `k` from 0 to 1. `W` is in arm lengths from the middle of the shoulders, directions in the axes of the rib cage. Put the wrist there, let `solveArm` find the elbow, close the hand with `HANDS[hand]`.

Available: `clap offer raise fist heart head stop wave bang thumbUp`. Each one is tested on four body sizes, both sides, `k` from 0 to 1: no impossible angle.

## 8. Movement

| Function | Use |
|---|---|
| `minJerk(k)` | 0 → 1 on the smoothest path (minimum jerk). Use it for every move |
| `move(t, t0, t1, { before, past, hz })` | 0 → 1 with a small step back first and a small overshoot that settles |
| `through(t, [[t, value]…])` | through poses at given times, at rest on each one |
| `follow(f, t, part, { lag, soft })` | follow-through: the same signal read later and softer. `part` 0 shoulder, 1 elbow, 2 wrist, 3 fingers |
| `arc(a, b, k, side, lift)` | hands travel on arcs, not straight lines |
| `reps(beats, { depth, drop, land, up, still, top })` | squats or any bounce on given beats, never faster than gravity. `drop` = metres the hips travel for 1 |
| `jog(t, beat, { w, lift })` | running on the spot: one foot always planted, arms opposite to legs |
| `kick(t, t0, { rise, fade, hz })` | a blow received: rises, then dies while swinging |
| `spring(s, T, past)` | springing up out of a bed or a chair |
| `breathe(t, hz)` | 0 → 1 breathing, in 40 %, out 60 % |
| `drift(t, seed)`, `sway(t, hz)` | the slow wandering of a body that holds still; weight from one leg to the other |
| `blinks(a, b, seed)` | blink times, every 2 to 5 s |
| `hill(a)` | a smooth bump between 0 and 1 |
| `PACE` | the fastest a person goes (m/s, m/s², degrees/s), used by the checker |
