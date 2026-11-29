'use strict';
const Homey = require('homey');
const {parseButtonFrame} = require('./button-parser');
const {ButtonRecognizer} = require('./button-recognizer');
const {parseRotationFrame} = require('./rotation-parser');
const {toBrightnessAdjustment} = require('./rotation-adjust');
const INTERESTING = new Set([0xFC00,0x0008,0x0006]);
module.exports = class TapDialDevice extends Homey.Device {
  async onInit() {
    this.log('Tap Dial Lab v0.6.0: device-specific button Flow triggers and proven proportional rotation (no automatic light binding)');

    this._recognizer=new ButtonRecognizer({emit:({button,action,count})=>{
      this.log(`[BUTTON-RECOGNIZED] button=${button} action=${action} count=${count}`);
      const tokens={button,action,count};
      const state={button:String(button),action};
      // Dispatch the device-specific trigger.
      this.homey.flow
        .getDeviceTriggerCard('button_recognized_device')
        .trigger(this,tokens,state)
        .catch(err=>this.error('Device button trigger failed',err));

    }});
    const node=await this.homey.zigbee.getNode(this);
    node.handleFrame=async(endpoint,cluster,frame,meta)=>{
      if(!INTERESTING.has(cluster))return;
      const buffer=Buffer.isBuffer(frame)?frame:Buffer.from(frame);
      const hex=buffer.toString('hex');
      const metadata=JSON.stringify({command:meta?.commandId??null,manufacturer:meta?.manufacturerId??null});
      this.log(`[RDM002] endpoint=${endpoint} cluster=0x${cluster.toString(16)} hex=${hex} meta=${metadata}`);
      if(cluster===0x0008){
        const rotation=parseRotationFrame(buffer);
        if(rotation){
          const {sequence,direction,stepSize,transitionTime,signedStep,deltaPercent,deltaFraction}=rotation;
          this.log(`[ROTATION-DECODED] sequence=${sequence} direction=${direction} step=${stepSize} signedStep=${signedStep} transitionTime=${transitionTime} deltaPercent=${deltaPercent} (diagnostic only)`);
          const adjustment=toBrightnessAdjustment(rotation);
          if(adjustment){
            try {
              await this.homey.flow
                .getDeviceTriggerCard('rotation_brightness_device')
                .trigger(this,adjustment,{});
            } catch(err) {
              this.error('Device brightness trigger failed',err);
            }
            this.log(`[ROTATION-ADJUST] direction=${adjustment.direction} step=${adjustment.step} delta=${adjustment.delta} percent=${adjustment.percent} (50% gain; Flow trigger)`);

          }
          try {
            await this.homey.flow
              .getDeviceTriggerCard('rotation_decoded_device')
              .trigger(this,
                {sequence,direction,step_size:stepSize,
                 signed_step:signedStep,
                 transition_time:transitionTime,
                 delta_percent:deltaPercent,
                 delta_fraction:deltaFraction,hex},
                {direction});
          } catch(err) {
            this.error('Device rotation trigger failed',err);
          }


        } else if(buffer.length >= 5 && buffer[2]===0x06 && buffer[4]===0xff){
          this.log('[ROTATION-IGNORED] button-hold marker step=255');
        }
      }
      if(cluster===0xFC00){
        const button=parseButtonFrame(buffer);
        if(button){
          this.log(`[BUTTON-CANDIDATE] button=${button.button} action=${button.candidateAction}`);
          this._recognizer.ingest(button);

        }
      }

    };
  }
  async onDeleted(){this._recognizer?.dispose();}
};
