import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isForeground, shouldApplyHeartbeat, shouldStartHeartbeat } from './heartbeat';

describe('heartbeat lifecycle', () => {
  it('runs in the foreground and pauses while backgrounded or inactive', () => {
    assert.equal(isForeground('active'), true);
    assert.equal(isForeground('unknown'), true);
    assert.equal(isForeground(null), true);
    assert.equal(isForeground('background'), false);
    assert.equal(isForeground('inactive'), false);
    assert.equal(shouldStartHeartbeat(false, 'active'), true);
    assert.equal(shouldStartHeartbeat(false, 'background'), false);
    assert.equal(shouldStartHeartbeat(false, 'inactive'), false);
  });

  it('does not start a second heartbeat while one is in flight', () => {
    assert.equal(shouldStartHeartbeat(true, 'active'), false);
    assert.equal(shouldStartHeartbeat(false, 'active'), true);
  });

  it('ignores a delayed response after a newer heartbeat started', () => {
    assert.equal(shouldApplyHeartbeat(1, 2, false), false);
    assert.equal(shouldApplyHeartbeat(2, 2, false), true);
    assert.equal(shouldApplyHeartbeat(2, 2, true), false);
  });
});
