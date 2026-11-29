'use strict';

const Homey = require('homey');

module.exports = class TapDialLabApp extends Homey.App {
  async onInit() {
    const buttonFilter = async (args, state) =>
      String(args.button) === String(state.button)
      && args.action === state.action;

    const directionFilter = async (args, state) =>
      args.direction === state.direction;

    // New device-specific cards.
    this.homey.flow.getDeviceTriggerCard('button_recognized_device')
      .registerRunListener(buttonFilter);

    this.homey.flow.getDeviceTriggerCard('rotation_decoded_device')
      .registerRunListener(directionFilter);

    this.log('Tap Dial Lab v0.6.0 started: device-specific Flow triggers.');
  }
};
