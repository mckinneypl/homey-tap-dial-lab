# Tap Dial Lab — Rotating Ring Reference Guide

Applicable to Tap Dial Lab v0.6.0.

## 1. Understanding the rotating ring

The Philips Hue Tap Dial rotating ring is a relative
adjustment controller, not an absolute position controller.

The physical position of the ring does not represent
a specific brightness level.

- Clockwise rotation produces positive adjustments.
- Counterclockwise rotation produces negative adjustments.
- The ring has no fixed starting or ending position.
- The adjustment is applied to the current device setting.
- The physical angle of rotation does not directly
  correspond to a specific brightness percentage.

Think of the ring as an increase/decrease controller.

The application uses the direction and reported Zigbee
step size to calculate a relative adjustment. It does
not measure the absolute angular position of the ring.

## 2. Available Flow cards

Version 0.6.0 provides two device-specific rotation
trigger cards.

### Tap Dial rotation direction decoded

Select Clockwise or Counterclockwise.

Use this card for direction-specific actions, custom
adjustments or scene selection.

### Tap Dial ring requests a brightness adjustment

Use this card for normal relative brightness control.

This card handles both rotation directions without
requiring separate clockwise and counterclockwise Flows.

## 3. Available brightness adjustment tokens

| Token | Description |
|---|---|
| Relative dim adjustment (-1 to +1) | Signed relative adjustment |
| Signed brightness adjustment (%) | Adjustment in percentage points |
| Raw ring step size | Step size reported by the remote |
| Direction | Clockwise or counterclockwise |
| ZCL sequence | Zigbee message sequence number |

For normal lighting control, use the Relative dim
adjustment token.

## 4. Relative versus absolute brightness

The adjustment token represents how much to change
the current brightness, not the desired brightness.

| Current brightness | Adjustment | New brightness |
|---:|---:|---:|
| 50% | +0.10 | 60% |
| 50% | -0.10 | 40% |
| 50% | +0.25 | 75% |
| 90% | +0.20 | 100% |
| 10% | -0.20 | 0% |

These are illustrative values assuming the receiving
action applies the signed adjustment and clamps the
result to the supported brightness range.

The application applies a 50% gain to the decoded
relative step to provide more manageable adjustments.

This is proportional adjustment based on the reported
step size, not proportional rotation based on the
physical angle of the dial.

If another automation changes the light brightness,
the next ring adjustment starts from the light's new
brightness when the relative action is used.

## 5. Creating a basic brightness Flow

1. Create a Flow or Advanced Flow.
2. Select the Tap Dial by its assigned device name.
3. Select the following WHEN card:

   Tap Dial ring requests a brightness adjustment.

4. Select the light you want to control.
5. Select its relative dimming action.
6. Insert the Relative dim adjustment (-1 to +1)
   token into the adjustment field.
7. Save and test the Flow.

```mermaid
flowchart TD
    A[Tap Dial ring rotated]
    B[Ring requests a brightness adjustment]
    C[Relative dim adjustment token]
    D[Light: Dim relative]

    A --> B --> C --> D
```

No additional variables, scripts or separate direction
cards are required for basic relative dimming when the
light provides a compatible relative dimming action.

## 6. Common configuration mistake

Do not confuse the relative dimming action with the
absolute dimming action.

Example:

- Current light brightness: 60%.
- Tap Dial adjustment: +0.10.

Correct:

    Dim relative by 10%.
    Result: 70% brightness.

Incorrect:

    Set brightness to 10%.
    Result: 10% brightness.

Using the absolute dimming card can cause unexpected
brightness changes.

If the light does not provide a relative dimming action,
calculate the new brightness:

    New brightness = Current brightness + Adjustment

Limit the result to the supported brightness range.

For normalized brightness values:

    next = Math.min(1, Math.max(0, current + delta));

## 7. Controlling multiple lights with one Tap Dial

The four buttons can select different lights or devices.
The rotating ring can then adjust the selected device.

The following example is based on a tested bedroom
Advanced Flow.

| Button | Single press | Hold |
|---|---|---|
| 1 | Bedside light 1 | |
| 2 | Bedside light 2 | |
| 3 | Ceiling fan light | Ceiling fan |
| 4 | Floor light | Desk light |

A Better Logic string variable named:

    Bedroom Selected Light

stores the currently selected light.

A second string variable named:

    Bedroom Ring Mode

determines whether the ring controls brightness or
color temperature.

Supported ring modes:

- Brightness
- Temperature

A single press selects and toggles the assigned light,
and resets the ring mode to Brightness.

Holding Button 4 selects and toggles the desk light,
also resetting the ring mode to Brightness.

Holding Button 3 toggles the ceiling fan.

Double-pressing Button 1, 2 or 4 when the corresponding
compatible light is already selected toggles the ring
between Brightness and Temperature.

The ceiling fan light remains brightness-only.

```mermaid
flowchart TD
    A[Tap Dial button pressed]
    B[Store selected light]
    C[Set or toggle ring mode]
    D[Tap Dial ring rotated]
    E{Current ring mode}
    F[Adjust selected light brightness]
    G[Adjust selected light color temperature]

    A --> B --> C
    D --> E
    B -. Selected light .-> E
    C -. Ring mode .-> E
    E -->|Brightness| F
    E -->|Temperature| G
```

The button assignments are examples, not built-in
application behavior. Homey Flows define what each
button and ring event does.

## 8. Advanced ring applications

The ring can potentially control any compatible
numeric setting.

Examples include:

- Audio volume.
- Color temperature.
- Thermostat setpoints.
- Window covering position.
- Fan speed.
- Scene selection.

These applications may require additional scaling,
range limits, variables or custom HomeyScript code.

The brightness and color temperature examples have
been implemented in the author's bedroom Flow.
Other applications are potential uses rather than
individually verified configurations.

## 9. Multiple Tap Dial devices

Starting with v0.6.0, each paired Tap Dial provides
independent device-specific Flow cards.

Select the physical remote by its assigned device
name when creating or updating a Flow.

A rotation event from one Tap Dial will not activate
device-specific Flow cards assigned to another.

Users upgrading from v0.5.2 or earlier must replace
their old application-level WHEN cards with the new
device-specific cards.

Existing working devices do not normally require
re-pairing.

## 10. Troubleshooting

| Symptom | Check |
|---|---|
| Brightness jumps unexpectedly | Use relative rather than absolute dimming |
| Ring does nothing | Verify the device-specific WHEN card and token |
| Wrong light changes | Verify the selected-light variable |
| Ring changes color temperature | Check the ring mode variable |
| Old Flow stops working after upgrade | Replace the legacy WHEN card |
| Adjustment feels too large or small | Check the reported step and any additional scaling |

## Key takeaway

The Tap Dial ring is a relative increase/decrease
controller, not an absolute rotary position controller.

The physical position of the ring is irrelevant.

What matters is the direction and magnitude of the
relative adjustment reported by the remote.

For basic lighting control, connect the ring brightness
adjustment trigger to the light's relative dimming
action using the supplied adjustment token.

---

[Return to Tap Dial Lab README](README.md)

MIT License — Percy McKinney, 2026.
