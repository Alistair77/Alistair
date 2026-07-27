// Shared, non-reactive intro progress. Written by the 3D DoorIntro each frame and
// read by the persistent ground Smoke — both run inside the same r3f useFrame loop,
// so a plain mutable object is enough (no React state / re-render needed).
// reveal: 0 while the intro is playing (ground fully veiled), 1 once the hero is revealed.
export const introState = { reveal: 0 };
