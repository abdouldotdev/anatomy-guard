# The rules

For any character and any style: 3D, cel shading, canvas, SVG, pixel art, low poly. Read before posing an arm.

## 1. Before delivering

1. Run the checker on the whole film. It must say "nothing impossible".
2. Then **look**: hands, elbows, shoulders, knees in close-up, then eight frames in a row. A legal pose can still be ugly.
3. Never widen a limit to make a shot pass. Change the shot.

## 2. Arms

1. **Place the wrist, not the elbow.** The elbow is deduced (`solveArm`). Give only the side it hangs towards (`pole`).
2. **The wrist never breaks.** If the hand cannot reach or turn, move the prop, the shoulder or the trunk. Never bend the wrist past its range to aim the hand at the camera.
3. **The hand follows the forearm.** About 15° off the forearm's line is comfortable; at most 70° back or 80° forward, 20° towards the thumb, 30° towards the little finger, and never two of these at once.
4. **The elbow bends one way only, and never locks perfectly straight.** It stays on the body's side, under the hand.
5. **The shoulder rises and comes forward with the arm.** An arm lifted above 30° without its shoulder looks glued on (the collarbone takes about a third of the movement).
6. **A twist spreads over the whole forearm,** never all at once at the wrist.
7. The upper arm cannot pass over the head without turning outwards.

## 3. Hands

8. A resting hand closes a little more from the index to the little finger. Never four parallel fingers.
9. The fingertip bends with the middle joint, about two thirds of it.
10. Fist: the thumb wraps **in front of** the index and middle fingers, never inside.
11. A free hand is never perfectly still: each finger drifts by a degree or so (`aliveHand`).

## 4. Legs and feet

12. **A foot that carries weight is flat and does not slide.** Move the hips; the feet stay (plant them first, then solve the legs).
13. The knee follows the toes. It never bends forward.
14. **Nobody goes down faster than gravity.** A full squat takes at least 0.4 s. When beats are too close, the body comes up less high (`reps`).
15. Squat: hips back, spine neutral, heels flat, knees over the toes, arms forward as a counterweight on the way down, back on the way up.

## 5. Movement

16. **Nothing starts or stops dead.** `minJerk`, never a straight line in time, never an exponential that starts at full speed.
17. **Order:** hips, shoulder, elbow, wrist, fingers, each a little later (`follow`).
18. A small step back before a move, a small overshoot after (`move`).
19. Hands travel on arcs (`arc`).
20. **Nothing is ever frozen:** breathing, a slow sway, living fingers, even when the character "does not move" (`breathe`, `drift`, `sway`).
21. **No randomness, no memory:** every frame is computed from its time. A renderer may draw frames in any order.

## 6. Holding a phone, screen to the viewer

- Palm **behind** the phone, facing the same way as the screen. Fingers slanted towards the far edge: about 30° standing, 45° sitting, 50° lying down.
- The index lies along the back. Middle, ring and little fingers come round the far edge, tips resting on it. The thumb runs along the near edge.
- The bottom of the phone rests in the hollow of the palm: you see the heel of the hand, then the forearm going down.
- Standing or sitting: forearm almost vertical, elbow low, near the ribs.
- Lying down: the elbow rests on the belly and the forearm crosses the picture at a slant.
- No finger in front of the screen, except on its frame. Nothing goes through the glass.
- If the wrist has to give way, the phone turns **with** the hand (`gripPhone` after the solve). Never glue it back somewhere else.

## 7. Props follow the scene's logic

A prop is where the story says it is, and the body works around it, not the reverse.

- **The camera counts the exercise:** when an app counts squats, push-ups or jumping jacks with the phone's camera, the phone is **propped up in front of the person**, facing them, never in their hand. Show what its camera films: the whole body, hands free, the app's face in a small inset.
- A phone filming a video call stands or is held where its lens can see the face.
- A mug is held by its handle or wrapped by the palm, never floating against the fingertips.
- When a prop cannot be reached without breaking a joint, move the prop or the camera, not the joint.

## 8. Composition traps

- **A forearm pointing at the camera looks like a stump**: its base reads as the end of the arm. Hide that base behind an edge (a blanket leaning on the forearm, a table, the frame), or turn the elbow so the upper arm shows.
- **Half a hand at the edge of the frame** looks cut off. Bring it in clearly, or take it out.
- **Broad shoulders reach further out:** a gesture framed for a small character leaves the frame for a big one.
- **A body in profile with only the head turned to the camera** breaks the neck: turn the chest a little, or the whole body three-quarters.

## 9. Common mistakes

| You see | Cause | Fix |
|---|---|---|
| Broken wrist, a lump under the hand | hand aimed at the camera without looking at the forearm | solve the arm from the grip (`gripHand` → `solveArm` → `gripPhone`), lower the elbow |
| Standing, elbow in the middle of the belly | fingers too slanted behind the phone | `lean: 30` |
| Arm cut off on a surface | forearm pointing at the camera | an edge leaning on the forearm, or the elbow out of frame |
| Ballooning sleeve, a bat wing under the arm | sleeve melted into the trunk | cut the sleeve open at its end and let it hang |
| Sliding feet | hips and legs solved together | plant the feet first |
| Puppet | everything moves at once | `follow`, one delay per joint |
| Statue | nothing moves between two lines | `breathe`, `drift` |
| Robot | linear interpolation | `minJerk`, `move`, `arc` |
| Knees through each other in a squat | feet too close, knees not over the toes | wider stance, knees out over the toes |

## 10. A new character, a new outfit

- Keep the joint heights of the body type you frame with; change widths and thicknesses. A man: broader shoulders, thicker neck, forearms and hands.
- Check every outfit with arms forward, arms raised, sitting and crouching: sleeves, hems and collars are where bodies break first.
- Open edges (cuffs, collars, hems) are seen close up: give them enough geometry to stay round.
