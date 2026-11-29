# Changelog

## v0.6.0 — 2026-11-28

### Added

- Independent support for multiple Tap Dial devices.
- Device-specific button recognition Flow trigger.
- Device-specific rotation direction Flow trigger.
- Device-specific proportional brightness Flow trigger.
- Rotation direction filtering.

### Removed

- Application-wide button and rotation triggers.
- Raw Zigbee frame diagnostic Flow trigger.
- Raw level-control diagnostic Flow trigger.
- Button diagnostic Flow trigger.

### Preserved

- Six recognized button actions.
- Existing button recognition algorithms.
- Existing Zigbee rotation decoding.
- Proportional dimming with 50% gain.
- Application ID and driver ID.
- Internal diagnostic logging.

### Breaking changes

Existing application-level Flow trigger cards must be
replaced with the new device-specific cards.

Existing paired devices should not require re-pairing.

## v0.5.2

- Combined configurable button recognition Flow trigger.
- Proportional rotation and brightness adjustment.
- Experimental community source release.
