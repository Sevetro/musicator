import { Page } from "@playwright/test";

/**
 * Lets a test "hear" the page: everything sent to the speakers also goes to
 * an analyser. Call it before `page.goto`.
 */
export async function listenToPage(page: Page) {
  await page.addInitScript(() => {
    const analysers: AnalyserNode[] = [];
    const connect = AudioNode.prototype.connect as (
      ...args: unknown[]
    ) => AudioNode;

    AudioNode.prototype.connect = function (
      this: AudioNode,
      ...args: unknown[]
    ) {
      const [target] = args;
      if (
        target instanceof AudioDestinationNode &&
        target.context instanceof AudioContext
      ) {
        const analyser = target.context.createAnalyser();
        connect.call(this, analyser);
        analysers.push(analyser);
      }
      return connect.apply(this, args);
    } as typeof AudioNode.prototype.connect;

    Object.assign(window, {
      getLoudness: () =>
        Math.max(
          0,
          ...analysers.map((analyser) => {
            const samples = new Float32Array(analyser.fftSize);
            analyser.getFloatTimeDomainData(samples);
            return Math.max(...samples.map(Math.abs));
          }),
        ),
    });
  });
}

/** The loudest sample played at this moment: 0 is silence, 1 is the maximum. */
export function getLoudness(page: Page) {
  return page.evaluate(() =>
    (window as unknown as { getLoudness: () => number }).getLoudness(),
  );
}
