# How Musicator works

Describes current behaviour, read from the code and checked in the browser on 2026-12-16. Intent is stated only where the owner or the in-app tutorial says so. Everything else about intent is in "Open questions".

## Vocabulary

| Term         | Meaning                                                               |
| ------------ | --------------------------------------------------------------------- |
| Project      | Title, creation date, BPM and a list of sound boards                  |
| Sound board  | One melodic line: an ordered list of sounds, played one after another |
| Sound (tile) | A note with a duration. An empty note (`""`) is a pause               |
| Sound picker | Panel on the right for preparing a sound and dragging it onto a board |
| Metronome    | BPM, play/pause and the tick counter. It makes no sound itself        |
| Tick         | Smallest time unit, 1/24 of a quarter note                            |

"Active" has two meanings. An active board is the one shown for editing. An active tile is the one at the current playback position.

## Time

- Durations are in ticks: 24 is a quarter note, 96 a whole note. In the picker `t` means triplet, so `4t` is 16 ticks.
- One tick lasts `60000 / bpm / 24` ms and is driven by `setInterval` in `MetronomeContext`.
- A tile is `duration * 5` px wide. A board row is 960 px, which is two whole notes.
- BPM is limited to 1-300.

## Playback

- All boards play at once. Each loops over its own total length (`ticks % boardDuration`), so boards of different lengths drift apart and meet again later. This is intended (owner, 2026-12-16): to make a shorter board wait, add a pause at its end.
- A tile plays when it becomes active. Each board has its own monophonic Tone.js `Synth`.
- Mute silences a board at once, also in the middle of a note. The board keeps its position and comes back in time with the others (owner, 2026-12-17).
- Clicking a tile on a muted board still plays it: mute concerns playback, not editing (owner, 2026-12-17).
- The button toggles play and pause. Pausing keeps the position. Adding or removing a tile at the end stops playback and rewinds.
- Clicking a tile stops playback, moves the position to that tile, plays it and copies it into the picker.

## Editing

- Boards: `+` adds one at the end, `-` removes the last, dragging to the bin removes a chosen one. At least one board always stays.
- Tiles: `+` adds a quarter pause at the end, `-` removes the last. The bin does not remove a tile, it turns it into a quarter pause.
- Dragging from the picker replaces the target tile. Dragging inside a board swaps the two tiles together with their durations.

## Storage

- Projects are saved only by the Save button, in `localStorage` under `project<N>`, where N is the lowest free number. There is no warning about unsaved changes.
- `/projects` creates the example project once, guarded by `firstTimeFlag`. A deleted example does not come back.
- `showTutorialFlag` set to `"false"` hides the tutorial.

## Confirmed bugs

1. A board with a single tile plays it once instead of looping: the tile never stops being active, so the effect does not run again.
2. Removing the last tile from a board and then pressing play and pause crashes the page (`SoundPicker` reads `sounds[0].note`).
3. The project list sorts by `Date.parse` of a localised date. In a Polish browser `16.12.2026` cannot be parsed and `3.12.2026` is read as 12 March.
4. The tutorial promises a "Tutorial" button that turns it back on. No such button exists.

## Unused code

`sampler.tsx` (rendered nowhere) and `restart-modal` (commented out on the home page, and it would fail because `modalId` is never imported).

## Planned: community

Not built yet. Direction set by the owner on 2026-12-16.

- Projects are still created and kept in the browser. A user who wants to show one off publishes it to the server.
- A published piece is a frozen copy: later edits to the project in the browser do not change it (owner, 2026-12-16).
- A piece that has been rated is never replaced with different content (owner, 2026-12-16).
- Anyone can listen to published pieces, also without an account (owner, 2026-12-16).
- Pieces are rated with likes, not a scale (owner, 2026-12-16).
- Other users can save a published piece in their own browser, modify it and publish the result. This can repeat any number of times, by different people (owner, 2026-12-16).
- Every published piece shows who made it and keeps its history: which piece it was based on, and so on back to the original (owner, 2026-12-16).
- An author's own improved version works the same way as a remix by someone else: a new published piece in the same history, with its own likes (owner, 2026-12-17).
- At first each user can have up to 10 published pieces. Published remixes count towards the limit (owner, 2026-12-17).
- An author can withdraw a published piece, which frees a place in the limit. Pieces based on it keep working (owner, 2026-12-17).
- There may be a ranking.
- Users can send each other messages.
- Accounts exist for this. The sequencer itself keeps working without one.

Undecided, ask before building:

1. What does the history show in place of a withdrawn piece (proposed: an entry "withdrawn by the author", without sound)?
2. Is there a ranking? If so, how is it calculated, and over what period?
3. Messages: one to one only? Can anyone write to anyone? How do blocking and reporting work?
4. What happens to pieces, ratings and messages when an account is deleted, and to the history of pieces based on them?

## Open questions

Do not guess these. Ask the owner, then move the answer into the sections above.

1. Should leaving a project with unsaved changes warn, or should saving be automatic?
2. Should the bin remove a tile completely, or is replacing it with a pause intended?
3. Should dropping a tile inside a board swap the tiles, or insert it between others?
4. Is there meant to be a stop button that returns to the beginning?
5. Should deleting a project ask for confirmation?
6. Are the sampler and other instruments planned, or can the unused code go?
7. Should it work on phones? Drag and drop uses the HTML5 backend, which does not support touch.
8. Why does the picker offer both sharps and flats of the same pitch, and octaves up to 11?
