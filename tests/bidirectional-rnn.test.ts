import { describe, expect, it } from 'vitest';
import {
  BIDIRECTIONAL_SENTENCES,
  SAMPLE_BACKWARD_WEIGHTS,
  SAMPLE_FORWARD_WEIGHTS,
  bidirectionalParameters,
  directionStep,
  oneHot,
  runBidirectional,
} from '../src/lib/bidirectional-rnn';

describe('runBidirectional', () => {
  const website = runBidirectional(BIDIRECTIONAL_SENTENCES[0]);
  const river = runBidirectional(BIDIRECTIONAL_SENTENCES[1]);

  it('starts the forward RNN at the first word and the backward RNN at the last', () => {
    expect(website.forward[0]).toEqual(
      directionStep(SAMPLE_FORWARD_WEIGHTS, oneHot('Amazon'), [0, 0]),
    );
    expect(website.backward[3]).toEqual(
      directionStep(SAMPLE_BACKWARD_WEIGHTS, oneHot('website'), [0, 0]),
    );
  });

  it('joins the two halves at every word', () => {
    website.joined.forEach((joined, time) => {
      expect(joined).toEqual([...website.forward[time]!, ...website.backward[time]!]);
    });
  });

  it('gives Amazon the same forward half but a different backward half in the two sentences', () => {
    expect(river.forward[0]).toEqual(website.forward[0]);
    expect(river.backward[0]).not.toEqual(website.backward[0]);
  });
});

describe('bidirectionalParameters', () => {
  it('doubles the layer and the size the next layer reads', () => {
    expect(bidirectionalParameters('rnn', 5, 32)).toEqual({
      oneDirection: 190,
      bidirectional: 380,
      outputSize: 10,
      denseAfter: 11,
    });
  });

  it('keeps the size with sum, mul or ave', () => {
    expect(bidirectionalParameters('lstm', 5, 32, 'sum')).toEqual({
      oneDirection: 760,
      bidirectional: 1520,
      outputSize: 5,
      denseAfter: 6,
    });
  });
});
