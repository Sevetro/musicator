import { Synth, SynthOptions } from "tone";
import { useContext, useEffect, useState } from "react";

import { MetronomeContext } from "../_context/metronome-context";
import { Sound } from "../../_models/sound";
import { metronomeStep } from "../_constants/metronome-step";

// A sudden jump to silence would be heard as a click.
const muteFadeSeconds = 0.02;

export const useTone = (isMuted = false) => {
  const { bpm } = useContext(MetronomeContext);
  const [synth, setSynth] = useState<Synth<SynthOptions>>();

  function playSound(sound: Sound) {
    if (sound.note !== "") {
      synth &&
        synth.triggerAttackRelease(
          sound.note,
          (sound.duration * 60 * metronomeStep) / bpm,
        );
    }
  }

  useEffect(() => {
    setSynth(new Synth().toDestination());
  }, []);

  // Turning the volume down, instead of skipping notes, silences a note that is
  // already playing and lets the board come back in the right place.
  useEffect(() => {
    synth?.volume.rampTo(isMuted ? -Infinity : 0, muteFadeSeconds);
  }, [synth, isMuted]);

  return { playSound };
};
