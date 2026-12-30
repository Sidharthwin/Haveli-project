# Voice design (approved 2026-12-29)

**Intent:** the narrator and all eight ancestors are audible. Today the narrator's
service (StreamElements) returns 401 in browsers and characters have no voice code.

**Approaches:** (a) Groq Orpheus: natural, voices live AI answers, quota-limited.
(b) Browser speechSynthesis: free, robotic. (c) Recorded files: best for fixed
lines, cannot voice live answers. **Picked:** (a), with (c) for fixed lines and
(b) as the fallback.

**Design**
- Fixed lines (intro narration, eight official histories) are generated once into
  `public/voice/` and played from there.
- Live answers call Groq at runtime; text is split into pieces of at most 200 chars.
- Six English voices cover nine roles, varied by speed and echo.
- Groq failure or limit → browser voice. The Hindi line uses a Hindi browser voice.
- Closing a séance stops speech. Pause menu has a persistent voice on/off switch.

**Constraints:** observed limits 100 requests (rolling, about a day) and 1200
characters/minute. Key stays in the frontend until the backend phase.
**Non-goals:** lip sync, Hindi Groq voice, the backend proxy.
