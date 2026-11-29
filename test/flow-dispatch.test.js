'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const manifest = require('../app.json');

const source = fs.readFileSync(
  path.join(__dirname, '../drivers/tap-dial/device.js'),
  'utf8'
);

test('Exactly three active device-specific cards exist', () => {
  const active = manifest.flow.triggers.filter(
    c => !c.deprecated
  );

  assert.equal(active.length, 3);

  for (const card of active) {
    assert.equal(card.args[0].name, 'device');
    assert.equal(card.args[0].type, 'device');
    assert.equal(card.args[0].filter, 'driver_id=tap-dial');
  }
});

test('Device trigger calls pass the originating device', () => {
  for (const id of [
    'button_recognized_device',
    'rotation_decoded_device',
    'rotation_brightness_device'
  ]) {
    assert.match(
      source,
      new RegExp(
        "getDeviceTriggerCard\\('" + id +
        "'\\)\\s*\\.trigger\\(this,"
      )
    );
  }
});

test('All dispatched cards exist in the manifest', () => {
  const ids = new Set(
    manifest.flow.triggers.map(c => c.id)
  );

  const matches = source.matchAll(
    /get(?:Device)?TriggerCard\('([^']+)'\)/g
  );

  for (const match of matches) {
    assert.ok(ids.has(match[1]), match[1]);
  }
});

test('Manifest and package versions match', () => {
  assert.equal(manifest.version, '0.6.0');
  assert.equal(
    require('../package.json').version,
    manifest.version
  );
});
