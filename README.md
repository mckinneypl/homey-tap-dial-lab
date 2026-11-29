# Tap Dial Lab for Homey Pro — v0.6.0

Experimental community application for the Philips Hue Tap Dial,
Zigbee model RDM002.

Independent software, not an official Philips Hue, Signify
or Athom application.

## What's new in v0.6.0

- Independent support for multiple Tap Dial devices.
- Device-specific button, rotation and brightness Flow triggers.
- Removed application-wide triggers.
- Removed diagnostic Flow cards.
- Preserved proportional dimming with 50% gain.
- Existing device pairing is retained during normal upgrades.

## Important upgrade information

Version 0.6.0 replaces application-level Flow triggers with
device-specific triggers.

Existing Flows created with v0.5.2 or earlier must have their
old Tap Dial WHEN cards replaced.

1. Open the existing Flow.
2. Remove the old Tap Dial WHEN card.
3. Select the Tap Dial using its assigned device name.
4. Select the appropriate new device-specific trigger.
5. Reconfigure the button, action or direction as applicable.
6. Reconnect any Flow tokens used by subsequent actions.
7. Save and test the Flow.

Do not delete or re-pair a working Tap Dial simply to update
the application.

The old application-wide cards were removed because events
from one Tap Dial could activate Flows intended for another.

## Requirements

- Zigbee-capable Homey Pro with software >=12.0.0.
- Philips Hue Tap Dial, model RDM002.
- Remote paired directly to Homey rather than a Hue Bridge.
- Homey account access to the target Homey Pro.
- Node.js, npm and Homey CLI for source installation.

## Rotating ring reference guide

New to the Tap Dial rotating ring?

The ring provides relative adjustments, not an absolute
brightness level or physical rotation percentage.

See the [Rotating Ring Reference Guide](ROTATION-GUIDE.md)
for setup instructions, token explanations, examples,
multiple-light control and troubleshooting.

## Flow cards

All three Flow triggers are associated with an individual
Tap Dial device.

### Button recognized action

Select Button 1, 2, 3 or 4.

Supported actions:

- Single
- Double
- Triple
- Quadruple
- Hold
- Long Release

Available tokens:

- Button number
- Recognized action
- Press count

### Rotation direction decoded

Select Clockwise or Counterclockwise.

Available tokens include direction, raw step size,
signed step, transition time, brightness delta,
ZCL sequence and raw frame.

### Ring requests a brightness adjustment

Provides a signed relative brightness adjustment
between -1 and +1, using the existing 50% gain.

Additional tokens include percentage adjustment,
raw step, direction and ZCL sequence.

The relative adjustment is not an absolute brightness level.

## Multiple Tap Dial devices

Each paired Tap Dial can have its own name and Flows.

For example:

- White Tap Dial: living room lighting.
- Black Tap Dial: bedroom lighting.

Select the appropriate named device when creating a Flow.
Events from one device do not activate device-specific
Flow cards assigned to the other device.

The application does not automatically bind lights or fans.
Homey Flows determine the actions performed.

## Install from source

Download and extract the GitHub source ZIP into an
empty directory.

Open a terminal in the extracted directory and run:

    npm test
    homey app validate --level publish
    homey app install

The Homey CLI must already be installed and authenticated.

This application declares no npm dependencies.

If installation reports "Missing File", try clearing
the generated .homeybuild directory before retrying:

    rm -rf .homeybuild
    homey app install

## Developer Test installation

The application may also be distributed using the
Homey Developer Test installation page.

This is an experimental community application and
not a certified public App Store release.

## Verification and limitations

- Multiple-device isolation was physically confirmed
  during v0.6.0 development.
- Single presses wait for the recognition window.
- Hold and Long Release are separate actions.
- No battery capability is declared.
- Not every physical button and gesture combination
  has been independently verified.
- Internal diagnostic logging remains available.
- Raw diagnostic Flow cards have been removed.

Test each gesture and rotation direction you intend to use.

## License and maintenance

MIT License, copyright 2026 Percy McKinney.

Shared as-is, with no guaranteed maintenance,
support or response time.

Community forks and volunteer maintainers are welcome.

Source repository:
https://github.com/mckinneypl/homey-tap-dial-lab
