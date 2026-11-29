'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const manifest = require('../app.json');

const appJs = fs.readFileSync(
  path.join(__dirname, '../app.js'), 'utf8'
);

const deviceJs = fs.readFileSync(
  path.join(__dirname, '../drivers/tap-dial/device.js'), 'utf8'
);

const cards = manifest.flow.triggers;
const find = id => cards.find(c => c.id === id);

test('Device-specific button card has correct arguments', () => {
  const card = find('button_recognized_device');

  assert.ok(card);
  assert.deepEqual(
    card.args.map(a => a.name),
    ['device', 'button', 'action']
  );

  assert.equal(card.args[0].type, 'device');
  assert.equal(card.args[0].filter, 'driver_id=tap-dial');

  assert.deepEqual(
    card.args[1].values.map(v => v.id),
    ['1', '2', '3', '4']
  );

  assert.deepEqual(
    card.args[2].values.map(v => v.id),
    ['single', 'double', 'triple', 'quadruple',
     'hold', 'long_release']
  );

  assert.deepEqual(
    card.tokens.map(t => t.name),
    ['button', 'action', 'count']
  );
});

test('Legacy functional cards are removed', () => {
  for (const id of [
    'button_recognized',
    'rotation_decoded',
    'rotation_brightness'
  ]) {
    assert.equal(find(id), undefined);
    assert.ok(find(id + '_device'));
    assert.notEqual(find(id + '_device').deprecated, true);
  }

  assert.ok(!appJs.includes('getTriggerCard('));
  assert.ok(!deviceJs.includes('getTriggerCard('));
});

test('Raw diagnostic cards are removed', () => {
  for (const id of [
    'raw_frame',
    'rotation_raw',
    'button_raw'
  ]) {
    assert.equal(find(id), undefined);
    assert.ok(!deviceJs.includes(`getTriggerCard('${id}')`));
  }
});

test('Device button listener and dispatch are registered', () => {
  assert.ok(appJs.includes(
    "getDeviceTriggerCard('button_recognized_device')"
  ));

  assert.match(
    deviceJs,
    /getDeviceTriggerCard\('button_recognized_device'\)\s*\.trigger\(this,tokens,state\)/
  );
});

test('Known-good proportional dimming gain is preserved', () => {
  const source = fs.readFileSync(
    path.join(__dirname, '../drivers/tap-dial/rotation-adjust.js'),
    'utf8'
  );
  assert.ok(source.includes('0.5'));
});
