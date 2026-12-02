// 李垚飞 · 24001010723 · 2026-12-01 整理
import test from 'node:test';
import assert from 'node:assert/strict';
import { lyf_createOrbit, lyf_createGestures, lyf_orbitHome, lyf_orbitLimits } from '../js/atlas/orbit.js';

test('orbit travels with damping, not instantly, then converges', () => {
  const orbit = lyf_createOrbit();
  orbit.rotate(90,35);
  const first = orbit.advance(16);
  assert.equal(first.moving,true);
  assert.notEqual(first.azimuth,lyf_orbitHome.azimuth);
  assert.notEqual(first.azimuth,orbit.target.azimuth);
  for(let i=0;i<100;i++)orbit.advance(16);
  assert.equal(orbit.advance(16).moving,false);
  assert.equal(orbit.advance(16).azimuth,orbit.target.azimuth);
});

test('zoom and polar angle are bounded, reset snaps for reduced motion', () => {
  const orbit = lyf_createOrbit();
  orbit.rotate(200000,200000); orbit.scale(40);
  assert.equal(orbit.advance(16,true).polar,lyf_orbitLimits.minPolar);
  assert.equal(orbit.advance(16,true).zoom,lyf_orbitLimits.maxZoom);
  orbit.rotate(0,-200000); orbit.scale(.000001);
  assert.equal(orbit.advance(16,true).polar,lyf_orbitLimits.maxPolar);
  assert.equal(orbit.advance(16,true).zoom,lyf_orbitLimits.minZoom);
  orbit.reset();
  assert.deepEqual(orbit.advance(16,true),{...lyf_orbitHome,moving:false});
});

test('small movement taps; a drag that returns to the start still suppresses taps', () => {
  const hand=lyf_createGestures();
  hand.start(1,0,0,'mouse',true);
  hand.move(1,2,2);
  assert.equal(hand.finish(1,2,2).tap,true);
  hand.start(1,0,0,'mouse',true);
  assert.equal(hand.move(1,18,0).dx,18);
  hand.move(1,0,0);
  assert.equal(hand.finish(1,0,0).tap,false);
  assert.equal(hand.suppressClick,true);
});

test('default mobile swipe rotates horizontally and gives vertical gesture to the page', () => {
  const hand=lyf_createGestures();
  hand.start(1,0,0,'touch',false);
  assert.equal(hand.move(1,3,20),null);
  assert.equal(hand.move(1,40,35),null);
  assert.equal(hand.finish(1,40,35).tap,false);
  hand.start(1,0,0,'touch',false);
  assert.deepEqual(hand.move(1,30,4),{dx:30,dy:0,scale:1});
});

test('full touch mode pinches without selection; pointer cancellation does not tap', () => {
  const hand=lyf_createGestures();
  hand.start(1,0,0,'touch',true);
  hand.start(2,40,0,'touch',true);
  const zoom=hand.move(2,60,0);
  assert.equal(zoom.scale,1.5);
  assert.equal(hand.finish(2,60,0).tap,false);
  assert.equal(hand.finish(1,0,0).tap,false);
  assert.equal(hand.active,false);
  hand.start(1,0,0,'touch',true);
  assert.equal(hand.finish(1,0,0,true).tap,false);
});
