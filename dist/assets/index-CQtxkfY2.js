(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const a of o.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function t(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(i){if(i.ep)return;i.ep=!0;const o=t(i);fetch(i.href,o)}})();let Fn=1;class Fo{constructor(){this.ctx=null,this.mixBus=null,this.pitchAnalyser=null,this.bridgeNode=null,this.inputs=new Map,this.outputs=new Map}async init(){return this.ctx=new AudioContext({latencyHint:"interactive"}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode),this.ctx}createInput(){const e=Fn++,t=this.ctx.createGain(),s=this.ctx.createAnalyser();return s.fftSize=2048,s.smoothingTimeConstant=.8,t.connect(s),t.connect(this.mixBus),this.inputs.set(e,{id:e,stream:null,source:null,gain:t,analyser:s,muted:!1,gainValue:1}),e}connectInputStream(e,t){const s=this.inputs.get(e);if(!s)return;s.source&&s.source.disconnect(),s.stream&&s.stream.getTracks().forEach(o=>o.stop());const i=this.ctx.createMediaStreamSource(t);s.source=i,s.stream=t,this._routeSource(s,s.gain)}_routeSource(e,t){if(!e.source)return;try{e.source.disconnect()}catch{}if(e.splitter)try{e.splitter.disconnect()}catch{}e.splitter=null;const s=e.channelMode||"mix";if(s==="left"||s==="right"){const i=this.ctx.createChannelSplitter(2);e.source.connect(i),i.connect(t,s==="left"?0:1),e.splitter=i}else e.source.connect(t)}setInputChannelMode(e,t){const s=this.inputs.get(e);s&&(s.channelMode=t,this._routeSource(s,s.gain))}getInputChannelCount(e){var s,i,o,a;const t=(o=(i=(s=this.inputs.get(e))==null?void 0:s.stream)==null?void 0:i.getAudioTracks)==null?void 0:o.call(i)[0];return((a=t==null?void 0:t.getSettings)==null?void 0:a.call(t).channelCount)||1}removeInput(e){var s,i,o;const t=this.inputs.get(e);t&&((s=t.source)==null||s.disconnect(),(i=t.splitter)==null||i.disconnect(),t.gain.disconnect(),(o=t.stream)==null||o.getTracks().forEach(a=>a.stop()),this.inputs.delete(e))}switchInputDevice(e,t){this.connectInputStream(e,t)}setInputGain(e,t){const s=this.inputs.get(e);s&&(s.gainValue=t,s.muted||s.gain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleInputMute(e){const t=this.inputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.gain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getInputLevel(e){const t=this.inputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}async addOutput(e){const t=Fn++;if(this.outputs.size===0){this.mixBus.connect(this.ctx.destination),this.ctx.setSinkId&&e&&await this.ctx.setSinkId(e);const i=this.ctx.createAnalyser();i.fftSize=2048,i.smoothingTimeConstant=.8,this.mixBus.connect(i),this.outputs.set(t,{id:t,deviceId:e,primary:!0,ctx:this.ctx,gain:null,analyser:i,outputGain:this.ctx.createGain(),muted:!1,gainValue:1}),this.mixBus.disconnect(this.ctx.destination);const o=this.outputs.get(t).outputGain;this.mixBus.connect(o),o.connect(this.ctx.destination),o.connect(i),this.mixBus.disconnect(i)}else{if(this.outputs.size>=4)return-1;const i=new AudioContext({latencyHint:"interactive"});i.setSinkId&&e&&await i.setSinkId(e);const o=i.createMediaStreamSource(this.bridgeNode.stream),a=i.createGain(),r=i.createAnalyser();r.fftSize=2048,r.smoothingTimeConstant=.8,o.connect(a),a.connect(r),a.connect(i.destination),this.outputs.set(t,{id:t,deviceId:e,primary:!1,ctx:i,bridgeSource:o,gain:a,analyser:r,outputGain:a,muted:!1,gainValue:1})}return t}removeOutput(e){const t=this.outputs.get(e);t&&(t.primary?(t.outputGain.disconnect(),this.mixBus.disconnect(t.outputGain),this.mixBus.disconnect(t.analyser)):(t.bridgeSource.disconnect(),t.outputGain.disconnect(),t.ctx.close()),this.outputs.delete(e))}async switchOutputDevice(e,t){const s=this.outputs.get(e);s&&(s.deviceId=t,s.ctx.setSinkId&&await s.ctx.setSinkId(t))}setOutputGain(e,t){const s=this.outputs.get(e);s&&(s.gainValue=t,s.muted||s.outputGain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleOutputMute(e){const t=this.outputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.outputGain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getOutputLevel(e){const t=this.outputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}_getLevel(e){const t=new Float32Array(e.fftSize);e.getFloatTimeDomainData(t);let s=0,i=0;for(let c=0;c<t.length;c++){const h=Math.abs(t[c]);s+=t[c]*t[c],h>i&&(i=h)}const o=Math.sqrt(s/t.length),a=o>0?20*Math.log10(o):-100,r=i>0?20*Math.log10(i):-100;return{rms:o,peak:i,rmsDb:a,peakDb:r}}getPitchData(){const e=this.pitchAnalyser.fftSize,t=new Float32Array(e);return this.pitchAnalyser.getFloatTimeDomainData(t),{data:t,sampleRate:this.ctx.sampleRate}}getLatency(){const e=this.ctx.baseLatency||0,t=this.ctx.outputLatency||0;return(e+t)*1e3}getLatencyBreakdown(){const e=(this.ctx.baseLatency||0)*1e3,t=(this.ctx.outputLatency||0)*1e3;return{baseMs:e,outputMs:t}}getBridgeLatency(){var e;return 128/(((e=this.ctx)==null?void 0:e.sampleRate)||48e3)*1e3}async reinitWithBufferSize(e){if(this._reinitInProgress)return this.ctx;this._reinitInProgress=!0;try{return await this._doReinit(e)}finally{this._reinitInProgress=!1}}async _doReinit(e){var o,a,r,c,h;const t=e!=null?e/(((o=this.ctx)==null?void 0:o.sampleRate)||48e3):"interactive",s=[];for(const[l,d]of this.inputs)s.push({id:l,stream:d.stream,gainValue:d.gainValue,muted:d.muted}),d.source&&d.source.disconnect(),d.gain.disconnect(),d.analyser.disconnect();const i=[];for(const[l,d]of this.outputs)i.push({id:l,deviceId:d.deviceId,primary:d.primary,gainValue:d.gainValue,muted:d.muted}),!d.primary&&d.ctx?((a=d.bridgeSource)==null||a.disconnect(),(r=d.outputGain)==null||r.disconnect(),d.ctx.close()):d.primary&&((c=d.outputGain)==null||c.disconnect(),(h=this.mixBus)==null||h.disconnect(d.outputGain));this.outputs.clear(),this.mixBus&&this.mixBus.disconnect(),this.ctx&&await this.ctx.close(),this.ctx=new AudioContext({latencyHint:t}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode);for(const l of s){const d=this.inputs.get(l.id);if(!d)continue;const u=this.ctx.createGain(),p=this.ctx.createAnalyser();if(p.fftSize=2048,p.smoothingTimeConstant=.8,u.connect(p),u.connect(this.mixBus),d.gain=u,d.analyser=p,d.gainValue=l.gainValue,d.muted=l.muted,l.muted?u.gain.value=0:u.gain.value=l.gainValue,d.stream=l.stream,l.stream&&l.stream.active)try{const m=this.ctx.createMediaStreamSource(l.stream);d.source=m,d.splitter=null,this._routeSource(d,u)}catch(m){console.warn("Failed to reconnect stream after reinit:",m),d.source=null}else d.source=null}for(const l of i)if(l.primary){const d=this.ctx.createGain(),u=this.ctx.createAnalyser();if(u.fftSize=2048,u.smoothingTimeConstant=.8,this.mixBus.connect(d),d.connect(this.ctx.destination),d.connect(u),l.muted?d.gain.value=0:d.gain.value=l.gainValue,this.ctx.setSinkId&&l.deviceId)try{await this.ctx.setSinkId(l.deviceId)}catch{}this.outputs.set(l.id,{id:l.id,deviceId:l.deviceId,primary:!0,ctx:this.ctx,gain:null,analyser:u,outputGain:d,muted:l.muted,gainValue:l.gainValue})}else{const d=new AudioContext({latencyHint:"interactive"});if(d.setSinkId&&l.deviceId)try{await d.setSinkId(l.deviceId)}catch{}const u=d.createMediaStreamSource(this.bridgeNode.stream),p=d.createGain(),m=d.createAnalyser();m.fftSize=2048,m.smoothingTimeConstant=.8,u.connect(p),p.connect(m),p.connect(d.destination),l.muted?p.gain.value=0:p.gain.value=l.gainValue,this.outputs.set(l.id,{id:l.id,deviceId:l.deviceId,primary:!1,ctx:d,bridgeSource:u,gain:p,analyser:m,outputGain:p,muted:l.muted,gainValue:l.gainValue})}return this.ctx}destroy(){for(const[e]of this.inputs)this.removeInput(e);for(const[e,t]of this.outputs)t.primary||t.ctx.close();this.outputs.clear(),this.ctx&&this.ctx.close()}}class wo{constructor(){this.devices={inputs:[],outputs:[]},this.onDevicesChanged=null}async enumerate(){const e=await navigator.mediaDevices.enumerateDevices();return this.devices.inputs=e.filter(t=>t.kind==="audioinput"),this.devices.outputs=e.filter(t=>t.kind==="audiooutput"),this.devices}listenForChanges(){navigator.mediaDevices.addEventListener("devicechange",async()=>{var e;await this.enumerate(),(e=this.onDevicesChanged)==null||e.call(this,this.devices)})}async requestPermission(){(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(t=>t.stop())}async getInputStream(e){const t={echoCancellation:{ideal:!1},noiseSuppression:{ideal:!1},autoGainControl:{ideal:!1},channelCount:{ideal:2},latency:{ideal:0}};return e&&(t.deviceId={exact:e}),navigator.mediaDevices.getUserMedia({audio:t})}}const _o=.15;class ko{constructor(){this._yinBuffer=null}detect(e,t){const s=Math.min(Math.floor(e.length/2),Math.ceil(t/50)),i=Math.min(e.length-s,Math.max(1024,s)),o=e.length-i-s,a=s;(!this._yinBuffer||this._yinBuffer.length!==a)&&(this._yinBuffer=new Float32Array(a));const r=this._yinBuffer;let c=0;for(let m=o;m<o+i+s;m++)c+=e[m]*e[m];if(c/(i+s)<1e-7)return null;r[0]=0;for(let m=1;m<a;m++){let f=0;for(let g=0;g<i;g++){const C=e[o+g]-e[o+g+m];f+=C*C}r[m]=f}r[0]=1;let h=0;for(let m=1;m<a;m++)h+=r[m],r[m]*=m/h;let l=-1;for(let m=2;m<a;m++)if(r[m]<_o){for(;m+1<a&&r[m+1]<r[m];)m++;l=m;break}if(l===-1)return null;const d=l;let u;if(d>0&&d<a-1){const m=r[d-1],f=r[d],g=r[d+1],C=(g-m)/(2*(2*f-g-m));u=d+(isFinite(C)?C:0)}else u=d;const p=t/u;return p<50||p>5e3?null:p}}class Li{constructor(e){this.ctx=e,this.bpm=120,this.beatsPerMeasure=4,this.volume=.5,this._playing=!1,this._currentBeat=0,this._nextNoteTime=0,this._timerId=null,this._scheduleAheadTime=.1,this._lookaheadMs=25,this._gainNode=this.ctx.createGain(),this._gainNode.gain.value=this.volume,this._gainNode.connect(this.ctx.destination),this.onBeat=null}get playing(){return this._playing}start(){this._playing||(this._playing=!0,this._currentBeat=0,this._nextNoteTime=this.ctx.currentTime,this._schedule(),this._timerId=setInterval(()=>this._schedule(),this._lookaheadMs))}stop(){this._playing&&(this._playing=!1,this._timerId!==null&&(clearInterval(this._timerId),this._timerId=null))}setVolume(e){this.volume=e,this._gainNode.gain.setTargetAtTime(e,this.ctx.currentTime,.01)}_schedule(){for(;this._nextNoteTime<this.ctx.currentTime+this._scheduleAheadTime;)this._scheduleBeat(this._currentBeat,this._nextNoteTime),this._advanceBeat()}_scheduleBeat(e,t){var c;const s=e===0,i=s?1e3:800,o=.06,a=this.ctx.createOscillator();a.type="sine",a.frequency.value=i;const r=this.ctx.createGain();r.gain.setValueAtTime(s?1:.7,t),r.gain.exponentialRampToValueAtTime(.001,t+o),a.connect(r),r.connect(this._gainNode),a.start(t),a.stop(t+o),(c=this.onBeat)==null||c.call(this,e,t)}_advanceBeat(){const e=60/this.bpm;this._nextNoteTime+=e,this._currentBeat=(this._currentBeat+1)%this.beatsPerMeasure}destroy(){this.stop(),this._gainNode.disconnect()}}class he{constructor(e,t={}){this.onChange=null,this._value="",this._items=[],this._groups=[],this._isGrouped=!1,this._open=!1,this.el=document.createElement("div"),this.el.className="dropdown",t.title&&(this.el.title=t.title),this._trigger=document.createElement("button"),this._trigger.type="button",this._trigger.className="dropdown-trigger",this._trigger.setAttribute("aria-haspopup","listbox"),this._trigger.setAttribute("aria-expanded","false"),this._triggerText=document.createElement("span"),this._triggerText.className="dropdown-trigger-text",this._triggerText.textContent=t.placeholder||"Select...",this._trigger.appendChild(this._triggerText);const s=document.createElement("span");s.className="dropdown-arrow",this._trigger.appendChild(s),this.el.appendChild(this._trigger),this._listbox=document.createElement("div"),this._listbox.className="dropdown-listbox",this._listbox.setAttribute("role","listbox"),this.el.appendChild(this._listbox),this._trigger.addEventListener("click",i=>{i.stopPropagation(),this._toggle()}),this._trigger.addEventListener("keydown",i=>this._onKeydown(i)),this._listbox.addEventListener("keydown",i=>this._onKeydown(i)),this._outsideClickHandler=i=>{this.el.contains(i.target)||this.close()},e.appendChild(this.el)}get value(){return this._value}set value(e){this._value=e,this._updateDisplay(),this._updateSelection()}setItems(e){this._items=e,this._groups=[],this._isGrouped=!1,this._renderItems(),this._updateDisplay()}setGroupedItems(e){this._groups=e,this._items=[],this._isGrouped=!0,this._renderGrouped(),this._updateDisplay()}_hasOptions(){return this._isGrouped?this._groups.some(e=>e.items.length>0):this._items.length>0}_renderEmpty(){const e=document.createElement("div");e.className="dropdown-empty",e.textContent="No options available",this._listbox.appendChild(e)}_renderItems(){if(this._listbox.replaceChildren(),!this._items.length){this._renderEmpty();return}for(const e of this._items)this._listbox.appendChild(this._createOption(e))}_renderGrouped(){if(this._listbox.replaceChildren(),!this._groups.some(e=>e.items.length>0)){this._renderEmpty();return}for(const e of this._groups){const t=document.createElement("div");t.className="dropdown-group";const s=document.createElement("div");s.className="dropdown-group-label",s.textContent=e.label,t.appendChild(s);for(const i of e.items)t.appendChild(this._createOption(i));this._listbox.appendChild(t)}}_createOption(e){const t=document.createElement("div");t.className="dropdown-option",t.setAttribute("role","option"),t.dataset.value=e.value,e.value===this._value&&t.classList.add("selected");const s=document.createElement("span");s.className="dropdown-check",s.textContent="✓",t.appendChild(s);const i=document.createElement("span");return i.className="dropdown-option-text",i.textContent=e.label,t.appendChild(i),t.addEventListener("click",o=>{o.stopPropagation(),this._select(e.value),this.close()}),t}_select(e){var t;e!==this._value&&(this._value=e,this._updateDisplay(),this._updateSelection(),(t=this.onChange)==null||t.call(this,e))}_updateDisplay(){const t=(this._isGrouped?this._groups.flatMap(s=>s.items):this._items).find(s=>s.value===this._value);this._triggerText.textContent=t?t.label:this._value||"Select..."}_updateSelection(){const e=this._listbox.querySelectorAll(".dropdown-option");for(const t of e)t.classList.toggle("selected",t.dataset.value===this._value)}_toggle(){this._open?this.close():this.open()}open(){if(this._open)return;this._open=!0,this.el.classList.add("open"),this._trigger.setAttribute("aria-expanded","true"),this._positionListbox(),document.addEventListener("click",this._outsideClickHandler,!0);const e=this._listbox.querySelector(".dropdown-option.selected");e&&e.scrollIntoView({block:"nearest"})}close(){this._open&&(this._open=!1,this.el.classList.remove("open"),this._trigger.setAttribute("aria-expanded","false"),document.removeEventListener("click",this._outsideClickHandler,!0))}_positionListbox(){this._listbox.classList.remove("dropdown-listbox--above");const e=this._trigger.getBoundingClientRect();window.innerHeight-e.bottom<200&&this._listbox.classList.add("dropdown-listbox--above")}_onKeydown(e){switch(e.key){case"Escape":this.close(),this._trigger.focus(),e.preventDefault();break;case"Enter":case" ":this._open||(this.open(),e.preventDefault());break;case"ArrowDown":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(1);break;case"ArrowUp":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(-1);break}}_moveFocus(e){const t=[...this._listbox.querySelectorAll(".dropdown-option")];if(!t.length)return;const s=this._listbox.querySelector(".dropdown-option.focused");let i=s?t.indexOf(s)+e:e>0?0:t.length-1;i=Math.max(0,Math.min(t.length-1,i)),s&&s.classList.remove("focused"),t[i].classList.add("focused"),t[i].scrollIntoView({block:"nearest"});const o=t[i].dataset.value;this._select(o)}destroy(){this.close(),this.el.remove()}}class Mo{constructor(e,t,s){this.kind=s,this.onChange=null,this.el=document.createElement("div"),this.el.className="strip-device",this.dropdown=new he(this.el,{title:`Select ${s} device`,placeholder:s==="input"?"Mic...":"Speaker..."}),this.dropdown.onChange=i=>{var o;(o=this.onChange)==null||o.call(this,i)},e.appendChild(this.el)}update(e){const t=this.kind==="input"?e.inputs:e.outputs,s=this.dropdown.value,i=t.map(o=>({value:o.deviceId,label:xo(o.label,this.kind,o.deviceId)}));this.dropdown.setItems(i),i.some(o=>o.value===s)&&(this.dropdown.value=s)}get value(){return this.dropdown.value}set value(e){this.dropdown.value=e}}function xo(n,e,t){if(!n)return`${e==="input"?"Mic":"Speaker"} ${t.slice(0,6)}`;let s=n;s=s.replace(/^Default\s*[-\u2013]\s*/i,""),s=s.replace(/^Communications\s*[-\u2013]\s*/i,"");const i=s.match(/^(.{6,}?)\s*\([^)]{15,}\)$/);return i&&(s=i[1].trim()),s||n}class So{constructor(e){this.container=e,this.onAddInput=null,this.onRemoveInput=null,this.onAddOutput=null,this.onRemoveOutput=null,this.onInputDeviceChange=null,this.onOutputDeviceChange=null,this.onInputGainChange=null,this.onOutputGainChange=null,this.onInputMuteToggle=null,this.onOutputMuteToggle=null,this.onBufferSizeChange=null,this.inputStrips=new Map,this.outputStrips=new Map,this.devices={inputs:[],outputs:[]},this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="mixer-panel";const t=document.createElement("div");t.className="mixer-section";const s=document.createElement("div");s.className="section-header";const i=document.createElement("span");i.className="section-title section-title--input",i.textContent="Inputs",s.appendChild(i),this.addInputBtn=document.createElement("button"),this.addInputBtn.className="add-strip-btn",this.addInputBtn.textContent="+ Add Input",this.addInputBtn.addEventListener("click",()=>{var m;return(m=this.onAddInput)==null?void 0:m.call(this)}),s.appendChild(this.addInputBtn),this.inputStripContainer=document.createElement("div"),this.inputStripContainer.className="strip-group",t.appendChild(s),t.appendChild(this.inputStripContainer);const o=document.createElement("div");o.className="routing-visual";const a=document.createElement("div");a.className="routing-line",o.appendChild(a);const r=document.createElement("div");r.className="routing-info";const c=document.createElement("span");c.className="routing-arrow",c.textContent="→",r.appendChild(c),this._latencyWrap=document.createElement("div"),this._latencyWrap.className="latency-wrap",this.latencyEl=document.createElement("span"),this.latencyEl.className="routing-latency",this._latencyWrap.appendChild(this.latencyEl),this._latencyTooltip=document.createElement("div"),this._latencyTooltip.className="latency-tooltip",this._latencyWrap.appendChild(this._latencyTooltip),r.appendChild(this._latencyWrap);const h=document.createElement("span");h.className="routing-arrow",h.textContent="→",r.appendChild(h),o.appendChild(r);const l=document.createElement("div");l.className="routing-line",o.appendChild(l);const d=document.createElement("div");d.className="mixer-section";const u=document.createElement("div");u.className="section-header";const p=document.createElement("span");p.className="section-title section-title--output",p.textContent="Outputs",u.appendChild(p),this.addOutputBtn=document.createElement("button"),this.addOutputBtn.className="add-strip-btn",this.addOutputBtn.textContent="+ Add Output",this.addOutputBtn.addEventListener("click",()=>{var m;return(m=this.onAddOutput)==null?void 0:m.call(this)}),u.appendChild(this.addOutputBtn),this.outputStripContainer=document.createElement("div"),this.outputStripContainer.className="strip-group",d.appendChild(u),d.appendChild(this.outputStripContainer),e.appendChild(t),e.appendChild(o),e.appendChild(d),this.container.appendChild(e),this.container.appendChild(this._buildBufferSizeRow())}_buildBufferSizeRow(){const e=document.createElement("div");e.className="buffer-size-row";const t=document.createElement("span");t.className="buffer-size-label",t.textContent="Buffer Size",e.appendChild(t);const s=document.createElement("div");return s.className="buffer-size-dropdown-wrap",this._bufferDropdown=new he(s,{placeholder:"Auto"}),this._bufferDropdown.setItems([{value:"",label:"Auto (default)"},{value:"64",label:"64 samples"},{value:"128",label:"128 samples"},{value:"256",label:"256 samples"},{value:"512",label:"512 samples"},{value:"1024",label:"1024 samples"}]),this._bufferDropdown.value="",this._bufferDropdown.onChange=i=>{var a;const o=i?parseInt(i,10):null;this._updateBufferEstimate(o),(a=this.onBufferSizeChange)==null||a.call(this,o)},e.appendChild(s),this._bufferEstimate=document.createElement("span"),this._bufferEstimate.className="buffer-size-estimate",e.appendChild(this._bufferEstimate),e}_updateBufferEstimate(e){if(!e){this._bufferEstimate.textContent="";return}const t=e/48e3*1e3;this._bufferEstimate.textContent=`~${t.toFixed(1)} ms at 48kHz`}addInputStrip(e,t){const s=this._createStrip("IN","input",e);return s.deviceSelector.onChange=i=>{var o;return(o=this.onInputDeviceChange)==null?void 0:o.call(this,e,i)},s.slider.addEventListener("input",()=>{var o;const i=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(i*100)}%`,(o=this.onInputGainChange)==null||o.call(this,e,i)}),s.muteBtn.addEventListener("click",()=>{var i;return(i=this.onInputMuteToggle)==null?void 0:i.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var i;return(i=this.onRemoveInput)==null?void 0:i.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.inputStripContainer.appendChild(s.el),this.inputStrips.set(e,s),this._updateRemoveButtons(),s}removeInputStrip(e){const t=this.inputStrips.get(e);t&&(t.el.remove(),this.inputStrips.delete(e),this._updateRemoveButtons())}addOutputStrip(e,t){const s=this._createStrip("OUT","output",e);return s.deviceSelector.onChange=i=>{var o;return(o=this.onOutputDeviceChange)==null?void 0:o.call(this,e,i)},s.slider.addEventListener("input",()=>{var o;const i=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(i*100)}%`,(o=this.onOutputGainChange)==null||o.call(this,e,i)}),s.muteBtn.addEventListener("click",()=>{var i;return(i=this.onOutputMuteToggle)==null?void 0:i.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var i;return(i=this.onRemoveOutput)==null?void 0:i.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.outputStripContainer.appendChild(s.el),this.outputStrips.set(e,s),this._updateRemoveButtons(),s}removeOutputStrip(e){const t=this.outputStrips.get(e);t&&(t.el.remove(),this.outputStrips.delete(e),this._updateRemoveButtons())}_createStrip(e,t,s){const i=document.createElement("div");i.className="mixer-strip",i.dataset.channelId=s,i.dataset.kind=t;const o=document.createElement("div");o.className="strip-label",o.textContent=e,i.appendChild(o);const a=new Mo(i,e,t),r=document.createElement("canvas");r.className="meter-canvas",r.width=12,r.height=40,i.appendChild(r);const c=document.createElement("input");c.type="range",c.className="gain-slider",c.min="0",c.max="2",c.step="0.01",c.value="1",i.appendChild(c);const h=document.createElement("div");h.className="gain-value",h.textContent="100%",i.appendChild(h);const l=document.createElement("button");l.className="mute-btn",l.textContent="M",i.appendChild(l);const d=document.createElement("button");return d.className="remove-btn",d.textContent="×",d.title="Remove",i.appendChild(d),{el:i,deviceSelector:a,meterCanvas:r,slider:c,gainLabel:h,muteBtn:l,removeBtn:d}}_updateRemoveButtons(){const e=this.inputStrips.size<=1;for(const s of this.inputStrips.values())s.removeBtn.style.display=e?"none":"";const t=this.outputStrips.size<=1;for(const s of this.outputStrips.values())s.removeBtn.style.display=t?"none":""}setInputMuted(e,t){const s=this.inputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}setInputDevice(e,t){const s=this.inputStrips.get(e);s&&t&&(s.deviceSelector.value=t)}setOutputMuted(e,t){const s=this.outputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}updateDevices(e){this.devices=e;for(const t of this.inputStrips.values())t.deviceSelector.update(e);for(const t of this.outputStrips.values())t.deviceSelector.update(e)}updateLatency(e,t,s){let i=`${e.toFixed(1)} ms`;const o=t!==void 0&&this.outputStrips.size>1;if(o&&(i+=` (+${t.toFixed(1)} ms bridge)`),this.latencyEl.textContent=i,s){let a=`Base latency: ${s.baseMs.toFixed(1)} ms
`;a+=`Output latency: ${s.outputMs.toFixed(1)} ms
`,o&&(a+=`Bridge latency: ${t.toFixed(1)} ms
`);const r=s.baseMs+s.outputMs+(o?t:0);a+=`Total: ${r.toFixed(1)} ms`,this._latencyTooltip.textContent=a}}}const Gt=-60,wn=0,_n=1500,Lo=20;class Ti{constructor(e){this.canvas=e,this.canvasCtx=e.getContext("2d"),this.peakHoldDb=Gt,this.peakHoldTime=0,this.lastPeakDb=Gt}draw(e,t){const s=performance.now(),i=this.canvasCtx,o=this.canvas.width,a=this.canvas.height;if(t>=this.peakHoldDb)this.peakHoldDb=t,this.peakHoldTime=s;else if(s-this.peakHoldTime>_n){const p=(s-this.peakHoldTime-_n)/1e3;this.peakHoldDb=Math.max(t,this.peakHoldDb-Lo*p)}i.fillStyle="#0f0f1a",i.fillRect(0,0,o,a);const c=this._dbToNorm(e)*a,h=a-c,l=i.createLinearGradient(0,a,0,0);l.addColorStop(0,"#00e676"),l.addColorStop(.6,"#00e676"),l.addColorStop(.8,"#ffea00"),l.addColorStop(.95,"#ff1744"),l.addColorStop(1,"#ff1744"),i.fillStyle=l,i.fillRect(2,h,o-4,c);const d=this._dbToNorm(this.peakHoldDb),u=a-d*a;i.fillStyle="#ffffff",i.fillRect(1,u-1,o-2,2),i.fillStyle="rgba(255,255,255,0.15)";for(const p of[-6,-12,-24,-48]){const m=this._dbToNorm(p),f=a-m*a;i.fillRect(0,f,o,1)}}_dbToNorm(e){return(Math.max(Gt,Math.min(wn,e))-Gt)/(wn-Gt)}}const To=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],an=440,rn=69;function us(n){return Math.round(12*Math.log2(n/an)+rn)}function $e(n){return an*Math.pow(2,(n-rn)/12)}function ns(n){const e=To[n%12],t=Math.floor(n/12)-1;return{name:e,octave:t}}function $i(n){const e=12*Math.log2(n/an)+rn,t=Math.round(e);return(e-t)*100}function Ns(n){if(!n||n<20||n>1e4)return null;const e=us(n),{name:t,octave:s}=ns(e),i=$i(n),o=$e(e);return{name:t,octave:s,midi:e,cents:i,frequency:n,expectedFreq:o}}class $o{constructor(e){this.container=e,this._build(),this._lastNote=null}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="pitch-display";const t=document.createElement("div");t.className="pitch-left",this.noteEl=document.createElement("div"),this.noteEl.className="pitch-note inactive",this.noteEl.innerHTML="&mdash;",t.appendChild(this.noteEl),this.freqEl=document.createElement("div"),this.freqEl.className="pitch-frequency",this.freqEl.textContent="--- Hz",t.appendChild(this.freqEl),e.appendChild(t);const s=document.createElement("div");s.className="cents-gauge";const i=document.createElement("div");i.className="cents-bar-bg";const o=document.createElement("div");o.className="cents-center-line",i.appendChild(o),this.indicator=document.createElement("div"),this.indicator.className="cents-indicator",i.appendChild(this.indicator),s.appendChild(i);const a=document.createElement("div");a.className="cents-labels",a.innerHTML="<span>-50</span><span>0</span><span>+50</span>",s.appendChild(a),this.centsValueEl=document.createElement("div"),this.centsValueEl.className="cents-value",this.centsValueEl.textContent="",s.appendChild(this.centsValueEl),e.appendChild(s),this.container.appendChild(e)}update(e){if(!e){this.noteEl.classList.add("inactive");return}const t=Ns(e);if(!t){this.noteEl.classList.add("inactive");return}this.noteEl.classList.remove("inactive"),this.noteEl.innerHTML=`${t.name}<span class="octave">${t.octave}</span>`,this.freqEl.textContent=`${t.frequency.toFixed(1)} Hz`;const s=t.cents,o=50+Math.max(-50,Math.min(50,s))/50*50;this.indicator.style.left=`${o}%`;const a=Math.abs(s);let r;a<5?r="var(--green)":a<15?r="var(--yellow)":r="var(--red)",this.indicator.style.background=r;const c=s>=0?"+":"";this.centsValueEl.textContent=`${c}${s.toFixed(1)} cents`,this.centsValueEl.style.color=r}}const Xe=440,j=n=>Xe*Math.pow(2,n/12),Ne={"violin-standard":{label:"Violin (GDAE)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:j(-14)},{name:"D",note:"D",octave:4,frequency:j(-7)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"E",note:"E",octave:5,frequency:j(7)}]},"violin-drop-g":{label:"Violin Drop G (GDGD)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:j(-14)},{name:"D",note:"D",octave:4,frequency:j(-7)},{name:"G",note:"G",octave:4,frequency:j(-2)},{name:"D",note:"D",octave:5,frequency:j(5)}]},"violin-cross":{label:"Violin Cross (AEAE)",family:"Violin",strings:[{name:"A",note:"A",octave:3,frequency:j(-12)},{name:"E",note:"E",octave:4,frequency:j(-5)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"E",note:"E",octave:5,frequency:j(7)}]},"5string-violin":{label:"5-String Violin (CGDAE)",family:"Violin",strings:[{name:"C",note:"C",octave:3,frequency:j(-21)},{name:"G",note:"G",octave:3,frequency:j(-14)},{name:"D",note:"D",octave:4,frequency:j(-7)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"E",note:"E",octave:5,frequency:j(7)}]},"viola-standard":{label:"Viola (CGDA)",family:"Viola",strings:[{name:"C",note:"C",octave:3,frequency:j(-21)},{name:"G",note:"G",octave:3,frequency:j(-14)},{name:"D",note:"D",octave:4,frequency:j(-7)},{name:"A",note:"A",octave:4,frequency:Xe}]},"cello-standard":{label:"Cello (CGDA)",family:"Cello",strings:[{name:"C",note:"C",octave:2,frequency:j(-33)},{name:"G",note:"G",octave:2,frequency:j(-26)},{name:"D",note:"D",octave:3,frequency:j(-19)},{name:"A",note:"A",octave:3,frequency:j(-12)}]},"bass-standard":{label:"Double Bass (EADG)",family:"Double Bass",strings:[{name:"E",note:"E",octave:1,frequency:j(-41)},{name:"A",note:"A",octave:1,frequency:j(-36)},{name:"D",note:"D",octave:2,frequency:j(-31)},{name:"G",note:"G",octave:2,frequency:j(-26)}]},"bass-5string":{label:"5-String Bass (BEADG)",family:"Double Bass",strings:[{name:"B",note:"B",octave:0,frequency:j(-46)},{name:"E",note:"E",octave:1,frequency:j(-41)},{name:"A",note:"A",octave:1,frequency:j(-36)},{name:"D",note:"D",octave:2,frequency:j(-31)},{name:"G",note:"G",octave:2,frequency:j(-26)}]},"fiddle-open-g":{label:"Fiddle Open G (GDGB)",family:"Fiddle",strings:[{name:"G",note:"G",octave:3,frequency:j(-14)},{name:"D",note:"D",octave:4,frequency:j(-7)},{name:"G",note:"G",octave:4,frequency:j(-2)},{name:"B",note:"B",octave:4,frequency:j(2)}]},"fiddle-open-d":{label:"Fiddle Open D (DADF#)",family:"Fiddle",strings:[{name:"D",note:"D",octave:3,frequency:j(-19)},{name:"A",note:"A",octave:3,frequency:j(-12)},{name:"D",note:"D",octave:4,frequency:j(-7)},{name:"F#",note:"F#",octave:4,frequency:j(-3)}]},"fiddle-calico":{label:"Fiddle Calico (AEAC#)",family:"Fiddle",strings:[{name:"A",note:"A",octave:3,frequency:j(-12)},{name:"E",note:"E",octave:4,frequency:j(-5)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"C#",note:"C#",octave:5,frequency:j(4)}]},hardingfele:{label:"Hardingfele (ADAE)",family:"Hardanger",strings:[{name:"A",note:"A",octave:3,frequency:j(-12)},{name:"D",note:"D",octave:4,frequency:j(-7)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"E",note:"E",octave:5,frequency:j(7)}]},erhu:{label:"Erhu (DA)",family:"Erhu",strings:[{name:"D",note:"D",octave:4,frequency:j(-7)},{name:"A",note:"A",octave:4,frequency:Xe}]}},$t="violin-standard";class zo{constructor(e){this.container=e,this.currentTuning=$t,this.currentFrequency=null,this.onTuningChange=null,this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="tuning-panel";const t=document.createElement("div");t.className="tuning-header";const s=document.createElement("span");s.className="tuning-label",s.textContent="Tuning",t.appendChild(s);const i=document.createElement("div");i.className="tuning-select-wrap",this.presetDropdown=new he(i,{placeholder:"Select tuning..."});const o={};for(const[r,c]of Object.entries(Ne))o[c.family]||(o[c.family]=[]),o[c.family].push({key:r,preset:c});const a=[];for(const[r,c]of Object.entries(o))a.push({label:r,items:c.map(({key:h,preset:l})=>({value:h,label:l.label}))});this.presetDropdown.setGroupedItems(a),this.presetDropdown.value=$t,this.presetDropdown.onChange=r=>{this.currentTuning=r,this._renderStrings(),this.onTuningChange&&this.onTuningChange(this.currentTuning)},t.appendChild(i),e.appendChild(t),this.stringsContainer=document.createElement("div"),this.stringsContainer.className="tuning-strings",e.appendChild(this.stringsContainer),this.container.appendChild(e),this._renderStrings()}_renderStrings(){const e=Ne[this.currentTuning];if(e){this.stringsContainer.innerHTML="",this.stringEls=[];for(const t of e.strings){const s=document.createElement("div");s.className="tuning-string";const i=document.createElement("div");i.className="tuning-string-note",i.textContent=t.name,s.appendChild(i);const o=document.createElement("div");o.className="tuning-string-octave",o.textContent=t.octave,s.appendChild(o);const a=document.createElement("div");a.className="tuning-string-freq",a.textContent=`${t.frequency.toFixed(1)} Hz`,s.appendChild(a);const r=document.createElement("div");r.className="tuning-string-indicator",s.appendChild(r),this.stringsContainer.appendChild(s),this.stringEls.push({el:s,indicator:r,frequency:t.frequency,note:t.name})}}}update(e){if(this.currentFrequency=e,!Ne[this.currentTuning]||!this.stringEls)return;for(const a of this.stringEls)a.el.classList.remove("active","in-tune","close","off"),a.indicator.textContent="";if(!e)return;let s=null,i=1/0;for(const a of this.stringEls){const r=1200*Math.log2(e/a.frequency);Math.abs(r)<Math.abs(i)&&(i=r,s=a)}if(!s||Math.abs(i)>100)return;s.el.classList.add("active");const o=Math.abs(i);o<5?(s.el.classList.add("in-tune"),s.indicator.textContent="✓"):o<15?(s.el.classList.add("close"),s.indicator.textContent=i>0?"↑":"↓"):(s.el.classList.add("off"),s.indicator.textContent=i>0?"↑↑":"↓↓")}}const No=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],kn=13;function zi(n){const e=12*Math.log2(n/440);return(Math.round(e)%12+12+9)%12}function Oo(n){return No[zi(n)]}class Io{constructor(e){this.container=e,this.currentTuning=$t,this.rows=[],this._scaleData=null,this._build(),this.setTuning($t)}_build(){this.el=document.createElement("div"),this.el.className="fingerboard",this.container.appendChild(this.el)}setTuning(e){this.currentTuning=e;const t=Ne[e];if(t){this.el.innerHTML="",this.rows=[];for(const s of t.strings){const i=document.createElement("div");i.className="fb-string-row";const o=document.createElement("span");o.className="fb-string-label",o.textContent=s.name,i.appendChild(o);const a=[];for(let r=0;r<kn;r++){const c=document.createElement("span");c.className="fb-position",r===0&&c.classList.add("open");const h=s.frequency*Math.pow(2,r/12),l=Oo(h),d=zi(h);c.title=r===0?`${s.name} (open)`:l,c.setAttribute("data-note",r===0?s.name:l),c.dataset.pitchClass=d,i.appendChild(c),a.push(c)}this.el.appendChild(i),this.rows.push({el:i,positions:a,frequency:s.frequency})}this._applyScaleHighlights()}}setScale(e){this._scaleData=e,this._applyScaleHighlights()}_applyScaleHighlights(){for(const e of this.rows)for(const t of e.positions){if(t.classList.remove("scale-tone","scale-root"),!this._scaleData)continue;const s=parseInt(t.dataset.pitchClass,10);this._scaleData.pitchClasses.has(s)&&(t.classList.add("scale-tone"),s===this._scaleData.root&&t.classList.add("scale-root"))}}update(e){for(const o of this.rows){o.el.classList.remove("bowed");for(const a of o.positions)a.classList.remove("active")}if(!e)return;let t=null,s=-1,i=1/0;for(const o of this.rows){const a=12*Math.log2(e/o.frequency);if(a<-.5||a>12.5)continue;const r=Math.round(a);if(r<0||r>=kn)continue;const c=Math.abs(a-r);c<i&&(i=c,t=o,s=r)}t&&s>=0&&(t.el.classList.add("bowed"),t.positions[s].classList.add("active"))}setTrainerTarget(e,t){for(const s of this.rows)for(const i of s.positions)i.classList.remove("trainer-target");if(e>=0&&e<this.rows.length){const s=this.rows[e].positions[t];s&&s.classList.add("trainer-target")}}markTrainerHit(e,t){if(e<0||e>=this.rows.length)return;const s=this.rows[e].positions[t];s&&(s.classList.remove("trainer-target"),s.classList.add("trainer-hit"),setTimeout(()=>{s.classList.remove("trainer-hit"),s.classList.add("trainer-done")},300))}clearTrainerState(){for(const e of this.rows)for(const t of e.positions)t.classList.remove("trainer-target","trainer-hit","trainer-done")}}const Ro=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Po=["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"],Os={major:{label:"Major (Ionian)",intervals:[0,2,4,5,7,9,11],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"natural-minor":{label:"Natural Minor (Aeolian)",intervals:[0,2,3,5,7,8,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"major-pentatonic":{label:"Major Pentatonic",intervals:[0,2,4,7,9],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"minor-pentatonic":{label:"Minor Pentatonic",intervals:[0,3,5,7,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"harmonic-minor":{label:"Harmonic Minor",intervals:[0,2,3,5,7,8,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"melodic-minor":{label:"Melodic Minor",intervals:[0,2,3,5,7,9,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass"]},dorian:{label:"Dorian",intervals:[0,2,3,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},mixolydian:{label:"Mixolydian",intervals:[0,2,4,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Fiddle"]},blues:{label:"Blues",intervals:[0,3,5,6,7,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},phrygian:{label:"Phrygian",intervals:[0,1,3,5,7,8,10],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},lydian:{label:"Lydian",intervals:[0,2,4,6,7,9,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass"]},locrian:{label:"Locrian",intervals:[0,1,3,5,6,8,10],difficulty:4,instruments:["Violin","Viola","Cello","Double Bass"]},"whole-tone":{label:"Whole Tone",intervals:[0,2,4,6,8,10],difficulty:3,instruments:["Violin","Viola","Cello"]},"diminished-hw":{label:"Diminished (H-W)",intervals:[0,1,3,4,6,7,9,10],difficulty:4,instruments:["Violin","Viola","Cello"]},"diminished-wh":{label:"Diminished (W-H)",intervals:[0,2,3,5,6,8,9,11],difficulty:4,instruments:["Violin","Viola","Cello"]},chromatic:{label:"Chromatic",intervals:[0,1,2,3,4,5,6,7,8,9,10,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]}},Ko=Ro.map((n,e)=>({value:String(e),label:n}));function Ni(n,e){const t=Os[e];return t?{pitchClasses:new Set(t.intervals.map(i=>(n+i)%12)),root:n}:null}const Ho=["","Beginner","Easy","Intermediate","Advanced","Expert"];function jo(n){return Ho[n]||""}const Qo=["","●","●●","●●●","●●●●","●●●●●"];class Xo{constructor(e){this.container=e,this.onScaleChange=null,this._rootPitchClass=0,this._scaleKey="",this._instrumentFilter="",this._build()}get scaleKey(){return this._scaleKey}get rootPitchClass(){return this._rootPitchClass}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="scale-panel";const t=document.createElement("div");t.className="scale-header";const s=document.createElement("span");s.className="scale-label",s.textContent="Scale",t.appendChild(s);const i=document.createElement("div");i.className="scale-root-wrap",this._rootDropdown=new he(i,{placeholder:"Root"}),this._rootDropdown.setItems(Ko),this._rootDropdown.value="0",this._rootDropdown.onChange=c=>{this._rootPitchClass=parseInt(c,10),this._emitChange()},t.appendChild(i);const o=document.createElement("div");o.className="scale-inst-wrap",this._instDropdown=new he(o,{placeholder:"All instruments"}),this._instDropdown.setItems([{value:"",label:"All instruments"},...Po.map(c=>({value:c,label:c}))]),this._instDropdown.value="",this._instDropdown.onChange=c=>{this._instrumentFilter=c,this._rebuildScaleDropdown()},t.appendChild(o),e.appendChild(t);const a=document.createElement("div");a.className="scale-row";const r=document.createElement("div");r.className="scale-type-wrap",this._scaleDropdown=new he(r,{placeholder:"Off"}),a.appendChild(r),this._diffBadge=document.createElement("span"),this._diffBadge.className="scale-difficulty",a.appendChild(this._diffBadge),this._scaleDropdown.onChange=c=>{this._scaleKey=c,this._updateDiffBadge(),this._emitChange()},e.appendChild(a),this.container.appendChild(e),this._rebuildScaleDropdown()}_rebuildScaleDropdown(){const e=this._scaleKey,t=[{value:"",label:"Off"}];for(const[s,i]of Object.entries(Os)){if(this._instrumentFilter&&!i.instruments.includes(this._instrumentFilter))continue;const o=Qo[i.difficulty]||"";t.push({value:s,label:`${i.label}  ${o}`})}this._scaleDropdown.setItems(t),t.some(s=>s.value===e)?(this._scaleDropdown.value=e,this._scaleKey=e):(this._scaleDropdown.value="",this._scaleKey=""),this._updateDiffBadge(),this._emitChange()}_updateDiffBadge(){const e=Os[this._scaleKey];if(!e){this._diffBadge.textContent="",this._diffBadge.className="scale-difficulty";return}const t=jo(e.difficulty);this._diffBadge.textContent=t,this._diffBadge.className="scale-difficulty",this._diffBadge.classList.add(`diff-${e.difficulty}`)}_emitChange(){var t,s;if(!this._scaleKey){(t=this.onScaleChange)==null||t.call(this,null);return}const e=Ni(this._rootPitchClass,this._scaleKey);(s=this.onScaleChange)==null||s.call(this,e)}}class qo{constructor(e){this.container=e,this.onStart=null,this.onTargetChange=null,this.onHit=null,this.onComplete=null,this.onStop=null,this._octaves=1,this._direction="asc",this._tolerance=20,this._state="idle",this._sequence=[],this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=0,this._build()}get active(){return this._state==="playing"}get octaves(){return this._octaves}get direction(){return this._direction}get tolerance(){return this._tolerance}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="trainer-panel";const t=document.createElement("div");t.className="trainer-header";const s=document.createElement("span");s.className="trainer-label",s.textContent="Scale Trainer",t.appendChild(s),e.appendChild(t);const i=document.createElement("div");i.className="trainer-config";const o=document.createElement("div");o.className="trainer-config-item";const a=document.createElement("span");a.className="trainer-config-label",a.textContent="Octaves",o.appendChild(a);const r=document.createElement("div");r.className="trainer-config-wrap trainer-config-wrap--small",this._octavesDropdown=new he(r,{placeholder:"1"}),this._octavesDropdown.setItems([{value:"1",label:"1"},{value:"2",label:"2"},{value:"3",label:"3"}]),this._octavesDropdown.value="1",this._octavesDropdown.onChange=g=>{this._octaves=parseInt(g,10)},o.appendChild(r),i.appendChild(o);const c=document.createElement("div");c.className="trainer-config-item";const h=document.createElement("span");h.className="trainer-config-label",h.textContent="Direction",c.appendChild(h);const l=document.createElement("div");l.className="trainer-config-wrap",this._directionDropdown=new he(l,{placeholder:"Ascending"}),this._directionDropdown.setItems([{value:"asc",label:"Ascending"},{value:"desc",label:"Descending"},{value:"both",label:"Both"}]),this._directionDropdown.value="asc",this._directionDropdown.onChange=g=>{this._direction=g},c.appendChild(l),i.appendChild(c);const d=document.createElement("div");d.className="trainer-config-item";const u=document.createElement("span");u.className="trainer-config-label",u.textContent="Tolerance",d.appendChild(u);const p=document.createElement("div");p.className="trainer-config-wrap",this._toleranceDropdown=new he(p,{placeholder:"20 cents"}),this._toleranceDropdown.setItems([{value:"10",label:"10 cents"},{value:"20",label:"20 cents"},{value:"30",label:"30 cents"},{value:"50",label:"50 cents"}]),this._toleranceDropdown.value="20",this._toleranceDropdown.onChange=g=>{this._tolerance=parseInt(g,10)},d.appendChild(p),i.appendChild(d),e.appendChild(i);const m=document.createElement("div");m.className="trainer-btn-row",this._startBtn=document.createElement("button"),this._startBtn.className="trainer-start-btn",this._startBtn.textContent="Start Practice",this._startBtn.addEventListener("click",()=>this._handleStart()),m.appendChild(this._startBtn),this._stopBtn=document.createElement("button"),this._stopBtn.className="trainer-stop-btn trainer-hidden",this._stopBtn.textContent="Stop",this._stopBtn.addEventListener("click",()=>this._handleStop()),m.appendChild(this._stopBtn),e.appendChild(m),this._progressRow=document.createElement("div"),this._progressRow.className="trainer-progress trainer-hidden";const f=document.createElement("div");f.className="trainer-progress-bar",this._progressFill=document.createElement("div"),this._progressFill.className="trainer-progress-fill",f.appendChild(this._progressFill),this._progressRow.appendChild(f),this._progressText=document.createElement("span"),this._progressText.className="trainer-progress-text",this._progressRow.appendChild(this._progressText),e.appendChild(this._progressRow),this._targetDisplay=document.createElement("div"),this._targetDisplay.className="trainer-target-display trainer-hidden",this._targetNote=document.createElement("div"),this._targetNote.className="trainer-target-note",this._targetDisplay.appendChild(this._targetNote),this._targetInstruction=document.createElement("div"),this._targetInstruction.className="trainer-target-instruction",this._targetInstruction.textContent="Play this note",this._targetDisplay.appendChild(this._targetInstruction),e.appendChild(this._targetDisplay),this._statsRow=document.createElement("div"),this._statsRow.className="trainer-stats trainer-hidden",this._hitsStat=this._createStat("0","Hits","hits"),this._missesStat=this._createStat("0","Misses","misses"),this._accuracyStat=this._createStat("-","Accuracy",""),this._centsStat=this._createStat("-","Avg Cents",""),this._statsRow.appendChild(this._hitsStat.el),this._statsRow.appendChild(this._missesStat.el),this._statsRow.appendChild(this._accuracyStat.el),this._statsRow.appendChild(this._centsStat.el),e.appendChild(this._statsRow),this._summaryEl=document.createElement("div"),this._summaryEl.className="trainer-summary trainer-hidden",e.appendChild(this._summaryEl),this.container.appendChild(e)}_createStat(e,t,s){const i=document.createElement("div");i.className="trainer-stat";const o=document.createElement("div");o.className="trainer-stat-value"+(s?` ${s}`:""),o.textContent=e,i.appendChild(o);const a=document.createElement("div");return a.className="trainer-stat-label",a.textContent=t,i.appendChild(a),{el:i,valEl:o}}_handleStart(){var e;this._state==="complete"&&this._summaryEl.classList.add("trainer-hidden"),(e=this.onStart)==null||e.call(this)}_handleStop(){var e;this._state="idle",this._updateUI(),(e=this.onStop)==null||e.call(this)}beginSession(e){!e||e.length===0||(this._sequence=e,this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=performance.now(),this._state="playing",this._updateUI(),this._emitTarget())}update(e){var o;if(this._state!=="playing")return;const t=this._sequence[this._currentIndex];if(!t)return;if(!e||e<20){this._consecutiveHits=0;return}const s=us(e),i=$i(e);s===t.midi&&Math.abs(i)<=this._tolerance?(this._consecutiveHits++,this._consecutiveHits>=3&&(this._hits++,this._centsSum+=Math.abs(i),this._centsCount++,(o=this.onHit)==null||o.call(this,t),this._advance())):(this._consecutiveHits=0,s!==t.midi&&e>20&&(s===this._lastWrongMidi?(this._wrongNoteFrames++,this._wrongNoteFrames>=5&&(this._misses++,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._updateStats())):(this._lastWrongMidi=s,this._wrongNoteFrames=1)))}_advance(){var e,t;this._currentIndex++,this._consecutiveHits=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._currentIndex>=this._sequence.length?(this._state="complete",this._updateUI(),this._showSummary(),(e=this.onComplete)==null||e.call(this,{hits:this._hits,misses:this._misses,accuracy:this._getAccuracy(),avgCents:this._getAvgCents(),elapsed:performance.now()-this._startTime}),(t=this.onStop)==null||t.call(this)):(this._updateStats(),this._updateProgress(),this._emitTarget())}_emitTarget(){var t;if(this._currentIndex>=this._sequence.length)return;const e=this._sequence[this._currentIndex];if(e){this._targetNote.textContent="",this._targetNote.appendChild(document.createTextNode(e.noteName));const s=document.createElement("span");s.className="octave",s.textContent=e.octave,this._targetNote.appendChild(s),(t=this.onTargetChange)==null||t.call(this,e)}}_getAccuracy(){const e=this._hits+this._misses;return e===0?0:Math.round(this._hits/e*100)}_getAvgCents(){return this._centsCount===0?0:(this._centsSum/this._centsCount).toFixed(1)}_updateStats(){this._hitsStat.valEl.textContent=this._hits,this._missesStat.valEl.textContent=this._misses;const e=this._hits+this._misses;this._accuracyStat.valEl.textContent=e>0?`${this._getAccuracy()}%`:"-",this._centsStat.valEl.textContent=this._centsCount>0?`${this._getAvgCents()}c`:"-"}_updateProgress(){const e=this._sequence.length,t=this._currentIndex,s=e>0?t/e*100:0;this._progressFill.style.width=`${s}%`,this._progressText.textContent=`${t} / ${e}`}_updateUI(){const e=this._state==="idle",t=this._state==="playing",s=this._state==="complete";this._startBtn.textContent=s?"Restart":"Start Practice",this._startBtn.classList.toggle("trainer-hidden",t),this._stopBtn.classList.toggle("trainer-hidden",!t),this._progressRow.classList.toggle("trainer-hidden",e),t&&this._updateProgress(),s&&(this._progressFill.style.width="100%",this._progressText.textContent=`${this._sequence.length} / ${this._sequence.length}`),this._targetDisplay.classList.toggle("trainer-hidden",!t),this._statsRow.classList.toggle("trainer-hidden",e),(t||s)&&this._updateStats(),s||this._summaryEl.classList.add("trainer-hidden")}_showSummary(){const e=performance.now()-this._startTime,t=Math.round(e/1e3),s=Math.floor(t/60),i=t%60,o=s>0?`${s}m ${i}s`:`${i}s`;this._summaryEl.replaceChildren(),this._summaryEl.classList.remove("trainer-hidden");const a=document.createElement("div");a.className="trainer-summary-title",a.textContent="Practice Complete!",this._summaryEl.appendChild(a);const r=document.createElement("div");r.className="trainer-summary-stats";const c=[{value:`${this._getAccuracy()}%`,label:"Accuracy"},{value:`${this._getAvgCents()}c`,label:"Avg Deviation"},{value:`${this._hits}`,label:"Hits"},{value:`${this._misses}`,label:"Misses"},{value:o,label:"Time"}];for(const h of c){const l=document.createElement("div");l.className="trainer-summary-stat";const d=document.createElement("div");d.className="trainer-summary-stat-value",d.textContent=h.value,l.appendChild(d);const u=document.createElement("div");u.className="trainer-summary-stat-label",u.textContent=h.label,l.appendChild(u),r.appendChild(l)}this._summaryEl.appendChild(r)}}function Wo(n,e,t,s={}){const{octaves:i=1,direction:o="asc"}=s,a=Ne[n];if(!a)return[];const r=Ni(e,t);if(!r)return[];const{pitchClasses:c}=r,h=[];for(let g=0;g<a.strings.length;g++){const C=a.strings[g];for(let M=0;M<=12;M++){const w=C.frequency*Math.pow(2,M/12),F=us(w),b=F%12;if(c.has(b)){const{name:D,octave:y}=ns(F);h.push({midi:F,freq:$e(F),noteName:D,octave:y,pitchClass:b,stringIndex:g,positionIndex:M})}}}if(h.length===0)return[];h.sort((g,C)=>g.midi-C.midi);const l=[];let d=-1;for(const g of h)g.midi!==d&&(l.push(g),d=g.midi);const u=l.filter(g=>g.pitchClass===e);if(u.length===0)return l;const p=u[0].midi,m=p+i*12,f=l.filter(g=>g.midi>=p&&g.midi<=m);if(f.length===0)return[];if(o==="desc")return f.slice().reverse();if(o==="both"){const g=f.slice(),C=f.slice().reverse().slice(1);return g.concat(C)}return f.slice()}const Mn=[{value:"2/4",label:"2/4",beats:2},{value:"3/4",label:"3/4",beats:3},{value:"4/4",label:"4/4",beats:4},{value:"5/4",label:"5/4",beats:5},{value:"6/8",label:"6/8",beats:6},{value:"7/8",label:"7/8",beats:7},{value:"9/8",label:"9/8",beats:9},{value:"12/8",label:"12/8",beats:12}];class Vo{constructor(e){this.container=e,this.onStart=null,this.onStop=null,this.onBpmChange=null,this.onTimeSigChange=null,this.onVolumeChange=null,this._bpm=120,this._beats=4,this._playing=!1,this._beatDots=[],this._build()}get bpm(){return this._bpm}get beats(){return this._beats}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="metronome-panel";const t=document.createElement("div");t.className="metronome-header";const s=document.createElement("span");s.className="metronome-label",s.textContent="Metronome",t.appendChild(s),this._playBtn=document.createElement("button"),this._playBtn.className="metronome-play-btn",this._playBtn.textContent="▶",this._playBtn.title="Start / Stop",this._playBtn.addEventListener("click",()=>{var u,p;this._playing?(this._playing=!1,this._playBtn.textContent="▶",this._playBtn.classList.remove("active"),this._clearBeatDots(),(u=this.onStop)==null||u.call(this)):(this._playing=!0,this._playBtn.textContent="■",this._playBtn.classList.add("active"),(p=this.onStart)==null||p.call(this))}),t.appendChild(this._playBtn),e.appendChild(t);const i=document.createElement("div");i.className="metronome-controls";const o=document.createElement("div");o.className="metronome-bpm-group";const a=document.createElement("button");a.className="metronome-bpm-btn",a.textContent="−",a.addEventListener("click",()=>this._setBpm(this._bpm-1)),o.appendChild(a),this._bpmSlider=document.createElement("input"),this._bpmSlider.type="range",this._bpmSlider.className="metronome-bpm-slider",this._bpmSlider.min="40",this._bpmSlider.max="220",this._bpmSlider.value=String(this._bpm),this._bpmSlider.addEventListener("input",()=>{this._setBpm(parseInt(this._bpmSlider.value,10))}),o.appendChild(this._bpmSlider),this._bpmDisplay=document.createElement("input"),this._bpmDisplay.type="text",this._bpmDisplay.className="metronome-bpm-display",this._bpmDisplay.value=String(this._bpm),this._bpmDisplay.addEventListener("change",()=>{const u=parseInt(this._bpmDisplay.value,10);isNaN(u)?this._bpmDisplay.value=String(this._bpm):this._setBpm(u)}),this._bpmDisplay.addEventListener("keydown",u=>{u.key==="Enter"&&this._bpmDisplay.blur()}),o.appendChild(this._bpmDisplay);const r=document.createElement("span");r.className="metronome-bpm-unit",r.textContent="BPM",o.appendChild(r);const c=document.createElement("button");c.className="metronome-bpm-btn",c.textContent="+",c.addEventListener("click",()=>this._setBpm(this._bpm+1)),o.appendChild(c),i.appendChild(o);const h=document.createElement("div");h.className="metronome-timesig-wrap",this._timeSigDropdown=new he(h,{placeholder:"4/4"}),this._timeSigDropdown.setItems(Mn.map(u=>({value:u.value,label:u.label}))),this._timeSigDropdown.value="4/4",this._timeSigDropdown.onChange=u=>{var m;const p=Mn.find(f=>f.value===u);p&&(this._beats=p.beats,this._buildBeatDots(),(m=this.onTimeSigChange)==null||m.call(this,p.beats))},i.appendChild(h);const l=document.createElement("div");l.className="metronome-vol-group";const d=document.createElement("span");d.className="metronome-vol-icon",d.textContent="🔊",l.appendChild(d),this._volSlider=document.createElement("input"),this._volSlider.type="range",this._volSlider.className="metronome-vol-slider",this._volSlider.min="0",this._volSlider.max="1",this._volSlider.step="0.01",this._volSlider.value="0.5",this._volSlider.addEventListener("input",()=>{var u;(u=this.onVolumeChange)==null||u.call(this,parseFloat(this._volSlider.value))}),l.appendChild(this._volSlider),i.appendChild(l),e.appendChild(i),this._beatContainer=document.createElement("div"),this._beatContainer.className="metronome-beats",e.appendChild(this._beatContainer),this.container.appendChild(e),this._buildBeatDots()}_setBpm(e){var t;this._bpm=Math.max(40,Math.min(220,e)),this._bpmSlider.value=String(this._bpm),this._bpmDisplay.value=String(this._bpm),(t=this.onBpmChange)==null||t.call(this,this._bpm)}_buildBeatDots(){this._beatContainer.replaceChildren(),this._beatDots=[];for(let e=0;e<this._beats;e++){const t=document.createElement("span");t.className="metronome-beat-dot",e===0&&t.classList.add("accent"),this._beatContainer.appendChild(t),this._beatDots.push(t)}}_clearBeatDots(){for(const e of this._beatDots)e.classList.remove("lit")}flashBeat(e){this._clearBeatDots(),e>=0&&e<this._beatDots.length&&this._beatDots[e].classList.add("lit")}}const Uo=[{id:"twinkle",genre:"Beginner",abc:`X:1
T:Twinkle, Twinkle, Little Star
C:Traditional (French)
M:4/4
L:1/4
Q:1/4=90
K:A
"A"A A e e|"D"f f "A"e2|"D"d d "A"c c|"E"B B "A"A2|
"A"e e "D"d d|"A"c c "E"B2|"A"e e "D"d d|"A"c c "E"B2|
"A"A A e e|"D"f f "A"e2|"D"d d "A"c c|"E"B B "A"A2|]`},{id:"mary-lamb",genre:"Beginner",abc:`X:1
T:Mary Had a Little Lamb
C:Traditional (American)
M:4/4
L:1/4
Q:1/4=100
K:D
"D"F E D E|F F F2|"A"E E E2|"D"F A A2|
F E D E|F F F F|"A"E E F E|"D"D4|]`},{id:"hot-cross-buns",genre:"Beginner",abc:`X:1
T:Hot Cross Buns
C:Traditional (English)
M:4/4
L:1/4
Q:1/4=96
K:D
"D"F E D2|F E D2|"A"D/D/D/D/ E/E/E/E/|"D"F E D2|]`},{id:"lightly-row",genre:"Beginner",abc:`X:1
T:Lightly Row
C:Traditional (German)
M:4/4
L:1/4
Q:1/4=100
K:A
"A"e c c2|"D"d B B2|"E"A B c d|"A"e e e2|
e c c2|"D"d B B2|"E"A c e e|"A"c4|
"E"B B B B|B c d2|"A"c c c c|c d e2|
e c c2|"D"d B B2|"E"A c e e|"A"A4|]`},{id:"go-tell-aunt-rhody",genre:"Beginner",abc:`X:1
T:Go Tell Aunt Rhody
C:Traditional (American)
M:4/4
L:1/4
Q:1/4=100
K:A
"A"c2 c B|A2 A2|"E"B B d c|"A"B2 A2|
e2 e d|c2 c2|"E"B A B c|"A"A4|]`},{id:"song-of-the-wind",genre:"Beginner",abc:`X:1
T:Song of the Wind
C:Traditional (German)
M:4/4
L:1/8
Q:1/4=110
K:A
"A"A2B2 c2d2|e4 e4|"D"f2d2 a2f2|"A"e8|
"D"f2d2 a2f2|"A"e8|"E"e2d2 d2d2|d2c2 c2c2|
"E"B2c2 B2A2|"A"c4 A4|"E"e2d2 d2d2|d2c2 c2c2|"E"B2c2 B2A2|"A"A8|]`},{id:"frere-jacques",genre:"Beginner",abc:`X:1
T:Frère Jacques
C:Traditional (French)
M:4/4
L:1/4
Q:1/4=110
K:D
"D"D E F D|D E F D|F G A2|F G A2|
A/B/A/G/ F D|A/B/A/G/ F D|D A, D2|D A, D2|]`},{id:"row-your-boat",genre:"Beginner",abc:`X:1
T:Row, Row, Row Your Boat
C:Traditional
M:6/8
L:1/8
Q:3/8=60
K:D
"D"D3 D3|D2E F3|F2E F2G|A6|
d d d A A A|F F F D D D|"A"A2G F2E|"D"D6|]`},{id:"london-bridge",genre:"Beginner",abc:`X:1
T:London Bridge Is Falling Down
C:Traditional (English)
M:4/4
L:1/8
Q:1/4=110
K:D
"D"A3B A2G2|F2G2 A4|"A"E2F2 G4|"D"F2G2 A4|
A3B A2G2|F2G2 A4|"A"E4 "D"A4|F2D6|]`},{id:"old-macdonald",genre:"Beginner",abc:`X:1
T:Old MacDonald Had a Farm
C:Traditional (American)
M:4/4
L:1/4
Q:1/4=120
K:G
"G"G G G D|"C"E E "G"D2|B B A A|G3 D|
G G G D|"C"E E "G"D2|B B A A|G3 D/D/|
G G G D/D/|G G G2|G/G/ G G/G/ G|G/G/ G/G/ G G|
G G G D|"C"E E "G"D2|B B A A|G4|]`},{id:"happy-birthday",genre:"Beginner",abc:`X:1
T:Happy Birthday to You
C:Mildred & Patty Hill
M:3/4
L:1/8
Q:1/4=100
K:D
A>A|"D"B2A2d2|"A"c4A>A|B2A2e2|"D"d4A>A|
"G"a2f2d2|"D"c2"G"B2g>g|"D"f2d2"A"e2|"D"d4|]`},{id:"skip-to-my-lou",genre:"Beginner",abc:`X:1
T:Skip to My Lou
C:Traditional (American)
M:2/4
L:1/8
Q:1/4=110
K:D
"D"F2F2|D2D2|F2F2|A4|"A"E2E2|C2C2|E2E2|G4|
"D"F2F2|D2D2|F2F2|A3A|"A"E2F2|G2E2|"D"D4|D4|]`},{id:"yankee-doodle",genre:"Beginner",abc:`X:1
T:Yankee Doodle
C:Traditional (American)
M:2/4
L:1/8
Q:1/4=110
K:G
"G"GGAB|GBA D|GGAB|"D"G2F2|
"G"GGAB|"C"cBAG|"D"FDEF|"G"G2G2|
"C"E>FED|E>FG2|"D"D>EDC|B,2D2|
"C"E>FED|E>FGE|"D"DGFA|"G"G2G2|]`},{id:"oh-susanna",genre:"Beginner",abc:`X:1
T:Oh! Susanna
C:Stephen Foster (1848)
M:2/4
L:1/8
Q:1/4=100
K:D
DE|"D"FAAB|AF D>E|FFEE|"A"E2DE|
"D"FAA>B|AF D>E|FF"A"EE|"D"D2DE|
"D"FAAB|AF D>E|FFEE|"A"E2DE|
"D"FAA>B|AF D>E|FF"A"EE|"D"D4|
"G"G2G2|B2B2|"D"BAA F|A3 D/E/|
"D"FAA>B|AF D>E|FF"A"EE|"D"D4|]`},{id:"when-the-saints",genre:"Beginner",abc:`X:1
T:When the Saints Go Marching In
C:Traditional (American)
M:4/4
L:1/4
Q:1/4=120
K:D
z D F G|"D"A4-|A D F G|A4-|A D F G|"D"A2 F2|"A"D2 F2|E4-|
E F F E|"D"D3 D|F2 A2|"G"A G3-|G F G2|"D"A2 F2|"A"D2 E2|"D"D4|]`},{id:"aunt-rhody-g",genre:"Beginner",abc:`X:1
T:Long, Long Ago
C:Thomas Haynes Bayly (1833)
M:4/4
L:1/4
Q:1/4=100
K:D
"D"D D E F|F G A2|"G"B c d B|"D"A4|
A F D E|F E D2|"A"E F G E|"A"A4|
"D"D D E F|F G A2|"G"B c d B|"D"A4|
A F D E|F E D2|"A"E F E D|"D"D4|]`},{id:"may-song",genre:"Beginner",abc:`X:1
T:May Song (Alle Vögel sind schon da)
C:Traditional (German)
M:4/4
L:1/4
Q:1/4=110
K:A
"A"A c e a|"D"f a "A"e2|"D"d f "A"c e|"E"B A B2|
"A"c B c d|"E"e d c B|"A"c B c d|"E"e d c B|
"A"A c e a|"D"f a "A"e2|"D"d f "A"c e|"E"B c "A"A2|]`},{id:"o-come-little-children",genre:"Beginner",abc:`X:1
T:O Come, Little Children
C:J.A.P. Schulz (1794)
M:4/4
L:1/4
Q:1/4=96
K:A
"A"e2 c e|e2 c e|"D"d2 B d|"A"c3 c|
"E"B2 B B|"A"c2 A c|"E"B2 A2|E3 E|
"A"A2 A A|"D"B d c B|"A"A2 c e|e3 e|
"D"f2 f f|"A"e c A c|"E"B2 A B|"A"A4|]`},{id:"hush-little-baby",genre:"Beginner",abc:`X:1
T:Hush, Little Baby
C:Traditional (American)
M:4/4
L:1/8
Q:1/4=90
K:D
A,|"D"D2F2 F2FE|F2A2 "A"E3E|E2E2 E2ED|"A"E2F2 "D"D3|]`},{id:"this-old-man",genre:"Beginner",abc:`X:1
T:This Old Man
C:Traditional (English)
M:4/4
L:1/8
Q:1/4=110
K:D
"D"A2F2 A4|A2F2 A4|B2A2 G2F2|"A"E2F2 G4|
F2G2 A2D2|D2DD D2EF|G2A2 "A"A2E2|E2G2 F2E2|"D"D8|]`},{id:"baa-baa",genre:"Beginner",abc:`X:1
T:Baa, Baa, Black Sheep (ABC Song)
C:Traditional
M:4/4
L:1/4
Q:1/4=100
K:A
"A"A A e e|"D"f/f/f/f/ "A"e2|"D"d d "A"c c|"E"B B "A"A2|
"A"e e/e/ "D"d d|"A"c c/c/ "E"B2|"A"e e/e/ "D"d d/d/|"A"c c "E"B2|
"A"A A e e|"D"f/f/f/f/ "A"e2|"D"d d "A"c c|"E"B B "A"A2|]`},{id:"jingle-bells-easy",genre:"Beginner",abc:`X:1
T:Ode to Joy (Easy)
C:Ludwig van Beethoven (1824)
M:4/4
L:1/4
Q:1/4=100
K:D
"D"F F G A|A G F E|D D E F|"A"F>E E2|
"D"F F G A|A G F E|D D E F|"A"E>D "D"D2|]`},{id:"au-clair",genre:"Beginner",abc:`X:1
T:Au Clair de la Lune
C:Traditional (French)
M:4/4
L:1/4
Q:1/4=96
K:D
"D"D D D E|F2 "A"E2|"D"D F E E|D4|
D D D E|F2 "A"E2|"D"D F E E|D4|
"A"E E E E|B,2 B,2|E D C B,|A,4|
"D"D D D E|F2 "A"E2|"D"D F E E|D4|]`},{id:"pop-goes-the-weasel",genre:"Beginner",abc:`X:1
T:Pop Goes the Weasel
C:Traditional (English)
M:6/8
L:1/8
Q:3/8=80
K:D
"D"D2D E2E|F A F D3|D2D E2E|"A"F3 D3|
"D"D2D E2E|F A F D3|"G"B3 "A"E2G|"D"F3 D3|
"D"d3 B2d|"A"c3 A3|"D"d3 B2d|"A"c3 A2A|
"D"A2A E2G|F A F D3|"G"B3 "A"E2G|"D"F3 D3|]`}],Jo=[{id:"greensleeves",genre:"Folk",abc:`X:1
T:Greensleeves
O:English (16th c.)
M:6/8
L:1/8
Q:3/8=60
K:Em
E|"Em"G2A B>cB|"D"A2F D>EF|"Em"G2E E>^DE|"B7"F2^D B,2E|
"Em"G2A B>cB|"D"A2F D>EF|"Em"G>FE "B7"^D>^CD|"Em"E3 E2z|
"G"d3 d>^cB|"D"A2F D>EF|"Em"G2E E>^DE|"B7"F2^D B,3|
"G"d3 d>^cB|"D"A2F D>EF|"Em"G>FE "B7"^D>^CD|"Em"E3 E2|]`},{id:"danny-boy",genre:"Folk",abc:`X:1
T:Danny Boy (Londonderry Air)
O:Irish
M:4/4
L:1/8
Q:1/4=70
K:D
ABc|"D"d3 c d2 fe|"G"d2 B2 "D"A2 FD|"G"G2 B2 d3 e|"D"f6 ed|
"D"d3 c d2 fe|"G"d2 B2 "D"A2 FD|"A"E2 F2 G2 FE|"D"D6 ABc|
"D"d3 c d2 fe|"G"d2 B2 "D"A2 FD|"G"G2 B2 d3 e|"D"f6 ef|
"D"a3 f f2 ed|"G"d2 B2 "D"A2 FD|"A"E2 F2 G2 FE|"D"D6|]`},{id:"scarborough-fair",genre:"Folk",abc:`X:1
T:Scarborough Fair
O:English
M:3/4
L:1/4
Q:1/4=100
K:Edor
"Em"E2 E|B2 B|"D"F>G F|"Em"E3|z B d|"G"e2 d|"Em"B ^c A|B3|
z2 e|e2 e|"D"d2 B|B A G|"C"F D2-|D2 E|"D"B2 A|"Em"G F E|"D"D E F|"Em"E3|]`},{id:"shenandoah",genre:"Folk",abc:`X:1
T:Shenandoah
O:American
M:4/4
L:1/8
Q:1/4=70
K:D
A,2|"D"D2 DD D3 E|F G A d B4|"G"e3 d "D"d3 B|"Bm"d B A2 "G"B2 A2|
"D"F2 A2 A4|"A"A3 F A3 B|"D"d4 "A"A2 F2|"D"E D4|]`},{id:"amazing-grace",genre:"Hymns",abc:`X:1
T:Amazing Grace
C:Tune: New Britain (American, 1829)
M:3/4
L:1/4
Q:1/4=80
K:D
A,|"D"D2 F/D/|F2 E|D2 B,|A,2 A,|D2 F/D/|F2 E/F/|"A"A3-|A2 F/A/|
"D"A2 F/D/|F2 E|D2 B,|A,2 A,|D2 F/D/|"A"F2 E|"D"D3-|D2|]`},{id:"auld-lang-syne",genre:"Folk",abc:`X:1
T:Auld Lang Syne
O:Scottish
M:4/4
L:1/8
Q:1/4=80
K:D
A,2|"D"D3 D D2 F2|"A"E3 D E2 F2|"D"D3 D F2 A2|"G"B6 B2|
"D"A3 F F2 D2|"A"E3 D E2 F2|"D"D3 B, B,2 A,2|D6 B2|
"D"A3 F F2 D2|"A"E3 D E2 B2|"D"A3 F F2 A2|"G"B6 d2|
"D"A3 F F2 D2|"A"E3 D E2 F/E/|"D"D3 B, B,2 A,2|D6|]`},{id:"simple-gifts",genre:"Folk",abc:`X:1
T:Simple Gifts
C:Joseph Brackett (1848)
M:2/4
L:1/8
Q:1/4=90
K:F
C|"F"CF FG|AF AB|c2 cB|AG FG|A2 AG|FF FG|"C"A2 G2|
"F"CF FG|AF AB|c2 cB|AG FG|"C"A2 G2|"F"FF F2|z2 z2|
"F"c2 A>G|AB AF|"C"G2 G>A|GF C2|"F"F2 G>A|AB c2|"Bb"BA "C"G2|
"F"c2 A>G|AB AF|"C"G2 G>A|GF C2|"F"F2 GA|"Bb"BA "C"GF|"F"F4|]`},{id:"home-on-the-range",genre:"Folk",abc:`X:1
T:Home on the Range
C:Daniel E. Kelley (1872)
M:3/4
L:1/4
Q:1/4=120
K:G
D|D G A|"C"B2 G|F E c|"G"c3|z A B|c2 B|"D"A G A|"D"A3|
D G A|"C"B2 G|F E c|"G"c3|z c c|"D"c B A|"G"B G A|G3|
d3|"D"c B A|"G"B2 G|D3|D G A|"C"B2 G|F E c|"G"c3|
z c c|"D"c B A|"G"B G A|"G"G3|]`},{id:"red-river-valley",genre:"Folk",abc:`X:1
T:Red River Valley
O:Canadian / American
M:4/4
L:1/8
Q:1/4=100
K:D
A,D|"D"F2 F2 F2 EF|E2 D6|z2 A,D F2 DF|"A"A2 F2 E4|
z2 AG F2 EF|"G"A2 G2 F2 E2|"A"z2 A,B, C2 DE|"D"F2 E2 D4|]`},{id:"clementine",genre:"Folk",abc:`X:1
T:Oh My Darling, Clementine
O:American
M:3/4
L:1/8
Q:1/4=120
K:D
D>D|"D"D2 A,2 F>F|F2 D2 D>F|A3 G F2|"A"E4 E>F|
G2 G2 F>E|F2 D2 D>F|E3 A, C>E|"D"D4|]`},{id:"down-in-the-valley",genre:"Folk",abc:`X:1
T:Down in the Valley
O:American
M:3/4
L:1/4
Q:1/4=120
K:D
A,|"D"D F A|F3-|F2 E|"A"F E D|E3-|E2 A,|C E G|"A"F2 E|E D C|"D"D3-|D2|]`},{id:"swing-low",genre:"Folk",abc:`X:1
T:Swing Low, Sweet Chariot
O:African American spiritual
M:4/4
L:1/8
Q:1/4=80
K:D
"D"F4 D3 F|F4- F2 D2|"G"B,4 "D"A,3 D|D6 z2|
"D"F4 F2 A2|d3 B A2 F2|"A"A4 F2 E2|E6 z2|
"D"F4 D3 F|F4- F2 D2|"G"B,4 "D"A,3 D|D6 z2|
"D"F4 FG A2|F2 D2 "A"E3 D|"D"D8|]`},{id:"loch-lomond",genre:"Folk",abc:`X:1
T:Loch Lomond
O:Scottish
M:4/4
L:1/8
Q:1/4=80
K:D
A,>B,|"D"D2 D>E F2 E>D|"G"E2 E>F "D"A2 F>E|"D"D2 D>E F2 E>D|"A"E2 B,>A, "D"D2 A,>B,|
"D"D2 D>E F2 E>D|"G"E2 E>F A2 d>e|"D"f2 e>d "A"e2 B>A|"D"F2 E>D D2|]`},{id:"skye-boat-song",genre:"Folk",abc:`X:1
T:Skye Boat Song
O:Scottish
M:6/8
L:1/8
Q:3/8=50
K:D
"D"A>BA "G"D2E|"D"F3 "Bm"A3|"G"B>cB "Em"E2F|"A"A3 z3|
"D"A>BA "G"D2E|"D"F3 "Bm"A3|"G"B>AF "A"E>DE|"D"D3 z3|
"Bm"F>EF "Em"B2A|"Bm"F3 "G"D3|"Bm"F>EF "G"B2A|"F#m"F3 "Bm"B3|
"Bm"F>EF "Em"B2A|"Bm"F3 "G"D3|"Em"E>DE "A"F2E|"A"A3 z3|]`},{id:"water-is-wide",genre:"Folk",abc:`X:1
T:The Water Is Wide
O:Scottish / English
M:4/4
L:1/8
Q:1/4=70
K:D
A,|"D"D2 F2 A3 B|A2 F2 "A"E3 D|"D"D2 F2 "G"G3 F|"A"E6 E2|
"D"F2 A2 d3 c|"G"B2 A2 "D"F3 A|"A"E2 D2 E3 F|"D"D6|]`},{id:"molly-malone",genre:"Folk",abc:`X:1
T:Molly Malone (Cockles and Mussels)
O:Irish
M:3/4
L:1/8
Q:1/4=110
K:D
A,2|"D"D2 D2 D2|D4 F2|"Em"E2 E2 E2|"A"E4 G2|"D"F2 F2 F2|F4 A2|"A"G2 F2 E2|"D"F4 A,2|
"D"D2 D2 D2|D4 F2|"Em"E2 E2 E2|"A"E4 G2|"D"F2 A2 d2|"G"B4 G2|"A"F2 E2 E2|"D"D4|]`},{id:"drunken-sailor",genre:"Folk",abc:`X:1
T:What Shall We Do with the Drunken Sailor
O:Sea shanty
M:2/4
L:1/8
Q:1/4=110
K:Ddor
"Dm"A2 AA|A2 AA|A2 D2|F2 A2|"C"G2 GG|G2 GG|G2 C2|E2 G2|
"Dm"A2 AA|A2 AA|A2 B2|c2 d2|"C"c2 A2|G2 E2|"Dm"D2 D2|D4|]`},{id:"wellerman",genre:"Folk",abc:`X:1
T:Soon May the Wellerman Come
O:New Zealand sea shanty (19th c.)
M:4/4
L:1/8
Q:1/4=100
K:Dm
A,2|"Dm"D2 D2 D2 F2|A2 A2 A4|"Gm"B2 G2 G2 B2|"Dm"A2 F2 D2 D2|
"Dm"D2 D2 D2 F2|A2 A2 A2 A2|"A"G2 E2 ^C2 E2|"Dm"D6 z2|
"Bb"B4 B4|"F"A2 F2 F4|"Gm"G2 G2 G2 A2|"Dm"F2 D2 D4|
"Bb"B4 B4|"F"A2 F2 F2 F2|"A"E2 ^C2 E2 G2|"Dm"F2 D2 D4|]`},{id:"sakura",genre:"World",abc:`X:1
T:Sakura Sakura
O:Japanese folk song
M:4/4
L:1/4
Q:1/4=72
K:Am
"Am"A A B2|A A B2|A B c B|A B/A/ F2|
E C E F|E E/C/ B,2|A B c B|A B/A/ F2|
E C E F|E E/C/ B,2|A A B2|A A B2|"E"E F B/A/ F|"Am"E4|]`},{id:"arirang",genre:"World",abc:`X:1
T:Arirang
O:Korean folk song
M:3/4
L:1/8
Q:1/4=110
K:D
"D"D3 E D2|E2 F3 E|F2 A3 B|A2 F2 E2|D3 E D2|E2 F3 E|D2 B,2 A,2|B,4 A,2|
"D"A4 A2|A3 B A2|F2 E2 D2|E3 F E2|D3 E D2|E2 F3 E|F2 E2 D2|D6|]`},{id:"kalinka",genre:"World",abc:`X:1
T:Kalinka
C:Ivan Larionov (1860)
M:2/4
L:1/8
Q:1/4=110
K:Am
"E"e2 d2|c2 B2|"Am"A4|A2 z2|"E"e2 d2|c2 B2|"Am"A4|A2 z2|
"Am"c2 B2|A2 G2|"G"G2 B2|D2 z2|"Am"c2 B2|A2 G2|"E"B2 A2|E2 z2|]`},{id:"dark-eyes",genre:"World",abc:`X:1
T:Dark Eyes (Ochi Chernye)
O:Russian romance (1884)
M:3/4
L:1/8
Q:1/4=110
K:Dm
A,2|"Dm"D2 E2 F2|G4 A2|"A"^C6-|C4 E2|"A"E2 F2 G2|A4 B2|"Dm"F6-|F4 A2|
"Gm"d2 c2 B2|B4 A2|"Dm"A2 G2 F2|F4 D2|"A"E2 F2 G2|^C4 E2|"Dm"D6-|D4|]`},{id:"la-cucaracha",genre:"World",abc:`X:1
T:La Cucaracha
O:Mexican folk song
M:4/4
L:1/8
Q:1/4=140
K:D
"D"z AAA d2 f2|z AAA d2 f2|"A"d2 d2 c2 c2|B2 B2 A4|
"A"z AAA c2 e2|z AAA c2 e2|"D"a2 b2 a2 g2|f2 e2 d4|]`},{id:"cielito-lindo",genre:"World",abc:`X:1
T:Cielito Lindo
C:Quirino Mendoza y Cortés (1882)
M:3/4
L:1/8
Q:1/4=140
K:D
A,|"D"D3 F E D|"A"C3 E D C|"A"B,6-|B,4 z C|"A"C3 E D C|"D"D3 F E D|"D"A6-|A4 z|
"D"a2 a2 a2|"A"g2 g2 g2|f2 e2 d2|e4 z2|"A"g2 g2 g2|"D"f2 f2 f2|e2 d2 c2|"D"d4 z2|]`},{id:"santa-lucia",genre:"World",abc:`X:1
T:Santa Lucia
C:Teodoro Cottrau (1849)
M:3/8
L:1/8
Q:3/8=50
K:D
"D"A>A d|d c/B/c|"A"c B/A/G|"D"G F2|F>G A|"A"A G/F/E|"D"E d c|d3|]`},{id:"funiculi",genre:"World",abc:`X:1
T:Funiculì, Funiculà
C:Luigi Denza (1880)
M:6/8
L:1/8
Q:3/8=100
K:D
"D"A,|D2D DFE|D2D DFE|"A"E2E EGF|E3 z2E|"D"F2F FAG|F2F FAG|"A"GFE DCB,|A,3 z2|
"D"A2A A2A|A3 F3|"A"G2G G2G|G3 E3|"D"A2A A2A|"G"B2c d2B|"A"A3 E3|"D"D3 z2|]`},{id:"o-sole-mio",genre:"World",abc:`X:1
T:'O Sole Mio
C:Eduardo di Capua (1898)
M:4/4
L:1/8
Q:1/4=70
K:G
"G"D2|B3 A A2 G2|"D"A6 B,C|D2 C2 C2 B,2|"G"B,6 D2|
"G"B3 A A2 G2|"Am"G2 A2 "D"A2 D2|"G"B2 A2 "D"G2 F2|"G"G6|]`},{id:"bella-ciao",genre:"World",abc:`X:1
T:Bella Ciao
O:Italian folk song
M:4/4
L:1/8
Q:1/4=120
K:Am
"Am"E2 A2 B2 c2|A6 z2|E2 A2 B2 c2|A6 z2|E2 A2 B2 c4|B2 A2 c4|B2 A2 e4|e2 e2 e2 de|
"Dm"f2 f4 z2|f2 ed f2 e2|"Am"d2 c4 z2|"E"e2 d2 c2 B2|"Am"A8|]`},{id:"tum-balalaika",genre:"World",abc:`X:1
T:Tumbalalaika
O:Yiddish folk song
M:3/4
L:1/4
Q:1/4=130
K:Am
"Am"E E E|E D C|"E"B, B, B,|B,3|"E"B, B, B,|B, C D|"Am"C C C|C3|
"Am"E E E|E D C|"E"B, B, B,|B, C D|"E"E E ^G|B A ^G|"Am"A3|A3|]`},{id:"cherry-blossom-sakura-2",genre:"World",abc:`X:1
T:Mo Li Hua (Jasmine Flower)
O:Chinese folk song
M:2/4
L:1/16
Q:1/4=60
K:G
"G"E4 E2G2|A2c2 c2A2|G4 G2A2|G8|E4 E2G2|A2c2 c2A2|G4 G2A2|G8|
"G"G4 G4|G4 E2G2|A4 A4|G8|E4 D2E2|G4 E2D2|C4 C2D2|C8|]`},{id:"house-rising-sun",genre:"Rock & Metal",abc:`X:1
T:House of the Rising Sun
O:American folk song (traditional)
M:6/8
L:1/8
Q:3/8=70
K:Am
E|"Am"A3 "C"B3|"D"c3 "F"A3|"Am"z3 "C"c2 c|"D"B3 "F"A3|"Am"E6-|"C"E3 "D"z2 E|"Am"A3 "C"c3|"D"e3 "F"d2 c|
"Am"A3 "C"c3|"E"B6-|B3 z2 E|"Am"A3 "C"B3|"D"c3 "F"A3|"Am"A3 "C"c3|"E"B3 A2 ^G|"Am"A6|]`},{id:"john-henry",genre:"Blues & Jazz",abc:`X:1
T:John Henry
O:American folk ballad
M:4/4
L:1/8
Q:1/4=110
K:D
"D"A,2 D2 D2 D2|D2 E2 F2 D2|F2 F2 F2 E2|D2 F2 A4|
"G"B2 B2 B2 A2|G2 B2 "D"A4|"A"z2 A2 G2 E2|"D"D8|]`},{id:"st-james-infirmary",genre:"Blues & Jazz",abc:`X:1
T:St. James Infirmary
O:American (traditional)
M:4/4
L:1/8
Q:1/4=70
K:Dm
"Dm"A,2 D2 D2 D2|"A"E2 ^C2 D4|"Dm"z2 D2 F2 A2|"Gm"_B2 A2 G4|
"Dm"z2 D2 D2 F2|"A"E2 ^C2 A,4|"Dm"z2 D2 F2 E2|"Dm"D8|]`},{id:"midnight-special",genre:"Blues & Jazz",abc:`X:1
T:Midnight Special
O:American (traditional)
M:4/4
L:1/8
Q:1/4=110
K:G
"C"z2 E2 G2 G2|G2 E2 G4|"G"z2 D2 G2 G2|G2 E2 D4|
"D"z2 D2 F2 A2|A2 F2 A2 B2|"G"G2 E2 D2 B,2|G,8|]`},{id:"wade-in-the-water",genre:"Blues & Jazz",abc:`X:1
T:Wade in the Water
O:African American spiritual
M:4/4
L:1/8
Q:1/4=90
K:Em
"Em"B4 B2 A2|G2 E4 z2|"Am"A4 A2 G2|"Em"E8|
"Em"B4 B2 A2|G2 E4 z2|"B7"^D2 E2 F2 ^D2|"Em"E8|]`},{id:"kumbaya",genre:"Folk",abc:`X:1
T:Kum Ba Yah
O:African American spiritual
M:4/4
L:1/4
Q:1/4=80
K:D
"D"D F A2|A2 "G"B B|"D"A4|z D F A|A2 "A"G F|E4|
z D F A|A2 "G"B B|"D"A2 G F|"A"F E D E|"D"D4|]`},{id:"oh-shenandoah-2",genre:"Folk",abc:`X:1
T:She'll Be Coming Round the Mountain
O:American
M:4/4
L:1/8
Q:1/4=120
K:D
DE|"D"F2 F2 F2 DE|F2 A2 F2 E2|D2 D2 D2 F2|A6 AB|
"G"d2 d2 d2 B2|"D"A2 A2 A2 F2|"A"E2 E2 E2 FE|E6 DE|
"D"F2 F2 F2 DE|F2 A2 d2 c2|"G"B2 B2 "D"A2 F2|"A"E2 E2 "D"D2|]`},{id:"polly-wolly",genre:"Folk",abc:`X:1
T:Polly Wolly Doodle
O:American
M:2/4
L:1/8
Q:1/4=120
K:D
"D"F F F F|F2 D2|F F F F|F2 D2|"A"E E E E|E2 C2|E E E E|E2 A,2|
"D"F F F F|F2 D2|F F F F|F2 D2|"A"E2 E2|F2 E2|"D"D4|D4|]`},{id:"camptown-races",genre:"Folk",abc:`X:1
T:Camptown Races
C:Stephen Foster (1850)
M:2/4
L:1/8
Q:1/4=110
K:D
"D"AA FA|BA F2|FE2 z|FE2 z|AA FA|BA F2|"A"E2 FE|"D"D2 z2|
"D"D>D FA|d4|B>B dB|A3 F|AA F/F/F|E F/G/ F2|"A"E2 FE|"D"D4|]`},{id:"beautiful-dreamer",genre:"Folk",abc:`X:1
T:Beautiful Dreamer
C:Stephen Foster (1864)
M:9/8
L:1/8
Q:3/8=50
K:D
"D"d3 c2 B A3|"D"F3 E2 D "A"E3|"A"G3 F2 E G3|"D"F6 z3|
"D"d3 c2 B A3|"D"F3 E2 D "A"E3|"A"G3 F2 E C3|"D"D6 z3|]`},{id:"oh-shenandoah-3",genre:"Folk",abc:`X:1
T:My Old Kentucky Home
C:Stephen Foster (1853)
M:4/4
L:1/8
Q:1/4=80
K:D
A,2|"D"D3 E F2 A2|"G"B2 d2 "D"A4|F2 D2 "A"E2 E2|"D"D6 A,2|
"D"D3 E F2 A2|"G"B2 d2 "D"A4|F2 D2 "A"E2 F2|"A"E6 A,2|
"D"D3 E F2 A2|"G"B2 d2 "D"A4|F2 D2 "A"E2 E2|"D"D6|]`}],Yo=[{id:"soldiers-joy",genre:"Old-Time",abc:`X:1
T:Soldier's Joy
O:American / Scottish
R:reel
M:2/4
L:1/16
Q:1/4=90
K:D
(3ABc|:"D"d2cd BdAF|D2FA dfed|"A"cdec ABcA|"D"d2cd BdAF|
"D"d2cd BdAF|D2FA d2fd|"A"cdec ABcA|"D"d2f2 d2 (3ABc:|
|:"D"d2fg agfg|"A"a2A2 c2e2|"D"d2fg agfg|"A"a2A2 ce2c|
"D"d2fg agfg|"G"bgfe "D"d2fd|"A"cdec ABcA|"D"d2f2 d4:|`},{id:"arkansas-traveler",genre:"Old-Time",abc:`X:1
T:Arkansas Traveler
O:American
R:reel
M:2/4
L:1/16
Q:1/4=90
K:D
|:"D"fe|d2d2 dcde|f2f2 fefg|a2f2 "G"g2e2|"D"fdec d2fe|
d2d2 dcde|f2f2 fefg|a2f2 "A"g2e2|"D"d4 d2:|
|:"D"fg|a2f2 "A"g2e2|"D"fdec d2fg|a2f2 "A"g2e2|"D"fdec d2fg|
afdf "G"gebg|"D"afdf "A"gece|"D"d2d2 "A"cdec|"D"d4 d2:|`},{id:"turkey-in-the-straw",genre:"Old-Time",abc:`X:1
T:Turkey in the Straw
O:American
R:reel
M:2/4
L:1/16
Q:1/4=90
K:G
|:"G"dc|BAGA BGEF|G2G2 GFGA|BcdB "C"cBcd|"D"e2d2 d2dc|
"G"BAGA BGEF|G2G2 GFGA|BcdB "D"A2GA|"G"B2G2 G2:|
|:"G"g2|g2B2 B2AB|g2B2 B2AB|"C"cBcd e2d2|"D"edcB A2g2|
"G"g2B2 B2AB|g2B2 B2AB|"C"c2e2 "D"d2F2|"G"G6:|`},{id:"old-joe-clark",genre:"Old-Time",abc:`X:1
T:Old Joe Clark
O:American
R:reel
M:4/4
L:1/8
Q:1/4=110
K:Amix
|:"A"e2 e2 e2 fg|a2 a2 "G"g2 ed|"A"e2 e2 e2 fg|"G"a2 g2 "A"a4|
"A"e2 e2 e2 fg|a2 a2 "G"g2 ed|"A"c2 "E"B2 "A"A2 Bc|"E"d2 B2 "A"A4:|
|:"A"c2 c2 c2 B2|A2 A2 A2 Bc|"G"d2 B2 B2 cd|e2 d2 d4|
"A"c2 c2 c2 B2|A2 A2 A2 Bc|"E"d2 B2 B2 cB|"A"A6 z2:|`},{id:"bile-em-cabbage",genre:"Old-Time",abc:`X:1
T:Bile 'Em Cabbage Down
O:American
R:reel
M:4/4
L:1/8
Q:1/4=100
K:A
"A"c2c2 B2A2|"D"d2d2 "A"c4|c2c2 B2A2|"E"B2c2 "A"A4|
"A"c2c2 B2A2|"D"d2d2 "A"c4|c2c2 B2A2|"E"B2c2 "A"A4|
"A"e2e2 c2e2|"D"f2f2 "A"e4|e2e2 c2A2|"E"B2c2 "A"A4|
"A"e2e2 c2e2|"D"f2f2 "A"e4|e2e2 c2A2|"E"B2c2 "A"A4|]`},{id:"cripple-creek",genre:"Old-Time",abc:`X:1
T:Cripple Creek
O:American
R:reel
M:4/4
L:1/8
Q:1/4=110
K:A
|:"A"e2 ef e2 cB|A2 Bc "E"B2 A2|"A"e2 ef e2 cB|"E"A2 B2 "A"A4:|
|:"A"c2 cB A2 AB|cB A2 "E"B2 A2|"A"c2 cB A2 AB|"E"cB A2 "A"A4:|`},{id:"liberty",genre:"Old-Time",abc:`X:1
T:Liberty
O:American
R:reel
M:4/4
L:1/8
Q:1/4=110
K:D
|:"D"FG|ABAF A2 dB|ABAF E2 FG|ABAF A2 de|fdeB "A"A2 FG|
"D"ABAF A2 dB|ABAF E2 FG|"G"ABde f2 ed|"A"BAFE "D"D2:|
|:"D"fg|a2 af a2 fd|"G"g2 ge g2 fg|"D"a2 af a2 de|fdeB "A"A2 fg|
"D"a2 af a2 fd|"G"g2 ge g2 fg|"D"afge fde"A"c|"D"d2 d2 d2:|`},{id:"red-wing",genre:"Old-Time",abc:`X:1
T:Red Wing
C:Kerry Mills (1907)
R:polka
M:2/4
L:1/8
Q:1/4=100
K:G
"G"D>E GG|G2 GA|B>c dB|G4|"C"E>F GE|"G"D>E GB|"D"A4-|A4|
"G"D>E GG|G2 GA|B>c dB|G2 Bd|"C"e>e "G"dB|"D"A>B AF|"G"G4-|G4|
"C"c>c cc|e2 dc|"G"B>B BB|d2 BG|"D"A>B AF|D>E FA|"G"G>A BG|"D"A4|
"C"c>c cc|e2 dc|"G"B>B BB|d2 BG|"D"A>B AF|D>E FA|"G"G4-|G4|]`},{id:"whiskey-before-breakfast",genre:"Old-Time",abc:`X:1
T:Whiskey Before Breakfast
O:Canadian / American
R:reel
M:4/4
L:1/8
Q:1/4=110
K:D
|:"D"DEFG A2 FA|"G"BAGB "D"A2 FA|"G"G2 BG "D"F2 AF|"A"EDEF E2 FE|
"D"DEFG A2 FA|"G"BAGB "D"A2 FA|"G"G2 BG "D"F2 AF|"A"EDEF "D"D4:|
|:"D"d2 dc d2 AF|"G"G2 BG "D"F2 AF|"G"G2 BG "D"F2 AF|"A"EDEF E2 FE|
"D"d2 dc d2 AF|"G"G2 BG "D"F2 AF|"G"G2 BG "D"F2 AF|"A"EDEF "D"D4:|`},{id:"angeline-the-baker",genre:"Old-Time",abc:`X:1
T:Angeline the Baker
O:American
R:reel
M:4/4
L:1/8
Q:1/4=110
K:D
|:"D"FA|B2 A2 F2 AF|E2 D2 D2 EF|"G"G2 B2 "D"A2 FA|"A"E4 E2 FA|
"D"B2 A2 F2 AF|E2 D2 D2 EF|"G"G2 B2 "D"A2 F2|"A"E2 D2 "D"D2:|
|:"D"de|f3 e f2 ed|"G"B2 A2 "D"A2 de|f3 e f2 ed|"A"e4 e2 de|
"D"f3 e f2 ed|"G"B2 A2 "D"F2 AF|"G"G2 B2 "D"A2 F2|"A"E2 D2 "D"D2:|`},{id:"ragtime-annie",genre:"Old-Time",abc:`X:1
T:Ragtime Annie
O:American
R:reel
M:2/4
L:1/16
Q:1/4=90
K:D
|:"D"f2e2|d2f2 a2f2|d2f2 a2f2|"A"g2e2 c2e2|g2e2 c2e2|
"D"d2f2 a2f2|d2f2 a2f2|"A"g2e2 cdec|"D"d4 :|
|:"G"g2f2|e2B2 B2c2|d2B2 B2c2|"D"d2A2 A2B2|d2A2 A2d2|
"G"e2B2 B2c2|d2B2 B2c2|"A"d2c2 B2c2|"D"d4 :|`},{id:"st-annes-reel",genre:"Celtic",abc:`X:1
T:St. Anne's Reel
O:French Canadian
R:reel
M:4/4
L:1/8
Q:1/4=110
K:D
|:"D"fe|dcdA FAdA|"G"BcdB "D"A2 fe|"Em"dcdA FAdA|"A"Bcde fdfe|
"D"dcdA FAdA|"G"BcdB "D"A2 a2|"G"bagf "A"gfed|"A"cdec "D"d2:|
|:"D"fg|afdf afdf|"G"gbag "D"f2 fg|"D"afdf afdf|"A"gbag f2 ef|
"G"g2 gf gfed|"D"Bcdf afdf|"G"bagf "A"gfed|"A"cdec "D"d2:|`},{id:"devils-dream",genre:"Old-Time",abc:`X:1
T:Devil's Dream
O:Scottish / American
R:reel
M:4/4
L:1/8
Q:1/4=110
K:A
|:"A"ag|aAeA fAeA|aAeA fAeA|"D"dfed fedc|"E"dcBA GFED|
"A"aAeA fAeA|aAeA fAeA|"D"dfed fedc|"E"dcBc "A"A2:|
|:"A"ce|aece fece|aece fece|"D"dfed fedc|"E"dcBA GFED|
"A"aece fece|aece fece|"D"dfed fedc|"E"dcBc "A"A2:|`},{id:"fishers-hornpipe",genre:"Celtic",abc:`X:1
T:Fisher's Hornpipe
O:English / American
R:hornpipe
M:4/4
L:1/8
Q:1/4=100
K:F
|:"F"AG|FAcf ag f2|"C"egfe dc B2|"F"AGFA "Bb"dcBA|"C"G2 B2 B2 AG|
"F"FAcf ag f2|"C"egfe dc B2|"F"AFAc "Bb"dfed|"C"cAGB "F"A2:|
|:"F"ag|"C"fe e2 e2 ga|"Bb"bg e2 e2 ga|"F"bagf "C"g2 c2|"F"agfe "C"f2 ag|
"F"fe e2 e2 ga|"Bb"bg e2 e2 ga|"F"bagf "C"edcB|"F"AFGE F2:|`},{id:"sailors-hornpipe",genre:"Celtic",abc:`X:1
T:Sailor's Hornpipe (College Hornpipe)
O:English
R:hornpipe
M:4/4
L:1/8
Q:1/4=100
K:D
|:"D"ag|fdAF DFAd|fdAF Ddfa|"A"gecA EAce|gecA "A7"Aceg|
"D"fdAF DFAd|fdAF Ddfa|"G"gbag "A"fgec|"D"d2 f2 d2:|
|:"D"cd|"A7"e2 A2 A2 cd|e2 A2 A2 cd|"D"fdAF DFAd|fdAF DF (3ABc|
"D"d2 f2 "A"e2 g2|"D"f2 a2 "G"g2 b2|"D"afge "A"fdec|"D"d2 f2 d2:|`},{id:"irish-washerwoman",genre:"Celtic",abc:`X:1
T:The Irish Washerwoman
O:Irish
R:jig
M:6/8
L:1/8
Q:3/8=100
K:G
|:"G"dc|BGG DGG|BGB dcB|"D"cAA EAA|cBc edc|
"G"BGG DGG|BGB dcB|"C"cBc "D"Adc|"G"BGG G:|
|:"G"Bc|dGG BGG|dGG BGG|"D"dAA cAA|dAA cAA|
"G"BGG DGG|BGB dcB|"C"cBc "D"Adc|"G"BGG G:|`},{id:"kesh-jig",genre:"Celtic",abc:`X:1
T:The Kesh
O:Irish
R:jig
M:6/8
L:1/8
Q:3/8=100
K:G
|:"G"GAG GAB|"D"ABA ABd|"C"edd gdd|"D"edB dBA|
"G"GAG GAB|"D"ABA ABd|"C"edd gdB|"D"AGF "G"G3:|
|:"G"BAB dBd|ege dBG|BAB dBG|"D"ABA AGA|
"G"BAB dBd|ege dBd|"C"gfg aga|"D"bgf "G"g3:|`},{id:"swallowtail-jig",genre:"Celtic",abc:`X:1
T:Swallowtail Jig
O:Irish
R:jig
M:6/8
L:1/8
Q:3/8=100
K:Edor
|:"Em"GEE BEE|GEE BAG|"D"FDD ADD|dcd AGF|
"Em"GEE BEE|GEE B2c|"D"dcd AGF|"Em"GEE E3:|
|:"Em"B2B d2B|e2e g2e|"D"f2d d2c|dcd AGF|
"Em"B2B d2B|e2e g2e|"D"dcd AGF|"Em"GEE E3:|`},{id:"rakes-of-mallow",genre:"Celtic",abc:`X:1
T:The Rakes of Mallow
O:Irish
R:polka
M:2/4
L:1/8
Q:1/4=110
K:G
|:"G"GB GB|GB d2|"D"FA FA|FA c2|"G"GB GB|GB dg|"D"fe dc|"G"B2 G2:|
|:"G"g>f ed|g>f ed|"D"e>f ed|cB AF|"G"g>f ed|g>f ed|"D"fe dc|"G"B2 G2:|`},{id:"kerry-polka",genre:"Celtic",abc:`X:1
T:Kerry Polka
O:Irish
R:polka
M:2/4
L:1/8
Q:1/4=110
K:D
|:"D"FE DF|AF AB|AF AB|"A"AF ED|"D"FE DF|AF AB|"G"dc BA|"D"FD D2:|
|:"D"d>e fd|"A"ec AB|"D"d>e fd|"A"e2 cA|"D"d>e fd|"A"ec AB|"G"dc BA|"D"FD D2:|`},{id:"britches-full-of-stitches",genre:"Celtic",abc:`X:1
T:Britches Full of Stitches
O:Irish
R:polka
M:2/4
L:1/8
Q:1/4=110
K:A
|:"A"A>B AF|ED EF|"A"A>B AF|"E"E2 E2|"A"A>B AF|ED EF|"D"AB dB|"A"A2 A2:|
|:"D"d>e dB|AB AF|"D"d>e dB|"A"A2 A2|"D"d>e dB|AB AF|"E"ED EF|"A"A2 A2:|`},{id:"harvest-home",genre:"Celtic",abc:`X:1
T:Harvest Home
O:Irish
R:hornpipe
M:4/4
L:1/8
Q:1/4=100
K:D
|:"D"AF|DAFA DAFA|"G"dcde "D"fdAF|"A"EAcA EAcA|egfe dcBA|
"D"DAFA DAFA|"G"dcde "D"fdAF|"A"GBAG FAEc|"D"d2 f2 d2:|
|:"D"fg|afdf a2 gf|"A"gece g2 fe|"D"fdAd fdAd|"G"gfge "D"fdAF|
"D"DAFA DAFA|"G"dcde "D"fdAF|"A"GBAG FAEc|"D"d2 f2 d2:|`},{id:"drowsy-maggie",genre:"Celtic",abc:`X:1
T:Drowsy Maggie
O:Irish
R:reel
M:4/4
L:1/8
Q:1/4=110
K:Edor
|:"Em"E2BE dEBE|E2BE "D"AFDF|"Em"E2BE dEBE|"D"BABc dAFD:|
|:"D"d2fd c2ec|defg afge|"D"d2fd c2ec|"Em"BABc dAFD:|`},{id:"silver-spear",genre:"Celtic",abc:`X:1
T:The Silver Spear
O:Irish
R:reel
M:4/4
L:1/8
Q:1/4=110
K:D
|:"D"FA|BAFA D2FA|BAFA "G"B2AB|"D"d2fd "A"edBd|"D"ABde fdAB|
"D"BAFA D2FA|BAFA "G"B2AB|"D"d2fd "A"edBe|"D"fdeB d2:|
|:"D"fg|afdf afdf|"A"gefd edBd|"D"afdf a2fa|"A"gefd e2fg|
"D"afdf afdf|"A"gefd edBd|"D"d2fd "A"edBe|"D"fdeB d2:|`},{id:"cooleys-reel",genre:"Celtic",abc:`X:1
T:Cooley's Reel
O:Irish
R:reel
M:4/4
L:1/8
Q:1/4=110
K:Edor
|:"Em"EBBA B2EB|B2AB dBAG|"D"FDAD BDAD|FDAD dAFD|
"Em"EBBA B2EB|B2AB defg|"D"afge dBAF|DEFD "Em"E4:|
|:"Em"gfef gfef|g2fg edBd|"Em"gfef gfef|"D"afge d2Bd|
"Em"gfef gfef|g2fg edBd|"D"afge dBAF|DEFD "Em"E4:|`},{id:"mason-apron",genre:"Celtic",abc:`X:1
T:The Mason's Apron
O:Irish / Scottish
R:reel
M:4/4
L:1/8
Q:1/4=100
K:A
|:"A"ed|cAAA EAAA|cAec dBGB|cAAA EAAA|"E"Bcde "A"cAAe|
"A"cAAA EAAA|cAec dBGB|cAAA EAAA|"E"Bcde "A"cA:|
|:"A"ef|aeef aeef|aecA ecAc|"D"dfed fedf|"E"edcB GABe|
"A"aeef aeef|aecA ecAc|"D"dfed fedc|"E"Bcde "A"cA:|`},{id:"star-of-munster",genre:"Celtic",abc:`X:1
T:The Star of Munster
O:Irish
R:reel
M:4/4
L:1/8
Q:1/4=100
K:Ador
|:"Am"cBAG EAAG|ABcd e2dc|"G"BGGF G2AB|cBAG FGEG|
"Am"cBAG EAAG|ABcd e2dc|"G"BGdB "Am"cAAG|"Em"EG"G"GF "Am"A2A2:|
|:"Am"a2ag eaag|a2ag edcB|"G"g2gf g2ga|gfga gedB|
"Am"a2ag eaag|abag edcB|"G"BGdB "Am"cAAG|"Em"EG"G"GF "Am"A2A2:|`},{id:"morrisons-jig",genre:"Celtic",abc:`X:1
T:Morrison's Jig
O:Irish
R:jig
M:6/8
L:1/8
Q:3/8=100
K:Edor
|:"Em"E3 B3|EBE AFD|E3 B3|"D"ABA FED|
"Em"E3 B3|EBE AFD|"G"G3 FGA|"D"dAG FED:|
|:"Em"Bee fee|aee fee|Bee fee|"D"a2g fed|
"Em"Bee fee|aee fee|"G"gfe "D"d2A|BAG FED:|`},{id:"rights-of-man",genre:"Celtic",abc:`X:1
T:The Rights of Man
O:Irish
R:hornpipe
M:4/4
L:1/8
Q:1/4=90
K:Em
|:"Em"GA|BAGF E2 (3FED|EFGA B2 ef|"D"gfed edBd|cBAG "B7"A2 GA|
"Em"BAGF E2 (3FED|EFGA B2 ef|"D"gfed BcdF|"Em"A2 G2 G2:|
|:"G"Bc|d2 Bd "D"f2 df|"Em"g2 fe "B7"^d2 ef|"Em"gfed "C"e2 dc|"D"BAGF "B7"E2 GA|
"Em"BAGF E2 (3FED|EFGA B2 ef|"D"gfed BcdF|"Em"A2 G2 G2:|`},{id:"haste-to-the-wedding",genre:"Celtic",abc:`X:1
T:Haste to the Wedding
O:Irish
R:jig
M:6/8
L:1/8
Q:3/8=100
K:D
|:"D"AFA Agf|edB cdB|AFA Agf|"A"efe e2g|
"D"fdf "G"gfg|"D"afd "G"B2B|"D"AFA "A"fge|"D"fdd d2:|
|:"D"fga a2f|"G"gab b2g|"D"fga afd|"A"edB c2A|
"D"fga a2f|"G"gab b2g|"D"fed "A"edc|"D"dfd d2:|`},{id:"flowers-of-edinburgh",genre:"Celtic",abc:`X:1
T:Flowers of Edinburgh
O:Scottish
R:reel
M:4/4
L:1/8
Q:1/4=100
K:G
|:"G"GE|D2 DE GFGA|BGBd cBAG|"D"FGAB cBAG|FGAF DEFD|
"G"GABG "C"E2 cE|"G"D2 dB "C"cBAG|"D"FGAF DEFA|"G"G2 G2 G2:|
|:"G"Bc|d2 dg edef|g2 gf gdBG|"C"c2 ce dcBA|"G"B2 Bd "D"cBAG|
"G"FGAB cBAG|DGBd "C"cBAG|"D"FGAF DEFA|"G"G2 G2 G2:|`},{id:"speed-the-plough",genre:"Celtic",abc:`X:1
T:Speed the Plough
O:English
R:reel
M:4/4
L:1/8
Q:1/4=110
K:G
|:"G"BGBG BGBG|"D"AFAF AFAF|"G"GABc dedc|"D"BcAB "G"G2 G2:|
|:"G"Bdgd Bdgd|"C"cege cege|"G"Bdgd Bdgd|"D"cBAG "G"GABc|
"G"dedB "C"cdec|"G"BcdB "D"A2 A2|"G"GABc "D"dedc|"D"BcAB "G"G2 G2:|`},{id:"planxty-irwin",genre:"Celtic",abc:`X:1
T:Planxty Irwin
C:Turlough O'Carolan (1670–1738)
R:waltz
M:3/4
L:1/8
Q:1/4=110
K:G
|:"G"D2|G2 G2 AB|"C"c2 B2 A2|"G"B2 G2 GA|"D"B2 A2 D2|
"G"G2 G2 AB|"C"c2 B2 A2|"D"BA G2 F2|"G"G4:|
|:"G"Bc|d2 d2 ef|g2 d2 B2|"C"c2 e2 dc|"G"B2 G2 Bc|
"G"d2 d2 ef|g2 d2 B2|"C"c2 B2 A2|"G"B2 G2 Bc|
"G"d2 g2 d2|"C"e2 c2 A2|"G"B2 G2 GA|"D"B2 A2 D2|
"G"G2 G2 AB|"C"c2 B2 A2|"D"BA G2 F2|"G"G4:|`},{id:"si-bheag",genre:"Celtic",abc:`X:1
T:Sí Bheag, Sí Mhór
C:Turlough O'Carolan (1670–1738)
R:waltz
M:3/4
L:1/8
Q:1/4=100
K:D
|:"D"de|f2 e2 d2|"G"B4 dB|"D"A2 F2 A2|"G"B4 AB|"D"d2 e2 f2|"G"e2 d2 B2|"A"A6-|A4:|
|:"D"de|f4 g2|a4 g2|"D"f2 d2 f2|"A"e4 de|"D"f2 e2 d2|"G"B4 dB|"D"A2 F2 "A"E2|"D"D6-|D4:|`},{id:"fanny-power",genre:"Celtic",abc:`X:1
T:Fanny Power
C:Turlough O'Carolan (1670–1738)
R:waltz
M:3/4
L:1/8
Q:1/4=110
K:G
|:"G"D2|G2 G2 AB|"C"c2 B2 A2|"G"B2 G2 B2|"D"d4 cB|
"C"A2 G2 FG|"D"A2 D2 GF|"C"E2 G2 "D"F2|"G"G4:|
|:"G"Bc|d2 g2 g2|"C"g4 fe|"G"d2 B2 G2|"D"A4 Bc|
"G"d2 g2 g2|"C"g4 fe|"G"d2 B2 "D"A2|"G"G4:|`},{id:"scotland-the-brave",genre:"Celtic",abc:`X:1
T:Scotland the Brave
O:Scottish
R:march
M:4/4
L:1/8
Q:1/4=100
K:D
"D"D2 D>E F>D F>A|d2 d>c d2 A2|"G"B>B A>G "D"F>G A>F|"A"E4 E4|
"D"D2 D>E F>D F>A|d2 d>c d2 A2|"G"B>B A>G "A"F>G A>E|"D"D4 D4|
"D"f4 f>e d>e|f>e d>B A4|"G"B>B A>G "D"F>G A>F|"A"E4 E4|
"D"D2 D>E F>D F>A|d2 d>c d2 A2|"G"B>B A>G "A"F>G A>E|"D"D4 D4|]`},{id:"bonnie-dundee",genre:"Celtic",abc:`X:1
T:Bonnie Dundee
O:Scottish
R:jig
M:6/8
L:1/8
Q:3/8=90
K:D
|:"D"A|AFD D2E|F2G A2B|"G"B2G "D"F2D|"A"E3 E2A|
"D"AFD D2E|F2G A2d|"G"BAG "A"FGE|"D"D3 D2:|
|:"D"d|dcd f2e|d2c d2A|"G"B2G "D"F2D|"A"E3 E2A|
"D"AFD D2E|F2G A2d|"G"BAG "A"FGE|"D"D3 D2:|`},{id:"mairis-wedding",genre:"Celtic",abc:`X:1
T:Mairi's Wedding (Lewis Bridal Song)
O:Scottish (trad.)
R:reel
M:4/4
L:1/8
Q:1/4=110
K:G
"G"G2 G2 G2 AB|"C"c4 B4|"D"A2 A2 A2 Bc|"G"d4 B4|
"G"G2 G2 G2 AB|"C"c4 B2 G2|"D"A2 B2 c2 A2|"G"G8|
"G"g4 d4|"C"e2 d2 c2 B2|"D"A2 A2 A2 Bc|"G"d4 B4|
"G"G2 G2 G2 AB|"C"c4 B2 G2|"D"A2 B2 c2 A2|"G"G8|]`},{id:"blackberry-blossom",genre:"Bluegrass",abc:`X:1
T:Blackberry Blossom
O:American
R:reel
M:4/4
L:1/8
Q:1/4=100
K:G
|:"G"BAGB "D"AGFA|"Em"G2 E2 "C"E3 D|"G"B,DGB "D"AGFA|"Em"GAGF E2 FG|
"G"BAGB "D"AGFA|"Em"G2 E2 "C"E3 D|"G"B,DGB "D"AGFA|"G"G2 G2 G4:|
|:"Em"B2 GB e2 Be|g2 eg b3 a|"Em"gfe^d e2 Bc|d2 dc BAGF|
"Em"E2 G2 B2 e2|g2 eg b3 a|"G"gfga "D"bgaf|"G"g2 g2 g4:|`},{id:"salt-creek",genre:"Bluegrass",abc:`X:1
T:Salt Creek
O:American
R:reel
M:4/4
L:1/8
Q:1/4=100
K:A
|:"A"e2 ec BcAB|cBAc e2 ef|"G"g2 gf gfed|"G"BAGB d2 ef|
"A"e2 ec BcAB|cBAc e2 ef|"G"gfed BAGB|"E"ABcB "A"A4:|
|:"A"A2 cB A2 AB|cBAc e2 ef|"G"g2 gf gfed|BAGB d2 ef|
"A"A2 cB A2 AB|cBAc e2 ef|"G"gfed BAGB|"E"ABcB "A"A4:|`},{id:"forked-deer",genre:"Old-Time",abc:`X:1
T:Forked Deer
O:American
R:reel
M:4/4
L:1/8
Q:1/4=100
K:D
|:"D"fe|dcdB A2FA|dcdB A2fe|dcdB AFED|"A"EFGF E2fe|
"D"dcdB A2FA|dcdB A2fe|dcdB AFEF|"D"D2 F2 D2:|
|:"D"FG|ABAF ABAF|ABAF E2FG|ABAF ABde|"A"fdec d2FG|
"D"ABAF ABAF|dcdB A2fe|dcdB AFEF|"D"D2F2 D2:|`},{id:"over-the-waterfall",genre:"Old-Time",abc:`X:1
T:Over the Waterfall
O:American
R:reel
M:4/4
L:1/8
Q:1/4=100
K:D
|:"D"de|f2 ef d2 Bd|"G"A2 FA B2 dB|"D"A2 FA DEFA|"A"G2 E2 E2 de|
"D"f2 ef d2 Bd|"G"A2 FA B2 dB|"D"A2 FA "A"EFGE|"D"D2 F2 D2:|
|:"G"g2 fg ed B2|"D"d2 df a2 fa|"G"g2 fg edBd|"A"e4 e2 de|
"G"g2 fg ed B2|"D"d2 df a3 f|"A"edcB A2 c2|"D"d6:|`},{id:"golden-slippers",genre:"Old-Time",abc:`X:1
T:Golden Slippers
C:James A. Bland (1879)
R:reel
M:4/4
L:1/8
Q:1/4=110
K:G
"G"B2 Bc d2 B2|G2 Bd g4|"D"A2 AB c2 A2|F2 Ac f4|
"G"B2 Bc d2 B2|G2 Bd g2 fe|"D"d2 c2 A2 F2|"G"G6 z2|
"C"e2 e2 e2 ed|"G"d4 B4|"D"A2 AB c2 A2|"G"B2 Bc d4|
"C"e2 e2 e2 ed|"G"d2 B2 G2 B2|"D"A2 A2 c2 F2|"G"G6 z2|]`},{id:"westphalia-waltz",genre:"Old-Time",abc:`X:1
T:Westphalia Waltz
O:American (Polish origin)
R:waltz
M:3/4
L:1/8
Q:1/4=120
K:G
"G"D2|G4 AB|d4 B2|"C"c2 B2 A2|"G"B4 G2|"D"A4 FA|d4 c2|"D"A2 F2 D2|"G"G4 D2|
"G"G4 AB|d4 B2|"C"e4 dc|"G"B4 G2|"D"A2 B2 c2|"D"d2 c2 A2|"D"F2 A2 F2|"G"G4|]`},{id:"the-parting-glass",genre:"Celtic",abc:`X:1
T:The Parting Glass
O:Irish / Scottish
R:air
M:3/4
L:1/8
Q:1/4=80
K:Em
"Em"E2|"Em"G4 A2|"G"B4 d2|"D"A4 G2|"Em"E4 D2|"Em"E4 G2|"D"A4 B2|"Em"G6-|G4 E2|
"Em"G4 A2|"G"B4 d2|"D"A4 G2|"Em"E4 D2|"Em"E4 G2|"D"A2 G2 F2|"Em"E6-|E4 B2|
"G"d4 e2|"Em"g4 e2|"D"d4 B2|"Em"G4 B2|"G"d4 e2|"D"d4 B2|"D"A6-|A4 B2|
"G"d4 e2|"Em"g4 e2|"D"d4 B2|"Em"G4 E2|"Em"E4 G2|"D"A2 G2 F2|"Em"E6-|E4|]`},{id:"star-county-down",genre:"Celtic",abc:`X:1
T:Star of the County Down
O:Irish
R:waltz
M:3/4
L:1/8
Q:1/4=120
K:Em
B,2|"Em"E2 E2 D2|E2 G2 A2|"G"B2 B2 A2|B4 d2|"D"e2 d2 B2|"Em"A2 G2 E2|"D"D2 E2 D2|"Em"B,4 B,2|
"Em"E2 E2 D2|E2 G2 A2|"G"B2 B2 A2|B4 d2|"D"e2 d2 B2|"Em"A2 G2 E2|"D"F2 D2 D2|"Em"E4 B2|
"G"d2 e2 d2|"G"B2 A2 G2|"D"A2 B2 A2|"Em"E4 G2|"G"d2 e2 d2|"Em"B2 A2 G2|"D"A2 B2 A2|"B7"B4 B,2|
"Em"E2 E2 D2|E2 G2 A2|"G"B2 B2 A2|B4 d2|"D"e2 d2 B2|"Em"A2 G2 E2|"D"F2 D2 D2|"Em"E4|]`},{id:"sally-gardens",genre:"Celtic",abc:`X:1
T:Down by the Sally Gardens
O:Irish
R:air
M:3/4
L:1/8
Q:1/4=90
K:D
"D"FE|D2 E2 F2|"G"B4 AF|"D"A4 "A"FE|"D"F4 FE|
"D"D2 E2 F2|"G"B4 AF|"D"A4 "A"E2|"D"D4 FE|
"D"D2 E2 F2|"G"B4 AF|"D"A4 "A"FE|"D"F4 FE|
"D"D2 E2 F2|"G"B4 AF|"D"A4 "A"E2|"D"D4|]`},{id:"whiskey-in-the-jar",genre:"Celtic",abc:`X:1
T:Whiskey in the Jar
O:Irish
R:march
M:4/4
L:1/8
Q:1/4=110
K:D
"D"A2|A2 A2 A2 FA|"Bm"B2 B2 B2 Bc|"G"d2 c2 B2 A2|"D"F4 A4|
"D"A2 A2 A2 FA|"Bm"B2 B2 B2 Bc|"G"d2 c2 B2 A2|"D"F6 z2|
"A"E2 E2 E2 FG|"D"A2 F2 D4|"A"E2 E2 E2 FG|"D"A2 F2 D2 D2|
"D"d4 d4|"A"c4 c4|"G"B2 B2 "A"A2 G2|"D"F2 E2 D2|]`}],Zo=[{id:"ode-to-joy",genre:"Classical",abc:`X:1
T:Ode to Joy (Symphony No. 9)
C:Ludwig van Beethoven (1824)
M:4/4
L:1/4
Q:1/4=110
K:D
"D"F F G A|A G F E|D D E F|"A"F>E E2|
"D"F F G A|A G F E|D D E F|"A"E>D "D"D2|
"A"E E F D|E F/G/ F D|E F/G/ F E|D E A,2|
"D"F F G A|A G F E|D D E F|"A"E>D "D"D2|]`},{id:"minuet-g-petzold",genre:"Classical",abc:`X:1
T:Minuet in G (BWV Anh. 114)
C:Christian Petzold (attr. J.S. Bach)
M:3/4
L:1/8
Q:1/4=120
K:G
|:"G"d2 GA Bc|d2 G2 G2|"C"e2 cd ef|"G"g2 G2 G2|
"C"c2 dc BA|"G"B2 cB AG|"D"F2 GA BG|A6|
"G"d2 GA Bc|d2 G2 G2|"C"e2 cd ef|"G"g2 G2 G2|
"C"c2 dc BA|"G"B2 cB AG|"D"A2 BA GF|"G"G6:|
|:"G"b2 ga bg|"D"a2 de fd|g2 ef ge|f2 AB cA|
"G"G2 AB cd|"D"e2 ef ga|"D"f2 e2 d2|^c6|
"D"d2 AB cd|"G"B2 cB AG|"D"F2 GA BG|"D"A2 DE FG|
"C"A2 cB AG|"G"B2 cB AG|"D"A2 BA GF|"G"G6:|`},{id:"musette-d",genre:"Classical",abc:`X:1
T:Musette in D (BWV Anh. 126)
C:J.S. Bach (attr.)
M:2/4
L:1/8
Q:1/4=110
K:D
|:"D"a2 af|d2 df|a2 af|d2 df|"A"ef ge|fa ge|fd ec|"D"d2 d2:|
|:"A"e2 ec|A2 Ac|e2 ec|A2 Ac|"D"fa ge|fa ge|fd ec|"D"d2 d2:|`},{id:"gavotte-gossec",genre:"Classical",abc:`X:1
T:Gavotte
C:François-Joseph Gossec (1786)
M:4/4
L:1/8
Q:1/4=110
K:D
|:"D"FA dc dc|BA GF G2 F2|"A"EG cB cB|AG FE F2 E2|
"D"FA dc dc|BA GF G2 F2|"A"EF GA Bc dB|"A"A2 c2 "D"d4:|
|:"A"ec Ac ec Ac|"D"fd Ad fd Ad|"A"ec Ac ec Ac|"E"BA ^GF "A"A4|
"D"FA dc dc|BA GF G2 F2|"A"EF GA Bc dB|"A"A2 c2 "D"d4:|`},{id:"eine-kleine",genre:"Classical",abc:`X:1
T:Eine kleine Nachtmusik (1st mvt.)
C:Wolfgang Amadeus Mozart (1787)
M:4/4
L:1/8
Q:1/4=120
K:G
"G"G2 z D G2 z D|GDGB d2 z2|"C"c2 z A c2 z A|"D"cAFA D2 z2|
"G"G4 B>A G2|G2 FF F4|"D"A>c FA G2 G2|G2 BB B4|
"D"d>c BA BA AG|AG GF ^FG GA|"G"Bc dc BA GF|G2 z2 z4|]`},{id:"spring-vivaldi",genre:"Classical",abc:`X:1
T:Spring (The Four Seasons, 1st mvt.)
C:Antonio Vivaldi (1725)
M:4/4
L:1/8
Q:1/4=100
K:E
"E"e2|g2 gg f/e/b2 b|g2 gg f/e/b2 b|g a/b/ a2 g2 f2|e4 z2 e2|
g2 gg f/e/b2 b|g2 gg f/e/b2 b|g a/b/ a2 g2 f2|e4 z2|]`},{id:"brahms-lullaby",genre:"Classical",abc:`X:1
T:Lullaby (Wiegenlied, Op. 49 No. 4)
C:Johannes Brahms (1868)
M:3/4
L:1/4
Q:1/4=90
K:D
F/F/|"D"A2 F/F/|A2 F/A/|d c3/2 B/|"A"B A E/F/|G E E/F/|G2 E/G/|c/B/ A c|"D"d2 D/D/|
d2 B/G/|A2 F/D/|"G"G A B|"D"A2 D/D/|d2 B/G/|A2 F/D/|"A"G F/E/ D|"D"D2|]`},{id:"hungarian-dance-5",genre:"Classical",abc:`X:1
T:Hungarian Dance No. 5
C:Johannes Brahms (1869)
M:2/4
L:1/8
Q:1/4=88
K:Gm
"Gm"D4-|D2 G2|_B4-|B2 A>G|"D"^F4-|F2 A2|"Gm"G4-|G2 z2|
"Cm"C4-|C2 F2|_E4-|E2 D>C|"Gm"B,4-|B,2 D2|"D"^C4-|C2 z2|
"Gm"D4-|D2 G2|_B4-|B2 A>G|"D"^F4-|F2 A2|"Gm"G2 ^F2|G2 A2|
"Cm"_B2 c2|d2 _e2|"Gm"d2 c2|_B2 A2|"D"G2 ^F2|A2 D2|"Gm"G4|z4|]`},{id:"new-world-largo",genre:"Classical",abc:`X:1
T:Largo (New World Symphony) — "Goin' Home"
C:Antonín Dvořák (1893)
M:4/4
L:1/8
Q:1/4=60
K:D
"D"F3 A A4|F3 E D4|"G"E3 F A3 F|"A"E8|
"D"F3 A A4|F3 E D4|"A"E3 F E3 D|"D"D8|]`},{id:"morning-mood",genre:"Classical",abc:`X:1
T:Morning Mood (Peer Gynt)
C:Edvard Grieg (1875)
M:6/8
L:1/8
Q:3/8=60
K:E
"E"BGF EFG|BGF EFG|BGB cGc|BGF E3|
BGF EFG|BGF EFG|BGB cGc|e3 c3|]`},{id:"mountain-king",genre:"Rock & Metal",abc:`X:1
T:In the Hall of the Mountain King
C:Edvard Grieg (1875)
M:4/4
L:1/8
Q:1/4=120
K:Bm
"Bm"B,^CDE F2D2|"F#"^E2^C2 =E2C2|"Bm"D2B,2 D4|
"Bm"B,^CDE F2D2|"F#"^E2^C2 =E2C2|"Bm"D2B,2 D4|
"F#"F^GAB c2A2|^e2c2 =e2c2|"F#"d2B2 d4|
"F#"F^GAB c2A2|^e2c2 =e2c2|"F#"F8|
"Bm"B,^CDE F2D2|"F#"^E2^C2 =E2C2|"Bm"D2B,2 D4|
"Bm"B,^CDE F2D2|"F#"^E2^C2 =E2C2|"Bm"D2B,2 D4|
"F#"F^GAB c2A2|^e2c2 =e2c2|"F#"d2B2 d4|
"F#"F^GAB c2A2|^e2c2 =e2c2|"Bm"B8|]`},{id:"pachelbel-canon",genre:"Classical",abc:`X:1
T:Canon in D (melody)
C:Johann Pachelbel (c. 1680)
M:4/4
L:1/4
Q:1/4=70
K:D
"D"f2 "A"e2|"Bm"d2 "F#m"c2|"G"B2 "D"A2|"G"B2 "A"c2|
"D"d2 "A"c2|"Bm"B2 "F#m"A2|"G"G2 "D"F2|"G"G2 "A"E2|
"D"D/F/A/G/ "A"F/D/F/E/|"Bm"D/B,/D/A/ "F#m"G/B/A/G/|"G"F/D/E/c/ "D"d/f/a/a,/|"G"b,/g/f/e/ "A"f/e/d/c/|
"D"d/c/d/D/ "A"C/A/E/F/|"Bm"D/d/c/B/ "F#m"c/f/a/b/|"G"g/f/e/g/ "D"f/e/d/c/|"G"B/A/G/F/ "A"E/G/F/E/|"D"D4|]`},{id:"jesu-joy",genre:"Classical",abc:`X:1
T:Jesu, Joy of Man's Desiring
C:J.S. Bach (1723)
M:3/4
L:1/8
Q:1/4=90
K:G
"G"GAB dcc|edd gfg|"D"dBG ABc|"G"dedcBA|
"G"BcdAGF|GDG BAB|"Em"GAB dcc|edd gfg|
"D"dBG ABc|DGF EDC|"D"B,DG FA,F|"G"G6|]`},{id:"air-g-string",genre:"Classical",abc:`X:1
T:Air on the G String
C:J.S. Bach (c. 1730)
M:4/4
L:1/8
Q:1/4=50
K:D
"D"f8-|f2 "F#m"(3bge "Bm"d/c/d/e/ "D"d/c/B/A/|"G"G2 B4 e2|"A"e/c/d/B/ A>G F2 E2|"D"D8|]`},{id:"surprise-symphony",genre:"Classical",abc:`X:1
T:Surprise Symphony (2nd mvt.)
C:Joseph Haydn (1791)
M:2/4
L:1/8
Q:1/4=90
K:C
"C"CC EE|GG E2|FF DD|"G"B,B, G,2|
"C"CC EE|GG E2|"G"F/E/D/E/ "C"FE|"G"D2 z2|
"G"DD FF|"C"EE G2|"G"DD FF|"C"E E G2|
"C"CC EE|GG E2|"G"F/E/D/E/ "C"FE|"C"C2 z2|]`},{id:"rondo-alla-turca",genre:"Classical",abc:`X:1
T:Rondo alla Turca (theme)
C:Wolfgang Amadeus Mozart (1783)
M:2/4
L:1/16
Q:1/4=110
K:Am
"Am"BA^GA c4|dc^Bc e4|fe^de bagf|"E"e4 "Am"c'4|
"Am"a2 c'2 "E"b2 a2|"Am"g2 a2 "E"b2 a2|"Am"g2 a2 "E"b2 a2|"Am"g2 f2 e4|]`},{id:"the-swan",genre:"Classical",abc:`X:1
T:The Swan (Carnival of the Animals)
C:Camille Saint-Saëns (1886)
M:6/4
L:1/8
Q:1/4=80
K:G
"G"g6- g2 f2 b2|e2 d2 g4 B4|"C"c4 d2 e2 g2 c'2|"G"b6- b4 B2|
"Am"c4 d2 e2 c2 e2|"D"a6 g2 f2 e2|"G"d6- d4|]`},{id:"swan-lake",genre:"Classical",abc:`X:1
T:Swan Lake (Scene theme)
C:Pyotr Ilyich Tchaikovsky (1876)
M:4/4
L:1/8
Q:1/4=72
K:Bm
"Bm"F8|B,C DE F4|D2 F2 D2 F2|B,2 D2 B,4|
"G"G8|"Em"E2 G2 E2 B,2|"F#"^A,4 C4|"Bm"B,8|]`},{id:"sugar-plum",genre:"Classical",abc:`X:1
T:Dance of the Sugar Plum Fairy
C:Pyotr Ilyich Tchaikovsky (1892)
M:2/4
L:1/16
Q:1/4=72
K:Em
"Em"g2e2 g2^f2|e2^d2 e2 z2|"B7"^d2^d2 ^d2^c2|"Em"e2e2 e2 z2|
"Em"g2e2 g2^f2|e2^d2 e2 z2|"Am"c2c2 B2A2|"B7"B4 z4|]`},{id:"can-can",genre:"Classical",abc:`X:1
T:Can-Can (Galop Infernal)
C:Jacques Offenbach (1858)
M:2/4
L:1/8
Q:1/4=140
K:D
"D"D2 EG|FE Ac|BA AE|"A"GF E2|
"A"E2 EG|FE Ac|BA AE|"D"FE D2|
"D"D2 EG|FE Ac|BA AE|"A"GF E2|
"A"E2 EG|FE Ac|BA EF|"D"D2 z2|]`},{id:"william-tell",genre:"Rock & Metal",abc:`X:1
T:William Tell Overture (Finale)
C:Gioachino Rossini (1829)
M:2/4
L:1/16
Q:1/4=120
K:E
"E"BBB2 BBB2|BBBe e2f2|"B"g2BB BBB2|BBBe "E"g2e2|
"E"BBB2 BBB2|BBBe e2f2|"B"g2fe dBdf|"E"e4 z4|
"E"BBB2 BBB2|BBBe e2f2|"B"g2BB BBB2|BBBe "E"g2e2|
"E"BBB2 BBB2|BBBe e2f2|"B"g2fe dBdf|"E"e4 z4|]`},{id:"habanera",genre:"Classical",abc:`X:1
T:Habanera (Carmen)
C:Georges Bizet (1875)
M:2/4
L:1/16
Q:1/4=70
K:Dm
"Dm"d4 ^c2c2|=c4 B2B2|"A7"_B2 A2 A2 _A2|G4 F4|
"Dm"F2 E2 E2 _E2|D4 ^C4|"A7"E2 D2 ^C2 B,2|"Dm"A,4 z4|]`},{id:"toreador",genre:"Classical",abc:`X:1
T:Toreador Song (Carmen)
C:Georges Bizet (1875)
M:4/4
L:1/8
Q:1/4=100
K:F
"F"c2 d>c A2 A2|A>G A>B A4|"Bb"B>G "F"c>A B>G "C"E2|"F"F8|
"Dm"d2 c>B A2 G2|"C"A>G A>B G4|"F"c3 B A2 G2|"C"G6 z2|]`},{id:"blue-danube",genre:"Classical",abc:`X:1
T:The Blue Danube
C:Johann Strauss II (1867)
M:3/4
L:1/4
Q:1/4=150
K:D
"D"D D F|A3|A z a|a z f|f z D|D F A|A3|A z a|a z g|g z C|
"A"C E B|B3|B z b|b z g|g z C|C E B|B3|B z b|b z f|f z D|
"D"D F A|d3|d z d'|d' z a|a z D|D F A|d3|d z d'|d' z b|b z e|
"A"g3|^g2 a|"D"f'3|f'2 d'|"G"f2 e2|"A"b2 a2|"D"d3|]`},{id:"radetzky",genre:"Classical",abc:`X:1
T:Radetzky March (trio theme)
C:Johann Strauss I (1848)
M:2/4
L:1/8
Q:1/4=110
K:D
"D"A>A AA|A2 f2|"A"e>d cd|e2 c2|"A"e>e ee|e2 g2|"D"f>e de|f2 d2|
"D"A>A AA|A2 f2|"A"e>d cd|e2 c2|"A"e>e ef|"G"g>f "A"ec|"D"d2 z2|]`},{id:"la-donna",genre:"Classical",abc:`X:1
T:La donna è mobile (Rigoletto)
C:Giuseppe Verdi (1851)
M:3/8
L:1/8
Q:3/8=60
K:A
"A"c2c|c>e d|"E"B3|B2 z|"E"d2d|d>f e|"A"c3|c2 z|
"A"c2c|c>e d|"E"B3|B2 z|"E"d2 d|d>f e|"A"c3-|c2 z|]`},{id:"brindisi",genre:"Classical",abc:`X:1
T:Brindisi (La Traviata)
C:Giuseppe Verdi (1853)
M:3/8
L:1/8
Q:3/8=60
K:Bb
F|"Bb"f2 f|f2 e|"Bb"d2 d|d2 c|"Bb"B2 c|d2 e|"F"f2 g|f2 F|
"Bb"f2 f|f2 e|"Bb"d2 d|d2 c|"F"c2 d|e2 c|"Bb"B3-|B2|]`},{id:"o-mio-babbino",genre:"Classical",abc:`X:1
T:O mio babbino caro (Gianni Schicchi)
C:Giacomo Puccini (1918)
M:6/8
L:1/8
Q:3/8=50
K:Ab
"Ab"E|c3 B>A B|"Db"F3- F2 B|"Ab"E3 A>c e|"Eb"e3 d2 E|
"Ab"c3 B>A B|"Db"F3- F2 B|"Ab"E2 A c2 e|"Eb"e3 d2|]`},{id:"humoresque",genre:"Classical",abc:`X:1
T:Humoresque (Op. 101 No. 7)
C:Antonín Dvořák (1894)
M:2/4
L:1/16
Q:1/4=70
K:G
"G"G3A G3A|B3d e3d|"D"g3e d3B|"G"A3B A3G|
"G"G3A G3A|B3d e3d|"D"g3e d3B|"G"G8|]`},{id:"liebestraum",genre:"Classical",abc:`X:1
T:Liebestraum No. 3 (theme)
C:Franz Liszt (1850)
M:6/4
L:1/8
Q:1/4=90
K:Ab
"Ab"c6 c4 B2|c6 "Db"d4 c2|"Ab"c6 B4 A2|"Eb"B6- B6|
"Ab"c6 c4 B2|c6 "Db"f4 e2|"Ab"e6 "Eb"d4 c2|"Ab"c12|]`},{id:"wedding-march",genre:"Classical",abc:`X:1
T:Wedding March (A Midsummer Night's Dream)
C:Felix Mendelssohn (1842)
M:4/4
L:1/8
Q:1/4=100
K:C
"C"G>GGG G4|"F"G>GGG A4|"G7"F>FFF F2 G2|"C"E>FGc e4|
"Am"d>ccB c2 A2|"Dm"A>GFE "G"D4|"C"G>Gcc e2 d2|"G"c2 B2 "C"c4|]`},{id:"bridal-chorus",genre:"Classical",abc:`X:1
T:Bridal Chorus (Here Comes the Bride)
C:Richard Wagner (1850)
M:4/4
L:1/8
Q:1/4=80
K:G
"G"D4 G3G|G6 z2|"D"D4 A3F|"G"G6 z2|
"G"D4 G3c|"C"c4 B3A|"D"G3F G3A|"G"B6 z2|]`},{id:"ave-maria-schubert",genre:"Classical",abc:`X:1
T:Ave Maria
C:Franz Schubert (1825)
M:4/4
L:1/8
Q:1/4=50
K:Bb
"Bb"B4 A>B dc|"F"B6 z2|"Bb"d3 d e>dcB|"F"c6 z2|
"Gm"d3 d g>f e>d|"Cm"c4 =B>c ed|"F"c2 B2 "F7"c>BAG|"Bb"B6 z2|]`},{id:"schubert-serenade",genre:"Classical",abc:`X:1
T:Serenade (Ständchen)
C:Franz Schubert (1828)
M:3/4
L:1/8
Q:1/4=80
K:Dm
"Dm"A>^G A2 F2|D4 A,2|"A"A>^G A2 ^C2|"Dm"D4 z2|
"Dm"d>^c d2 A2|F4 D2|"Gm"_B>A G2 E2|"A"^C4 z2|]`},{id:"pomp-circumstance",genre:"Classical",abc:`X:1
T:Pomp and Circumstance March No. 1 (Trio)
C:Edward Elgar (1901)
M:4/4
L:1/4
Q:1/4=72
K:G
"G"B3 A|G A B c|"D"A4|z D E F|"C"G2 E F|"G"G A B c|"D"A4|z4|
"G"B3 A|G A B c|"C"e d c B|"Am"B2 A2|"D"d2 A B|"G"c B A G|"D"A4|"G"G4|]`},{id:"trumpet-voluntary",genre:"Classical",abc:`X:1
T:Prince of Denmark's March (Trumpet Voluntary)
C:Jeremiah Clarke (c. 1700)
M:4/4
L:1/8
Q:1/4=90
K:D
"D"A2|d4 A2 d2|"A"c2 B2 A2 e2|"D"f3 e d2 c2|"A"d4 A2 A2|
"D"d4 A2 d2|"G"B2 A2 G2 B2|"A"A2 G2 F2 E2|"D"D6|]`},{id:"water-music-hornpipe",genre:"Classical",abc:`X:1
T:Hornpipe (Water Music)
C:George Frideric Handel (1717)
M:3/2
L:1/8
Q:1/2=60
K:D
"D"d2 A2 F2 A2 d2 f2|"A"e2 c2 A2 c2 e2 a2|"D"f2 d2 "G"g2 B2 "A"e2 c2|"D"d4 A4 D4|
"D"F2 A2 d4 A4|"A"E2 A2 c4 A4|"D"f2 e2 "A"d2 c2 B2 A2|"D"d4 D4 z4|]`},{id:"largo-xerxes",genre:"Classical",abc:`X:1
T:Largo (Ombra mai fù, Xerxes)
C:George Frideric Handel (1738)
M:3/4
L:1/8
Q:1/4=50
K:G
"G"G6-|G2 A2 B2|"C"c3 B A2|"G"B4 G2|"D"A4 d2-|d2 c2 B2|"Em"B4 A2|"D"A6|
"G"G6-|G2 A2 B2|"C"c3 d e2|"G"d4 B2|"D"A2 B2 c2|"G"B2 A2 G2|"D"A4 F2|"G"G6|]`},{id:"bach-minuet-2",genre:"Classical",abc:`X:1
T:Minuet in G minor (BWV Anh. 115)
C:Christian Petzold (attr. J.S. Bach)
M:3/4
L:1/8
Q:1/4=110
K:Gm
|:"Gm"d4 Bc|d2 G2 G2|"Cm"e4 cd|"Gm"e2 G2 G2|
"Cm"c2 B2 A2|"Gm"B2 A2 G2|"D"^F2 G2 A2|"Gm"D4 B2|
"Gm"d4 Bc|d2 G2 G2|"Cm"e4 cd|"Gm"e2 G2 G2|
"Cm"c2 B2 A2|"Gm"B2 A2 G2|"D"A2 G2 ^F2|"Gm"G6:|`},{id:"bourree-handel",genre:"Classical",abc:`X:1
T:Bourrée
C:George Frideric Handel
M:2/2
L:1/8
Q:1/2=70
K:G
|:"G"G2|B2 G2 d2 B2|"C"c2 B2 A2 G2|"D"F2 G2 A2 F2|"G"G6 B2|
"G"d2 B2 g2 d2|"C"e2 d2 c2 B2|"D"A2 B2 c2 A2|"G"B6:|`},{id:"boccherini-minuet",genre:"Classical",abc:`X:1
T:Minuet (String Quintet Op. 11 No. 5)
C:Luigi Boccherini (1771)
M:3/4
L:1/16
Q:1/4=100
K:A
"A"c2B2 A4 A4|e2d2 c4 c4|"E"B2c2 d2e2 f2g2|"A"a4 c4 z4|
"A"c2B2 A4 A4|e2d2 c4 c4|"E"Bcde fgab "E"g4|"A"a4 A4 z4|]`},{id:"moonlight-sonata",genre:"Classical",abc:`X:1
T:Moonlight Sonata (1st mvt. melody)
C:Ludwig van Beethoven (1801)
M:4/4
L:1/8
Q:1/4=50
K:C#m
"C#m"z4 z2 G>G|G6 G>G|"A"G4 A4|"F#m"G4 "G#"^F4|"C#m"E6 G>G|G6 G>G|"G#"G4 A4|"C#m"G8|]`},{id:"fur-elise",genre:"Classical",abc:`X:1
T:Für Elise (theme)
C:Ludwig van Beethoven (1810)
M:3/8
L:1/16
Q:3/8=50
K:Am
e^d|"Am"e^deB=dc|"Am"A2 z CEA|"E"B2 z E^GB|"Am"c2 z Ee^d|
"Am"e^deB=dc|"Am"A2 z CEA|"E"B2 z EcB|"Am"A4|]`},{id:"turkish-march-beethoven",genre:"Classical",abc:`X:1
T:Turkish March (The Ruins of Athens)
C:Ludwig van Beethoven (1811)
M:2/4
L:1/16
Q:1/4=100
K:Bb
"Bb"d2c2 d4|c2B2 c4|"F"c2=B2 c2d2|"Bb"e4 d4|
"Bb"d2c2 d4|c2B2 c4|"F"c2B2 A2c2|"Bb"B4 z4|]`},{id:"spring-song",genre:"Classical",abc:`X:1
T:Spring Song (Op. 62 No. 6)
C:Felix Mendelssohn (1842)
M:2/4
L:1/16
Q:1/4=80
K:A
"A"e4 e3c|e4 a4|"D"f4 d3f|"A"e4 c4|"E"B4 B3c|d4 B4|"A"c4 A4|"E"B8|]`},{id:"nocturne-chopin",genre:"Classical",abc:`X:1
T:Nocturne Op. 9 No. 2 (theme)
C:Frédéric Chopin (1832)
M:12/8
L:1/8
Q:3/8=50
K:Eb
B,|"Eb"G4 F2 G4 E2|"Bb"E6 B,4 B,2|"Eb"G3 F2 G2 F2 E2 G2|"Ab"F6- F4 B,2|"Eb"G4 F2 G4 E2|"Bb"E6 B,4|]`},{id:"salut-damour",genre:"Classical",abc:`X:1
T:Salut d'Amour
C:Edward Elgar (1888)
M:2/4
L:1/8
Q:1/4=60
K:E
"E"B,|E2 ^D>E|G2 B,2|"A"c3 B|"E"G2 z B,|"F#m"F2 ^E>F|"B7"A2 B,2|"E"B3 A|G2 z|]`},{id:"meditation-thais",genre:"Classical",abc:`X:1
T:Méditation (Thaïs)
C:Jules Massenet (1894)
M:4/4
L:1/8
Q:1/4=50
K:D
"D"F2 A2 d2 f2|"A"e4 "D"d4|"G"B2 d2 g2 b2|"D"a6 f2|"G"g2 e2 "D"d2 A2|"Em"B2 G2 "A7"E2 C2|"D"D8|]`},{id:"csardas",genre:"Classical",abc:`X:1
T:Csárdás (Largo theme)
C:Vittorio Monti (1904)
M:4/4
L:1/8
Q:1/4=60
K:Dm
"Dm"A,8-|A,2 D2 F2 A2|d6 ^c2|"Gm"d2 =c2 _B2 A2|"Dm"A6 F2|"A7"E2 ^C2 E2 G2|"Dm"F2 D2 A,2 D2|F8|]`},{id:"paganini-24",genre:"Rock & Metal",abc:`X:1
T:Caprice No. 24 (theme)
C:Niccolò Paganini (1817)
M:2/4
L:1/16
Q:1/4=90
K:Am
|:"Am"a4 a2c'2|b2a2 e'4|a4 a2c'2|b2a2 e'4|
"Am"a4 a2c'2|b2a2 e'4|"E"e'4 e'2^g'2|"Am"a'4 z4:|
|:"Dm"d'4 d'2f'2|"G"e'2d'2 g'4|"C"c'4 c'2e'2|"F"d'2c'2 f'4|
"Bdim"b4 b2d'2|"E"c'2b2 e'4|"Am"a4 "E"^g2e2|"Am"a4 z4:|`},{id:"bumblebee",genre:"Rock & Metal",abc:`X:1
T:Flight of the Bumblebee
C:Nikolai Rimsky-Korsakov (1900)
M:2/4
L:1/16
Q:1/4=72
K:Am
"Am"e'^d'=d'^c' =c'b_b=b|=c'^c'=d'^d' e'^d'=d'^c'|=c'b_b=b c'^c'd'^d'|e'^d'=d'^c' =c'b_b=b|
"Am"e'^d'=d'^c' =c'b_b=b|=c'^c'=d'^d' e'^d'=d'^c'|"E"^g'^f'=f'e' =e'^d'=d'^c'|"Am"a'4 z4|]`},{id:"toccata-d-minor",genre:"Rock & Metal",abc:`X:1
T:Toccata in D minor (opening)
C:J.S. Bach (attr.)
M:4/4
L:1/16
Q:1/4=60
K:Dm
"Dm"a'2g'2 a'8 z4|g'f'e'd' ^c'4 d'8|"A"a2g2 a8 z4|e2f2 ^c2d2 z8|
"Dm"A2G2 A8 z4|G F E D ^C4 D8|]`},{id:"ride-valkyries",genre:"Rock & Metal",abc:`X:1
T:Ride of the Valkyries
C:Richard Wagner (1856)
M:9/8
L:1/16
Q:3/8=60
K:Bm
"Bm"F B5 d6 B d5|f6 d f5 b6|"D"A d5 f6 d f5|a6 f a5 d'6|
"F#"c f5 a6 f a5|c'6 a c'5 f'6|"Bm"B d5 f6 d f5|"F#"f6 F B5 "Bm"B6|]`},{id:"danse-macabre",genre:"Rock & Metal",abc:`X:1
T:Danse Macabre (waltz theme)
C:Camille Saint-Saëns (1874)
M:3/4
L:1/8
Q:1/4=150
K:Gm
"Gm"D2 G2 G2|G2 ^F2 G2|"Cm"A2 G2 _B2|"D"A4 ^F2|
"Gm"D2 G2 G2|G2 ^F2 G2|"D"A2 G2 ^F2|"Gm"G4 z2|
"Gm"g2 d2 d2|_e2 d2 c2|"D"d2 c2 _B2|A4 ^F2|
"Gm"g2 d2 d2|_e2 d2 c2|"D"_B2 A2 ^F2|"Gm"G4 z2|]`},{id:"night-bald-mountain",genre:"Rock & Metal",abc:`X:1
T:Night on Bald Mountain (theme)
C:Modest Mussorgsky (1867)
M:4/4
L:1/8
Q:1/4=110
K:Dm
"Dm"D2 A2 _B2 A2|^G2 A2 F2 D2|"Gm"G2 _B2 d2 B2|"A"A6 z2|
"Dm"D2 A2 _B2 A2|^G2 A2 F2 D2|"A"E2 ^C2 E2 G2|"Dm"F6 z2|]`},{id:"funeral-march",genre:"Rock & Metal",abc:`X:1
T:Funeral March (Sonata No. 2)
C:Frédéric Chopin (1839)
M:4/4
L:1/8
Q:1/4=50
K:Bbm
"Bbm"F4 F3 F|F4 _A3 G|"Bbm"G3 F F3 =E|"Bbm"F8|
"Bbm"F4 F3 F|F4 _A3 G|"Bbm"G3 F F3 =E|"Bbm"F8|]`},{id:"dies-irae",genre:"Rock & Metal",abc:`X:1
T:Dies Irae (plainchant)
C:Gregorian chant (13th c.)
M:4/4
L:1/4
Q:1/4=80
K:Dm
"Dm"F E F D|E C D2|F F G F|E D E2|
"Dm"F E F D|E C D2|F F G F|E D D2|]`},{id:"bolero",genre:"Rock & Metal",abc:`X:1
T:Bolero (theme)
C:Maurice Ravel (1928)
M:3/4
L:1/16
Q:1/4=72
K:C
"C"c4 Bcdc BAc2|c2Ac c4 BcAG|E2EF A4 G4|"C"F4 E2D2 C4|]`},{id:"korobeiniki",genre:"Rock & Metal",abc:`X:1
T:Korobeiniki (Tetris theme)
O:Russian folk song (1861)
M:4/4
L:1/8
Q:1/4=140
K:Am
"Am"e2 Bc d2 cB|A2 Ac e2 dc|"E"B3 c d2 e2|"Am"c2 A2 A4|
"Dm"z d2 f a2 gf|"C"e3 c e2 dc|"E"B2 Bc d2 e2|"Am"c2 A2 A4|
"Am"e2 Bc d2 cB|A2 Ac e2 dc|"E"B3 c d2 e2|"Am"c2 A2 A4|
"Dm"z d2 f a2 gf|"C"e3 c e2 dc|"E"B2 Bc d2 e2|"Am"c2 A2 A4|]`},{id:"hava-nagila",genre:"Rock & Metal",abc:`X:1
T:Hava Nagila
O:Jewish folk (1918)
M:4/4
L:1/8
Q:1/4=120
K:Dphr
"D"A3 A c2 B2|A4 ^F4|^F3 ^F B2 A2|G4 E4|
"Gm"E3 E G2 F2|E4 D4|"A"^C2 D2 E2 F2|"D"D8|]`}],ea=[{id:"jingle-bells",genre:"Holiday",abc:`X:1
T:Jingle Bells
C:James Lord Pierpont (1857)
M:4/4
L:1/8
Q:1/4=120
K:D
"D"F2F2 F4|F2F2 F4|F2A2 D3E|F8|"G"G2G2 G3G|"D"G2F2 F2FF|"A"F2E2 E2F2|E4 A4|
"D"F2F2 F4|F2F2 F4|F2A2 D3E|F8|"G"G2G2 G3G|"D"G2F2 F2FF|"A"A2A2 G2E2|"D"D8|]`},{id:"silent-night",genre:"Holiday",abc:`X:1
T:Silent Night
C:Franz Xaver Gruber (1818)
M:6/8
L:1/8
Q:3/8=50
K:D
"D"A3 BA2|F6|A3 BA2|F6|"A"e3 e2c|c6|"D"d3 d2A|A6|
"G"B3 B2d|"D"d>cB A2B|A3 BA2|F6|"G"B3 B2d|"D"d>cB A2B|A3 BA2|F6|
"A"e3 e2g|e>cA c3|"D"d6|f6|d>AF A>GE|"D"D6-|D6|]`},{id:"joy-to-the-world",genre:"Holiday",abc:`X:1
T:Joy to the World
C:Lowell Mason / G.F. Handel (1839)
M:2/4
L:1/8
Q:1/4=90
K:D
"D"d2 c>B|"A"A3 G|"D"F2 E2|"A"D3 A|B3 B|c3 c|"D"d3 d|d c B A|
"D"A>G FD|d c B A|A>G FF|F F F F/G/|A3 G/F/|E E E E/F/|G3 F/E/|"D"D2 d2|B>A G F|"A"G2 F2|"D"D4|]`},{id:"deck-the-halls",genre:"Holiday",abc:`X:1
T:Deck the Halls
O:Welsh
M:4/4
L:1/8
Q:1/4=110
K:D
"D"A3G F2E2|D2E2 F2D2|"A"EFGE "D"F3E|D2C2 D4|
"D"A3G F2E2|D2E2 F2D2|"A"EFGE "D"F3E|D2C2 D4|
"A"E3F G2E2|"D"F3G A2E2|"A"FG A2 Bc d2|c2B2 A4|
"D"A3G F2E2|D2E2 F2D2|"G"BBBB "D"A3G|F2E2 D4|]`},{id:"o-christmas-tree",genre:"Holiday",abc:`X:1
T:O Christmas Tree (O Tannenbaum)
O:German
M:3/4
L:1/8
Q:1/4=90
K:D
A,2|"D"D3 D D2|E4 F2|F3 F F2|"A"F4 E2|"A"F2 G2 C2|E4 D2|"D"D4|]`},{id:"we-wish-merry-christmas",genre:"Holiday",abc:`X:1
T:We Wish You a Merry Christmas
O:English
M:3/4
L:1/8
Q:1/4=140
K:D
A,2|"D"D2 DE DC|"G"B,2 B,2 B,2|"E"E2 EF ED|"A"C2 A,2 A,2|"F#"F2 FG FE|"Bm"D2 B,2 A,A,|"G"B,2 E2 "A"C2|"D"D4|]`},{id:"hark-herald",genre:"Holiday",abc:`X:1
T:Hark! The Herald Angels Sing
C:Felix Mendelssohn (1840)
M:4/4
L:1/4
Q:1/4=100
K:D
"D"A, D D>C|D F F E|"A"A A A>G|"D"F E F2|
"D"A, D D>C|D F F E|"A"A E E>C|"A"C B, A,2|]`},{id:"o-come-all-ye",genre:"Holiday",abc:`X:1
T:O Come, All Ye Faithful (Adeste Fideles)
C:John Francis Wade (1751)
M:4/4
L:1/4
Q:1/4=100
K:D
"D"D2 D A,|D2 E2|"A"A, A, A,2|"D"D2 F2|
"D"E D C B,|"A"A,3 z|]`},{id:"god-rest-ye",genre:"Holiday",abc:`X:1
T:God Rest Ye Merry, Gentlemen
O:English
M:4/4
L:1/4
Q:1/4=110
K:Em
"Em"E|E B B A|G F E D|E F G A|"B7"B3 E|
"Em"E B B A|G F E D|E F G A|"B7"B3 B|
"C"c A B c|"G"d e B A|G E F G|"Am"A2 G A|
"Em"B c B A|G F E D|"Am"G2 F G|"B7"A2 B c|"Em"B4|]`},{id:"away-in-a-manger",genre:"Holiday",abc:`X:1
T:Away in a Manger
C:William J. Kirkpatrick (1895)
M:3/4
L:1/4
Q:1/4=100
K:D
A|"D"A G F|F E D|D C B,|"A"A,2 A,|A, B, A,|A, E C|"A"B, A, D|"D"F2 A|
"D"A G F|F E D|"G"D C B,|"D"A,2 A,|"D"A, B, A,|A, E C|B, A, D|"D"D2|]`},{id:"first-noel",genre:"Holiday",abc:`X:1
T:The First Noel
O:English (traditional)
M:3/4
L:1/4
Q:1/4=110
K:D
F/E/|"D"D3/2 E/ F/G/|A2 B/c/|"G"d c B|"D"A2 B/c/|d c B|A B c|d A G|"D"F2 F/E/|
"D"D3/2 E/ F/G/|A2 B/c/|"G"d c B|"D"A2 B/c/|d c B|A B c|d A G|"D"F2 F/E/|
"D"D3/2 E/ F/G/|A2 d/c/|"G"B2 B|"D"A3|d c B|A B c|d A G|"D"F2|]`},{id:"good-king-wenceslas",genre:"Holiday",abc:`X:1
T:Good King Wenceslas
O:Piae Cantiones (1582)
M:4/4
L:1/4
Q:1/4=110
K:D
"D"D D D E|D D A,2|B, A, B, C|D2 D2|
"D"D D D E|D D A,2|B, A, B, C|D2 D2|
"D"A G F E|F E D2|B, A, B, C|D2 D2|
"G"A, A, B, C|D D E2|"D"A G F E|"A"D2 "D"G2|"D"D4|]`},{id:"angels-we-have-heard",genre:"Holiday",abc:`X:1
T:Angels We Have Heard on High
O:French carol
M:4/4
L:1/4
Q:1/4=100
K:D
"D"F F F A|A G/F/ F2|F E F A|F E/D/ D2|
"D"F F F A|A G/F/ F2|F E F A|F E/D/ D2|
"D"A2- A/B/A/G/|"G"B2- B/c/B/A/|"A"c2- c/d/c/B/|"D"A3 A|
"G"B2- B/c/B/A/|"A"c2- c/d/c/B/|"D"A3 A|"G"B2 "A"c2|"D"d4|]`},{id:"carol-of-bells",genre:"Holiday",abc:`X:1
T:Carol of the Bells (Shchedryk)
C:Mykola Leontovych (1916)
M:3/4
L:1/8
Q:1/4=140
K:Gm
"Gm"B2 AB G2|B2 AB G2|B2 AB G2|B2 AB G2|
"Gm"d2 cd B2|d2 cd B2|d2 cd B2|d2 cd B2|
"Gm"g2 gg fe|d2 dd cB|c2 cc dc|G2 GG G2|
"D"D2 EF GA|B2 c2 B2|"D"A2 G2 ^F2|"Gm"G6|]`},{id:"o-little-town",genre:"Holiday",abc:`X:1
T:O Little Town of Bethlehem
C:Lewis Redner (1868)
M:4/4
L:1/4
Q:1/4=90
K:D
"D"F|F F E F|B A G F|"G"G B A G|"A"F2 E F|
"D"F F E F|"Bm"B A G F|"E"G B A G|"A"E2 D|]`},{id:"up-on-the-housetop",genre:"Holiday",abc:`X:1
T:Up on the Housetop
C:Benjamin Hanby (1864)
M:4/4
L:1/4
Q:1/4=120
K:D
"D"A A B A|F D F2|"G"G G B G|"D"A3 z|"A"E E F E|"D"D F A2|"A"E E F E|"A"E3 z|
"G"G G B2|"D"A A F2|"A"E E F E|"D"D3 z|]`},{id:"jolly-old-st-nick",genre:"Holiday",abc:`X:1
T:Jolly Old St. Nicholas
O:American (19th c.)
M:4/4
L:1/4
Q:1/4=110
K:D
"D"A A A A|G G G2|F F F F|"A"A3 z|E E F E|"D"D F A2|"A"E E F E|"A"E3 z|
"D"A A A A|G G G2|F F F F|"A"A3 z|"A"A G F E|"D"D F A2|"A"E E F E|"D"D4|]`},{id:"go-tell-it",genre:"Holiday",abc:`X:1
T:Go Tell It on the Mountain
O:African American spiritual
M:4/4
L:1/8
Q:1/4=100
K:D
"D"F2 F2 E2 D2|B,2 A,2 D4|"G"G2 G2 F2 E2|"D"D2 F2 A4|
"D"F2 F2 E2 D2|"G"B,2 A,2 D2 B2|"D"A2 F2 "A"E2 E2|"D"D8|]`},{id:"be-thou-my-vision",genre:"Hymns",abc:`X:1
T:Be Thou My Vision
C:Tune: Slane (Irish traditional)
M:3/4
L:1/4
Q:1/4=110
K:D
"D"D D E|F E D|E F A|B2 A|"G"B d e|f e d|"A"B A B|"D"A3|
"D"d d e|f e d|"A"B A B|"D"A3|"G"B d e|f e d|"A"B A B|"D"A3|]`},{id:"morning-has-broken",genre:"Hymns",abc:`X:1
T:Morning Has Broken (Bunessan)
O:Scottish Gaelic melody
M:3/4
L:1/4
Q:1/4=120
K:D
"D"D F A|d3|"G"e d c|"A"B2 A|"D"F A d|"G"B3|"A"A F E|"D"D3|
"D"F A F|"A"E2 F|"Bm"D B, A,|"A"A,3|"D"D E F|"G"B3|"A"A F E|"D"D3|]`},{id:"old-hundredth",genre:"Hymns",abc:`X:1
T:Old Hundredth (Doxology)
C:Louis Bourgeois (1551)
M:4/4
L:1/4
Q:1/4=80
K:G
"G"G2 G F|E D G A|B2 B B|"D"A G "C"c B|"G"A2 G2|
"G"B2 B B|A G c B|"D"A2 G A|"G"B G A F|"G"G4|]`},{id:"holy-holy-holy",genre:"Hymns",abc:`X:1
T:Holy, Holy, Holy (Nicaea)
C:John Bacchus Dykes (1861)
M:4/4
L:1/4
Q:1/4=80
K:D
"D"D D F F|"G"A2 A2|"D"B B B B|A2 F2|"A"A A A A|"D"d2 B2|"A"E E E E|"A"E3 z|
"D"D D F F|"G"A2 A2|"D"B2 B B|A2 F2|"G"d A G F|"D"A2 "A"E2|"D"D4|]`},{id:"come-thou-fount",genre:"Hymns",abc:`X:1
T:Come, Thou Fount of Every Blessing (Nettleton)
C:John Wyeth (1813)
M:3/4
L:1/4
Q:1/4=110
K:D
"D"A F D|F E D|"G"B A B|"D"A2 F|"A"A F E|E F A|"D"F D E|D3|
"D"A F D|F E D|"G"B A B|"D"A2 F|"A"A F E|E F A|"D"F D E|D3|
"D"d c B|A F A|"G"B A B|"D"A2 F|d c B|A F A|"A"F E D|"A"E3|
"D"A F D|F E D|"G"B A B|"D"A2 F|"A"A F E|E F A|"D"F D E|D3|]`},{id:"it-is-well",genre:"Hymns",abc:`X:1
T:It Is Well with My Soul (Ville du Havre)
C:Philip Bliss (1876)
M:4/4
L:1/8
Q:1/4=70
K:D
"D"F3 E D3 F|"G"B3 A G3 E|"D"A3 G F3 A|"A"E8|
"D"F3 E D3 F|"G"B3 A G3 E|"D"A3 G F3 E|"D"D8|]`},{id:"nearer-my-god",genre:"Hymns",abc:`X:1
T:Nearer, My God, to Thee (Bethany)
C:Lowell Mason (1856)
M:6/4
L:1/4
Q:1/4=110
K:D
"D"F2 E D2 B,|"D"A,4 A,2|D2 F E2 D|"A"E6|
"D"F2 E D2 B,|"D"A,4 A,2|"D"D2 E "A"E2 C|"D"D6|]`},{id:"shall-we-gather",genre:"Hymns",abc:`X:1
T:Shall We Gather at the River
C:Robert Lowry (1864)
M:4/4
L:1/8
Q:1/4=100
K:D
"D"F>F F>E D2 F2|A>A A>G F4|"G"G>G B>G "D"F2 A2|"A"E6 z2|
"D"F>F F>E D2 F2|A>A A>G F4|"G"B>B A>F "A"E2 G2|"D"D6 z2|]`},{id:"jerusalem",genre:"Hymns",abc:`X:1
T:Jerusalem
C:Hubert Parry (1916)
M:4/4
L:1/8
Q:1/4=80
K:D
"D"A,2|D3 E F3 D|"G"G4 B2 A2|"D"F3 E D2 F2|"A"E6 A,2|
"D"D3 E F3 D|"G"G4 B2 A2|"D"A3 F "A"E2 F2|"D"D6|]`},{id:"thaxted",genre:"Hymns",abc:`X:1
T:I Vow to Thee, My Country (Thaxted)
C:Gustav Holst (1921)
M:3/4
L:1/8
Q:1/4=90
K:C
"C"E2G2|A3 c B>G|c2 d2 c2|B2 A2 B2|A2 G2 E2|G2 A2 G2|E2 D2 C2|D4|]`},{id:"abide-with-me",genre:"Hymns",abc:`X:1
T:Abide with Me (Eventide)
C:William Henry Monk (1861)
M:4/4
L:1/2
Q:1/2=50
K:D
"D"F F/E/|D A|B A|A G|F G|A B|"A"A G|"A"F2|
"D"F F/E/|D A|"Bm"A G/F/|"E"E2|"D"F G|A F|"A"E E|"D"D2|]`},{id:"rock-of-ages",genre:"Hymns",abc:`X:1
T:Rock of Ages (Toplady)
C:Thomas Hastings (1830)
M:3/4
L:1/8
Q:1/4=90
K:D
"D"F4 E2|D4 B,2|A,6|"A"C2 D2 E2|"D"F4 G2|F6|
"D"F4 E2|D4 B,2|A,6|"A"C2 D2 E2|"D"D4 F2|"A"E6|
"D"F4 E2|D4 B,2|A,6|"A"C2 D2 E2|"D"F4 E2|D6|]`},{id:"what-a-friend",genre:"Hymns",abc:`X:1
T:What a Friend We Have in Jesus (Converse)
C:Charles Converse (1868)
M:4/4
L:1/8
Q:1/4=90
K:D
"D"A3 B A2 F2|"G"D3 B, "D"A,4|"D"D3 E F2 A2|"A"E8|
"D"A3 B A2 F2|"G"D3 B, "D"A,4|"A"D3 E F2 E2|"D"D8|]`},{id:"holy-night",genre:"Holiday",abc:`X:1
T:O Holy Night (Cantique de Noël)
C:Adolphe Adam (1847)
M:12/8
L:1/8
Q:3/8=50
K:D
"D"F6 F3 A3|A2 G2 B2 G6|F3 A3 "A"E3 E2 E|"D"D6 z6|
"D"F6 F3 A3|A2 G2 B2 G6|F3 A3 "A"E3 F2 E|"D"D12|]`}],ta=[{id:"riff-power-e",genre:"Rock & Metal",abc:`X:1
T:Power Drive in E minor
C:Original riff (VAW)
M:4/4
L:1/8
Q:1/4=120
K:Em
|:"Em"E E G E A E B A|G E G A B2 A G|"C"E E G E A E B d|"D"e d B A "B7"B4:|
|:"Em"e2 B2 d2 B2|e B d B A G E2|"C"e2 B2 d2 B2|"B7"^d c B A "Em"B4:|`},{id:"riff-gallop",genre:"Rock & Metal",abc:`X:1
T:Gallop of the Iron Horse
C:Original riff (VAW)
M:4/4
L:1/16
Q:1/4=110
K:Em
|:"Em"E2EE E2EE G2GG E2EE|"D"F2FF F2FF A2AA F2FF|"C"G2GG G2GG B2BB G2GG|"B"^F2FF F2FF B4 z4:|
|:"Em"e2BB e2BB g2BB e2BB|"D"d2AA d2AA f2AA d2AA|"C"c2GG c2GG e2GG c2GG|"B"B2^dd f2dd b4 z4:|`},{id:"riff-blues-a",genre:"Rock & Metal",abc:`X:1
T:Twelve-Bar Boogie in A
C:Original riff (VAW)
M:4/4
L:1/8
Q:1/4=120
K:A
"A7"A,2 C2 E2 F2|^F2 F2 E2 C2|A,2 C2 E2 F2|^F2 F2 E2 C2|
"D7"D2 ^F2 A2 B2|c2 B2 A2 F2|"A7"A,2 C2 E2 F2|^F2 F2 E2 C2|
"E7"E2 ^G2 B2 c2|"D7"D2 ^F2 A2 B2|"A7"A2 =G2 E2 C2|"E7"E2 ^D2 =D2 B,2|"A7"A,8|]`},{id:"riff-pentatonic",genre:"Rock & Metal",abc:`X:1
T:Pentatonic Lightning
C:Original lick study (VAW)
M:4/4
L:1/16
Q:1/4=90
K:Am
|:"Am"ABcA BcdB cdec deg=e|"G"gedc dcAG "Am"A4 z4|
"F"cdec dege gaba "G"g4|"E"edcB cBAG "Am"A8:|`},{id:"riff-surf",genre:"Rock & Metal",abc:`X:1
T:Surf's Up Tremolo
C:Original riff (VAW)
M:4/4
L:1/16
Q:1/4=120
K:Dphr
"D"DDDD DDDD ^FFFF GGGG|AAAA AAAA GGGG ^FFFF|"Gm"GGGG GGGG ^FFFF _EEEE|"D"DDDD DDDD D4 z4|
"D"dddd dddd cccc _BBBB|AAAA AAAA GGGG ^FFFF|"Gm"GGGG ^FFFF _EEEE ^FFFF|"D"D8 z8|]`},{id:"riff-anthem",genre:"Rock & Metal",abc:`X:1
T:Stadium Anthem in D
C:Original melody (VAW)
M:4/4
L:1/8
Q:1/4=100
K:D
"D"A2 A2 B2 A2|d4 A4|"Bm"F2 F2 G2 F2|B4 F4|
"G"G2 G2 A2 B2|d2 c2 B2 A2|"A"E2 F2 G2 A2|c4 A4|
"D"a4 f4|e2 d2 c2 A2|"G"g4 e4|d2 c2 B2 G2|
"D"F2 A2 d2 f2|"A"e2 d2 c2 e2|"D"d8|z8|]`},{id:"riff-metal-shred",genre:"Rock & Metal",abc:`X:1
T:Harmonic Minor Shred
C:Original étude (VAW)
M:4/4
L:1/16
Q:1/4=80
K:Am
|:"Am"ABcd e^fga a^gfe dcBA|"E"^GABc defe dcB^G "Am"A4|
"Dm"defg abc'a gfed cBA^G|"E"Bc de ^fgab "Am"a4 z4:|`},{id:"riff-grunge",genre:"Rock & Metal",abc:`X:1
T:Drop-D Grind
C:Original riff (VAW)
M:4/4
L:1/8
Q:1/4=100
K:Dm
|:"Dm"D2 D F G2 ^G A|z A G F D2 C D|"F"F2 F A c2 ^c d|z d c A "C"G2 E C:|`},{id:"riff-ballad",genre:"Rock & Metal",abc:`X:1
T:Power Ballad in G
C:Original melody (VAW)
M:4/4
L:1/8
Q:1/4=70
K:G
"G"B4 A2 G2|"D"A6 F2|"Em"G4 F2 E2|"C"E6 z2|
"G"B4 A2 G2|"D"A2 B2 c2 d2|"C"e4 d2 c2|"D"d6 z2|
"Em"e4 d2 B2|"C"c4 B2 G2|"G"B4 A2 G2|"D"A6 B2|
"C"c4 B2 A2|"G"B4 A2 G2|"D"A2 G2 F2 A2|"G"G8|]`},{id:"riff-punk",genre:"Rock & Metal",abc:`X:1
T:Three-Chord Rebellion
C:Original riff (VAW)
M:4/4
L:1/8
Q:1/4=160
K:A
|:"A"A A A A A A A A|"D"d d d d d d d d|"E"e e e e e e e e|"A"A A c c e e a2:|
|:"D"f2 f2 e2 d2|"A"c2 c2 B2 A2|"D"f2 f2 e2 d2|"E"e2 ^d2 e4:|`},{id:"the-entertainer",genre:"Blues & Jazz",abc:`X:1
T:The Entertainer
C:Scott Joplin (1902)
M:2/4
L:1/16
Q:1/4=80
K:C
d^d|"C"e2c'2 e2c'2|e2c'4 c'd'|"C"^d'e'c'd' e'2bd'|"G"c'4 z2 d^d|
"C"e2c'2 e2c'2|e2c'4 z2|"F"a2g2 ^f2a2|"G"c'e'2d' c'a2d'|
"C"e2c'2 e2c'2|e2c'4 c'd'|"C"^d'e'c'd' e'2bd'|"G"c'4 z2 c'd'|
"C"e'c'd'e' e'c'd'c'|e'c'd'e' e'c'd'c'|"G"e'c'd'e' e'2bd'|"C"c'4 z4|]`},{id:"maple-leaf-rag",genre:"Blues & Jazz",abc:`X:1
T:Maple Leaf Rag (opening)
C:Scott Joplin (1899)
M:2/4
L:1/16
Q:1/4=70
K:Ab
"Ab"z _A,C_E _AE=G_e-|e2_A,CE_A=G_e-|"Eb"e_A,C_E AEge-|e8|
"Ab"z _A,C_E _AE=G_e-|e2_A,CE_A=G_e-|"Eb"e_B,=D_E =G_Be_b-|"Ab"b8|]`},{id:"tiger-rag",genre:"Blues & Jazz",abc:`X:1
T:Tiger Rag (trio)
C:Original Dixieland Jass Band (1917)
M:2/4
L:1/8
Q:1/4=120
K:Ab
"Ab"c2 B2|_A2 F2|E2 C2|_A,4|"Eb"B2 A2|G2 E2|B,2 E2|G4|
"Eb"B2 A2|G2 E2|"Bb"F2 G2|A4|"Eb"G2 F2|E2 D2|"Ab"C4|z4|]`},{id:"st-louis-blues",genre:"Blues & Jazz",abc:`X:1
T:St. Louis Blues
C:W.C. Handy (1914)
M:4/4
L:1/8
Q:1/4=90
K:G
"G"z2 B2 d2 B2|_B4 G4|"C"z2 c2 e2 c2|"G"_B4 G4|
"C"z2 c2 e2 c2|"G"_B2 G2 B2 G2|"D7"z2 A2 c2 A2|"G"G8|]`},{id:"take-me-out",genre:"Blues & Jazz",abc:`X:1
T:Take Me Out to the Ball Game
C:Albert Von Tilzer (1908)
M:3/4
L:1/4
Q:1/4=160
K:D
"D"D2 d|B A F|"A"E3|B,3|"D"D2 d|B A F|"A"A3-|A2 z|
"A"G F G|E F G|"D"A2 F|D2 z|"G"B2 B|B c d|"A"c3-|c2 z|
"D"D2 d|B A F|"A"E3|B,3|"D"D2 d|B A F|"A"A3-|A2 z|
"A"G F G|"D"E F G|"D"A2 B|c3|"D"d2 d|d c B|"A"A G F|"D"D3|]`},{id:"five-foot-two",genre:"Blues & Jazz",abc:`X:1
T:Five Foot Two, Eyes of Blue
C:Ray Henderson (1925)
M:4/4
L:1/8
Q:1/4=150
K:C
"C"E2 G2 c2 z2|"E7"B2 ^G2 E4|"A7"^C2 E2 A2 z2|G2 E2 ^C4|
"D7"D2 ^F2 A2 c2|B2 A2 ^F2 D2|"G7"G2 F2 E2 D2|"C"C8|]`},{id:"bye-bye-blackbird",genre:"Blues & Jazz",abc:`X:1
T:Bye Bye Blackbird
C:Ray Henderson (1926)
M:4/4
L:1/8
Q:1/4=120
K:F
"F"z2 A2 A2 A2|A4 c2 A2|"F"G4 F4|z8|
"F"z2 A2 A2 A2|"Cdim"_A4 c2 A2|"Gm7"G8|"C7"z8|]`},{id:"sweet-georgia-brown",genre:"Blues & Jazz",abc:`X:1
T:Sweet Georgia Brown
C:Ben Bernie, Maceo Pinkard (1925)
M:4/4
L:1/8
Q:1/4=150
K:F
"D7"z D E ^F A2 ^F E|D4 z4|z D E ^F A2 ^F E|D4 z4|
"G7"z D =F G B2 G F|D4 z4|z D F G B2 G F|D4 z4|
"C7"z C D E G2 E D|C4 z4|"F"A4 A2 G2|F8|]`},{id:"aint-we-got-fun",genre:"Blues & Jazz",abc:`X:1
T:Ain't We Got Fun
C:Richard Whiting (1921)
M:4/4
L:1/8
Q:1/4=140
K:G
"G"D2 D2 E2 D2|G4 D4|"D7"D2 D2 E2 D2|A4 F4|
"D7"F2 F2 G2 F2|A4 c4|"G"B2 A2 G2 E2|D8|]`},{id:"yes-we-have-no-bananas",genre:"Blues & Jazz",abc:`X:1
T:Yes! We Have No Bananas
C:Frank Silver & Irving Cohn (1923)
M:4/4
L:1/8
Q:1/4=150
K:C
"C"G4 A2 G2|E4 C4|"G7"D2 E2 F2 E2|D8|
"G7"F4 G2 F2|D4 B,4|"C"C2 D2 E2 G2|C8|]`},{id:"charleston",genre:"Blues & Jazz",abc:`X:1
T:Charleston
C:James P. Johnson (1923)
M:4/4
L:1/8
Q:1/4=160
K:F
"A7"z A3 A2 z A|z A3 ^G2 A2|"D7"z A3 A2 z A|z A3 ^G2 A2|
"G7"z G3 G2 z G|z G3 ^F2 G2|"C7"A2 G2 F2 E2|"F"F8|]`},{id:"singin-rain",genre:"Blues & Jazz",abc:`X:1
T:Singin' in the Rain
C:Nacio Herb Brown (1929)
M:4/4
L:1/8
Q:1/4=120
K:C
"C"E2 G2 c4-|c2 z2 z4|E2 G2 c4-|c2 z2 z4|
"Dm7"F2 A2 d4-|d2 c2 B2 A2|"G7"G8-|G4 z4|
"C"E2 G2 c4-|c2 z2 z4|E2 G2 c4-|c2 z2 z4|
"Dm7"F2 A2 d4-|d2 c2 "G7"B2 A2|"C"c8-|c4 z4|]`},{id:"aint-misbehavin",genre:"Blues & Jazz",abc:`X:1
T:Ain't Misbehavin'
C:Fats Waller (1929)
M:4/4
L:1/8
Q:1/4=100
K:Eb
"Eb"z2 G2 B2 G2|"Cm"F2 E2 G4|"Fm7"z2 F2 _A2 F2|"Bb7"E2 D2 F4|
"Eb"z2 G2 B2 G2|"Eb7"F2 E2 G2 B2|"Ab"c2 B2 G2 E2|"Eb"E8|]`},{id:"happy-days",genre:"Blues & Jazz",abc:`X:1
T:Happy Days Are Here Again
C:Milton Ager (1929)
M:4/4
L:1/8
Q:1/4=140
K:C
"C"G4 G4|G2 A2 G2 E2|"F"F4 A4|"C"G8|
"C"G4 G4|"Am"G2 A2 G2 E2|"Dm"F4 E2 D2|"G7"D8|
"G7"F4 F4|F2 G2 F2 D2|"C"E4 G4|"Am"c8|
"Dm"d4 d2 c2|"G7"B2 A2 G2 F2|"C"E4 D2 E2|"C"C8|]`},{id:"blue-skies",genre:"Blues & Jazz",abc:`X:1
T:Blue Skies
C:Irving Berlin (1926)
M:4/4
L:1/8
Q:1/4=130
K:Em
"Em"E2 B2 B4-|B2 A2 G2 E2|"Em/D#"^D2 A2 A4-|A2 G2 ^F2 D2|
"G"B,2 G2 G4-|G2 ^F2 E2 D2|"C"C2 E2 G2 E2|"B7"^F8|]`},{id:"puttin-on-the-ritz",genre:"Blues & Jazz",abc:`X:1
T:Puttin' On the Ritz
C:Irving Berlin (1929)
M:4/4
L:1/8
Q:1/4=130
K:Dm
"Dm"z D F A ^G3 G|z ^C E G ^F3 F|"Gm"z _B, D F E3 E|"A"z A, ^C E D4|
"Dm"z D F A ^G3 G|z ^C E G ^F3 F|"Gm"_B2 A2 G2 E2|"A"^C2 E2 "Dm"D4|]`},{id:"mack-the-knife",genre:"Blues & Jazz",abc:`X:1
T:Mack the Knife (Moritat)
C:Kurt Weill (1928)
M:4/4
L:1/8
Q:1/4=110
K:C
"C"z2 E2 F2 A2|G6 z2|"Dm"z2 D2 E2 G2|F6 z2|
"G7"z2 D2 E2 G2|F6 z2|"C"z2 C2 D2 E2|E6 z2|]`},{id:"rhapsody-in-blue",genre:"Blues & Jazz",abc:`X:1
T:Rhapsody in Blue (Andante theme)
C:George Gershwin (1924)
M:4/4
L:1/8
Q:1/4=60
K:E
"E"B2 B4 c2|e2 B6|"A"c2 c4 e2|"E"g2 f6|
"E"B2 B4 c2|e2 B6|"F#m"f2 e2 c2 B2|"B7"B8|]`},{id:"i-got-rhythm",genre:"Blues & Jazz",abc:`X:1
T:I Got Rhythm
C:George Gershwin (1930)
M:4/4
L:1/8
Q:1/4=150
K:Bb
"Bb"z B, C3 E F2|"Gm"z F E3 C B,2|"Cm"z B, C3 E F2|"F7"z G F4 z2|
"Bb"z B, C3 E F2|"Gm"z F E3 C B,2|"Cm"z B, C2 "F7"E2 C2|"Bb"B,6 z2|]`},{id:"georgia",genre:"Blues & Jazz",abc:`X:1
T:Georgia on My Mind
C:Hoagy Carmichael (1930)
M:4/4
L:1/8
Q:1/4=70
K:F
"F"z2 A,2 C4-|C2 D2 C4|"E7"z2 B,2 D4-|D2 E2 D4|
"Dm"z2 A,2 D2 F2|"Bbm"F2 _D2 F4|"F"A4 "D7"F4|"Gm7"G2 F2 "C7"E2 D2|]`},{id:"bill-bailey",genre:"Blues & Jazz",abc:`X:1
T:Bill Bailey, Won't You Please Come Home
C:Hughie Cannon (1902)
M:4/4
L:1/8
Q:1/4=140
K:F
"F"z2 C2 F2 A2|c4 A4|"F"z2 A2 G2 A2|"C7"G8|
"C7"z2 C2 E2 G2|B4 G4|"C7"z2 G2 F2 G2|"F"A8|]`}],sa=[{id:"tech-open-strings",genre:"Technique",abc:`X:1
T:Open String Warm-Up
C:Exercise
M:4/4
L:1/4
Q:1/4=80
K:C
G,4|G, G, G, G,|D4|D D D D|A4|A A A A|e4|e e e e|
e e A A|D D G, G,|G, D A e|e A D G,|]`},{id:"tech-d-major-scale",genre:"Technique",abc:`X:1
T:D Major Scale (1 octave)
C:Exercise
M:4/4
L:1/4
Q:1/4=80
K:D
D E F G|A B c d|d c B A|G F E D|
D/D/ E/E/ F/F/ G/G/|A/A/ B/B/ c/c/ d/d/|d/d/ c/c/ B/B/ A/A/|G/G/ F/F/ E/E/ D2|]`},{id:"tech-a-major-scale",genre:"Technique",abc:`X:1
T:A Major Scale (1 octave)
C:Exercise
M:4/4
L:1/4
Q:1/4=80
K:A
A B c d|e f g a|a g f e|d c B A|]`},{id:"tech-g-major-2oct",genre:"Technique",abc:`X:1
T:G Major Scale (2 octaves)
C:Exercise
M:4/4
L:1/8
Q:1/4=70
K:G
G,A,B,C DEFG|ABcd efga|g2 fe dcBA|GFED CB,A,G,|G,8|]`},{id:"tech-c-major-scale",genre:"Technique",abc:`X:1
T:C Major Scale (low 2s)
C:Exercise
M:4/4
L:1/4
Q:1/4=80
K:C
C D E F|G A B c|c B A G|F E D C|]`},{id:"tech-a-minor-melodic",genre:"Technique",abc:`X:1
T:A Melodic Minor Scale
C:Exercise
M:4/4
L:1/8
Q:1/4=70
K:Am
A,B,CD E^F^GA|Bcde ^f^ga2|a=g=fe dcBA|=G=FED CB,A,2|]`},{id:"tech-chromatic",genre:"Technique",abc:`X:1
T:Chromatic Scale on D & A Strings
C:Exercise
M:4/4
L:1/8
Q:1/4=70
K:C
D^D E F ^F G ^G A|^A B c ^c d ^d e2|e _e d _d c B _B A|_A G _G F E _E D2|]`},{id:"tech-arpeggios",genre:"Technique",abc:`X:1
T:Arpeggios in G, D and A
C:Exercise
M:3/4
L:1/8
Q:1/4=90
K:D
"G"G,B,D GBd|g6|dBG DB,G,|G,6|
"D"DFA dfa|d'6|afd AFD|D6|
"A"A,CE Ace|a6|ecA EC A,|A,6|]`},{id:"tech-wohlfahrt-1",genre:"Technique",abc:`X:1
T:Étude Op. 45 No. 1 (opening)
C:Franz Wohlfahrt (1850s)
M:4/4
L:1/8
Q:1/4=80
K:C
"C"CEGc CEGc|"G"B,DGB B,DGB|"C"CEGc CEGc|"G"DGBd DGBd|
"F"FAcf FAcf|"C"EGce EGce|"G"DGBd "G7"DFBd|"C"cGEC C4|]`},{id:"tech-string-crossing",genre:"Technique",abc:`X:1
T:String Crossing Study
C:Exercise
M:4/4
L:1/8
Q:1/4=80
K:D
"D"DADA DADA|FAFA FAFA|"G"GBGB GBGB|"D"FAFA DADA|
"A"EAEA EAEA|"D"FAFA "G"GBGB|"A"EAEA ^GBGB|"D"FADA D4|]`},{id:"tech-third-position",genre:"Technique",abc:`X:1
T:Third Position Shifting
C:Exercise
M:4/4
L:1/4
Q:1/4=70
K:D
d e f g|a g f e|d e f g|a2 a2|
a b c' d'|d' c' b a|g f e d|d4|]`},{id:"tech-e-string-high",genre:"Technique",abc:`X:1
T:High E-String Ladder
C:Exercise
M:4/4
L:1/8
Q:1/4=70
K:A
e f g a b c' d' e'|e' d' c' b a g f e|a b c' d' e' f' g' a'|a'8|]`},{id:"tech-rhythm-dots",genre:"Technique",abc:`X:1
T:Dotted Rhythm Drill
C:Exercise
M:4/4
L:1/8
Q:1/4=80
K:G
G>A B>c d>e f>g|g>f e>d c>B A>G|G>B d>B G>B d>B|g2 d2 B2 G2|]`},{id:"tech-triplets",genre:"Technique",abc:`X:1
T:Triplet Study
C:Exercise
M:4/4
L:1/8
Q:1/4=70
K:D
(3DEF (3GAB (3cde (3fga|(3agf (3edc (3BAG (3FED|(3DFA (3dAF (3DFA d2|(3AFD (3AFD A,4|]`},{id:"tech-double-dutch",genre:"Technique",abc:`X:1
T:Sixteenth-Note Detaché
C:Exercise
M:4/4
L:1/16
Q:1/4=70
K:A
AAAA BBBB cccc dddd|eeee dddd cccc BBBB|AcBd ceBd cAeA a4|]`}],na=[...Uo,...Jo,...Yo,...Zo,...ea,...ta,...sa].map(n=>({...n,source:"builtin"})),ia=["Beginner","Folk","World","Celtic","Old-Time","Bluegrass","Classical","Rock & Metal","Blues & Jazz","Hymns","Holiday","Technique"],Oi={C:0,D:2,E:4,F:5,G:7,A:9,B:11},xn=["F","C","G","D","A","E","B"],Sn=["B","E","A","D","G","C","F"],oa={C:0,G:1,D:2,A:3,E:4,B:5,"F#":6,"C#":7,F:-1,Bb:-2,Eb:-3,Ab:-4,Db:-5,Gb:-6,Cb:-7,"G#":8,"D#":9,"A#":10,"E#":11,"B#":12,Fb:-8},Ln={maj:0,ion:0,mix:-1,dor:-2,min:-3,aeo:-3,m:-3,phr:-4,loc:-5,lyd:1};function Is(n){const e=(n||"").trim(),t={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(/^(HP|Hp)\b/.test(e))return t.tonic="A",t.mode="mix",t.tonicPc=9,t.accidentals={F:1,C:1},t.label="A Mix",t;if(/^none\b/i.test(e)||e==="")return t;const s=e.match(/^([A-Ga-g])([#b]?)\s*([A-Za-z]*)\s*(.*)$/);if(!s)return t;const i=s[1].toUpperCase()+s[2],o=s[3].toLowerCase();let a="maj";if(o==="m")a="min";else if(o.length>=3){const f=o.slice(0,3);f in Ln&&(a=f==="aeo"?"min":f==="ion"?"maj":f)}const c=(oa[i]??0)+Ln[a],h={};if(c>0){for(let f=0;f<Math.min(c,7);f++)h[xn[f]]=1;for(let f=7;f<c;f++)h[xn[f-7]]=2}else if(c<0){for(let f=0;f<Math.min(-c,7);f++)h[Sn[f]]=-1;for(let f=7;f<-c;f++)h[Sn[f-7]]=-2}const l=s[4]||"",d=/(\^\^|\^|__|_|=)([A-Ga-g])/g;let u;for(;u=d.exec(l);){const f={"^^":2,"^":1,__:-2,_:-1,"=":0}[u[1]];h[u[2].toUpperCase()]=f}const p=(Oi[i[0]]+(i[1]==="#"?1:i[1]==="b"?-1:0)+12)%12,m={maj:"",min:"m",mix:" Mix",dor:" Dor",phr:" Phr",lyd:" Lyd",loc:" Loc"}[a];return t.tonic=i,t.mode=a,t.accidentals=h,t.tonicPc=p,t.label=i+m,t}function Ii(n){const e=(n||"").trim();if(e==="C")return{num:4,den:4,text:"4/4"};if(e==="C|")return{num:2,den:2,text:"2/2"};const t=e.match(/^(\d+)(?:\+\d+)*\s*\/\s*(\d+)/);if(t){const i=e.split("/")[0].split("+").map(Number).reduce((o,a)=>o+a,0);return{num:i,den:Number(t[2]),text:`${i}/${t[2]}`}}return null}function cn(n){const e=(n||"").trim().match(/^(\d+)\s*\/\s*(\d+)/);if(e)return Number(e[1])/Number(e[2]);const t=parseFloat(n);return isFinite(t)?t:null}function aa(n){const e=(n||"").replace(/"[^"]*"/g,"").trim(),t=e.match(/((?:\d+\/\d+\s*)+)=\s*(\d+)/);if(t){const i=t[1].trim().split(/\s+/).reduce((o,a)=>o+(cn(a)||0),0);return Number(t[2])*i*4}const s=e.match(/^(\d+)/);return s?Number(s[1]):null}const ra={reel:150,jig:165,"slip jig":165,hornpipe:130,polka:140,waltz:120,march:110,strathspey:100,slide:180,mazurka:120,barndance:130,"three-two":120,air:80,hymn:90};function ca(n){const e=n.replace(/\r\n?/g,`
`).split(`
`),t=[];let s=null;for(const i of e)/^X:/.test(i)?(s&&t.push(s.join(`
`)),s=[i]):s?s.push(i):/^[TKM]:/.test(i)&&(s=["X:1",i]);return s&&t.push(s.join(`
`)),t}function Rs(n){const e=n.replace(/\r\n?/g,`
`).split(`
`),t={title:"",titles:[],composer:"",origin:"",rhythm:""};let s={num:4,den:4,text:"4/4"},i=!1,o=null,a=null,r=Is("C"),c=!1;const h=[];for(const p of e){const m=p.replace(/(^|[^\\])%.*$/,"$1");if(c)h.push(m);else{const f=m.match(/^([A-Za-z]):\s?(.*)$/);if(!f){if(m.trim()==="")continue;c=!0,h.push(m);continue}const[,g,C]=f;switch(g){case"T":t.titles.push(C.trim());break;case"C":t.composer=t.composer||C.trim();break;case"O":t.origin=t.origin||C.trim();break;case"R":t.rhythm=C.trim().toLowerCase();break;case"M":{const M=Ii(C);M&&(s=M,i=!0);break}case"L":o=cn(C);break;case"Q":a=aa(C);break;case"K":r=Is(C),c=!0;break}}}if(t.title=t.titles[0]||"Untitled",!o){const p=s.num/s.den;o=i&&p<.75?1/16:1/8}a||(a=ra[t.rhythm]||120);const l={meter:s,unitLen:o,tempo:a,key:r},{bars:d}=la(h,l),u=da(d);return ha(t,l,u)}function la(n,e){let{unitLen:t,key:s}=e,i=e.meter;const o=[];let a=g(),r={},c=null,h=null,l="",d=null,u=!1,p=0,m=1,f=1;function g(){return{events:[],startRepeat:!1,endRepeat:!1,ending:null,part:"",doubleBar:!1,meter:null}}function C(b={}){(a.events.length>0||b.force)&&(a.ending=c,a.part=l,a.meter=i,o.push(a)),a=g(),r={}}function M(){for(let b=a.events.length-1;b>=0;b--)if(a.events[b].type!=="marker")return a.events[b];for(let b=o.length-1;b>=0;b--){const D=o[b].events;for(let y=D.length-1;y>=0;y--)if(D[y].type!=="marker")return D[y]}return null}function w(b,D){switch(b){case"K":s=Is(D);break;case"L":{const y=cn(D);y&&(t=y);break}case"M":{const y=Ii(D);y&&(i=y);break}case"P":l=D.trim();break}}for(const b of n){let D=b;const y=D.match(/^([A-Za-z]):\s?(.*)$/);if(y){const[,x,_]=y;if(x==="V"){const k=_.trim().split(/\s+/)[0];d===null&&(d=k),u=k!==d}else x==="w"||x==="W"||u||w(x,_);continue}if(u)continue;D=D.replace(/\\\s*$/,"");let E=0;const S=D.length;for(;E<S;){const x=D[E];if(x===" "||x==="	"||x==="y"||x==="`"){E++;continue}if(x==="["&&/[A-Za-z]/.test(D[E+1]||"")&&D[E+2]===":"){const G=D.indexOf("]",E);if(G>E){const $=D[E+1],T=D.slice(E+3,G);if($==="V"){const K=T.trim().split(/\s+/)[0];d===null&&(d=K),u=K!==d}else w($,T);if(E=G+1,u)break;continue}}if(x==='"'){const G=D.indexOf('"',E+1),$=G>E?D.slice(E+1,G):"";/^[A-G]/.test($)&&(h=$.split(/[\s(/]/)[0]),E=G>E?G+1:S;continue}if(x==="!"||x==="+"){const G=D.indexOf(x,E+1);E=G>E?G+1:E+1;continue}if(x==="{"){const G=D.indexOf("}",E);E=G>E?G+1:S;continue}if(".~HLMOPSTuvJR".includes(x)){E++;continue}if(x===")"){E++;continue}if(x==="("){const G=D.slice(E).match(/^\((\d)(?::(\d)?)?(?::(\d)?)?/);if(G){const $=Number(G[1]);let T=G[2]?Number(G[2]):null;const K=G[3]?Number(G[3]):$;if(!T){const Z=i.num%3===0&&i.num>3;T={2:3,3:2,4:3,6:2,8:3}[$]??(Z?3:2)}m=T/$,p=K,E+=G[0].length;continue}E++;continue}if(x==="|"||x===":"||x==="["&&(D[E+1]==="|"||/\d/.test(D[E+1]||""))){const G=D.slice(E).match(/^(:*)(\|\]|\[\||\|\||\||\[(?=\d))?(:*)(\[?\d+(?:[-,]\d+)*)?/);if(G&&G[0].length>0){const $=G[1],T=G[2]||"";let K=G[3],Z=G[4]||"";const U=$.length>0;!T&&$.length>=2&&(K=":");const ae=K.length>0,re=T==="||"||T==="|]"||T==="[|";if(T||U||ae){if(a.events.length===0){const ne=o[o.length-1];ne&&(U&&(ne.endRepeat=!0),re&&(ne.doubleBar=!0))}else U&&(a.endRepeat=!0),re&&(a.doubleBar=!0),C();(U||re)&&(c=null)}if(ae&&(a.startRepeat=!0,c=null),Z){Z=Z.replace("[","");const ne=[];for(const ge of Z.split(",")){const[N,z]=ge.split("-").map(Number);if(z)for(let H=N;H<=z;H++)ne.push(H);else ne.push(N)}c=ne}E+=G[0].length;continue}E++;continue}if(x===">"||x==="<"){let G=0;const $=x;for(;D[E]===$;)G++,E++;const T=1-Math.pow(.5,G),K=M();K&&($===">"?(K.dur*=1+T,f=1-T):(K.dur*=1-T,f=1+T));continue}if(x==="-"){const G=M();G&&G.type==="note"&&(G.tie=!0),E++;continue}if(x==="["){const G=D.indexOf("]",E);if(G>E){const $=D.slice(E+1,G);let T=null,K=null;const Z=/(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/g;let U;for(;U=Z.exec($);){const ne=Tn(U[1],U[2],U[3],s,r);K===null&&(K=Xt(U[4])),(T===null||ne>T)&&(T=ne)}E=G+1;const ae=D.slice(E).match(/^(\d*\/*\d*)/);let re=K??1;ae&&ae[1]&&(re=Xt(ae[1]),E+=ae[1].length),T!==null&&F({type:"note",midi:T},re);continue}E++;continue}const _=D.slice(E).match(/^(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/);if(_){const G=Tn(_[1],_[2],_[3],s,r);F({type:"note",midi:G},Xt(_[4])),E+=_[0].length;continue}const k=D.slice(E).match(/^([zx])(\d*\/*\d*)/);if(k){F({type:"rest"},Xt(k[2])),E+=k[0].length;continue}const L=D.slice(E).match(/^Z(\d*)/);if(L){const G=L[1]?Number(L[1]):1,$=i.num*(4/i.den);for(let T=0;T<G;T++)a.events.push({type:"rest",dur:$}),T<G-1&&C();E+=L[0].length;continue}E++}}C();function F(b,D){let y=D*t*4;p>0&&(y*=m,p--),f!==1&&(y*=f,f=1),b.dur=y,h&&(b.chord=h,h=null),a.events.push(b)}return{bars:o}}function Xt(n){if(!n)return 1;const e=n.match(/^(\d*)(\/*)(\d*)$/);if(!e)return 1;const t=e[1]?Number(e[1]):1;let s=1;return e[2].length>0&&(s=e[3]?Number(e[3]):Math.pow(2,e[2].length),e[3]&&e[2].length>1&&(s=Number(e[3])*Math.pow(2,e[2].length-1))),t/s}function Tn(n,e,t,s,i){const o=e.toUpperCase();let a=e===o?4:5;for(const h of t||"")h==="'"?a++:h===","&&a--;const r=o+a;let c;return n?(c={"^^":2,"^":1,__:-2,_:-1,"=":0}[n],i[r]=c):r in i?c=i[r]:c=s.accidentals[o]||0,(a+1)*12+Oi[o]+c}function da(n){const e=[];let t=0,s=1,i=-1,o=0,a=0,r=0;for(;a<n.length&&o++<1e4;){const l=n[a];if(l.startRepeat&&i!==a&&(t=a,s=1),i=-1,l.ending&&!l.ending.includes(s)){a++;continue}if(e.push({...l,pass:s,blockStart:t}),l.endRepeat){if(s<2){s++,a=t,i=t;continue}s=1,t=a+1}else l.doubleBar&&(t=a+1,s=1);a++}const c="ABCDEFGHIJKLMNOPQRSTUVWXYZ",h=new Map;for(const l of e){const d=l.part||l.blockStart;h.has(d)||h.set(d,l.part||c[r++%26]);const u=h.get(d),p=`${d}|${l.pass}`;l.section=l.pass>1?`${u} (repeat)`:u,l.sectionKey=p}return e}function ha(n,e,t){const s=[],i=[],o=[];let a=0;for(const c of t){const h=a;for(const d of c.events){if(d.chord&&i.push({start:a,symbol:d.chord}),d.type==="note"){const u=s[s.length-1];u&&u.tie&&u.midi===d.midi&&Math.abs(u.start+u.dur-a)<1e-6?(u.dur+=d.dur,u.tie=!!d.tie):s.push({midi:d.midi,start:a,dur:d.dur,tie:!!d.tie,bar:o.length})}a+=d.dur}const l=c.meter||e.meter;o.push({start:h,dur:a-h,section:c.section,sectionKey:c.sectionKey,meter:l})}for(const c of s)delete c.tie;const r=[];for(let c=0;c<o.length;c++){const h=o[c],l=r[r.length-1];l&&l.key===h.sectionKey?(l.end=h.start+h.dur,l.barEnd=c+1):r.push({key:h.sectionKey,name:h.section,start:h.start,end:h.start+h.dur,barStart:c,barEnd:c+1})}return{title:n.title,composer:n.composer,origin:n.origin,rhythm:n.rhythm,meter:e.meter,key:e.key,tempo:e.tempo,notes:s,bars:o,sections:r,chords:i,totalBeats:a}}const ye=5,ua=[.3,.45,.6,.75,.88,1],pa=17,ma=12,fa={1:1,2:1,3:2,4:2,5:3,6:3,7:4,8:4},qt=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];function ga(n){const e=["th","st","nd","rd"],t=n%100;return n+(e[(t-20)%10]||e[t]||e[0])}function Aa(n){return Ne[n].strings.map(t=>us(t.frequency))}function ba(n,e){if(n.length===0)return 0;const t=Math.min(...n.map(c=>c.midi)),s=Math.max(...n.map(c=>c.midi)),i=e[0],o=e[e.length-1]+12;let a=0,r=1/0;for(let c=-36;c<=36;c+=12){const h=t+c,l=s+c;let d=0;h<i&&(d+=(i-h)*10),l>o&&(d+=l-o),d+=Math.abs(c)*.01,d<r&&(r=d,a=c)}return a}function Da(n,e){var r;const t=e.length,s=n.map(c=>{const h=[];for(let l=0;l<t;l++){const d=c.midi-e[l],u=l===t-1?pa:ma;if(d>=0&&d<=u){let p=d<=6?0:d===7?1:4+d;p+=d*.01,h.push({s:l,off:d,cost:p})}}if(h.length===0){const l=c.midi<e[0]?0:t-1;h.push({s:l,off:Math.max(0,c.midi-e[l]),cost:50})}return h}),i=s.map(c=>c.map(()=>({cost:1/0,prev:-1})));(r=s[0])==null||r.forEach((c,h)=>{i[0][h].cost=c.cost});for(let c=1;c<s.length;c++)for(let h=0;h<s[c].length;h++){const l=s[c][h];for(let d=0;d<s[c-1].length;d++){const u=s[c-1][d];let p=Math.abs(l.s-u.s)*.25;u.off>7&&l.off>7?p+=Math.abs(l.off-u.off)*.1:u.off>7!=l.off>7&&l.off!==0&&(p+=.5);const m=i[c-1][d].cost+l.cost+p;m<i[c][h].cost&&(i[c][h]={cost:m,prev:d})}}const o=i.length-1;if(o<0)return;let a=i[o].reduce((c,h,l,d)=>h.cost<d[c].cost?l:c,0);for(let c=o;c>=0;c--){const h=s[c][a];n[c].string=h.s,n[c].offset=h.off,a=i[c][a].prev}}function Ea(n){let e=0;for(let t=0;t<n.length;t++){const s=n[t],i=s.offset;if(i===0){s.finger=0,s.base=e,s.position=qt[Math.min(e,qt.length-1)];continue}const o=i-e;if(o<1||o>8){let a=Math.max(0,i-7),r=-1;for(let c=Math.max(0,i-8);c<=i-1;c++){let h=0;for(let l=t;l<Math.min(n.length,t+8);l++){const d=n[l].offset;if(d===0)continue;const u=d-c;if(u>=1&&u<=8)h++;else break}h+=[0,2,4,5,7,9,10,12].includes(c)?.3:0,h-=c*.01,h>r&&(r=h,a=c)}e=a}s.base=e,s.finger=fa[i-e]??4,s.position=qt[Math.min(e,qt.length-1)]}}function Ba(n){return n.num%3===0&&n.num>3?4/n.den*3:4/n.den}function ya(n,e){return Math.abs(n-e)<.001}function gs(n,e){const t=n/e;return Math.abs(t-Math.round(t))<.001}function Ga(n){const e=[];for(const t of n.sections){const s=t.barEnd-t.barStart,i=s>8?Math.ceil(s/4):s>4?2:1,o=Math.ceil(s/i);for(let a=0;a<i;a++){const r=t.barStart+a*o,c=Math.min(t.barEnd,r+o);if(r>=c)continue;const h=n.bars[r],l=n.bars[c-1];e.push({name:i>1?`${t.name} · ${a+1}`:t.name,section:t.name,start:h.start,end:l.start+l.dur,barStart:r,barEnd:c})}}return e.length===0&&e.push({name:"A",section:"A",start:0,end:n.totalBeats,barStart:0,barEnd:n.bars.length}),e}function Ca(n,e,t){for(let s=0;s<e.length;s++){const i=e[s],o=[];if(n.forEach((r,c)=>{r.phrase===s&&o.push(c)}),o.length===0)continue;const a=o.map((r,c)=>{const h=n[r],l=t.bars[h.bar]||{start:0,meter:t.meter},d=l.meter||t.meter,u=Ba(d),p=h.start-l.start;let m=0;return ya(p,0)?m=4:gs(p,u*2)?m=3:gs(p,u)?m=2:gs(p,u/2)&&(m=1),h.dur>=u-.001&&(m+=1.5),c===0&&(m+=10),m-=c*1e-4,{i:r,w:m}});a.sort((r,c)=>c.w-r.w),a.forEach((r,c)=>{let h=ye;for(let l=0;l<=ye;l++)if(c<Math.ceil(o.length*ua[l])){h=l;break}n[r.i].minLevel=h}),i.noteCount=o.length}}function va(n){const e=n.notes;if(e.length===0)return{score:1,label:"Beginner"};const t=n.totalBeats*60/n.tempo,s=e.length/Math.max(1,t),i=Math.max(...e.map(p=>p.position||1)),o=Math.max(...e.map(p=>p.midi))-Math.min(...e.map(p=>p.midi));new Set([0,2,4,5,7,9,11].map(p=>(p+n.key.tonicPc)%12));const a=new Set,r={C:0,D:2,E:4,F:5,G:7,A:9,B:11};for(const[p,m]of Object.entries(r))a.add((m+(n.key.accidentals[p]||0)+12)%12);const c=e.filter(p=>!a.has(p.midi%12)).length/e.length,h=e.reduce((p,m,f)=>p+(f>0&&m.offset!==0&&e[f-1].offset!==0&&m.base!==e[f-1].base?1:0),0),l=Math.min(...e.map(p=>p.dur))*60/n.tempo;let d=1+Math.min(4,s*.75)+(i-1)*.7+c*5+Math.min(1.5,h/Math.max(1,e.length)*15)+(o>19?.8:o>12?.4:0)+(l<.15?1:l<.25?.5:0)+(Object.keys(n.key.accidentals).length>=4?.5:0);d=Math.max(1,Math.min(10,d));const u=d<=2.5?"Beginner":d<=4.5?"Easy":d<=6.5?"Intermediate":d<=8?"Advanced":"Expert";return{score:Math.round(d*10)/10,label:u}}function Fa(n,e){const t=Aa(e),s=ba(n.notes,t),i=n.notes.map(c=>({...c,midi:c.midi+s}));Da(i,t),Ea(i);const o=Ga(n);let a=0;for(const c of i){for(;a<o.length-1&&c.start>=o[a].end-1e-6;)a++;c.phrase=a}Ca(i,o,n);const r={title:n.title,tempo:n.tempo,meter:n.meter,key:n.key,totalBeats:n.totalBeats,bars:n.bars,chords:n.chords.map(c=>({...c})),transpose:s,tuningKey:e,openMidis:t,notes:i,phrases:o};return r.difficulty=va(r),r.maxPosition=Math.max(1,...i.map(c=>c.position||1)),r.range=i.length?{lo:Math.min(...i.map(c=>c.midi)),hi:Math.max(...i.map(c=>c.midi))}:{lo:0,hi:0},r}const ln="vaw.songplay.progress.v1",Ri="vaw.songplay.usersongs.v1",Pi="vaw.songplay.settings.v1";function dn(n,e){try{const t=localStorage.getItem(n);return t?JSON.parse(t):e}catch{return e}}function ps(n,e){try{localStorage.setItem(n,JSON.stringify(e))}catch{}}let zt=dn(ln,{});function Ps(n){return zt[n]||{plays:0,lastPlayed:0,phraseLevels:{},phraseMastered:{},mastery:0,bestScore:{},bestAccuracy:0,bestStreak:0,medal:{}}}function $n(n,e){zt[n]=e,ps(ln,zt)}function wa(n){delete zt[n],ps(ln,zt)}function hn(){return dn(Ri,[])}function Ki(n){ps(Ri,n)}function Ks(){const n={tolerance:35,latencyMs:80,guideVolume:.35,clickVolume:.5,backingVolume:.4,guide:!0,click:!0,backing:!0,showNoteNames:!0,tuningCheck:!0,masterMode:!0,...dn(Pi,{})};return n.guide=!0,n.click=!0,n.backing=!0,n.showNoteNames=!0,n}function As(n){ps(Pi,n)}const Hs=new Map;let _a=0;const is=new Map;function zn(){return[...na,...hn().map(n=>({...n,source:"user"}))]}function un(n){if(n.parsed)return n.parsed;let e=Hs.get(n.id);return e||(e=Rs(n.abc),Hs.set(n.id,e)),e}function Zt(n,e){const t=`${n.id}|${e}`;let s=is.get(t);return s||(s=Fa(un(n),e),is.set(t,s)),s}function ka(n,e){const t=un(n),s=Zt(n,e);return{title:t.title,composer:t.composer||t.origin||"",key:t.key.label,meter:t.meter.text,tempo:Math.round(t.tempo),notes:s.notes.length,duration:t.totalBeats*60/t.tempo,difficulty:s.difficulty,maxPosition:s.maxPosition,phrases:s.phrases.length,rhythm:t.rhythm}}function Ma(n){return n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)}function bs({title:n,abc:e,parsed:t,genre:s="My Songs",origin:i=""}){const o=hn(),r={id:`user-${Ma(n||"song")}-${Date.now().toString(36)}${(_a++).toString(36)}`,title:n,genre:s,origin:i};return e&&(r.abc=e),t&&(r.parsed=t),o.push(r),Ki(o),{...r,source:"user"}}function xa(n){Ki(hn().filter(e=>e.id!==n)),Hs.delete(n);for(const e of[...is.keys()])e.startsWith(n+"|")&&is.delete(e)}const js="https://thesession.org",Hi={reel:"4/4",jig:"6/8","slip jig":"9/8",hornpipe:"4/4",polka:"2/4",slide:"12/8",waltz:"3/4",barndance:"4/4",strathspey:"4/4","three-two":"3/2",mazurka:"3/4",march:"4/4"},Sa={reel:"1/4=140",jig:"3/8=110","slip jig":"3/8=110",hornpipe:"1/4=120",polka:"1/4=140",slide:"3/8=120",waltz:"1/4=120",barndance:"1/4=130",strathspey:"1/4=100","three-two":"1/2=80",mazurka:"1/4=120",march:"1/4=110"},La=Object.keys(Hi);async function ji(n){const e=await fetch(n,{headers:{Accept:"application/json"}});if(!e.ok)throw new Error(`The Session returned ${e.status}`);return e.json()}async function Ta(n,{type:e="",page:t=1}={}){const s=new URLSearchParams({format:"json",perpage:"50",page:String(t)});let i="/tunes/popular";n&&(i="/tunes/search",s.set("q",n)),e&&s.set("type",e);const o=await ji(`${js}${i}?${s}`);return{tunes:(o.tunes||[]).map(a=>({id:a.id,name:a.name,type:a.type,url:a.url})),page:o.page||1,pages:o.pages||1,total:o.total||0}}function $a(n){const e=(n||"").match(/^([A-G][b#]?)(major|minor|dorian|mixolydian|lydian|phrygian|locrian)?/i);if(!e)return"C";const t=(e[2]||"major").toLowerCase(),s={major:"",minor:"m",dorian:"dor",mixolydian:"mix",lydian:"lyd",phrygian:"phr",locrian:"loc"}[t];return e[1]+s}async function za(n){const e=await ji(`${js}/tunes/${encodeURIComponent(n)}?format=json`),t=(e.type||"").toLowerCase(),s=Hi[t]||"4/4",i=Sa[t]||"1/4=110",o=(e.settings||[]).map((a,r)=>{const c=String(a.abc||"").replace(/\\r\\n|\\n/g,`
`),h=[`X:${r+1}`,`T:${e.name}`,`R:${t}`,`M:${s}`,"L:1/8",`Q:${i}`,`O:The Session #${e.id} (setting ${r+1})`,`K:${$a(a.key)}`,c].join(`
`);return{settingId:a.id,key:a.key,abc:h}});return{id:e.id,name:e.name,type:t,url:e.url||`${js}/tunes/${e.id}`,settings:o}}function Ds(n,e){let t=0,s;do s=n.getUint8(e.i++),t=t<<7|s&127;while(s&128);return t}function Es(n,e,t){let s="";for(let i=0;i<t;i++)s+=String.fromCharCode(n.getUint8(e+i));return s}function Na(n){const e=new DataView(n);if(Es(e,0,4)!=="MThd")throw new Error("Not a MIDI file");const t=e.getUint32(4),s=e.getUint16(10),i=e.getUint16(12);if(i&32768)throw new Error("SMPTE-timed MIDI files are not supported");let o=8+t;const a=[],r={tempo:null,timeSig:null,keySig:null,title:""};for(let c=0;c<s&&o<e.byteLength;c++){const h=Es(e,o,4),l=e.getUint32(o+4),d=o+8,u=d+l;if(o=u,h!=="MTrk")continue;const p={i:d};let m=0,f=0;const g=new Map,C=[];let M="",w=null;const F=new Set;for(;p.i<u;){m+=Ds(e,p);let b=e.getUint8(p.i);if(b&128)f=b,p.i++;else if(!f)break;const D=f&240,y=f&15;if(f===255){const E=e.getUint8(p.i++),S=Ds(e,p);if(E===81&&r.tempo==null){const x=e.getUint8(p.i)<<16|e.getUint8(p.i+1)<<8|e.getUint8(p.i+2);r.tempo=6e7/x}else E===88&&!r.timeSig?r.timeSig={num:e.getUint8(p.i),den:Math.pow(2,e.getUint8(p.i+1))}:E===89&&!r.keySig?r.keySig={sf:e.getInt8(p.i),minor:e.getUint8(p.i+1)===1}:E===3&&(M=Es(e,p.i,S),c===0&&!r.title&&(r.title=M));p.i+=S,f=0;continue}if(f===240||f===247){const E=Ds(e,p);p.i+=E,f=0;continue}if(D===144||D===128){const E=e.getUint8(p.i++),S=e.getUint8(p.i++),x=y*128+E;if(D===144&&S>0)g.has(x)||g.set(x,{start:m,vel:S});else{const _=g.get(x);_&&(C.push({midi:E,start:_.start,end:m,ch:y,vel:_.vel}),g.delete(x))}F.add(y)}else if(D===160||D===176||D===224)p.i+=2;else if(D===192)w=e.getUint8(p.i++);else if(D===208)p.i+=1;else break}if(C.length>0){C.sort((D,y)=>D.start-y.start||y.midi-D.midi);const b=F.has(9)&&F.size===1;a.push({index:c,name:M||`Track ${c+1}`,notes:C,program:w,isDrums:b})}}return{division:i,tracks:a,meta:r}}const Oa=["Piano","Chromatic Perc.","Organ","Guitar","Bass","Strings","Ensemble","Brass","Reed","Pipe","Synth Lead","Synth Pad","Synth FX","Ethnic","Percussive","SFX"];function Ia(n){const e=n.tracks.filter(i=>!i.isDrums).map(i=>{const o=i.notes.reduce((r,c)=>r+c.midi,0)/i.notes.length,a=i.program!=null?Oa[Math.floor(i.program/8)]:"";return{index:i.index,name:i.name,family:a,count:i.notes.length,avgPitch:o}});let t=null,s=-1/0;for(const i of e){let o=Math.log(i.count+1)*2-Math.abs(i.avgPitch-72)*.15;/lead|melody|vocal|voice|violin|fiddle|solo/i.test(i.name)&&(o+=4),["Synth Lead","Strings","Reed","Pipe","Brass"].includes(i.family)&&(o+=1.5),i.family==="Bass"&&(o-=4),o>s&&(s=o,t=i.index)}return{tracks:e,suggested:t}}function Ra(n,e,t){const s=n.tracks.find(_=>_.index===e);if(!s)throw new Error("Track not found");const i=n.division,o=i/8,a=[];for(const _ of s.notes){if(_.end-_.start<o)continue;const k=a[a.length-1];if(k&&Math.abs(k.start-_.start)<i/16){_.midi>k.midi&&Object.assign(k,_);continue}a.push({..._})}for(let _=0;_<a.length-1;_++)a[_].end>a[_+1].start&&(a[_].end=a[_+1].start);const r=i/4,c=_=>Math.round(_/r)*r,h=[];for(const _ of a){const k=c(_.start),L=Math.max(k+r,c(_.end)),G=h[h.length-1];G&&G.startTick===k||(G&&G.endTick>k&&(G.endTick=k),h.push({midi:_.midi,startTick:k,endTick:L}))}const l=n.meta.timeSig||{num:4,den:4},d=i*l.num*(4/l.den),p=(h.length?Math.floor(h[0].startTick/d):0)*d,m=h.map((_,k)=>({midi:_.midi,start:(_.startTick-p)/i,dur:Math.max(.0625,(_.endTick-_.startTick)/i),i:k})),f=m.length?Math.ceil((m[m.length-1].start+m[m.length-1].dur)/(d/i))*(d/i):d/i,g=d/i,C={num:l.num,den:l.den,text:`${l.num}/${l.den}`},M=[],w=[],F=Math.round(f/g);for(let _=0;_<F;_++){const L=`Part ${Math.floor(_/8)+1}`;M.push({start:_*g,dur:g,section:L,sectionKey:L,meter:C})}for(let _=0;_*8<F;_++){const k=_*8,L=Math.min(F,k+8);w.push({key:`Part ${_+1}`,name:`Part ${_+1}`,start:k*g,end:L*g,barStart:k,barEnd:L})}for(const _ of m)_.bar=Math.min(F-1,Math.floor(_.start/g+1e-6));const b=n.meta.keySig,D=["Cb","Gb","Db","Ab","Eb","Bb","F","C","G","D","A","E","B","F#","C#"],y={C:0,"C#":1,Db:1,D:2,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,Ab:8,A:9,Bb:10,B:11,Cb:11},E=["F","C","G","D","A","E","B"],S=["B","E","A","D","G","C","F"];let x={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(b){const _=D[b.sf+7]||"C",k={};b.sf>0&&E.slice(0,b.sf).forEach($=>{k[$]=1}),b.sf<0&&S.slice(0,-b.sf).forEach($=>{k[$]=-1});const L=b.minor?(y[_]+9)%12:y[_],G=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];x={tonic:G[L],mode:b.minor?"min":"maj",accidentals:k,tonicPc:L,label:G[L]+(b.minor?"m":"")}}return{title:t||n.meta.title||s.name||"Imported MIDI",composer:"",origin:"Imported MIDI",rhythm:"",meter:C,key:x,tempo:Math.round(n.meta.tempo||120),notes:m,bars:M,sections:w,chords:[],totalBeats:f}}function v(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function Nn(n){const e=Math.floor(n/60),t=Math.round(n%60);return`${e}:${String(t).padStart(2,"0")}`}const Pa=["Beginner","Easy","Intermediate","Advanced","Expert"];class Ka{constructor(e){this.container=e,this.onPlay=null,this.tuningKey=$t,this._view="library",this._query="",this._genre="All",this._difficulty="All",this._sort="recommended",this._selected=null,this._metaCache=new Map,this._build(),this.refresh()}setTuning(e){!Ne[e]||e===this.tuningKey||(this.tuningKey=e,this._metaCache.clear(),this.tuningDropdown&&(this.tuningDropdown.value=e),this.refresh())}_meta(e){const t=`${e.id}|${this.tuningKey}`;let s=this._metaCache.get(t);if(!s){try{s=ka(e,this.tuningKey)}catch(i){console.warn("Bad song",e.id,i),s=null}this._metaCache.set(t,s)}return s}_build(){const e=v("div","sb-root");this.root=e;const t=v("div","sb-top"),s=v("div","sb-brand");s.append(v("div","sb-brand-title","Song Play")),t.appendChild(s);const i=v("div","sb-tabs");this._tabBtns={};for(const[h,l]of[["library","Library"],["mine","My Songs"],["online","Find Online"],["import","Import"]]){const d=v("button","sb-tab",l);d.addEventListener("click",()=>this.showView(h)),i.appendChild(d),this._tabBtns[h]=d}t.appendChild(i);const o=v("div","sb-tuning");o.append(v("span","sb-label","Instrument"));const a=v("div","sb-dd");this.tuningDropdown=new he(a,{placeholder:"Tuning"});const r={};for(const[h,l]of Object.entries(Ne))(r[l.family]=r[l.family]||[]).push({value:h,label:l.label});this.tuningDropdown.setGroupedItems(Object.entries(r).map(([h,l])=>({label:h,items:l}))),this.tuningDropdown.value=this.tuningKey,this.tuningDropdown.onChange=h=>this.setTuning(h),o.appendChild(a),t.appendChild(o),e.appendChild(t),this.inputSlot=v("div","sb-input-slot"),e.appendChild(this.inputSlot);const c=v("div","sb-body");this.listPane=v("div","sb-list-pane"),this.detailPane=v("div","sb-detail-pane"),c.append(this.listPane,this.detailPane),e.appendChild(c),this.container.appendChild(e)}showView(e){var t,s;this._view=e,this._query="",this._selected=null,this._onlineAutoRun=!0,this._onlineQuery="",this._onlineType="",this.root.classList.remove("detail-open"),this.refresh(),(s=(t=this.root).scrollIntoView)==null||s.call(t,{block:"start"})}refresh(){for(const[e,t]of Object.entries(this._tabBtns))t.classList.toggle("active",e===this._view);this.listPane.replaceChildren(),this._view==="library"||this._view==="mine"?this._renderList():this._view==="online"?this._renderOnline():this._renderImport(),this._renderDetail()}_renderList(){const e=this.listPane,t=this._view==="mine",s=v("div","sb-filters"),i=v("input","sb-search");i.type="search",i.placeholder=t?"Search my songs…":"Search songs, composers, origins…",i.value=this._query,i.addEventListener("input",()=>{this._query=i.value,this._renderCards(l,t)}),s.appendChild(i);const o=v("div","sb-filter-row"),a=v("div","sb-dd sb-dd--small"),r=new he(a,{placeholder:"Difficulty"});r.setItems([{value:"All",label:"All levels"},...Pa.map(d=>({value:d,label:d}))]),r.value=this._difficulty,r.onChange=d=>{this._difficulty=d,this._renderCards(l,t)};const c=v("div","sb-dd sb-dd--small"),h=new he(c,{placeholder:"Sort"});if(h.setItems([{value:"recommended",label:"Recommended"},{value:"title",label:"Title A–Z"},{value:"easy",label:"Easiest first"},{value:"hard",label:"Hardest first"},{value:"mastery",label:"Mastery"},{value:"recent",label:"Recently played"},{value:"short",label:"Shortest"}]),h.value=this._sort,h.onChange=d=>{this._sort=d,this._renderCards(l,t)},o.append(a,c),s.appendChild(o),!t){const d=v("div","sb-chips");for(const u of["All",...ia]){const p=v("button","sb-chip",u);p.classList.toggle("active",this._genre===u),p.addEventListener("click",()=>{this._genre=u,d.querySelectorAll(".sb-chip").forEach(m=>m.classList.toggle("active",m===p)),this._renderCards(l,t)}),d.appendChild(p)}s.appendChild(d)}e.appendChild(s),this._countEl=v("div","sb-count"),e.appendChild(this._countEl);const l=v("div","sb-cards");e.appendChild(l),this._renderCards(l,t)}_filteredSongs(e){const t=this._query.trim().toLowerCase();let s=zn().filter(a=>e?a.source==="user":a.source==="builtin");const i=[];for(const a of s){const r=this._meta(a);if(r&&!(!e&&this._genre!=="All"&&a.genre!==this._genre)&&!(this._difficulty!=="All"&&r.difficulty.label!==this._difficulty)){if(t){const c=`${r.title} ${r.composer} ${a.genre} ${r.key} ${r.rhythm}`.toLowerCase();if(!t.split(/\s+/).every(h=>c.includes(h)))continue}i.push({song:a,meta:r,progress:Ps(a.id)})}}const o={recommended:(a,r)=>(r.progress.lastPlayed?1:0)-(a.progress.lastPlayed?1:0)||a.meta.difficulty.score-r.meta.difficulty.score,title:(a,r)=>a.meta.title.localeCompare(r.meta.title),easy:(a,r)=>a.meta.difficulty.score-r.meta.difficulty.score,hard:(a,r)=>r.meta.difficulty.score-a.meta.difficulty.score,mastery:(a,r)=>(r.progress.mastery||0)-(a.progress.mastery||0),recent:(a,r)=>(r.progress.lastPlayed||0)-(a.progress.lastPlayed||0),short:(a,r)=>a.meta.duration-r.meta.duration}[this._sort];return i.sort(o),i}_renderCards(e,t){var o;e.replaceChildren();const s=this._filteredSongs(t);if(this._countEl.textContent=`${s.length} song${s.length===1?"":"s"}`,s.length===0){e.appendChild(v("div","sb-empty",t?'No songs yet. Use "Find Online" or "Import" to add tunes, or load a MIDI file of any song you own.':"No songs match these filters."));return}const i=document.createDocumentFragment();for(const{song:a,meta:r,progress:c}of s){const h=v("button","sb-card");((o=this._selected)==null?void 0:o.id)===a.id&&h.classList.add("selected"),h.addEventListener("click",()=>{this._selected=a,e.querySelectorAll(".sb-card").forEach(M=>M.classList.toggle("selected",M===h)),this._renderDetail(),this.root.classList.add("detail-open")});const l=v("div","sb-ring"),d=Math.min(110,c.mastery||0);l.style.setProperty("--pct",String(Math.min(100,d))),l.appendChild(v("span",null,`${d}%`)),d>=100&&l.classList.add("mastered");const u=v("div","sb-card-info");u.append(v("div","sb-card-title",r.title)),u.append(v("div","sb-card-sub",r.composer||a.genre));const p=v("div","sb-card-tags");p.append(v("span","sb-pill sb-pill--genre",a.genre)),p.append(v("span","sb-pill",`${r.key} · ${r.meter}`)),p.append(v("span","sb-pill",Nn(r.duration))),u.appendChild(p);const m=v("div","sb-diff"),f=v("div","sb-diff-bars"),g=Math.ceil(r.difficulty.score/2);for(let M=1;M<=5;M++)f.appendChild(v("span",M<=g?"on":""));m.append(f,v("div","sb-diff-label",r.difficulty.label));const C=Object.values(c.medal||{});if(C.length){const M=["platinum","gold","silver","bronze"].find(w=>C.includes(w));m.appendChild(v("div",`sb-medal-dot sb-medal-dot--${M}`,"●"))}h.append(l,u,m),i.appendChild(h)}e.appendChild(i)}_renderDetail(){var N,z,H,q;const e=this.detailPane;e.replaceChildren();const t=this._selected;if(!t){const O=v("div","sb-detail-empty");O.append(v("div","sb-detail-empty-title","Choose a song")),e.appendChild(O);return}let s,i;try{s=Zt(t,this.tuningKey),i=this._meta(t)}catch(O){e.appendChild(v("div","sb-error",`This song could not be loaded: ${O.message}`));return}const o=Ps(t.id),a=v("button","sb-detail-close","←  Songs");a.addEventListener("click",()=>this.root.classList.remove("detail-open")),e.appendChild(a),e.append(v("h2","sb-detail-title",i.title)),e.append(v("div","sb-detail-sub",[i.composer,t.genre].filter(Boolean).join(" · ")));const r=v("div","sb-stats"),c=(O,W)=>{const V=v("div","sb-stat");V.append(v("div","sb-stat-v",W),v("div","sb-stat-l",O)),r.appendChild(V)};c("Difficulty",`${i.difficulty.score}/10`),c("Notes",String(i.notes)),c("Length",Nn(i.duration)),c("Tempo (bpm)",String(i.tempo)),c("Key",i.key),c("Positions",i.maxPosition>1?`1st–${i.maxPosition}${["","st","nd","rd"][i.maxPosition]||"th"}`:"1st"),e.appendChild(r),s.transpose&&e.appendChild(v("div","sb-note",`Transposed ${s.transpose>0?"up":"down"} ${Math.abs(s.transpose/12)} octave${Math.abs(s.transpose)>12?"s":""} to fit ${Ne[this.tuningKey].label}.`));const h=v("div","sb-progress"),l=v("div","sb-mastery");l.append(v("div","sb-mastery-label","Mastery"));const d=v("div","sb-mastery-bar"),u=v("div","sb-mastery-fill");u.style.width=`${Math.min(100,o.mastery||0)/1.1}%`,(o.mastery||0)>100&&u.classList.add("over"),d.appendChild(u),l.append(d,v("div","sb-mastery-val",`${o.mastery||0}%`)),h.appendChild(l);const p=v("div","sb-levels");for(const O of s.phrases){const W=O.name.replace(" (repeat)",""),V=((N=o.phraseLevels)==null?void 0:N[W])??0,ce=(z=o.phraseMastered)==null?void 0:z[W],xe=v("div","sb-level");xe.title=`${O.name}: level ${V}/${ye}${ce?" (mastered)":""}`;const P=v("div","sb-level-fill");P.style.height=`${20+V/ye*80}%`,ce&&P.classList.add("mastered"),xe.appendChild(P),p.appendChild(xe)}h.appendChild(p);const m=v("div","sb-best"),f=o.bestScore||{},g=["easy","medium","hard","master"].filter(O=>f[O]).map(O=>{var W;return`${O[0].toUpperCase()+O.slice(1)} ${f[O].toLocaleString()}${(W=o.medal)!=null&&W[O]?` (${o.medal[O]})`:""}`}).join(" · ");m.textContent=`Plays: ${o.plays||0} · Best accuracy: ${o.bestAccuracy||0}% · Best streak: ${o.bestStreak||0}${g?` · ${g}`:""}`,h.appendChild(m),e.appendChild(h);const C=v("div","sb-modes"),M=v("div","sb-mode");M.append(v("div","sb-mode-title","Learn a Song"));const w=v("button","sb-btn sb-btn-primary","Play");w.addEventListener("click",()=>{var O;return(O=this.onPlay)==null?void 0:O.call(this,t,s,{mode:"learn"})}),M.appendChild(w),C.appendChild(M);const F=v("div","sb-mode");F.append(v("div","sb-mode-title","Score Attack"));const b=v("div","sb-btn-row");for(const[O,W]of[["easy","Easy"],["medium","Medium"],["hard","Hard"],["master","Master"]]){const V=v("button","sb-btn",W);O==="master"&&!(((H=o.medal)==null?void 0:H.hard)==="gold"||((q=o.medal)==null?void 0:q.hard)==="platinum")&&(V.title="Tip: earn Gold on Hard first. Master hides the notes as they approach."),V.addEventListener("click",()=>{var ce;return(ce=this.onPlay)==null?void 0:ce.call(this,t,s,{mode:"score",difficulty:O})}),b.appendChild(V)}F.appendChild(b),C.appendChild(F);const D=v("div","sb-mode");D.append(v("div","sb-mode-title","Riff Repeater"));const y=v("div","sb-riff-grid"),E=s.phrases.map((O,W)=>({value:String(W),label:`${W+1}. ${O.name}`})),S=v("div","sb-dd sb-dd--small"),x=new he(S,{placeholder:"From"});x.setItems(E),x.value="0";const _=v("div","sb-dd sb-dd--small"),k=new he(_,{placeholder:"To"});k.setItems(E),k.value=String(Math.min(s.phrases.length-1,1));const L=v("div","sb-dd sb-dd--small"),G=new he(L,{placeholder:"Level"});G.setItems([{value:"dynamic",label:"Dynamic"},...Array.from({length:ye+1},(O,W)=>({value:String(W),label:W===ye?`Level ${W} (all notes)`:`Level ${W}`}))]),G.value=String(ye);const $=(O,W)=>{const V=v("label","sb-field");return V.append(v("span","sb-label",O),W),V};y.append($("From",S),$("To",_),$("Level",L));const T=v("label","sb-field sb-field--wide");T.append(v("span","sb-label","Speed"));const K=v("input");K.type="range",K.min="25",K.max="125",K.step="5",K.value="70";const Z=v("span","sb-speed-val","70%");K.addEventListener("input",()=>{Z.textContent=`${K.value}%`}),T.append(K,Z),y.appendChild(T);const U=v("label","sb-check"),ae=v("input");ae.type="checkbox",ae.checked=!0,U.append(ae,v("span",null,"Speed Trainer")),y.appendChild(U),D.appendChild(y);const re=v("button","sb-btn sb-btn-primary","Start loop");re.addEventListener("click",()=>{var ce;let O=Number(x.value||0),W=Number(k.value||0);W<O&&([O,W]=[W,O]);const V=G.value==="dynamic"?"dynamic":Number(G.value);(ce=this.onPlay)==null||ce.call(this,t,s,{mode:"riff",riff:{from:O,to:W,level:V,speed:Number(K.value),trainer:ae.checked}})}),D.appendChild(re),C.appendChild(D),e.appendChild(C);const ne=v("div","sb-detail-foot"),ge=v("button","sb-link","Reset progress");if(ge.addEventListener("click",()=>{confirm(`Reset all progress for "${i.title}"?`)&&(wa(t.id),this.refresh())}),ne.appendChild(ge),t.source==="user"){const O=v("button","sb-link sb-link--danger","Remove from My Songs");O.addEventListener("click",()=>{confirm(`Remove "${i.title}"?`)&&(xa(t.id),this._selected=null,this.refresh())}),ne.appendChild(O)}if(t.abc){const O=v("button","sb-link","View ABC");O.addEventListener("click",()=>{const W=v("pre","sb-abc",t.abc);O.replaceWith(W)}),ne.appendChild(O)}e.appendChild(ne)}openRiff(e,t,s){var o;const i=Zt(e,this.tuningKey);(o=this.onPlay)==null||o.call(this,e,i,{mode:"riff",riff:{from:t,to:s,level:ye,speed:70,trainer:!0}})}_renderOnline(){const e=this.listPane,t=v("div","sb-online");t.append(v("div","sb-online-title","Search The Session")),t.append(v("p","sb-muted","Tens of thousands of traditional Irish, Scottish and other folk tunes, transcribed by the community at thesession.org. Search by name, or leave the box empty to browse the most popular tunes."));const s=v("div","sb-online-row"),i=v("input","sb-search");i.type="search",i.placeholder="e.g. Drowsy Maggie, Kesh, Butterfly…",i.value=this._onlineQuery||"";const o=v("div","sb-dd sb-dd--small"),a=new he(o,{placeholder:"Any type"});a.setItems([{value:"",label:"Any type"},...La.map(d=>({value:d,label:d[0].toUpperCase()+d.slice(1)}))]),a.value=this._onlineType||"";const r=v("button","sb-btn sb-btn-primary","Search");s.append(i,o,r),t.appendChild(s);const c=v("div","sb-online-results");t.appendChild(c);const h=v("div","sb-credit");h.innerHTML='Contains information from <a href="https://thesession.org" target="_blank" rel="noopener">The Session</a>, made available under the <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">Open Database License (ODbL)</a>.',t.appendChild(h),e.appendChild(t);const l=async(d=1)=>{this._onlineQuery=i.value.trim(),this._onlineType=a.value,c.replaceChildren(v("div","sb-muted","Searching…"));try{const u=await Ta(this._onlineQuery,{type:this._onlineType,page:d});c.replaceChildren(),c.appendChild(v("div","sb-count",`${u.total.toLocaleString()} tunes · page ${u.page} of ${u.pages}`));for(const m of u.tunes){const f=v("div","sb-online-item");f.append(v("div","sb-online-name",m.name),v("span","sb-pill",m.type));const g=v("button","sb-btn","Open");g.addEventListener("click",()=>this._openSessionTune(m.id,f)),f.appendChild(g),c.appendChild(f)}const p=v("div","sb-btn-row");if(u.page>1){const m=v("button","sb-btn","← Prev");m.addEventListener("click",()=>l(u.page-1)),p.appendChild(m)}if(u.page<u.pages){const m=v("button","sb-btn","Next →");m.addEventListener("click",()=>l(u.page+1)),p.appendChild(m)}c.appendChild(p)}catch(u){c.replaceChildren(v("div","sb-error",`Could not reach The Session (${u.message}). Check your internet connection.`))}};r.addEventListener("click",()=>l(1)),i.addEventListener("keydown",d=>{d.key==="Enter"&&l(1)}),this._onlineAutoRun!==!1&&(this._onlineAutoRun=!1,l(1))}async _openSessionTune(e,t){const s=v("div","sb-online-settings");s.textContent="Loading…",t.after(s);try{const i=await za(e);s.replaceChildren(),s.appendChild(v("div","sb-muted",`${i.settings.length} setting${i.settings.length===1?"":"s"}. Each one is a different transcription:`)),i.settings.slice(0,12).forEach((a,r)=>{const c=v("div","sb-online-setting");let h="";try{const d=Rs(a.abc),u=Zt({id:`session-${e}-${a.settingId}`,abc:a.abc},this.tuningKey);h=`${d.key.label} · ${u.notes.length} notes · ${u.difficulty.label}`}catch{h="unparseable"}c.append(v("span",null,`Setting ${r+1}`),v("span","sb-muted",h));const l=v("button","sb-btn sb-btn-primary","Add to My Songs");l.addEventListener("click",()=>{const d=bs({title:i.name,abc:a.abc,origin:`The Session #${i.id}`});this._selected=d,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),c.appendChild(l),s.appendChild(c)});const o=v("a","sb-link","View on thesession.org ↗");o.href=i.url,o.target="_blank",o.rel="noopener",s.appendChild(o)}catch(i){s.textContent=`Failed to load tune: ${i.message}`}}_renderImport(){const e=this.listPane,t=v("div","sb-import");t.append(v("div","sb-online-title","Import songs")),t.append(v("p","sb-muted","Bring your own music. Load a MIDI file (any song you own: rock, pop, film, games…) and pick the melody track. Or paste or load ABC notation from sites like abcnotation.com. Imported songs stay in this browser under My Songs."));const s=v("div","sb-file-row"),i=v("input");i.type="file",i.accept=".mid,.midi,.abc,.txt,audio/midi,audio/x-midi",i.id="sb-file-input";const o=v("label","sb-btn sb-btn-primary","Choose MIDI / ABC file…");o.htmlFor="sb-file-input",s.append(o,i),t.appendChild(s);const a=v("div","sb-import-out");t.appendChild(a),i.addEventListener("change",async()=>{var d;const l=(d=i.files)==null?void 0:d[0];if(l){a.replaceChildren();try{if(/\.(mid|midi)$/i.test(l.name)){const u=await l.arrayBuffer(),p=Na(u),{tracks:m,suggested:f}=Ia(p);if(m.length===0)throw new Error("No melodic tracks found");a.appendChild(v("div","sb-muted","Pick the track to play (the likely melody is highlighted):"));const g=l.name.replace(/\.(mid|midi)$/i,"");for(const C of m){const M=v("div","sb-online-setting");C.index===f&&M.classList.add("suggested"),M.append(v("span",null,C.name),v("span","sb-muted",`${C.family||"Instrument"} · ${C.count} notes`));const w=v("button","sb-btn sb-btn-primary","Add");w.addEventListener("click",()=>{const F=Ra(p,C.index,`${g}${m.length>1?` (${C.name})`:""}`),b=bs({title:F.title,parsed:F,origin:"MIDI import"});this._selected=b,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),M.appendChild(w),a.appendChild(M)}}else{const u=await l.text();this._importAbcText(u,a)}}catch(u){a.appendChild(v("div","sb-error",`Import failed: ${u.message}`))}i.value=""}}),t.appendChild(v("div","sb-label sb-label--block","Paste ABC notation"));const r=v("textarea","sb-abc-input");r.placeholder=`X:1
T:My Tune
M:4/4
L:1/8
Q:1/4=100
K:D
|:DEFG A2 FA|...`,r.rows=9,t.appendChild(r);const c=v("div","sb-import-out"),h=v("button","sb-btn sb-btn-primary","Add tune(s)");h.addEventListener("click",()=>this._importAbcText(r.value,c)),t.append(h,c),e.appendChild(t)}_importAbcText(e,t){t.replaceChildren();const s=ca(e);if(s.length===0){t.appendChild(v("div","sb-error","No ABC tunes found. A tune needs at least a K: (key) line."));return}let i=0,o=null;for(const a of s)try{const r=Rs(a);if(r.notes.length<2)throw new Error("no notes");o=bs({title:r.title,abc:a,origin:"ABC import"}),i++}catch(r){t.appendChild(v("div","sb-error",`Skipped a tune: ${r.message}`))}i&&(t.appendChild(v("div","sb-ok",`Added ${i} tune${i===1?"":"s"} to My Songs.`)),this._selected=o,this._view="mine",this.refresh(),this.root.classList.add("detail-open"))}findSong(e){return zn().find(t=>t.id===e)||null}updateProgress(){this._view==="library"||this._view==="mine"?this.refresh():this._renderDetail()}static parsedFor(e){return un(e)}}const Ha=[[/^(maj7|M7)/,[0,4,7,11]],[/^(m7|min7|-7)/,[0,3,7,10]],[/^(dim|°)/,[0,3,6]],[/^(aug|\+)/,[0,4,8]],[/^(sus4|sus)/,[0,5,7]],[/^sus2/,[0,2,7]],[/^(m|min|-)/,[0,3,7]],[/^7/,[0,4,7,10]],[/^6/,[0,4,7,9]],[/^/,[0,4,7]]],ja={C:0,D:2,E:4,F:5,G:7,A:9,B:11};function Qa(n){const e=(n||"").match(/^([A-G])([#b]?)(.*)$/);if(!e)return null;const t=(ja[e[1]]+(e[2]==="#"?1:e[2]==="b"?-1:0)+12)%12,s=e[3];for(const[i,o]of Ha)if(i.test(s))return{root:t,intervals:o};return{root:t,intervals:[0,4,7]}}class Qs{constructor(e){this.ctx=e,this.master=e.createGain(),this.master.gain.value=.8,this.master.connect(e.destination),this.guideBus=e.createGain(),this.backingBus=e.createGain(),this.clickBus=e.createGain();for(const t of[this.guideBus,this.backingBus,this.clickBus])t.connect(this.master);this._active=new Set}setVolumes({guide:e,backing:t,click:s}){const i=this.ctx.currentTime;e!=null&&this.guideBus.gain.setTargetAtTime(e,i,.02),t!=null&&this.backingBus.gain.setTargetAtTime(t,i,.02),s!=null&&this.clickBus.gain.setTargetAtTime(s,i,.02)}_track(e,t){this._active.add(e),e.onended=()=>this._active.delete(e),e.stop(t)}note(e,t,s,i=.25){const o=this.ctx,a=$e(e),r=o.createOscillator();r.type="sawtooth",r.frequency.value=a;const c=o.createOscillator(),h=o.createGain();c.frequency.value=5.5,h.gain.setValueAtTime(0,t),h.gain.linearRampToValueAtTime(a*.006,t+Math.min(.35,s)),c.connect(h).connect(r.frequency);const l=o.createBiquadFilter();l.type="lowpass",l.frequency.value=Math.min(5e3,a*5),l.Q.value=.8;const d=o.createGain(),u=Math.max(.06,s*.95);d.gain.setValueAtTime(1e-4,t),d.gain.linearRampToValueAtTime(i,t+.04),d.gain.setTargetAtTime(i*.75,t+.05,.1),d.gain.setTargetAtTime(1e-4,t+u,.04),r.connect(l).connect(d).connect(this.guideBus),r.start(t),c.start(t),this._track(r,t+u+.3),this._track(c,t+u+.3)}chord(e,t,s){const i=Qa(e);if(!i)return;const o=this.ctx,a=Math.max(.2,s);for(const h of i.intervals){const l=55+(i.root+h-7+12)%12+0,d=o.createOscillator();d.type="triangle",d.frequency.value=$e(l);const u=o.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.linearRampToValueAtTime(.07,t+.08),u.gain.setTargetAtTime(1e-4,t+a-.05,.08),d.connect(u).connect(this.backingBus),d.start(t),this._track(d,t+a+.4)}const r=o.createOscillator();r.type="sine",r.frequency.value=$e(36+i.root);const c=o.createGain();c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(.35,t+.01),c.gain.setTargetAtTime(1e-4,t+.05,Math.min(.5,a/2)),r.connect(c).connect(this.backingBus),r.start(t),this._track(r,t+a+.4)}drone(e,t,s){const i=this.ctx;for(const o of[43+(e-7+12)%12,50+(e-2+12)%12]){const a=i.createOscillator();a.type="triangle",a.frequency.value=$e(o);const r=i.createGain();r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.06,t+.3),r.gain.setTargetAtTime(1e-4,t+s,.2),a.connect(r).connect(this.backingBus),a.start(t),this._track(a,t+s+1)}}click(e,t=!1,s=null){const i=this.ctx,o=i.createOscillator();o.type="square",o.frequency.value=t?1600:1100;const a=i.createGain();if(a.gain.setValueAtTime(t?.35:.2,e),a.gain.exponentialRampToValueAtTime(1e-4,e+.04),s!=null){const r=i.createGain();r.gain.value=s,o.connect(a).connect(r).connect(this.master)}else o.connect(a).connect(this.clickBus);o.start(e),this._track(o,e+.05)}stopAll(){for(const e of this._active)try{e.stop()}catch{}this._active.clear()}dispose(){this.stopAll(),this.master.disconnect()}}const Xa={C:"#5fae6a",G:"#d9894a",D:"#5b93d6",A:"#d8b04a",E:"#cf5c5c",B:"#9b7fcf","F#":"#c97aa8","C#":"#5fb0a8",F:"#c97aa8"},On=["#d9894a","#5b93d6","#d8b04a","#cf5c5c","#9b7fcf","#5fae6a"],ve="Georgia, 'Palatino Linotype', Palatino, serif",Bs=2.6,qa=.16,In=.14,Ct={easy:{label:"Easy",level:1,strikes:5},medium:{label:"Medium",level:3,strikes:4},hard:{label:"Hard",level:ye,strikes:3},master:{label:"Master",level:ye,strikes:3,fade:!0}};function Wa(n,e){return Xa[n==null?void 0:n.name]||On[e%On.length]}function I(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function Rn(n){n=Math.max(0,n);const e=Math.floor(n/60),t=Math.floor(n%60);return`${e}:${String(t).padStart(2,"0")}`}function ht(n){return n.name.replace(" (repeat)","")}class Va{constructor(e,t){this.container=e,this.deps=t,this.onExit=null,this.onRiffRequest=null,this.settings=Ks(),this._state="idle",this._freq=null,this._freqTime=0,this._raf=null,this._particles=[],this._popups=[],this._synth=null,this._cam=0,this._build(),this._onKey=s=>this._handleKey(s),this._onVisibility=()=>{document.hidden&&this._state==="playing"&&this.pause()},document.addEventListener("visibilitychange",this._onVisibility)}get active(){return this._state==="playing"||this._state==="tuning"||this._state==="paused"}_build(){const e=I("div","sp-root");this.root=e;const t=I("div","sp-hud"),s=I("div","sp-hud-left");this.hudTitle=I("div","sp-title"),this.hudSub=I("div","sp-sub"),s.append(this.hudTitle,this.hudSub);const i=I("div","sp-hud-stats"),o=h=>{const l=I("div","sp-stat"),d=I("div","sp-stat-value","0");return l.append(d,I("div","sp-stat-label",h)),i.appendChild(l),{box:l,v:d}};this.stScore=o("Score"),this.stMult=o("Multiplier"),this.stStreak=o("Streak"),this.stAcc=o("Accuracy"),this.stStrikes=o("Strikes"),t.append(s,i),this.timeline=I("canvas","sp-timeline");const a=I("div","sp-stage");this.canvas=I("canvas","sp-canvas"),a.appendChild(this.canvas),this.stage=a,this.overlay=I("div","sp-overlay hidden"),a.appendChild(this.overlay);const r=I("div","sp-controls");this.btnPause=I("button","sp-btn sp-btn-primary","Pause"),this.btnPause.addEventListener("click",()=>this._state==="paused"?this.resume():this.pause()),this.btnRestart=I("button","sp-btn","Restart"),this.btnRestart.addEventListener("click",()=>this.restart()),this.btnExit=I("button","sp-btn sp-exit","Library"),this.btnExit.addEventListener("click",()=>this.exit());const c=I("label","sp-speed");c.append(I("span",null,"Speed")),this.speedInput=I("input"),this.speedInput.type="range",this.speedInput.min="25",this.speedInput.max="125",this.speedInput.step="5",this.speedInput.value="100",this.speedVal=I("span","sp-speed-val","100%"),this.speedInput.addEventListener("input",()=>this._setSpeed(Number(this.speedInput.value)/100)),c.append(this.speedInput,this.speedVal),r.append(this.btnPause,this.btnRestart,c,this.btnExit),e.append(t,this.timeline,a,r),this.container.appendChild(e),this._ro=new ResizeObserver(()=>this._resize()),this._ro.observe(a),this._ro.observe(this.timeline)}_resize(){const e=window.devicePixelRatio||1,t=this.stage.getBoundingClientRect();this._w=Math.max(200,t.width),this._h=Math.max(160,t.height),this.canvas.width=Math.round(this._w*e),this.canvas.height=Math.round(this._h*e),this.canvas.style.width=this._w+"px",this.canvas.style.height=this._h+"px",this._dpr=e;const s=this.timeline.getBoundingClientRect();this.timeline.width=Math.round(Math.max(100,s.width)*e),this.timeline.height=Math.round(Math.max(10,s.height)*e)}start(e,t,s){var c,h;this.song=e,this.chart=t,this.opts={mode:"learn",difficulty:"hard",...s},this.settings=Ks(),this.progress=Ps(e.id),this.preset=Ne[t.tuningKey],this.beatSec=60/t.tempo,this.notes=t.notes.map((l,d)=>({...l,i:d,sec:l.start*this.beatSec,durSec:l.dur*this.beatSec})),this.phrases=t.phrases.map(l=>({...l,sec:l.start*this.beatSec,endSec:l.end*this.beatSec})),this.endSec=t.totalBeats*this.beatSec;{const l=t.meter,d=l.num%3===0&&l.num>3;this._clickSec=(d?3*(4/l.den):4/l.den)*this.beatSec;const u=l.num*(4/l.den)*this.beatSec,p=Math.round(u/this._clickSec);this._countInSec=p>=3?u:u*2}this._barStartSecs=new Set(t.bars.map(l=>Math.round(l.start*this.beatSec*1e3)));const i=this.opts.mode;let o=1;i==="riff"&&(o=(((c=this.opts.riff)==null?void 0:c.speed)??100)/100),this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this.speed=o,this.title=e.title||t.title,this.hudTitle.textContent=this.title;const a=i==="learn"?"Learn a Song":i==="score"?`Score Attack · ${Ct[this.opts.difficulty].label}`:"Riff Repeater";this.hudSub.textContent=`${a} · ${t.key.label} · ${t.meter.text} · ${Math.round(t.tempo)} bpm`,this.stMult.box.style.display=i==="score"?"":"none",this.stStrikes.box.style.display=i==="score"?"":"none",this.stScore.box.style.display=i==="learn"?"none":"",document.addEventListener("keydown",this._onKey),this._resize();const r=this.deps.getCtx();(h=r==null?void 0:r.resume)==null||h.call(r),this._resetRun(),this._pausedAt=null,this._anchorSong=0,this.settings.tuningCheck&&i!=="riff"?this._showTuningCheck():this._beginPlay(),this._loop()}_resetRun(){const e=this.opts.mode;this.score=0,this.streak=0,this.bestStreak=0,this.multiplier=1,this.hits=0,this.misses=0,this.perfects=0,this.strikes=0,this.consecMiss=0,this.failed=!1,this._particles=[],this._popups=[];for(const t of this.notes)t.state="pending",t.frames=0,t.firstMatch=null,t.cents=null,t.holdFrames=0;for(const t of this.phrases)t.level=null,t.evaluated=!1,t.hits=0,t.total=0,t.faded=!1;if(e==="riff"){const t=this.opts.riff;this.rangeStart=this.phrases[t.from].sec,this.rangeEnd=this.phrases[t.to].endSec,this.loopCount=0,this.loopStats=[]}else this.rangeStart=0,this.rangeEnd=this.endSec;this._levelByKey={};for(let t=0;t<this.phrases.length;t++){const s=ht(this.phrases[t]);s in this._levelByKey||(this._levelByKey[s]=this.progress.phraseLevels[s]??0)}}_levelFor(e){const t=this.opts.mode;if(t==="score")return Ct[this.opts.difficulty].level;if(t==="riff"){const s=this.opts.riff.level;return s==="dynamic"?this._levelByKey[ht(this.phrases[e])]:s}return this._levelByKey[ht(this.phrases[e])]}_isMasterFade(e){const t=this.opts.mode;return t==="score"?!!Ct[this.opts.difficulty].fade:t==="learn"&&this.settings.masterMode?!!this.progress.phraseMastered[ht(this.phrases[e])]:!1}_beginPlay(){this._hideOverlay(),this._resetRun();const e=this.deps.getCtx();e&&!this._synth?this._synth=new Qs(e):e&&this._synth&&this._synth.ctx!==e&&(this._synth.dispose(),this._synth=new Qs(e)),this._applyVolumes(),this._seek(this.rangeStart-this._countInSec),this._state="playing",this.btnPause.textContent="Pause",this.btnPause.disabled=!1}_applyVolumes(){if(!this._synth)return;const e=this.settings;this._synth.setVolumes({guide:e.guide?e.guideVolume:0,backing:e.backing?e.backingVolume:0,click:e.click?e.clickVolume:0})}_now(){const e=this.deps.getCtx();return e&&e.state==="running"?e.currentTime:performance.now()/1e3}_clockIsCtx(){const e=this.deps.getCtx();return!!(e&&e.state==="running")}_seek(e){var t;this._anchorSong=e,this._anchorClock=this._now(),this._anchorIsCtx=this._clockIsCtx(),this._scheduledUntil=e,(t=this._synth)==null||t.stopAll(),this._nextBeat=Math.ceil(e/this._clickSec-1e-6)}get songSec(){if(this._state==="paused"||this._state!=="playing")return this._pausedAt??this._anchorSong??0;if(this._anchorIsCtx!==this._clockIsCtx()){const e=this._anchorSong;this._seek(e)}return this._anchorSong+(this._now()-this._anchorClock)*this.speed}_setSpeed(e){const t=this.songSec;this.speed=e,this.speedVal.textContent=`${Math.round(e*100)}%`,this._state==="playing"&&this._seek(t)}pause(){var e;this._state==="playing"&&(this._pausedAt=this.songSec,this._state="paused",(e=this._synth)==null||e.stopAll(),this.btnPause.textContent="Resume",this._showPauseMenu())}resume(){if(this._state!=="paused")return;this._hideOverlay();const e=this._pausedAt-2*this.beatSec;this._state="playing",this._pausedAt=null,this._seek(Math.max(this.rangeStart-this._countInSec,e)),this.btnPause.textContent="Pause"}restart(){this.chart&&(this._pausedAt=null,this._beginPlay())}exit(){var e;this.stop(),(e=this.onExit)==null||e.call(this)}stop(){var e;this._state="idle",(e=this._synth)==null||e.stopAll(),this._hideOverlay(),document.removeEventListener("keydown",this._onKey),this._raf&&cancelAnimationFrame(this._raf),this._raf=null}_handleKey(e){e.target&&(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")||(e.code==="Space"?(e.preventDefault(),this._state==="playing"?this.pause():this._state==="paused"&&this.resume()):e.key==="Escape"?this._state==="playing"?this.pause():this.exit():(e.key==="r"||e.key==="R")&&this.restart())}update(e){this._freq=e,this._freqTime=performance.now(),this._state==="tuning"?this._updateTuning(e):this._state==="playing"&&this._judge(e)}_evalSec(){return this.songSec-this.settings.latencyMs/1e3*this.speed}_visible(e){const s=this.phrases[e.phrase].level??this._levelFor(e.phrase);return e.minLevel<=s}_judge(e){const t=this._evalSec(),s=qa*this.speed,i=In*this.speed,o=this.settings.tolerance;let a=null;e&&(a=69+12*Math.log2(e/440));for(const r of this.notes){if(r.state!=="pending"||r.sec<this.rangeStart-1e-6||r.sec>=this.rangeEnd-1e-6)continue;if(r.sec-s>t)break;if(!this._visible(r))continue;const c=r.sec+Math.max(Math.min(r.durSec,.6*this.speed),.12*this.speed)+i;if(t>c){this._registerMiss(r);continue}if(a==null)continue;const h=(a-r.midi)*100;if(Math.abs(h)<=o){r.firstMatch==null&&(r.firstMatch=t),r.frames++,r.cents=r.cents==null?h:r.cents*.6+h*.4;const l=r.durSec/this.speed<.18?1:2;r.frames>=l&&this._registerHit(r);break}}for(const r of this.notes)if(r.state==="hit"&&!(r.sec+r.durSec<t)){if(r.sec-s>t)break;r.holding=a!=null&&Math.abs((a-r.midi)*100)<=o}this._evaluatePhrases(t)}_registerHit(e){e.state="hit";const t=(e.firstMatch-e.sec)/this.speed,s=Math.abs(t)<.08&&Math.abs(e.cents??0)<20;e.grade=s?"perfect":"good",this.hits++,s&&this.perfects++,this.streak++,this.consecMiss=0,this.bestStreak=Math.max(this.bestStreak,this.streak),this.multiplier=Math.min(4,1+Math.floor(this.streak/10)),this.score+=(s?150:100)*this.multiplier;const i=this.phrases[e.phrase];i.hits++,i.total++;const o=this._notePos(e,0);this._burst(o.x,o.y,this._colorOf(e.string),s?22:12);let a=s?"Perfect":t<0?"Early":"Late";!s&&Math.abs(e.cents??0)>=20&&Math.abs(t)<.08&&(a=e.cents>0?"Sharp":"Flat"),this._popup(o.x,o.y-30,a,s?"#9fd8a4":"#f0d58a"),this.streak>0&&this.streak%25===0&&this._popup(this._w/2,this._h*.3,`${this.streak} note streak!`,"#f5f0e8",1.6)}_registerMiss(e){e.state="miss",this.misses++,this.streak=0,this.multiplier=1,this.consecMiss++;const t=this.phrases[e.phrase];t.total++;const s=this._notePos(e,0);this._popup(s.x,s.y-30,"Miss","#e48a8a"),this.opts.mode==="score"&&this.consecMiss>=3&&(this.consecMiss=0,this.strikes++,this._popup(this._w/2,this._h*.35,`STRIKE ${this.strikes}`,"#e06b6b",2),this.strikes>=Ct[this.opts.difficulty].strikes&&(this.failed=!0,this._finish()))}_evaluatePhrases(e){const t=this.opts.mode;for(let s=0;s<this.phrases.length;s++){const i=this.phrases[s];if(i.level==null&&i.sec-Bs*this.speed<=this.songSec&&(i.level=this._levelFor(s),i.faded=this._isMasterFade(s)),i.evaluated||e<i.endSec+In*this.speed+.05)continue;if(i.sec<this.rangeStart-1e-6||i.endSec>this.rangeEnd+1e-6){i.evaluated=!0;continue}if(i.evaluated=!0,i.total===0)continue;const o=i.hits/i.total;if(i.acc=o,t==="learn"||t==="riff"&&this.opts.riff.level==="dynamic"){const a=ht(i),r=this._levelByKey[a];o>=.85&&r<ye?(this._levelByKey[a]=r+1,this._popup(this._w/2,this._h*.22,"LEVEL UP","#a9c8ee",1.8)):o>=.9&&r===ye?this.progress.phraseMastered[a]?i.faded&&(this.progress.phraseMasterCleared=this.progress.phraseMasterCleared||{},this.progress.phraseMasterCleared[a]=!0):(this.progress.phraseMastered[a]=!0,this._popup(this._w/2,this._h*.22,"PHRASE MASTERED","#c9b6ec",2)):o<.4&&r>0&&(this._levelByKey[a]=r-1,this._popup(this._w/2,this._h*.22,"Level down","#e8b98a",1.4))}}}_schedule(){var c;if(!this._synth||!this._clockIsCtx()||this._state!=="playing")return;const e=.3*this.speed,t=this._scheduledUntil,s=this.songSec+e;if(s<=t)return;const i=h=>this._anchorClock+(h-this._anchorSong)/this.speed,o=this._now(),a=this._clickSec;for(;this._nextBeat*a<s;){const h=this._nextBeat*a;if(h>=t-1e-6&&h<=this.rangeEnd+1e-6){const l=h<this.rangeStart-1e-6;if(this.settings.click||l){const d=l?!1:this._barStartSecs.has(Math.round(h*1e3)),u=i(h);u>=o-.01&&this._synth.click(u,d,l&&!this.settings.click?this.settings.clickVolume:null)}}this._nextBeat++}for(const h of this.notes){if(h.sec<t||h.sec>=s||h.sec<this.rangeStart-1e-6||h.sec>=this.rangeEnd-1e-6||!this._visible(h))continue;const l=i(h.sec);l>=o-.01&&this._synth.note(h.midi,l,h.durSec/this.speed)}const r=this.chart.chords;if(r.length>0)for(let h=0;h<r.length;h++){const l=r[h],d=l.start*this.beatSec;if(d<t||d>=s||d<this.rangeStart-1e-6||d>=this.rangeEnd-1e-6)continue;const u=(((c=r[h+1])==null?void 0:c.start)??this.chart.totalBeats)*this.beatSec,p=i(d);p>=o-.01&&this._synth.chord(l.symbol,p,Math.min(u,this.rangeEnd)/this.speed-d/this.speed)}else for(const h of this.chart.bars){const l=h.start*this.beatSec;if(l<t||l>=s||l<this.rangeStart-1e-6||l>=this.rangeEnd-1e-6)continue;const d=i(l);d>=o-.01&&this._synth.drone(this.chart.key.tonicPc,d,h.dur*this.beatSec/this.speed)}this._scheduledUntil=s}_loop(){this._raf&&cancelAnimationFrame(this._raf);const e=()=>{this._raf=requestAnimationFrame(e),this._state==="playing"&&(performance.now()-this._freqTime>100&&this._judge(null),this._schedule(),this._checkEnd()),this._render(),this._renderTimeline(),this._updateHud()};e()}_checkEnd(){const e=this.songSec;if(this.opts.mode==="riff"){e>=this.rangeEnd+.4*this.speed&&this._riffLoop();return}e>=this.endSec+1.2*this.speed&&this._finish()}_riffLoop(){const e=this.opts.riff;let t=0,s=0;for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state==="hit"&&s++,(o.state==="hit"||o.state==="miss")&&t++);const i=t?s/t:0;if(this.loopCount++,this.loopStats.push({acc:i,speed:this.speed}),e.trainer&&i>=.9&&this.speed<1){const o=Math.min(1,Math.round((this.speed+.05)*100)/100);this.speed=o,this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this._popup(this._w/2,this._h*.25,`Speed up → ${Math.round(o*100)}%`,"#a9c8ee",1.8)}this._popup(this._w/2,this._h*.4,`Loop ${this.loopCount}: ${Math.round(i*100)}%`,"#f5f0e8",1.6);for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state="pending",o.frames=0,o.firstMatch=null,o.cents=null);for(const o of this.phrases)o.evaluated=!1,o.hits=0,o.total=0,o.level=null;this._saveDynamicLevels(),this._seek(this.rangeStart-2*this.beatSec)}_saveDynamicLevels(){(this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic")&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery(),$n(this.song.id,this.progress))}_recomputeMastery(){var s;const e=Object.keys(this._levelByKey);if(e.length===0)return;let t=0;for(const i of e){let a=(this._levelByKey[i]??0)/ye*100;this.progress.phraseMastered[i]&&(a=100),(s=this.progress.phraseMasterCleared)!=null&&s[i]&&(a=110),t+=a}this.progress.mastery=Math.round(t/e.length)}_finish(){var a;if(this._state==="results")return;this._pausedAt=this.songSec,this._state="results",this.btnPause.disabled=!0,(a=this._synth)==null||a.stopAll();const e=this.hits+this.misses,t=e?this.hits/e:0,s=this.progress;s.plays=(s.plays||0)+1,s.lastPlayed=Date.now(),s.bestAccuracy=Math.max(s.bestAccuracy||0,Math.round(t*100)),s.bestStreak=Math.max(s.bestStreak||0,this.bestStreak);let i=null,o=!1;if(this.opts.mode==="score"){const r=this.opts.difficulty;this.failed||(i=t>=.98?"platinum":t>=.9?"gold":t>=.75?"silver":t>=.5?"bronze":null),(s.bestScore[r]||0)<this.score&&(s.bestScore[r]=this.score,o=!0);const c={bronze:1,silver:2,gold:3,platinum:4};i&&c[i]>(c[s.medal[r]]||0)&&(s.medal[r]=i)}this.opts.mode==="learn"&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery()),$n(this.song.id,s),this._showResults({acc:t,medal:i,newBest:o})}_colorOf(e){var t;return Wa((t=this.preset)==null?void 0:t.strings[e],e)}_geometry(){const e=this._w,t=this._h,s=this.preset?this.preset.strings.length:4,i=t<360,o=t*(i?.56:.6),a=t*.86,r=(a-o)/Math.max(1,s-1||1),c=a+r*.55,h={x:e/2,y:t*.04},l=e<520?7:9,d=Math.max(26,e*.08),u=(e-d-Math.max(12,e*.08))/l,p=(1/.1-1)/(Bs*this.speed);return{W:e,H:t,nStr:s,nearTop:o,nearBottom:a,rowH:r,floorY:c,vp:h,span:l,left:d,colW:u,k:p}}_project(e,t,s,i){const o=1/(1+Math.max(-.4/i.k,s)*i.k);return{x:i.vp.x+(e-i.vp.x)*o,y:i.vp.y+(t-i.vp.y)*o,f:o}}_rowY(e,t){return t.nearTop+e*t.rowH}_colX(e,t){return t.left+(e-this._cam+.5)*t.colW}_notePos(e,t){const s=this._geometry();return this._project(this._colX(e.offset,s),this._rowY(e.string,s),t,s)}_render(){const e=this.canvas.getContext("2d");if(!e||!this._w)return;const t=this._dpr||1;e.setTransform(t,0,0,t,0,0);const s=this._geometry(),{W:i,H:o}=s,a=e.createLinearGradient(0,0,0,o);if(a.addColorStop(0,"#111a2e"),a.addColorStop(.6,"#1a2744"),a.addColorStop(1,"#1e3a6e"),e.fillStyle=a,e.fillRect(0,0,i,o),!this.chart)return;const r=this.songSec,c=this._state==="playing"?this._evalSec():r,h=Bs*this.speed;let l=1/0,d=-1/0,u=null;for(const G of this.notes)if(!(G.sec+G.durSec<r-.2)){if(G.sec>r+h*.8)break;this._visible(G)&&(u===null&&G.offset>0&&(u=G.base),G.offset>0&&(l=Math.min(l,G.offset),d=Math.max(d,G.offset)))}let p=this._cam;l!==1/0&&(l-1<this._cam&&(p=Math.max(0,l-1)),d+1>this._cam+s.span&&(p=Math.max(0,d+1-s.span)),d<=s.span-1&&(p=0)),this._cam+=(p-this._cam)*.08,this._anchorBase=u??this._anchorBase??0;const m=G=>G-r,f=Math.floor(this._cam),g=Math.ceil(this._cam+s.span),C=this._project(this._colX(f-.5,s),s.floorY,0,s),M=this._project(this._colX(g+.5,s),s.floorY,0,s),w=this._project(this._colX(f-.5,s),s.floorY,h,s),F=this._project(this._colX(g+.5,s),s.floorY,h,s),b=e.createLinearGradient(0,w.y,0,C.y);b.addColorStop(0,"rgba(236,229,216,0)"),b.addColorStop(1,"rgba(236,229,216,0.07)"),e.fillStyle=b,e.beginPath(),e.moveTo(C.x,C.y),e.lineTo(M.x,M.y),e.lineTo(F.x,F.y),e.lineTo(w.x,w.y),e.closePath(),e.fill();const D=this._anchorBase;{const G=this._project(this._colX(D+.5,s),s.floorY,0,s),$=this._project(this._colX(D+8.5,s),s.floorY,0,s),T=this._project(this._colX(D+8.5,s),s.floorY,h*.6,s),K=this._project(this._colX(D+.5,s),s.floorY,h*.6,s),Z=e.createLinearGradient(0,K.y,0,G.y);Z.addColorStop(0,"rgba(196,154,42,0)"),Z.addColorStop(1,"rgba(196,154,42,0.14)"),e.fillStyle=Z,e.beginPath(),e.moveTo(G.x,G.y),e.lineTo($.x,$.y),e.lineTo(T.x,T.y),e.lineTo(K.x,K.y),e.closePath(),e.fill()}for(let G=f;G<=g+1;G++){const $=this._project(this._colX(G-.5,s),s.floorY,0,s),T=this._project(this._colX(G-.5,s),s.floorY,h,s),K=G-D===2||G-D===4||G-D===5||G-D===7;e.strokeStyle=K?"rgba(236,229,216,0.25)":"rgba(236,229,216,0.1)",e.lineWidth=1,e.beginPath(),e.moveTo($.x,$.y),e.lineTo(T.x,T.y),e.stroke()}const y=Math.floor(r/this.beatSec),E=Math.ceil((r+h)/this.beatSec),S=this.chart.bars,x=new Set(S.map(G=>Math.round(G.start*1e3)));for(let G=y;G<=E;G++){const $=G*this.beatSec,T=m($);if(T<-.05||T>h)continue;const K=x.has(Math.round(G*1e3)),Z=this._project(this._colX(f-.5,s),s.floorY,T,s),U=this._project(this._colX(g+.5,s),s.floorY,T,s);e.strokeStyle=K?"rgba(236,229,216,0.38)":"rgba(236,229,216,0.12)",e.lineWidth=K?2*Z.f+.5:1,e.beginPath(),e.moveTo(Z.x,Z.y),e.lineTo(U.x,U.y),e.stroke()}e.textAlign="left";for(const G of this.phrases){const $=m(G.sec);if($<0||$>h)continue;const T=this._project(this._colX(g+.6,s),s.floorY,$,s);e.fillStyle="rgba(236,229,216,0.65)",e.font=`600 ${Math.max(9,14*T.f)}px ${ve}`,e.fillText(G.name,Math.min(i-60,T.x+4),T.y-4)}const _=s.nStr;for(let G=0;G<_;G++){const $=this._rowY(G,s),T=this._project(this._colX(f-.5,s),$,0,s),K=this._project(this._colX(g+.5,s),$,0,s);e.strokeStyle=this._colorOf(G),e.globalAlpha=.85,e.lineWidth=2.5+(_-G)*.5,e.beginPath(),e.moveTo(T.x,$),e.lineTo(K.x,$),e.stroke(),e.globalAlpha=1,e.fillStyle=this._colorOf(G),e.font=`700 13px ${ve}`,e.textAlign="left",e.fillText(this.preset.strings[G].name,6,$+4)}e.textAlign="center",e.font=`600 11px ${ve}`;for(let G=Math.max(0,f);G<=g;G++){const $=this._colX(G,s),T=G-D;e.fillStyle=T>=1&&T<=8?"rgba(232,206,140,0.9)":"rgba(236,229,216,0.4)",e.fillText(String(G),$,s.floorY+14)}e.fillStyle="rgba(232,206,140,0.9)",e.font=`600 11px ${ve}`,e.textAlign="left",e.fillText(`${ga(this._positionOfBase(D))} position`,10,38);const k=[];for(const G of this.notes)if(!(G.sec+G.durSec<r-.4*this.speed)){if(G.sec>r+h)break;G.sec<this.rangeStart-1e-6||G.sec>=this.rangeEnd-1e-6||this._visible(G)&&k.push(G)}for(let G=k.length-1;G>=0;G--)this._drawNote(e,k[G],r,s,h);if(this._drawPitchCursor(e,s,c),this._drawFx(e),this._state==="playing"&&r<this.rangeStart){const G=Math.ceil((this.rangeStart-r)/this._clickSec-1e-6);G>0&&(e.fillStyle="rgba(245,240,232,0.92)",e.font=`700 ${Math.min(96,o*.22)}px ${ve}`,e.textAlign="center",e.fillText(String(G),i/2,o*.4))}const L=this.phrases.find(G=>r>=G.sec&&r<G.endSec);if(e.textAlign="left",e.fillStyle="rgba(236,229,216,0.85)",e.font=`600 13px ${ve}`,L){const G=L.level??this._levelFor(this.phrases.indexOf(L)),$=this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic"?` · Level ${G}/${ye}`:"";e.fillText(`${L.name}${$}${L.faded?" · MASTER MODE":""}`,10,20)}e.textAlign="right",e.fillText(`${Rn(Math.max(0,r)/this.speed)} / ${Rn(this.endSec/this.speed)}`,i-10,20)}_positionOfBase(e){const t=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];return t[Math.max(0,Math.min(t.length-1,Math.round(e)))]}_drawNote(e,t,s,i,o){const a=t.sec-s,r=t.sec+t.durSec-s,c=this._colorOf(t.string),h=this._rowY(t.string,i),l=t.offset===0,d=Math.floor(this._cam),u=Math.ceil(this._cam+i.span);let p=1;if(this.phrases[t.phrase].faded&&(p=Math.max(0,Math.min(1,(a/o-.35)/.25))),t.state==="miss"&&(p*=.35),p<=.01&&t.state!=="hit")return;if(e.save(),e.globalAlpha=p,t.durSec>.3*this.beatSec*2||t.durSec/this.speed>.35){const b=Math.max(0,a),D=Math.min(o,r);if(D>b){const y=l?null:this._colX(t.offset,i),E=l?null:i.colW*.22,S=l?null:this._project(y-E,h,b,i),x=l?null:this._project(y+E,h,b,i),_=l?null:this._project(y+E,h,D,i),k=l?null:this._project(y-E,h,D,i);if(e.fillStyle=c,e.globalAlpha=p*(t.state==="hit"?t.holding?.85:.45:.4),!l)e.beginPath(),e.moveTo(S.x,S.y),e.lineTo(x.x,x.y),e.lineTo(_.x,_.y),e.lineTo(k.x,k.y),e.closePath(),e.fill();else{const L=this._project(this._colX(d,i),h,b,i),G=this._project(this._colX(u,i),h,b,i),$=this._project(this._colX(d,i),h,D,i),T=this._project(this._colX(u,i),h,D,i);e.globalAlpha=p*.18,e.beginPath(),e.moveTo(L.x,L.y),e.lineTo(G.x,G.y),e.lineTo(T.x,T.y),e.lineTo($.x,$.y),e.closePath(),e.fill()}e.globalAlpha=p}}if(t.state==="hit"){e.restore();return}a<-.02&&t.state;const f=Math.max(0,a);if(l){const b=this._project(this._colX(d+.1,i),h,f,i),D=this._project(this._colX(u-.1,i),h,f,i),y=i.rowH*.32*b.f+3;if(e.fillStyle=c,e.globalAlpha=p*.85,this._roundRect(e,b.x,b.y-y/2,D.x-b.x,y,y/2),e.fill(),e.globalAlpha=p,e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,18*b.f)}px ${ve}`,e.textAlign="center",e.fillText("0",(b.x+D.x)/2,b.y+6*b.f),this.settings.showNoteNames&&b.f>.35){const E=ns(t.midi);e.fillStyle="rgba(255,255,255,0.85)",e.font=`600 ${Math.max(8,12*b.f)}px ${ve}`,e.fillText(`${E.name}${E.octave}`,(b.x+D.x)/2+40*b.f,b.y-y)}e.restore();return}const g=this._project(this._colX(t.offset,i),h,f,i),C=this._project(this._colX(t.offset,i),i.floorY,f,i),M=i.colW*.78*g.f,w=Math.min(i.rowH*.8,i.colW*.6)*g.f+4;e.strokeStyle=c,e.globalAlpha=p*.35,e.lineWidth=Math.max(1,3*g.f),e.beginPath(),e.moveTo(g.x,g.y),e.lineTo(C.x,C.y),e.stroke(),e.fillStyle=c,e.globalAlpha=p*.25,e.beginPath(),e.ellipse(C.x,C.y,M*.45,3*g.f+1,0,0,Math.PI*2),e.fill(),e.globalAlpha=p;const F=e.createLinearGradient(0,g.y-w/2,0,g.y+w/2);if(F.addColorStop(0,"#f5f0e8"),F.addColorStop(.25,c),F.addColorStop(1,c),e.fillStyle=F,this._roundRect(e,g.x-M/2,g.y-w/2,M,w,Math.min(8,w/3)),e.fill(),e.strokeStyle=t.state==="miss"?"#e06b6b":"rgba(245,240,232,0.9)",e.lineWidth=Math.max(1,2*g.f),e.stroke(),e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,w*.62)}px ${ve}`,e.textAlign="center",e.fillText(String(t.finger),g.x,g.y+w*.22),this.settings.showNoteNames&&g.f>.3){const b=ns(t.midi);e.fillStyle="rgba(255,255,255,0.9)",e.font=`600 ${Math.max(8,12*g.f)}px ${ve}`,e.fillText(`${b.name}${b.octave}`,g.x,g.y-w/2-4*g.f)}e.restore()}_drawPitchCursor(e,t,s){if(!(this._freq&&performance.now()-this._freqTime<150))return;const o=69+12*Math.log2(this._freq/440);let a=null;for(const p of this.notes)if(!(p.state!=="pending"||!this._visible(p))&&!(p.sec+p.durSec<s-.2)){a=p;break}let r;if(a&&Math.abs(a.sec-s)<1.2*this.speed)r=a.string;else{r=0;const p=this.chart.openMidis;for(let m=p.length-1;m>=0;m--)if(o>=p[m]-.5){r=m;break}}const c=o-this.chart.openMidis[r];if(c<-1||c>20)return;const h=this._colX(c,t),l=this._rowY(r,t);let d="#c9d3e6",u="";if(a&&a.string===r){const p=(o-a.midi)*100;Math.abs(p)<=this.settings.tolerance?d="#8fd19a":d="#e8b25f",Math.abs(p)<150&&(u=`${p>0?"+":""}${Math.round(p)}¢`)}e.save(),e.shadowColor=d,e.shadowBlur=16,e.strokeStyle=d,e.lineWidth=3,e.beginPath(),e.arc(h,l,11,0,Math.PI*2),e.stroke(),e.restore(),u&&(e.fillStyle=d,e.font=`700 11px ${ve}`,e.textAlign="center",e.fillText(u,h,l+26))}_roundRect(e,t,s,i,o,a){e.beginPath(),e.moveTo(t+a,s),e.arcTo(t+i,s,t+i,s+o,a),e.arcTo(t+i,s+o,t,s+o,a),e.arcTo(t,s+o,t,s,a),e.arcTo(t,s,t+i,s,a),e.closePath()}_burst(e,t,s,i){for(let o=0;o<i;o++){const a=Math.random()*Math.PI*2,r=1.5+Math.random()*4;this._particles.push({x:e,y:t,vx:Math.cos(a)*r,vy:Math.sin(a)*r-2,life:1,color:s})}}_popup(e,t,s,i,o=1){this._popups.push({x:e,y:t,text:s,color:i,life:1,scale:o})}_drawFx(e){for(const t of this._particles)t.x+=t.vx,t.y+=t.vy,t.vy+=.15,t.life-=.03,e.globalAlpha=Math.max(0,t.life),e.fillStyle=t.color,e.fillRect(t.x-2,t.y-2,4,4);this._particles=this._particles.filter(t=>t.life>0),e.textAlign="center";for(const t of this._popups)t.y-=.6,t.life-=.018,e.globalAlpha=Math.max(0,Math.min(1,t.life*1.5)),e.fillStyle=t.color,e.font=`800 ${Math.round(15*t.scale)}px ${ve}`,e.fillText(t.text,t.x,t.y);this._popups=this._popups.filter(t=>t.life>0).slice(-14),e.globalAlpha=1}_renderTimeline(){const e=this.timeline,t=e.getContext("2d");if(!t||!this.chart)return;const s=this._dpr||1,i=e.width/s,o=e.height/s;t.setTransform(s,0,0,s,0,0),t.clearRect(0,0,i,o),t.fillStyle="#e2dace",t.fillRect(0,0,i,o);const a=this.endSec||1;for(let c=0;c<this.phrases.length;c++){const h=this.phrases[c],l=h.sec/a*i,d=h.endSec/a*i,u=h.level??this._levelFor(c),p=ht(h),m=this.opts.mode==="learn"&&this.progress.phraseMastered[p],f=h.sec>=this.rangeStart-1e-6&&h.endSec<=this.rangeEnd+1e-6,g=.25+.75*(u/ye);t.fillStyle=f?m?"#6b4c9a":h.evaluated&&h.acc!=null?h.acc>=.85?"#228b22":h.acc>=.5?"#c49a2a":"#b83a3a":"#5a6a88":"rgba(90,106,136,0.25)",t.fillRect(l+1,o-o*g,Math.max(1,d-l-2),o*g)}const r=Math.max(0,this.songSec)/a*i;t.fillStyle="#1a2744",t.fillRect(r-1,0,2,o)}_updateHud(){if(!this.chart||this._state==="idle")return;const e=(this.hits||0)+(this.misses||0);this.stScore.v.textContent=(this.score||0).toLocaleString(),this.stMult.v.textContent=`×${this.multiplier||1}`,this.stStreak.v.textContent=String(this.streak||0),this.stAcc.v.textContent=e?`${Math.round(this.hits/e*100)}%`:"—";const t=this.opts.mode==="score"?Ct[this.opts.difficulty].strikes:0;this.stStrikes.v.textContent=t?`${"✕".repeat(this.strikes||0)}${"·".repeat(Math.max(0,t-(this.strikes||0)))}`:""}_hideOverlay(){this.overlay.classList.add("hidden"),this.overlay.replaceChildren()}_showOverlay(...e){this.overlay.replaceChildren(...e),this.overlay.classList.remove("hidden")}_showTuningCheck(){this._state="tuning";const e=I("div","sp-card");e.append(I("h3",null,"Tune Up")),e.append(I("p","sp-muted",`Play each open string. This song is arranged for ${this.preset.label}.`));const t=I("div","sp-tune-list");this._tuneRows=this.preset.strings.map((a,r)=>{const c=I("div","sp-tune-row"),h=I("span","sp-tune-name",`${a.name}${a.octave}`);h.style.color=this._colorOf(r);const l=I("div","sp-tune-meter"),d=I("div","sp-tune-needle");l.appendChild(d);const u=I("span","sp-tune-val","—");return c.append(h,l,u),t.appendChild(c),{row:c,needle:d,val:u,freq:a.frequency,okFrames:0,done:!1}}),e.appendChild(t);const s=I("div","sp-card-btns"),i=I("button","sp-btn sp-btn-primary","Start song");i.addEventListener("click",()=>this._beginPlay());const o=I("button","sp-btn","Always skip tuning");o.addEventListener("click",()=>{this.settings.tuningCheck=!1,As(this.settings),this._beginPlay()}),s.append(i,o),e.appendChild(s),this._showOverlay(e)}_updateTuning(e){if(this._tuneRows){for(const t of this._tuneRows){if(!e)continue;const s=1200*Math.log2(e/t.freq);if(Math.abs(s)>80)continue;const i=Math.max(-50,Math.min(50,s));t.needle.style.left=`${50+i}%`,t.val.textContent=`${s>0?"+":""}${Math.round(s)}¢`,Math.abs(s)<8?t.okFrames++:t.okFrames=Math.max(0,t.okFrames-1),t.okFrames>12&&!t.done&&(t.done=!0,t.row.classList.add("ok"),t.val.textContent="✓ in tune")}this._tuneRows.every(t=>t.done)&&(this._tuneRows=null,setTimeout(()=>{this._state==="tuning"&&this._beginPlay()},600))}}_showPauseMenu(){const e=I("div","sp-card");e.append(I("h3",null,"Paused"));const t=I("div","sp-card-btns sp-card-btns--col"),s=I("button","sp-btn sp-btn-primary","Resume");s.addEventListener("click",()=>this.resume());const i=I("button","sp-btn","Restart");i.addEventListener("click",()=>this.restart());const o=I("button","sp-btn","Riff Repeater this phrase");o.addEventListener("click",()=>{var f;const p=this._pausedAt??0;let m=this.phrases.findIndex(g=>p>=g.sec&&p<g.endSec);m<0&&(m=0),this.stop(),(f=this.onRiffRequest)==null||f.call(this,this.song,m,m)});const a=I("button","sp-btn","Back to library");a.addEventListener("click",()=>this.exit()),t.append(s,i,o,a),e.appendChild(t);const r=I("label","sp-setting");r.append(I("span",null,"Latency offset"));const c=I("input");c.type="range",c.min="0",c.max="300",c.step="10",c.value=String(this.settings.latencyMs);const h=I("span",null,`${this.settings.latencyMs} ms`);c.addEventListener("input",()=>{this.settings.latencyMs=Number(c.value),h.textContent=`${c.value} ms`,As(this.settings)}),r.append(c,h);const l=I("label","sp-setting");l.append(I("span",null,"Pitch tolerance"));const d=I("input");d.type="range",d.min="10",d.max="60",d.step="5",d.value=String(this.settings.tolerance);const u=I("span",null,`±${this.settings.tolerance}¢`);d.addEventListener("input",()=>{this.settings.tolerance=Number(d.value),u.textContent=`±${d.value}¢`,As(this.settings)}),l.append(d,u),e.append(r,l),this._showOverlay(e)}_showResults({acc:e,medal:t,newBest:s}){const i=I("div","sp-card sp-results"),o=this.failed?"Song Failed":"Song Complete";i.append(I("h3",null,o)),i.append(I("div","sp-muted",this.title));const a=I("div","sp-res-grid"),r=(p,m)=>{const f=I("div","sp-res-item");f.append(I("div","sp-res-value",m),I("div","sp-res-label",p)),a.appendChild(f)};if(r("Accuracy",`${Math.round(e*100)}%`),r("Notes hit",`${this.hits}/${this.hits+this.misses}`),r("Best streak",String(this.bestStreak)),r("Perfect",String(this.perfects)),this.opts.mode==="score"&&r("Score",this.score.toLocaleString()),this.opts.mode==="learn"&&r("Mastery",`${this.progress.mastery}%`),i.appendChild(a),t){const p=I("div",`sp-medal sp-medal--${t}`,`${t.toUpperCase()} MEDAL`);i.appendChild(p)}s&&i.appendChild(I("div","sp-newbest","New high score!"));const c=I("div","sp-res-phrases");let h=null;this.phrases.forEach((p,m)=>{if(p.total===0)return;const f=p.hits/p.total;(!h||f<h.a)&&(h={i:m,a:f});const g=I("div","sp-res-phrase");g.title=`${p.name}: ${Math.round(f*100)}%`;const C=I("div","sp-res-phrase-fill");C.style.height=`${Math.max(6,f*100)}%`,C.style.background=f>=.85?"var(--green)":f>=.5?"var(--yellow)":"var(--red)",g.appendChild(C),c.appendChild(g)}),i.appendChild(c);const l=I("div","sp-card-btns"),d=I("button","sp-btn sp-btn-primary","Play again");if(d.addEventListener("click",()=>this.restart()),l.appendChild(d),h&&h.a<.9){const p=I("button","sp-btn",`Practice "${this.phrases[h.i].name}"`);p.addEventListener("click",()=>{var m;this.stop(),(m=this.onRiffRequest)==null||m.call(this,this.song,h.i,h.i)}),l.appendChild(p)}const u=I("button","sp-btn","Library");u.addEventListener("click",()=>this.exit()),l.appendChild(u),i.appendChild(l),this._showOverlay(i)}static noteFreq(e){return $e(e)}}const Ua={C:0,D:2,E:4,F:5,G:7,A:9,B:11},Ja=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"],Ya=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"],it=[{name:"G",midi:55},{name:"D",midi:62},{name:"A",midi:69},{name:"E",midi:76}],Za={G:0,D:1,A:2,E:3};function rt(n){const e=/^([A-Ga-g])([#b♯♭]?)(-?\d)$/.exec(n);if(!e)throw new Error(`Bad note "${n}"`);const t=e[2]==="#"||e[2]==="♯"?1:e[2]==="b"||e[2]==="♭"?-1:0;return(Number(e[3])+1)*12+Ua[e[1].toUpperCase()]+t}function er(n,e=!1){return`${(e?Ya:Ja)[(n%12+12)%12]}${Math.floor(n/12)-1}`}function Pn(n,e=1){const t=[];for(const s of n.trim().split(/\s+/)){if(!s||s==="|")continue;let i=s,o=e,a=null;const r=i.indexOf(":");r>=0&&(o=Number(i.slice(r+1)),i=i.slice(0,r));let c=null;const h=i.indexOf("^");h>=0&&(c=Number(i.slice(h+1)),i=i.slice(0,h));const l=i.indexOf("@");if(l>=0&&(a=Za[i.slice(l+1).toUpperCase()],i=i.slice(0,l)),i==="r"){t.push({midi:null,midis:[],beats:o,string:null,pos:null,flat:!1,rest:!0});continue}const d=i.split("+"),u=d.map(rt);t.push({midi:u[0],midis:u,beats:o,string:a,pos:c,flat:d.some(p=>/b|♭/.test(p.slice(1))),rest:!1})}return t}const Kn=19,Hn=[1,1,1,2,2,3,3,4,5,5,6,6,7,8,8,9,9,10,10,11];function tr(n){return n===-1||n===0?1:n===1||n===2?2:n===3||n===4?3:n===5||n===6?4:null}function ys(n){return Hn[Math.max(0,Math.min(Hn.length-1,n))]}function jn(n,e={}){const t=e.minPos??1,s=e.maxPos??11,i=n.filter(h=>!h.rest);if(i.length===0)return n;const o=i.map(h=>{const l=[],d=h.midis.length>1?Math.min(...h.midis):h.midi;for(let u=0;u<4;u++){if(h.string!=null&&h.string!==u)continue;const p=d-it[u].midi;if(!(p<0)){if(p===0&&!e.noOpen){for(let m=1;m<=Kn;m++){const f=ys(m);f<t||f>s||h.pos!=null&&f!==h.pos||l.push({s:u,h:m,finger:0,cost:m>=5?.8:0,open:!0})}continue}for(let m=1;m<=Kn;m++){const f=ys(m);if(h.pos!=null?f!==h.pos:f<t||f>s)continue;const g=tr(p-m);if(g==null)continue;let C=.04*m+(f>1?.6:0);const M=p-m;M===6&&(C+=1.2),M===5&&m<=2&&u<3&&(C+=.8),M===-1&&(C+=.25),m===1&&(C+=.2),(m===6||m===9||m===11)&&(C+=.3),l.push({s:u,h:m,finger:g,cost:C,open:!1})}}}return l.length===0&&l.push({s:3,h:2,finger:4,cost:99,open:!1}),l}),a=o.map(h=>h.map(()=>({cost:1/0,prev:-1})));o[0].forEach((h,l)=>{a[0][l].cost=h.cost});for(let h=1;h<o.length;h++)for(let l=0;l<o[h].length;l++){const d=o[h][l];for(let u=0;u<o[h-1].length;u++){const p=a[h-1][u].cost;if(p===1/0)continue;const m=o[h-1][u];let f=Math.abs(d.s-m.s)*.3;if(d.h!==m.h){if(d.open)continue;f+=2+.08*Math.abs(d.h-m.h),d.s!==m.s&&(f+=1)}const g=p+d.cost+f;g<a[h][l].cost&&(a[h][l]={cost:g,prev:u})}}const r=o.length-1;let c=0;for(let h=1;h<a[r].length;h++)a[r][h].cost<a[r][c].cost&&(c=h);for(let h=r;h>=0;h--){const l=o[h][c],d=i[h];d.string=l.s,d.finger=l.finger,d.position=l.open?null:ys(l.h),d.offset=(d.midis.length>1?Math.min(...d.midis):d.midi)-it[l.s].midi,c=a[h][c].prev}return n}const sr=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],nr=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"],os={major:[2,2,1,2,2,2,1],minor:[2,1,2,2,1,2,2],harmonic:[2,1,2,2,1,3,1],melodic:[2,1,2,2,2,2,1]},ir={major:[4,3,5],minor:[3,4,5],dom7:[4,3,3,2],dim7:[3,3,3,3]};function Pt(n,e=!1,t=null){const s=`${(e?nr:sr)[n%12]}${Math.floor(n/12)-1}`;return t==null?s:`${s}:${t}`}function Nt(n,e,t){const s=[n];let i=n;for(let o=0;o<t;o++)i+=e[o%e.length],s.push(i);return s}function Q(n,e="major",t=1,{flat:s=!1,beats:i=null,up:o=!0,down:a=!0}={}){const r=rt(n),c=7*t,h=Nt(r,os[e],c);let l=h.slice().reverse();if(e==="melodic"){const u=h[h.length-1];l=Nt(u,os.minor.slice().reverse().map(p=>-p),c)}return[...o?h:[],...a?l.slice(o?1:0):[]].map(u=>Pt(u,s,i)).join(" ")}function fe(n,e="major",t=1,{flat:s=!1,beats:i=null}={}){const o=rt(n),a=ir[e],r=Nt(o,a,a.length*t);return[...r,...r.slice(0,-1).reverse()].map(h=>Pt(h,s,i)).join(" ")}function es(n,e="major",t=1,{flat:s=!1,beats:i=null}={}){const o=rt(n),a=7*t,r=Nt(o,os[e],a+2),c=[];for(let l=0;l<a-1;l++)c.push(r[l],r[l+2]);c.push(r[a]);const h=[];for(let l=a;l>=2;l--)h.push(r[l],r[l-2]);return[...c,...h.slice(1)].map(l=>Pt(l,s,i)).join(" ")}function Qn(n,e="major",{flat:t=!1,beats:s=null}={}){const i=rt(n),o=Nt(i,os[e],7),a=[];for(const r of o)a.push(r,r+12);return a.map(r=>Pt(r,t,s)).join(" ")}function as(n,e,{beats:t=null}={}){const s=rt(n),i=rt(e),o=[];for(let r=s;r<=i;r++)o.push(r);return[...o,...o.slice(0,-1).reverse()].map(r=>Pt(r,!1,t)).join(" ")}function me(n,e){return Array.from({length:e},()=>n).join(" ")}function rs(n,e,t=null){return n.trim().split(/\s+/).map(s=>{const i=t==null?s:`${s.split(":")[0]}:${t}`;return me(i,e)}).join(" ")}const A=(n,e,t={})=>({title:n,notes:e,reps:4,bpm:60,mode:"hold",...t}),Qi={id:"beginner",title:"Beginner",subtitle:"Open strings, first fingers and first songs",tolerance:40,lessons:[{id:"b-hello",title:"Hello, Violin!",summary:"Meet your violin and bow, learn the names of the four strings, and make your very first sounds.",tips:["Stand or sit tall. The violin rests on your left shoulder, held by your jaw, not squeezed.",'String names from low to high: G – D – A – E. Remember them with "Good Dogs Always Eat".','Make a soft "bunny" bow hold: thumb bent under the stick, fingers draped over the top.',"It's fine to pluck (pizzicato) first. Use your right index finger over the fingerboard."],exercises:[A("Say hello to each string","G3:2 D4:2 A4:2 E5:2",{reps:3,holdSec:.6,tol:50}),A("Find the A string","A4:2",{reps:6,holdSec:.8,tol:50})]},{id:"b-a-string",title:"The A String",summary:"Your first sound. Bow the open A string with long, even strokes.",tips:["Hold the bow loosely, with a bent thumb opposite your middle finger.","Keep the bow halfway between the bridge and the fingerboard, parallel to the bridge.","Let the weight of your arm sink into the string. Don't press."],exercises:[A("Long open A","A4:4",{reps:8,holdSec:2}),A("A-string rhythm","A4 A4 A4 A4 A4:2 A4:2 A4:4",{mode:"tempo",reps:4,bpm:60})]},{id:"b-bow-highway",title:"The Bow Highway",summary:"Between the bridge and the fingerboard is a five-lane highway. Drive your bow in the middle lane: the sweet spot.",tips:["Lane 1 is right next to the bridge, lane 5 is over the fingerboard. Lane 3 is the sweet spot.","Keep the bow parallel to the bridge, like a train on its tracks.","The Bow Coach listens to your sound and shows where your bow seems to be. Calibrate it once first!"],exercises:[A("Sweet spot on A","A4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),A("Sweet spot on D","D4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),A("Smooth and even","A4:4 D4:4",{reps:4,holdSec:2.5,check:"steady"})]},{id:"b-e-string",title:"The E String",summary:"The highest, brightest string. Lower your bow arm slightly to reach it.",tips:["Your bow arm sits at a different height for each string: highest for E, lowest for G.","The E string is thin, so use a little less weight than on A."],exercises:[A("Long open E","E5:4",{reps:8,holdSec:2}),A("E-string rhythm","E5 E5 E5 E5 E5:2 E5:2 E5:4",{mode:"tempo",reps:4}),A("A and E","A4:2 E5:2",{reps:6})]},{id:"b-d-string",title:"The D String",summary:"Move your bow arm up a level to the warm D string.",tips:["Raise the elbow together with the hand when you move to a lower string."],exercises:[A("Long open D","D4:4",{reps:8,holdSec:2}),A("D-string rhythm","D4 D4 D4 D4 D4:2 D4:2 D4:4",{mode:"tempo",reps:4}),A("D and A","D4:2 A4:2",{reps:6})]},{id:"b-g-string",title:"The G String",summary:"The lowest, darkest string. It needs the most arm weight and the slowest bow.",tips:["Raise your arm the most for the G string. Avoid touching the D string by accident."],exercises:[A("Long open G","G3:4",{reps:8,holdSec:2}),A("G-string rhythm","G3 G3 G3 G3 G3:2 G3:2 G3:4",{mode:"tempo",reps:4}),A("G and D","G3:2 D4:2",{reps:6})]},{id:"b-crossings",title:"Open String Crossings",summary:"Move smoothly between neighbouring strings using only your arm level.",tips:["Prepare the new arm level just before the string change.","Keep the bow speed steady through the crossing."],exercises:[A("Open string ladder","G3 D4 A4 E5 E5 A4 D4 G3",{reps:6,beats:2}),A("Pairs in time","G3 G3 D4 D4 A4 A4 E5 E5 | E5 E5 A4 A4 D4 D4 G3 G3",{mode:"tempo",reps:4,bpm:66}),A("Skipping strings","G3 A4 D4 E5 | E5 D4 A4 G3",{reps:4,beats:2})]},{id:"b-reading-open",title:"Reading Music: Open Strings",summary:"Find each open string on the staff. The letter names are hidden. Read the note, then play it!",tips:["Open E sits in the top space of the staff. Open A is in the second space from the bottom.","Open D hangs just below the staff. Open G is way down, under two little ledger lines.","Stuck? After a few seconds the app shows you a hint."],exercises:[A("A or E?","A4:2 E5:2 E5:2 A4:2 E5:2 A4:2 A4:2 E5:2",{reps:2,reading:!0,holdSec:.6}),A("D or A?","D4:2 A4:2 A4:2 D4:2 D4:2 A4:2 D4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),A("All four strings","G3:2 E5:2 D4:2 A4:2 E5:2 G3:2 A4:2 D4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-long-tones",title:"Long Tones & Bow Control",summary:"A beautiful tone comes from a steady bow. Hold each open string for a full bow.",tips:["Divide the bow evenly: reach the middle exactly halfway through the note.","Listen for a clear sound with no scratch or whistle."],exercises:[A("Four slow bows","G3:4 D4:4 A4:4 E5:4",{reps:3,holdSec:4}),A("Whole-bow rhythm","G3:4 D4:4 A4:4 E5:4 E5:4 A4:4 D4:4 G3:4",{mode:"tempo",reps:2,bpm:60})]},{id:"b-bow-zones",title:"Whole Bows: 4 Bow Zones",summary:"Split the bow into four zones: frog, lower middle, upper middle, tip. Count 1-2-3-4 going down-bow, one zone per count, then 5-6-7-8 coming back up.",tips:["Before you start, find the four zones on your bow. Your teacher may mark them with little stickers or tape.","Down-bow (⊓) on 1-2-3-4: from the frog to the tip. Up-bow (V) on 5-6-7-8: from the tip back to the frog.","Move the same distance on every count. The orange dot shows where the string should be on the bow.","Keep the sound the same from frog to tip: use a little more weight near the tip, a little less at the frog."],exercises:[A("Open A, 8 counts","A4:4 A4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),A("Open D, 8 counts","D4:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),A("Open E and G","E5:4 E5:4 G3:4 G3:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("All four strings","G3:4 G3:4 D4:4 D4:4 A4:4 A4:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-first-finger",title:"First Finger",summary:"Place your first finger a whole step above each open string.",tips:["Keep your left wrist straight and your fingertips curved.","Press with the fingertip just enough to stop the string.","On the A string, first finger plays B. On E it plays F♯, on D it plays E, on G it plays A."],exercises:[A("A string: A–B","A4 B4 A4 B4",{reps:6,beats:2}),A("E string: E–F♯","E5 F#5 E5 F#5",{reps:6,beats:2}),A("D string: D–E","D4 E4@D D4 E4@D",{reps:6,beats:2}),A("G string: G–A","G3 A3 G3 A3",{reps:6,beats:2})]},{id:"b-second-finger",title:"Second Finger (High 2)",summary:"Second finger goes right next to third finger’s spot, a whole step above first finger.",tips:['In D and A major, second finger is "high": C♯ on A, F♯ on D, B on G, G♯ on E.',"Leave first finger down while you add second finger."],exercises:[A("A string: A B C♯","A4 B4 C#5 B4",{reps:6,beats:2}),A("D string: D E F♯","D4 E4@D F#4 E4@D",{reps:6,beats:2}),A("E string: E F♯ G♯","E5 F#5 G#5 F#5",{reps:4,beats:2}),A("G string: G A B","G3 A3 B3 A3",{reps:4,beats:2})]},{id:"b-hot-cross-buns",title:"First Song: Hot Cross Buns",summary:"Your first melody, on the A string with fingers 0–1–2.",tips:["Count steadily. Each short note gets half a beat."],exercises:[A("Slowly, note by note","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{reps:3}),A("In time","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{mode:"tempo",reps:3,bpm:72})]},{id:"b-reading-a",title:"Reading Music: A-String Notes",summary:"A, B and C♯ on the staff. Each finger moves the note up one line or space.",tips:["A is in a space, B is on the middle line, C♯ is in the next space up (with a sharp sign ♯).","Notes going up the staff = fingers going down onto the string."],exercises:[A("A, B, C♯","A4:2 B4:2 C#5:2 B4:2 A4:2 C#5:2 B4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),A("Add open E","E5:2 C#5:2 A4:2 B4:2 E5:2 B4:2 C#5:2 A4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-third-finger",title:"Third Finger",summary:"Third finger sits a half step above high second finger: D on A, G on D, C on G, A on E.",tips:["Third finger on A (D) should match the open D string an octave higher. Listen for that ring.","Keep fingers 1 and 2 down while you place 3."],exercises:[A("A string: up to D","A4 B4 C#5 D5 C#5 B4",{reps:4,beats:2}),A("D string: up to G","D4 E4@D F#4 G4 F#4 E4@D",{reps:4,beats:2}),A("Ringing D: open D, then 3rd finger D","D4:2 D5:2",{reps:6})]},{id:"b-octaves",title:"Octaves with Whole Bows",summary:"Play an open string for 8 counts, then the same note an octave higher with your finger for 8 counts, using all four bow zones each time.",tips:["An octave is the same note, higher. Open D and 3rd finger D on the A string are an octave apart.","When the octave is in tune, the open string underneath rings along with it. Listen for that ring!","1-2-3-4 down-bow, 5-6-7-8 up-bow, just like the bow-zone lesson."],exercises:[A("D octave: open D → 3rd finger on A","D4:4 D4:4 D5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("G octave: open G → 3rd finger on D","G3:4 G3:4 G4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("A octave: open A → 3rd finger on E","A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("E octave: 1st finger on D → open E","E4@D:4 E4@D:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("All four octaves","G3:4 G3:4 G4:4 G4:4 D4:4 D4:4 D5:4 D5:4 A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-mary-lamb",title:"Mary Had a Little Lamb",summary:"A classic tune for practising fingers 1, 2 and 3 on the A string.",tips:["Let each finger fall from above onto the string, like a hammer."],exercises:[A("Slowly","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{reps:2}),A("In time","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{mode:"tempo",reps:2,bpm:80})]},{id:"b-d-major",title:"D Major Scale",summary:"Your first scale: D string and A string, fingers 0-1-2-3.",tips:["The half steps are between 2 and 3 on each string: F♯–G and C♯–D. Keep those fingers touching.","Practise slowly with a drone in your ear. Play each note four times to settle the hand."],exercises:[A("Four on each note",rs(Q("D4","major",1,{up:!0,down:!1}),4),{reps:1,bpm:80}),A("Up and down",Q("D4"),{reps:4,beats:2}),A("In time",Q("D4"),{mode:"tempo",reps:4,bpm:72})]},{id:"b-twinkle",title:"Twinkle, Twinkle, Little Star",summary:"A tune that uses the A and E strings with fingers up to 2.",tips:["Watch the string crossing between A and E: move the arm, not the wrist."],exercises:[A("Slowly","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{reps:2}),A("In time","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{mode:"tempo",reps:2,bpm:80})]},{id:"b-a-major",title:"A Major Scale",summary:"The same finger pattern, moved over to the A and E strings.",tips:["Half steps fall between 2 and 3 again: C♯–D and G♯–A."],exercises:[A("Up and down",Q("A4"),{reps:4,beats:2}),A("In time",Q("A4"),{mode:"tempo",reps:4,bpm:76})]},{id:"b-fourth-finger",title:"Fourth Finger",summary:"Your little finger plays the same note as the next open string.",tips:["Keep the 4th finger curved. Let the hand lean towards it rather than stretching.","Check it against the open string: the two should sound identical."],exercises:[A("A string 4 = open E","E5@A:2 E5:2",{reps:6}),A("D string 4 = open A","A4@D:2 A4:2",{reps:6}),A("G string 4 = open D","D4@G:2 D4:2",{reps:6}),A("Walk up with 4","A4 B4 C#5 D5 E5@A D5 C#5 B4",{reps:4,beats:2})]},{id:"b-ode-to-joy",title:"Ode to Joy",summary:"Beethoven’s famous theme in D major. The graduation piece for Level 1.",tips:["Notice the dotted rhythm at the end of each phrase: long–short–long."],exercises:[A("Slowly","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{reps:2}),A("In time","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{mode:"tempo",reps:3,bpm:84})]}]},Xi={id:"elementary",title:"Elementary",subtitle:"Finger patterns, all four strings, rhythm and new keys",tolerance:30,lessons:[{id:"e-g-major",title:"G Major Scale, Two Octaves",summary:"Use all four strings in one scale: from open G up to G on the E string.",tips:["On the E string, second finger is LOW (G natural), touching first finger."],exercises:[A("One octave",Q("G3"),{reps:4,beats:2}),A("Two octaves",Q("G3","major",2),{reps:3}),A("Two octaves in time",Q("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-two",title:"Low Second Finger",summary:"Second finger slides back to touch first finger: C on A, F on D, B♭ on G, G on E.",tips:["Practise high and low 2 back to back. Feel the half-step difference.","Low 2 should touch the side of first finger."],exercises:[A("A string: C♯ vs C","B4 C#5 B4 C5",{reps:6,beats:2}),A("D string: F♯ vs F","E4@D F#4 E4@D F4",{reps:6,beats:2}),A("E string: G♯ vs G","F#5 G#5 F#5 G5",{reps:6,beats:2}),A("G string: B vs B♭","A3 B3 A3 Bb3",{reps:6,beats:2})]},{id:"e-c-major",title:"C Major Scale",summary:"Low 2 on the D and A strings, starting with third finger on the G string.",tips:["C major has no sharps: every 2nd finger is low except on the G string."],exercises:[A("Up and down",Q("C4"),{reps:4,beats:2}),A("In time",Q("C4"),{mode:"tempo",reps:4,bpm:84})]},{id:"e-lightly-row",title:"Lightly Row",summary:"A cheerful folk tune that crosses between the A and E strings.",tips:["Keep the bow close to the next string to make crossings easy."],exercises:[A("Slowly","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{reps:2}),A("In time","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{mode:"tempo",reps:3,bpm:92})]},{id:"e-bow-lanes",title:"Bow Lanes: Soft and Strong",summary:"Change lanes on purpose. Near the fingerboard sounds soft and gentle, nearer the bridge sounds strong and bright.",tips:["For a soft sound, move to lane 4 or 5 and use a lighter, faster bow.","For a strong sound, move to lane 2 and use more arm weight with a slower bow.","Too close to the bridge with too little weight makes a glassy whistle. Find the balance!"],exercises:[A("Soft lane (near the fingerboard)","A4:4",{reps:4,holdSec:2,check:"tone",lane:"tasto"}),A("Strong lane (near the bridge)","D4:4",{reps:4,holdSec:2,check:"tone",lane:"bridge"}),A("Back to the sweet spot","G3:4 D4:4 A4:4 E5:4",{reps:2,holdSec:2,check:"tone",lane:"sweet"})]},{id:"e-reading-dg",title:"Reading Music: D and G Strings",summary:"Notes below the staff and on the bottom lines: the D and G string notes.",tips:["E (D string, 1st finger) is on the bottom line. F♯ is in the first space, G on the second line.",'On the G string, A and B are below the staff. C sits on its own ledger line ("middle C").'],exercises:[A("D-string notes","D4:2 E4@D:2 F#4:2 G4:2 F#4:2 D4:2 G4:2 E4@D:2",{reps:2,reading:!0,holdSec:.6}),A("G-string notes","G3:2 A3:2 B3:2 C4:2 B3:2 G3:2 C4:2 A3:2",{reps:2,reading:!0,holdSec:.6})]},{id:"e-whole-bow-scales",title:"Whole-Bow Scales",summary:"A slow scale with a whole bow on every note: 4 counts each, alternating down-bow and up-bow, through all four zones.",tips:["Change notes exactly at the frog and the tip, without a bump in the sound.","Let each finger land just before the bow change."],exercises:[A("D major, whole bows","D4:4 E4:4 F#4:4 G4:4 A4:4 B4:4 C#5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),A("G major, whole bows","G3:4 A3:4 B3:4 C4:4 D4:4 E4:4 F#4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),A("Octave check: D4 / D5 / D4","D4:4 D5:4 D5:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2})]},{id:"e-eighths",title:"Rhythm: Eighth Notes",summary:"Two notes per beat. Use shorter bow strokes in the middle of the bow.",tips:['Count "1-and-2-and". Keep the bow strokes the same length.'],exercises:[A("Open strings in eighths",me("A4:0.5",8)+" "+me("E5:0.5",8)+" "+me("D4:0.5",8)+" "+me("G3:0.5",8),{mode:"tempo",reps:2,bpm:72}),A("D major in eighths",rs(Q("D4"),2,.5),{mode:"tempo",reps:2,bpm:72})]},{id:"e-dotted",title:"Rhythm: Dotted & Long Notes",summary:"Dotted quarter + eighth, half notes and whole notes. Save bow on the short notes.",tips:["A dotted note lasts one and a half beats. Use more bow for it, less for the short note after it."],exercises:[A("Dotted A major","A4:1.5 B4:0.5 C#5:1.5 D5:0.5 E5:1.5 F#5:0.5 G#5:1.5 A5:0.5 | A5:2 E5:2 C#5:2 A4:2",{mode:"tempo",reps:3,bpm:72}),A("Long and short","G3:4 D4:2 D4 D4 A4:3 A4 E5:4",{mode:"tempo",reps:3,bpm:72})]},{id:"e-arpeggios",title:"First Arpeggios",summary:"Arpeggios outline a chord: root, third, fifth, octave.",tips:["Tune each note against the open strings: the root and fifth often match an open string."],exercises:[A("D major",fe("D4"),{reps:4,beats:2}),A("A major",fe("A4"),{reps:4,beats:2}),A("G major, two octaves",fe("G3","major",2),{reps:3}),A("In time",fe("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-one",title:"Low First Finger & F Major",summary:"First finger moves back a half step: B♭ on A, F on E, E♭ on D.",tips:["Low 1 sits close to the nut. Keep the rest of the hand in place."],exercises:[A("A string: B vs B♭","A4 B4 A4 Bb4",{reps:6,beats:2}),A("E string: F♯ vs F","E5 F#5 E5 F5",{reps:6,beats:2}),A("F major scale",Q("F4","major",1,{flat:!0}),{reps:4,beats:2}),A("B♭ major scale",Q("Bb3","major",1,{flat:!0}),{reps:4,beats:2})]},{id:"e-minor",title:"Minor Scales",summary:"Natural minor scales in A, E and D. They sound darker than major.",tips:["A minor uses the same notes as C major, but starts on A."],exercises:[A("A minor",Q("A4","minor"),{reps:4,beats:2}),A("E minor",Q("E4","minor"),{reps:4,beats:2}),A("D minor",Q("D4","minor",1,{flat:!0}),{reps:4,beats:2}),A("A minor in time",Q("A3","minor",2),{mode:"tempo",reps:2,bpm:84})]},{id:"e-crossing-patterns",title:"String Crossing Patterns",summary:"Alternate a fingered note with the neighbouring open string. Smooth, small arm motions.",tips:["Stay close to both strings. The motion comes from the arm, with a relaxed wrist."],exercises:[A("Rocking A–E","C#5 E5 B4 E5 A4 E5 B4 E5",{mode:"tempo",reps:4,bpm:76,beats:.5}),A("Rocking D–A","F#4 A4 E4@D A4 D4 A4 E4@D A4",{mode:"tempo",reps:4,bpm:76,beats:.5}),A("Across all four","G3 D4 A4 E5 A4 D4 | B3 D4 A4 E5 A4 D4",{mode:"tempo",reps:3,bpm:72,beats:.5})]},{id:"e-minuet",title:"Minuet in G",summary:"From the Notebook for Anna Magdalena Bach. Your first classical piece.",tips:["A minuet is a dance in 3: lean into beat one of every bar."],exercises:[A("Slowly","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{reps:2,meter:3}),A("In time","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{mode:"tempo",reps:3,bpm:96,meter:3})]},{id:"e-amazing-grace",title:"Amazing Grace",summary:"A slow hymn in 3/4 that sings on the D and G strings.",tips:["Connect the notes with a smooth bow change. Imagine singing it."],exercises:[A("In time","D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4@D | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | D5:3 | D5:2 B4 | D5:1.5 B4:0.5 D5:0.5 B4:0.5 | G4:2 D4 | E4@D:1.5 G4:0.5 G4:0.5 E4@D:0.5 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:3",{mode:"tempo",reps:2,bpm:80,meter:3,pickup:1})]},{id:"e-speed",title:"Speed Builder",summary:"Play the same scale faster in three steps. Accuracy first, speed second.",tips:["Only move to the next tempo when you get 3 stars at the current one."],exercises:[A("G major 2 oct · ♩=72",Q("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72}),A("G major 2 oct · ♩=88",Q("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:88}),A("G major 2 oct · ♩=104",Q("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:104})]}]},or={id:"intermediate",title:"Intermediate",subtitle:"Third position, shifting, vibrato and double stops",tolerance:25,lessons:[{id:"i-third-position",title:"Third Position",summary:"Move the whole hand up so first finger plays where third finger used to be.",tips:["Your palm touches the edge of the violin body in third position: use it as a landmark.","The thumb moves with the hand. Keep it relaxed and opposite first/second finger."],exercises:[A("A string in 3rd","D5@A^3 E5@A^3 F#5@A^3 G5@A^3 F#5@A^3 E5@A^3",{reps:4,beats:2}),A("E string in 3rd","A5@E^3 B5@E^3 C#6@E^3 D6@E^3 C#6@E^3 B5@E^3",{reps:4,beats:2}),A("D string in 3rd","G4@D^3 A4@D^3 B4@D^3 C5@D^3 B4@D^3 A4@D^3",{reps:4,beats:2}),A("G string in 3rd","C4@G^3 D4@G^3 E4@G^3 F4@G^3 E4@G^3 D4@G^3",{reps:4,beats:2})]},{id:"i-shifting",title:"Shifting 1st ↔ 3rd",summary:"Slide the hand between positions on one finger, releasing pressure while you travel.",tips:["Lighten the finger during the shift, then press again on arrival.","Shift with the whole arm, thumb included. Don't stretch."],exercises:[A("Same-finger shift on A","B4@A^1:2 D5@A^3:2",{reps:8}),A("Same-finger shift on E","F#5@E^1:2 A5@E^3:2",{reps:8}),A("Shift on 2nd finger","C#5@A^1:2 E5@A^3:2",{reps:6}),A("Scale with a shift","A4 B4@A^1 C#5@A^1 D5@A^1 E5@A^3 F#5@A^3 G#5@A^3 A5@A^3 G#5@A^3 F#5@A^3 E5@A^3 D5@A^1 C#5@A^1 B4@A^1 A4",{reps:3})]},{id:"i-second-position",title:"Second Position",summary:"The in-between position: first finger plays C on the A string.",tips:["Second position has no landmark. Tune the first note carefully against an open string."],exercises:[A("C major in 2nd","C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2",{reps:4,beats:2}),A("Across strings in 2nd","F4@D^2 G4@D^2 A4@D^2 Bb4@D^2 C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2 C5@A^2 Bb4@D^2 A4@D^2 G4@D^2 F4@D^2",{reps:3})]},{id:"i-two-octave-scales",title:"Two-Octave Scales With Shifts",summary:"C, D and B♭ major across two octaves, shifting up for the top notes.",tips:["Plan the shift: it usually happens on the A or E string, from first to third position."],exercises:[A("C major, 2 octaves",Q("C4","major",2),{reps:3}),A("D major, 2 octaves",Q("D4","major",2),{reps:3}),A("B♭ major, 2 octaves",Q("Bb3","major",2,{flat:!0}),{reps:3}),A("D major in time",Q("D4","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:80})]},{id:"i-vibrato",title:"Vibrato Basics",summary:"A gentle rocking of the finger that warms the tone. The app checks the pitch wobble.",tips:["Start slowly: rock the finger back from the note (flat) and return to it.","Keep the thumb soft. The motion comes from the wrist or forearm, not from squeezing.","The app looks for a pitch wave of at least ±10 cents, centred on the note."],exercises:[A("Vibrato on 3rd finger","D5:4 G4:4 A5:4",{reps:2,holdSec:3,check:"vibrato"}),A("Vibrato on 2nd finger","C#5:4 F#4:4 G#5:4",{reps:2,holdSec:3,check:"vibrato"}),A("Vibrato in 3rd position","E5@A^3:4 F#5@A^3:4 G5@A^3:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"i-contact-point",title:"Contact Point & Dynamics",summary:"Great players change contact point, weight and speed together. Play soft near the fingerboard and loud near the bridge, always with a clean tone.",tips:["Higher notes (shorter strings) need the bow closer to the bridge.","Crescendo = slowly move towards the bridge while adding weight. Diminuendo = the reverse."],exercises:[A("Piano on fingered notes","B4:4 C#5:4 D5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),A("Forte on fingered notes","E4@D:4 F#4:4 G4:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),A("Even long tones in 3rd position","D5@A^3:4 E5@A^3:4 F#5@A^3:4",{reps:2,holdSec:3,check:"steady"})]},{id:"i-reading-high",title:"Reading High Notes",summary:"Ledger lines above the staff: the notes of the E string in 3rd position and higher.",tips:["Count ledger lines from the staff: A (1st ledger line above), B above it, C on the 2nd line, D above it."],exercises:[A("E-string high notes","G5:2 A5:2 B5:2 C#6:2 D6:2 B5:2 A5:2 G5:2",{reps:2,reading:!0,holdSec:.6}),A("Mixed jumps","A5:2 D6:2 B5:2 E6:2 C#6:2 A5:2 E6:2 D6:2",{reps:2,reading:!0,holdSec:.6})]},{id:"i-chromatic",title:"Chromatic Scale",summary:"Every half step from G to A on the E string. Trains fine finger placement.",tips:["Slide the same finger for sharps (1–1, 2–2…), keeping the fingers close to the string."],exercises:[A("G string",as("G3","D4"),{reps:2}),A("Full first position",as("G3","B5"),{reps:2})]},{id:"i-double-stops",title:"Double Stops",summary:"Play two strings at once. Balance the bow weight evenly between them.",tips:["Find the bow level where both strings sound equally.","Pitch detection can only follow one voice, so the app accepts either note. Listen for a ringing, beat-free sound."],exercises:[A("Open fifths","G3+D4:4 D4+A4:4 A4+E5:4",{reps:3,check:"double",holdSec:2}),A("Fingered + open","B4+E5:2 C#5+E5:2 D5+E5:2 E5+E5@A:2",{reps:3,check:"double",holdSec:1.5}),A("Sixths on D and A","F#4+D5:2 G4+E5:2 A4+F#5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"i-sixteenths",title:"Sixteenth Notes",summary:"Four notes per beat. Small, even strokes in the upper half of the bow.",tips:["Lock the left fingers to the bow. Both hands must change at exactly the same time."],exercises:[A("Each note four times",rs(Q("D4","major",1),4,.25),{mode:"tempo",reps:2,bpm:66}),A("Running scale",Q("G3","major",2,{beats:.25}),{mode:"tempo",reps:3,bpm:72})]},{id:"i-triplets",title:"Triplets & Syncopation",summary:"Three notes per beat, and accents off the beat.",tips:["For syncopation, place the long note between the clicks and feel the click underneath it."],exercises:[A("Triplet scale",rs(Q("A4","major",1),3,1/3),{mode:"tempo",reps:2,bpm:72}),A("Syncopation","A4:0.5 B4 C#5 D5:0.5 | E5:0.5 F#5 G#5 A5:0.5 | A5:0.5 G#5 F#5 E5:0.5 | D5:0.5 C#5 B4 A4:0.5",{mode:"tempo",reps:3,bpm:72})]},{id:"i-arpeggios",title:"Two-Octave Arpeggios",summary:"Major and minor arpeggios across two octaves, with a shift at the top.",tips:["Each arpeggio note is a chord tone: listen for the open strings ringing in sympathy."],exercises:[A("G major",fe("G3","major",2),{reps:3}),A("A major",fe("A3","major",2),{reps:3}),A("D minor",fe("D4","minor",2,{flat:!0}),{reps:3}),A("B♭ major",fe("Bb3","major",2,{flat:!0}),{reps:3})]},{id:"i-minor-forms",title:"Harmonic & Melodic Minor",summary:"The raised 7th (harmonic) and raised 6th and 7th going up (melodic).",tips:["Harmonic minor has an augmented second: an extra-wide step between 6 and 7."],exercises:[A("A harmonic minor",Q("A3","harmonic",2),{reps:2}),A("A melodic minor",Q("A3","melodic",2),{reps:2}),A("G melodic minor",Q("G3","melodic",2,{flat:!0}),{reps:2}),A("D harmonic minor",Q("D4","harmonic",2,{flat:!0}),{reps:2})]},{id:"i-canon",title:"Canon Theme (Pachelbel)",summary:"Long, singing notes in D major. Ideal for tone, bow distribution and vibrato.",tips:["Use the whole bow on every half note. Add vibrato on the long notes once it feels natural."],exercises:[A("Bass-line melody","F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2",{mode:"tempo",reps:3,bpm:66}),A("Canon-style variation","D5 C#5 D5 D4 C#4 A4 E4@D F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4@D G4 F#4 E4@D",{mode:"tempo",reps:2,bpm:72})]},{id:"i-greensleeves",title:"Greensleeves",summary:"A haunting English tune in A minor. Shape each phrase like a sentence.",tips:["Use a little more bow on the high E and slightly less on the following notes."],exercises:[A("In time","A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4@D:2 A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3",{mode:"tempo",reps:2,bpm:96,meter:3,pickup:1})]},{id:"i-ode-third",title:"Ode to Joy in Third Position",summary:"A familiar tune in a new place: the whole melody stays in third position.",tips:["Avoid open strings so the tone stays even. Your hand never leaves third position."],exercises:[A("In 3rd position","C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | C#5^3:1.5 B4^3:0.5 B4^3:2 | C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | B4^3:1.5 A4^3:0.5 A4^3:2",{mode:"tempo",reps:3,bpm:84})]}]},ar={id:"advanced",title:"Advanced",subtitle:"High positions, three octaves, thirds, harmonics and speed",tolerance:18,lessons:[{id:"a-fifth-position",title:"Fourth & Fifth Positions",summary:"Climb higher on the E and A strings. The fingers get closer together as you go up.",tips:["Bring the thumb under the neck and let the elbow swing to the right as you go higher."],exercises:[A("E string, 4th position","B5@E^4 C#6@E^4 D6@E^4 E6@E^4 D6@E^4 C#6@E^4",{reps:4,beats:2}),A("E string, 5th position","C6@E^5 D6@E^5 E6@E^5 F6@E^5 E6@E^5 D6@E^5",{reps:4,beats:2}),A("A string, 5th position","F5@A^5 G5@A^5 A5@A^5 Bb5@A^5 A5@A^5 G5@A^5",{reps:4,beats:2})]},{id:"a-shift-ladder",title:"Shifting Ladder",summary:"Shift 1 → 3 → 5 and back on one string, with the same finger.",tips:["Shifts get shorter as you go higher. Hear the target note before you move."],exercises:[A("First finger ladder (A string)","B4@A^1:2 D5@A^3:2 F#5@A^5:2 D5@A^3:2",{reps:6}),A("Second finger ladder (E string)","G#5@E^1:2 B5@E^3:2 D6@E^5:2 B5@E^3:2",{reps:6}),A("Third finger ladder (D string)","G4@D^1:2 B4@D^3:2 D5@D^5:2 B4@D^3:2",{reps:6})]},{id:"a-three-octave-g",title:"Three-Octave G Major",summary:"The essential three-octave scale, from the open G to the very top of the E string.",tips:["Standard fingering: shift to 3rd on A, then 5th and 7th position on E. Keep the hand frame steady."],exercises:[A("Slowly",Q("G3","major",3),{reps:2}),A("In time",Q("G3","major",3,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-arps",title:"Three-Octave Arpeggios",summary:"Major and minor arpeggios through three octaves.",tips:["Shift on the note before the string change so the arrival note is secure."],exercises:[A("G major",fe("G3","major",3),{reps:2}),A("G minor",fe("G3","minor",3,{flat:!0}),{reps:2}),A("A major",fe("A3","major",3),{reps:2})]},{id:"a-thirds",title:"Broken Thirds",summary:"Scales in broken thirds develop the hand frame and the ear.",tips:["Think of finger pairs: 1–3, 2–4. Keep the lower finger down while you play the upper one."],exercises:[A("G major thirds",es("G3","major",2),{reps:2}),A("D major thirds",es("D4","major",2),{reps:2}),A("Thirds in time",es("A3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-harmonics",title:"Natural Harmonics",summary:"Touch the string lightly at its midpoint, without pressing, for a flute-like tone.",tips:["The octave harmonic is exactly halfway along the string, where 4th position 3rd finger would be.","Use a fast, light bow near the fingerboard."],exercises:[A("Octave harmonics","G4@G:4 D5@D:4 A5@A:4 E6@E:4",{reps:3,check:"harmonic",holdSec:1.5}),A("Open string, then harmonic","A4:2 A5@A:2 E5:2 E6@E:2",{reps:4,check:"harmonic",holdSec:1})]},{id:"a-double-thirds",title:"Double Stops: Thirds & Sixths",summary:"Two fingered notes at once. Tune the lower note first, then fit the upper note to it.",tips:["Thirds are fingered 1–3 or 2–4. Sixths are 1–2, 2–3 or 3–4 on neighbouring strings."],exercises:[A("D major thirds","D4+F#4:2 E4+G4:2 F#4+A4:2 G4+B4:2 A4+C#5:2 B4+D5:2",{reps:3,check:"double",holdSec:1.5}),A("G major sixths","B3+G4:2 C4+A4:2 D4+B4:2 E4+C5:2 F#4+D5:2 G4+E5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"a-tone-colours",title:"Tone Colours: Sul Tasto & Sul Ponticello",summary:"Composers sometimes ask for special colours: sul tasto (over the fingerboard, misty) and sul ponticello (at the bridge, glassy). Control them on purpose.",tips:["Sul tasto: light, fast bow over the fingerboard.","Sul ponticello: bow very close to the bridge with light weight, bringing out the high harmonics.","Then return to a rich, clean ordinario (normal) sound."],exercises:[A("Sul tasto","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),A("Sul ponticello","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),A("Ordinario, even bow","G4:4 D5:4 A5:4",{reps:2,holdSec:3,check:"steady"})]},{id:"a-detache-etude",title:"Détaché Étude",summary:"An original study in even sixteenths, mixing scale runs and string crossings.",tips:["Play at the balance point of the bow. Every note should be the same length and volume."],exercises:[A("Étude · ♩=72","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:72,beats:.25}),A("Étude · ♩=96","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:96,beats:.25})]},{id:"a-vibrato-scale",title:"Vibrato on Every Note",summary:"Continuous vibrato through a slow scale, without stopping between notes.",tips:["Keep the vibrato going through the finger change: the next finger starts vibrating as it lands."],exercises:[A("D major with vibrato",Q("D4","major",2),{reps:1,holdSec:1.8,check:"vibrato"}),A("Wider, slower vibrato","A4@D^3:4 B4@D^3:4 C#5@A^3:4 D5@A^3:4",{reps:2,holdSec:2.5,check:"vibrato"})]},{id:"a-bariolage",title:"Bariolage",summary:"Rapid alternation between a stopped note and an open string, like a Baroque prelude.",tips:["A small circular arm motion drives the crossing. The left hand only changes every few notes."],exercises:[A("A against open E",me("C#5 E5 A4 E5",2)+" "+me("D5 E5 B4 E5",2)+" "+me("C#5 E5 A4 E5",2)+" "+me("B4 E5 G#4 E5",2),{mode:"tempo",reps:2,bpm:76,beats:.25}),A("D against open A",me("F#4 A4 D4 A4",2)+" "+me("G4 A4 E4@D A4",2)+" "+me("F#4 A4 D4 A4",2)+" "+me("E4@D A4 C#4 A4",2),{mode:"tempo",reps:2,bpm:84,beats:.25})]},{id:"a-chromatic-shifts",title:"Two-Octave Chromatic Scale",summary:"Chromatic scale from D to D two octaves up, with shifts on the E string.",tips:["Keep half steps narrow. Upper half steps are smaller than you think."],exercises:[A("D to D",as("D4","D6"),{reps:2}),A("In time",as("D4","D6",{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-minor",title:"Three-Octave Melodic Minor",summary:"A melodic minor over three octaves: the scale that tests everything.",tips:["Remember: raised 6 and 7 on the way up, natural on the way down."],exercises:[A("A melodic minor",Q("A3","melodic",3),{reps:2}),A("G melodic minor",Q("G3","melodic",3,{flat:!0}),{reps:2})]},{id:"a-caprice",title:"Arpeggio Caprice",summary:"An original étude of broken chords through a chord progression.",tips:["Prepare the chord shape in the left hand before the bow arrives."],exercises:[A("Chord progression","G3 D4 B4 G5 B4 D4 | A3 E4 C5 A5 C5 E4 | A3 D4 A4 D5 A4 D4 | G3 D4 B4 G5 D5 B4 | C4 E4 C5 G5 E5 C5 | D4 F#4 C5 A5 F#5 D5 | G3 G4 D5 B5 G5 D5 | G3:2",{mode:"tempo",reps:2,bpm:80,beats:.5})]}]},rr={id:"master",title:"Master",subtitle:"The top of the fingerboard, precision intonation and virtuosity",tolerance:12,lessons:[{id:"m-seventh-position",title:"Seventh Position & Beyond",summary:"The highest register of the E string, up to two octaves above open E.",tips:["Notes are very close together up here: let the fingers overlap slightly.","Bow closer to the bridge so the short string speaks clearly."],exercises:[A("7th position","E6@E^7 F#6@E^7 G6@E^7 A6@E^7 G6@E^7 F#6@E^7",{reps:4}),A("Up to E7","E6@E G#6@E B6@E E7@E B6@E G#6@E E6@E",{reps:3,beats:2})]},{id:"m-three-octave-scales",title:"Three-Octave Scales in Every Key",summary:"Major scales from A, B♭, C and D through three octaves, with a single fingering system.",tips:["Use the same shifting pattern for every key: change position on the same scale degrees."],exercises:[A("A major",Q("A3","major",3),{reps:1}),A("B♭ major",Q("Bb3","major",3,{flat:!0}),{reps:1}),A("C major",Q("C4","major",3),{reps:1}),A("D major",Q("D4","major",3),{reps:1}),A("A major in time",Q("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-precision",title:"Precision Intonation",summary:"Pure intervals at a ±8 cent tolerance: fifths, fourths and octaves.",tips:["Play with a drone or against the open strings. Pure intervals have no beating."],exercises:[A("Octaves against open strings","G3:2 G4@D:2 D4:2 D5@A:2 A4:2 A5@E:2",{reps:3,tol:8}),A("Fifths and fourths","D4:2 A4@D:2 A4:2 E5@A:2 E5:2 B5:2 B5:2 E6:2",{reps:3,tol:8}),A("Leading notes","C#5:2 D5:2 G#5:2 A5:2 F#4:2 G4:2 B3:2 C4:2",{reps:3,tol:8})]},{id:"m-octaves",title:"Broken Octaves",summary:"Octaves with 1st and 4th fingers, keeping the frame of the hand fixed as it shifts.",tips:["Don't release the hand shape while shifting: the 1–4 frame travels as one unit."],exercises:[A("G major octaves",Qn("G3","major"),{reps:2}),A("D major octaves",Qn("D4","major"),{reps:2}),A("Double-stop octaves","G3+G4:2 A3+A4:2 B3+B4:2 C4+C5:2 D4+D5:2",{reps:2,check:"double",holdSec:1.5})]},{id:"m-arps-advanced",title:"Dominant & Diminished Arpeggios",summary:"Four-note arpeggios: dominant 7th and diminished 7th through three octaves.",tips:["Diminished 7ths are all minor thirds: the same finger spacing repeats all the way up."],exercises:[A("D dominant 7th",fe("D4","dom7",2),{reps:2}),A("G diminished 7th",fe("G3","dim7",3,{flat:!0}),{reps:2}),A("G major in time",fe("G3","major",3,{beats:1/3}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-vibrato-high",title:"Expressive Vibrato up High",summary:"Narrow, fast vibrato on long notes in high positions.",tips:["Up high, use a narrower vibrato: the string is shorter, so small motions move the pitch more."],exercises:[A("Long notes, 5th–7th position","D6@E^5:4 E6@E^5:4 F#6@E^7:4 G6@E^7:4 A6@E^7:4",{reps:2,holdSec:3,check:"vibrato"}),A("Singing on the G string","D4@G:4 G4@G:4 B4@G:4 D5@G:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"m-velocity",title:"Velocity Étude",summary:"Original moto-perpetuo study: continuous sixteenths across the full range.",tips:["Practise in rhythms (long–short, short–long) away from the app, then return for a clean run."],exercises:[A("♩=96",Q("G3","major",3,{beats:.25})+" "+fe("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:96}),A("♩=120",Q("G3","major",3,{beats:.25})+" "+fe("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:120}),A("♩=132",Q("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:132})]},{id:"m-lullaby",title:"Brahms Lullaby up High",summary:"A simple melody played entirely in high positions on the E string. Pure, sweet tone.",tips:["Stay on the E string. Shift slowly, with an expressive slide where the phrase allows."],exercises:[A("On the E string","B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 D6@E:0.5 G6@E F#6@E:1.5 E6@E:0.5 E6@E D6@E | A5@E:0.5 B5@E:0.5 C6@E A5@E A5@E:0.5 B5@E:0.5 C6@E:2 | A5@E:0.5 C6@E:0.5 F#6@E:0.5 E6@E:0.5 D6@E F#6@E G6@E:2",{mode:"tempo",reps:2,bpm:72,meter:3})]},{id:"m-prelude",title:"Prelude in E (original)",summary:"A bariolage prelude in the Baroque style, crossing three strings at speed.",tips:["The open E rings throughout. Keep the bow arm relaxed and let the strings do the work."],exercises:[A("Prelude",me("E5 B4 G#4 B4",2)+" "+me("E5 C#5 A4 C#5",2)+" "+me("E5 D5@A B4 D5@A",2)+" "+me("E5 B4 G#4 B4",2)+" "+me("F#5 D#5 B4 D#5",2)+" E5:4",{mode:"tempo",reps:2,bpm:100,beats:.25})]},{id:"m-recital",title:"Master’s Recital",summary:"The final exam: a three-octave scale, arpeggio, thirds and a high-position melody at ±12 cents.",tips:["Warm up first. Treat it like a performance: one clean run counts."],exercises:[A("Three-octave D major",Q("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Three-octave D arpeggio",fe("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Thirds in D",es("D4","major",2,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Cantabile","F#6@E^7:2 E6@E:1 D6@E:1 C#6@E:2 B5@E:2 A5@E:2 B5@E:2 C#6@E:4",{mode:"tempo",reps:2,bpm:60})]}]},ft=[Qi,Xi,or,ar,rr];for(const n of[Qi,Xi])for(const e of n.lessons)for(const t of e.exercises)t.maxPos??(t.maxPos=1);const Ee=ft.flatMap(n=>n.lessons.map(e=>({level:n,lesson:e}))),pn="vaw.lessons.progress.v1",qi="vaw.lessons.settings.v1";function mn(n,e){try{const t=localStorage.getItem(n);return t?JSON.parse(t):e}catch{return e}}function Bt(n,e){try{localStorage.setItem(n,JSON.stringify(e))}catch{}}let Ot=mn(pn,{});const Wi=(n,e)=>`${n}#${e}`;function Fe(n,e){return Ot[Wi(n,e)]||{stars:0,best:0,plays:0,last:0}}function cr(n,e,t,s){const i=Fe(n,e),o={stars:Math.max(i.stars,s),best:Math.max(i.best,t),plays:i.plays+1,last:Date.now()};return Ot[Wi(n,e)]=o,Bt(pn,Ot),{improved:s>i.stars||t>i.best,record:o}}function Vi(n){let e=0;return n.exercises.forEach((t,s)=>{e+=Fe(n.id,s).stars}),{got:e,max:n.exercises.length*3}}function Ve(n){return n.exercises.every((e,t)=>Fe(n.id,t).stars>=1)}function cs(n){if(fn().unlockAll)return!0;const e=Ee.findIndex(t=>t.lesson.id===n);return e<=0?!0:Ve(Ee[e-1].lesson)}function Xs(){for(const n of Ee)if(!Ve(n.lesson))return cs(n.lesson.id)?n:null;return Ee[Ee.length-1]}function lr(n){return{done:n.lessons.filter(Ve).length,total:n.lessons.length}}function dr(){let n=0,e=0,t=0;for(const s of ft)for(const i of s.lessons){Ve(i)&&n++;const o=Vi(i);e+=o.got,t+=o.max}return{done:n,total:Ee.length,stars:e,maxStars:t}}function hr(){Ot={},Bt(pn,Ot)}function fn(){return{unlockAll:!1,waitMode:!1,tempoPct:100,drone:!1,click:!0,volume:.5,showNames:!0,dailyGoal:10,rewardSounds:!0,...mn(qi,{})}}function Xn(n){Bt(qi,n)}const ms="vaw.lessons.practice.v1";let Me=mn(ms,{days:{},plans:{}});function ot(n=new Date){return`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`}function ur(n){if(!(n>0))return;const e=ot();Me.days[e]=(Me.days[e]||0)+n,Bt(ms,Me)}function qn(){const n=fn().dailyGoal||10,e=(Me.days[ot()]||0)/6e4;let t=0;const s=new Date;for((Me.days[ot(s)]||0)<6e4&&s.setDate(s.getDate()-1);(Me.days[ot(s)]||0)>=6e4;)t++,s.setDate(s.getDate()-1);return{todayMin:e,goalMin:n,streak:t}}function Wn(){const n=ot();let e=Me.plans[n];if(!e){const t=[],i=Ee.filter(u=>cs(u.lesson.id)).filter(u=>u.lesson.exercises.some(p=>p.check==="tone"||p.check==="steady")),o=i[i.length-1]||Ee[0],a=Math.max(0,o.lesson.exercises.findIndex(u=>u.check==="tone"||u.check==="steady"));t.push({kind:"warmup",lessonId:o.lesson.id,ex:a});const r=Xs(),c=Ee.filter(u=>Ve(u.lesson)&&u!==r&&u!==o),h=[];for(const u of c)u.lesson.exercises.forEach((p,m)=>{const f=Fe(u.lesson.id,m);h.push({lessonId:u.lesson.id,ex:m,score:f.stars*10+(Date.now()-f.last<864e5?15:0)-Math.min(10,(Date.now()-f.last)/864e5)})});h.sort((u,p)=>u.score-p.score);const l=new Set;for(const u of h)if(!l.has(u.lessonId)&&(l.add(u.lessonId),t.push({kind:"review",lessonId:u.lessonId,ex:u.ex}),l.size>=2))break;if(r){let u=r.lesson.exercises.findIndex((p,m)=>Fe(r.lesson.id,m).stars<1);u<0&&(u=0),t.push({kind:"new",lessonId:r.lesson.id,ex:u})}e={items:t.filter((u,p)=>t.findIndex(m=>m.lessonId===u.lessonId&&m.ex===u.ex)===p).map(u=>({...u,done:!1}))},Me.plans={[n]:e},Bt(ms,Me)}return e.items}function pr(n,e){const t=Me.plans[ot()];if(!t)return!1;let s=!1;for(const i of t.items)!i.done&&i.lessonId===n&&i.ex===e&&(i.done=!0,s=!0);return s&&Bt(ms,Me),s}const mr="http://www.w3.org/2000/svg",qs=10,Gs=qs/2,Se=30,fr=93,Ui=["#c46a2a","#3f7cc4","#b08a1e","#c24848"],gr=[[0,0],[0,1],[1,0],[1,1],[2,0],[3,0],[3,1],[4,0],[4,1],[5,0],[5,1],[6,0]],Ar=[[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[4,-1],[4,0],[5,-1],[5,0],[6,-1],[6,0]],br=["C","D","E","F","G","A","B"],Dr={1:"♯","-1":"♭",0:"♮"};function Vn(n,e){const t=(n%12+12)%12,[s,i]=(e?Ar:gr)[t];return{step:(Math.floor(n/12)-1)*7+s,acc:i,letter:br[s]}}function Er(n){const e=[];for(const s of[4,2,1,.5,.25])e.push({base:s,dot:!1,len:s}),e.push({base:s,dot:!0,len:s*1.5});let t=e[0];for(const s of e)Math.abs(s.len-n)<Math.abs(t.len-n)&&(t=s);return{...t,triplet:Math.abs(n-1/3)<.01||Math.abs(n-2/3)<.01}}function J(n,e={},t=null,s=null){const i=document.createElementNS(mr,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}const Br="M17,33 C12,34 10,27 15,25.5 C21,24 25,30 23,35 C21,41 11,42 7.5,36 C3,29 8,20 15,14 C21,8.5 23,1 21,-7 C19.5,-12 15.5,-11 15,-4 L19,47 C19.8,53 15,56 11.5,53.5";class yr{constructor(e){this.wrap=document.createElement("div"),this.wrap.className="ls-staff-wrap",e.appendChild(this.wrap),this.showNames=!0,this._items=[]}render(e,t={}){this.notes=e,this.opts=t;const s=t.meter||4,i=t.pickup||0,o=i?s-i:0;this.wrap.innerHTML="",this._items=[];let a=Se,r=Se+8;const c=e.map(x=>{if(x.rest)return{rest:!0};const _=Math.min(...x.midis)>=fr,k=[...new Set(x.midis)].sort((L,G)=>L-G).map(L=>Vn(_?L-12:L,x.flat));for(const L of k)a=Math.min(a,L.step),r=Math.max(r,L.step);return{heads:k,ottava:_}}),l=34+Math.max(0,r-(Se+8))*Gs+14,d=x=>l+(Se+8-x)*Gs,u=d(Se),p=Math.max(0,Se-a)*Gs,m=u+p+34,f=m+26;let g=58,C=o;const M=[],w=[];e.forEach((x,_)=>{var L;const k=(L=c[_].heads)!=null&&L.some(G=>G.acc!==0)?10:0;g+=k,M.push(g),g+=30+Math.min(4,x.beats)*9,C+=x.beats,Math.abs(C/s-Math.round(C/s))<1e-6&&_<e.length-1&&(w.push(g-8),g+=6)});const F=g+20,b=J("svg",{class:"ls-staff",width:F,height:f,viewBox:`0 0 ${F} ${f}`});this.svg=b,this.highlight=J("rect",{class:"ls-staff-hl",x:-100,y:4,width:36,height:f-8,rx:8},b);for(let x=0;x<5;x++){const _=l+x*qs;J("line",{x1:8,x2:F-8,y1:_,y2:_,class:"ls-st-line"},b)}J("line",{x1:8,x2:8,y1:l,y2:u,class:"ls-st-line"},b),J("line",{x1:F-8,x2:F-8,y1:l,y2:u,class:"ls-st-bar end"},b);for(const x of w)J("line",{x1:x,x2:x,y1:l,y2:u,class:"ls-st-line"},b);J("path",{d:Br,class:"ls-st-clef",transform:`translate(6 ${l}) scale(0.95)`},b),J("circle",{cx:6+11*.95,cy:l+52*.95,r:2.6,class:"ls-st-clefdot"},b),J("text",{x:40,y:l+18,class:"ls-st-time"},b,String(s)),J("text",{x:40,y:l+38,class:"ls-st-time"},b,"4"),J("text",{x:10,y:m,class:"ls-st-rowlabel"},b,"Note"),J("text",{x:10,y:18,class:"ls-st-rowlabel"},b,"Finger");let D=0,y=new Map,E=o,S=0;e.forEach((x,_)=>{const k=J("g",{class:"ls-st-note"},b),L=M[_],G=c[_],$=Er(x.beats);if(G.rest)this._drawRest(k,L,d(Se+4),$);else{const T=G.heads,K=$.base<=1,U=(T[0].step+T[T.length-1].step)/2<Se+4;for(const N of T){const z=d(N.step);for(let q=Se-2;q>=N.step;q-=2)J("line",{x1:L-10,x2:L+10,y1:d(q),y2:d(q),class:"ls-st-ledger"},k);for(let q=Se+10;q<=N.step;q+=2)J("line",{x1:L-10,x2:L+10,y1:d(q),y2:d(q),class:"ls-st-ledger"},k);const H=y.has(N.step)?y.get(N.step):0;N.acc!==H&&(J("text",{x:L-12,y:z+5,class:"ls-st-acc"},k,Dr[N.acc]),y.set(N.step,N.acc)),J("ellipse",{cx:L,cy:z,rx:6.2,ry:4.4,transform:`rotate(-20 ${L} ${z})`,class:`ls-st-head${K?"":" open"}`},k),$.dot&&J("circle",{cx:L+10,cy:N.step%2===0?z-3:z,r:1.6,class:"ls-st-dot"},k)}if($.base<4){const N=d(T[0].step),z=d(T[T.length-1].step),H=U?L+5.6:L-5.6,q=U?N:z,O=U?z-34:N+34;J("line",{x1:H,x2:H,y1:q,y2:O,class:"ls-st-stem"},k);const W=$.base===.5?1:$.base===.25?2:0;for(let V=0;V<W;V++){const ce=O+(U?V*7:-V*7),xe=U?`M${H},${ce} c1,6 10,8 8,18 c2,-8 -4,-12 -8,-13 z`:`M${H},${ce} c1,-6 10,-8 8,-18 c2,8 -4,12 -8,13 z`;J("path",{d:xe,class:"ls-st-flag"},k)}$.triplet&&J("text",{x:L,y:U?O-4:O+12,class:"ls-st-trip"},k,"3")}if(G.ottava){const N=d(T[T.length-1].step);J("text",{x:L,y:Math.max(32,(U?N-38:N)-10),class:"ls-st-8va"},k,"8va")}if(this.opts.bowMarks){const N=d(T[T.length-1].step),z=Math.max(30,Math.min(l-8,N-12));S++%2===0?J("path",{d:`M${L-6},${z} L${L-6},${z-9} L${L+6},${z-9} L${L+6},${z}`,class:"ls-st-bowmark"},k):J("path",{d:`M${L-5},${z-10} L${L},${z} L${L+5},${z-10}`,class:"ls-st-bowmark"},k)}const ae=Ui[x.string]??"currentColor";if(x.finger!=null){const N=this.opts.check==="harmonic"&&x.offset===12;J("text",{x:L,y:18,class:"ls-st-finger",fill:ae},k,N?"◦":String(x.finger)).classList.toggle("hidden-name",!this.showNames)}const re=x.midis.map(N=>{const z=Vn(N,x.flat);return z.letter+(z.acc===1?"♯":z.acc===-1?"♭":"")}).join("+");J("text",{x:L,y:m,class:"ls-st-name",fill:ae},k,re).classList.toggle("hidden-name",!this.showNames),J("text",{x:L,y:m+15,class:"ls-st-str"},k,x.string!=null?it[x.string].name:"").classList.toggle("hidden-name",!this.showNames)}E+=x.beats,w[D]!=null&&Math.abs(E/s-Math.round(E/s))<1e-6&&(y=new Map,D++),this._items.push({g:k,x:L})}),this.wrap.appendChild(b),this.setCurrent(-1)}_drawRest(e,t,s,i){if(i.base>=2){const o=i.base===4?s-qs:s-4;J("rect",{x:t-6,y:o,width:12,height:5,class:"ls-st-rest"},e);return}if(i.base===1){J("path",{d:`M${t-2},${s-14} l6,7 l-5,6 l6,7 c-5,-2 -8,1 -4,6`,class:"ls-st-restq"},e);return}J("circle",{cx:t-2,cy:s-4,r:2.4,class:"ls-st-rest"},e),J("path",{d:`M${t-2},${s-3} l7,-2 l-5,14`,class:"ls-st-restq"},e)}setShowNames(e){this.showNames=e;for(const t of this.wrap.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))t.classList.toggle("hidden-name",!e)}revealName(e){const t=this._items[e];if(t)for(const s of t.g.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))s.classList.remove("hidden-name")}setCurrent(e){var i,o;const t=this._items[e];for(const a of this._items)a.g.classList.remove("current");if(!t){this.highlight.setAttribute("x",-100);return}t.g.classList.add("current"),this.highlight.setAttribute("x",t.x-18);const s=t.x-this.wrap.clientWidth/3;(o=(i=this.wrap).scrollTo)==null||o.call(i,{left:Math.max(0,s),behavior:"smooth"})}setResult(e,t){const s=this._items[e];s&&(s.g.classList.remove("good","ok","bad"),t&&s.g.classList.add(t==="clean"?"good":t==="late"?"ok":"bad"))}clearResults(){for(const e of this._items)e.g.classList.remove("good","ok","bad")}}const Ji="vaw.bowcoach.calibration.v1",et={tasto:1.5,sweet:2.4,bridge:3.8,clean:.75,calibrated:!1};function Gr(){try{const n=localStorage.getItem(Ji);return n?{...et,...JSON.parse(n)}:{...et}}catch{return{...et}}}function Cr(n){try{localStorage.setItem(Ji,JSON.stringify(n))}catch{}}const Ie=2048;let Mt=null;function vr(n,e,t,s,i){const o=2*Math.PI*s/i,a=2*Math.cos(o);let r=0,c=0;for(let h=0;h<t;h++){const l=n[e+h]*Mt[h]+a*r-c;c=r,r=l}return r*r+c*c-a*r*c}class Fr{constructor(){this.cal=Gr(),this._levels=[],this._smooth=null,this.reset()}reset(){this._levels=[],this._smooth=null,this.last=null}setCalibration(e){this.cal={...e},Cr(this.cal)}analyze(e,t,s){const i=performance.now();if(!e||e.length<Ie)return this.last=null;if(!Mt){Mt=new Float32Array(Ie);for(let S=0;S<Ie;S++)Mt[S]=.5-.5*Math.cos(2*Math.PI*S/(Ie-1))}const o=e.length-Ie;let a=0,r=0;for(let S=0;S<Ie;S++){const x=e[o+S];a+=x*x;const _=x*Mt[S];r+=_*_}const c=Math.sqrt(a/Ie),h=20*Math.log10(c+1e-9);for(s&&h>-55?this._levels.push({t:i,rms:c}):s||(this._levels=[]);this._levels.length&&i-this._levels[0].t>1200;)this._levels.shift();if(!s||h<-55||s>1400)return this.last={sounding:!!s&&h>=-55,tooHigh:!!s&&s>1400,db:h,rms:c},this.last;const l=Math.max(3,Math.min(40,Math.floor(Math.min(7e3,.45*t)/s))),d=Math.min(8,l);let u=0,p=0,m=0;for(let S=1;S<=l;S++){const _=3*vr(e,o,Ie,s*S,t)/Ie;u+=_,S<=d&&(p+=_,m+=S*_)}const f=Math.max(0,Math.min(1,u/(r+1e-12))),g=p>0?m/p:1;let C=null;if(this._levels.length>20&&i-this._levels[0].t>700){const S=this._levels.map(k=>k.rms),x=S.reduce((k,L)=>k+L,0)/S.length,_=Math.sqrt(S.reduce((k,L)=>k+(L-x)**2,0)/S.length);C=Math.max(0,Math.min(1,1-_/(x+1e-9)/.35))}const M=this._smooth,w=.25;this._smooth=M?{brightness:M.brightness+w*(g-M.brightness),harmonicity:M.harmonicity+w*(f-M.harmonicity)}:{brightness:g,harmonicity:f};const F=this.lanePosition(this._smooth.brightness),b=this._smooth.harmonicity;let D="clean";const y=Math.max(.5,Math.min(.95,this.cal.clean??.75));b<y*.55?D=h>-32?"scratchy":"airy":b<y*.8&&(D="rough");const E=F<.3?"bridge":F>.7?"tasto":"sweet";return this.last={sounding:!0,db:h,rms:c,f0:s,brightness:this._smooth.brightness,harmonicity:b,steadiness:C,lanePos:F,lane:E,quality:D},this.last}lanePosition(e){const{tasto:t,sweet:s,bridge:i}=this.cal;let o;return e>=s?o=.5-.35*(e-s)/Math.max(.2,i-s):o=.5+.35*(s-e)/Math.max(.2,s-t),Math.max(.04,Math.min(.96,o))}}function Ws(n){return!n||!n.sounding?{text:"Play a long note so I can listen to your bow.",mood:""}:n.tooHigh?{text:"This note is too high for the Bow Coach to judge.",mood:""}:n.quality==="scratchy"?{text:"Scratchy! Use a little less weight, or a bit more bow speed.",mood:"bad"}:n.quality==="airy"?{text:"Airy and whispery. Sink more arm weight into the string.",mood:"bad"}:n.lane==="bridge"?{text:"Very bright and glassy: the bow is drifting towards the bridge.",mood:"warn"}:n.lane==="tasto"?{text:"Soft and flutey: the bow is drifting over the fingerboard.",mood:"warn"}:n.steadiness!=null&&n.steadiness<.45?{text:"Good spot! Now keep the bow speed even so the sound stays steady.",mood:"warn"}:n.quality==="rough"?{text:"Nearly there. Keep the bow straight, parallel to the bridge.",mood:"warn"}:{text:"Beautiful tone! Right in the sweet spot.",mood:"good"}}const wr="http://www.w3.org/2000/svg";function Ge(n,e={},t=null,s=null){const i=document.createElementNS(wr,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}function ie(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Re=260,Wt=150,xt=22,Vs=128,Qe=n=>xt+6+n*(Vs-xt-12),Cs={bridge:"near the bridge",sweet:"in the sweet spot",tasto:"near the fingerboard"};class Un{constructor(e,t,{compact:s=!1}={}){this.analyzer=t,this.root=ie("div",`bc-root${s?" compact":""}`);const i=ie("div","bc-head");i.append(ie("span","bc-title","Bow Coach")),this.calBtn=ie("button","bc-cal-btn",t.cal.calibrated?"Re-calibrate":"Calibrate"),this.calBtn.addEventListener("click",()=>this.openCalibration()),i.appendChild(this.calBtn),this.root.appendChild(i);const o=Ge("svg",{viewBox:`0 0 ${Re} ${Wt}`,class:"bc-svg"}),a=["#e9a3a3","#f1d39a","#a9d8a4","#a9d8a4","#a9c4ec"];for(let c=0;c<5;c++){const h=Qe(c/5),l=Qe((c+1)/5);Ge("rect",{x:20,y:h,width:Re-40,height:l-h,fill:a[c],opacity:.55},o)}this.targetRect=Ge("rect",{x:18,y:0,width:Re-36,height:0,class:"bc-target"},o);for(let c=0;c<4;c++){const h=70+c*40;Ge("line",{x1:h,x2:h,y1:xt-4,y2:Wt-4,class:"bc-string","stroke-width":2.4-c*.4},o)}Ge("rect",{x:40,y:xt-10,width:Re-80,height:9,rx:3,class:"bc-bridge"},o),Ge("text",{x:Re/2,y:xt-13,class:"bc-label"},o,"BRIDGE"),Ge("rect",{x:46,y:Vs,width:Re-92,height:Wt-Vs,rx:3,class:"bc-board"},o),Ge("text",{x:Re/2,y:Wt-6,class:"bc-label light"},o,"FINGERBOARD"),Ge("text",{x:4,y:Qe(.1)+4,class:"bc-side"},o,"1"),Ge("text",{x:4,y:Qe(.5)+4,class:"bc-side"},o,"3"),Ge("text",{x:4,y:Qe(.9)+4,class:"bc-side"},o,"5"),this.bow=Ge("g",{class:"bc-bow idle"},o),Ge("rect",{x:4,y:-4,width:Re-8,height:8,rx:4,class:"bc-bow-stick"},this.bow),Ge("rect",{x:8,y:-1.5,width:Re-16,height:3,class:"bc-bow-hair"},this.bow),this.root.appendChild(o),this.verdict=ie("div","bc-verdict","Play a long note so I can listen to your bow."),this.root.appendChild(this.verdict);const r=ie("div","bc-meters");this.cleanBar=this._meter(r,"Clean tone"),this.steadyBar=this._meter(r,"Even bow"),this.root.appendChild(r),s||this.root.appendChild(ie("p","bc-note","The coach listens to the sound: bright and glassy means the bow is near the bridge, soft and flutey means it is over the fingerboard, noise means too much weight or too slow a bow. Calibrate once on your own violin for the best results.")),e.appendChild(this.root),this._target=null}_meter(e,t){const s=ie("div","bc-meter");s.appendChild(ie("span","bc-meter-l",t));const i=ie("div","bc-meter-bar"),o=ie("div","bc-meter-fill");return i.appendChild(o),s.appendChild(i),e.appendChild(s),o}setTarget(e){this._target=e;const s={bridge:[0,.3],sweet:[.3,.7],tasto:[.7,1]}[e];if(!s){this.targetRect.setAttribute("height",0);return}const i=Qe(s[0]);this.targetRect.setAttribute("y",i-1),this.targetRect.setAttribute("height",Qe(s[1])-i+2)}update(e){var c;if((c=this._calFeed)==null||c.call(this,e),!e||!e.sounding||e.tooHigh||e.lanePos==null){this.bow.classList.add("idle");const h=Ws(e);this.verdict.textContent=h.text,this.verdict.className="bc-verdict",this.cleanBar.style.width="0%",this.steadyBar.style.width="0%";return}this.bow.classList.remove("idle"),this.bow.setAttribute("transform",`translate(0 ${Qe(e.lanePos)})`);const t=Ws(e);let s=t.text,i=t.mood;this._target&&this._target!=="sweet"&&e.quality!=="scratchy"&&e.quality!=="airy"&&(e.lane===this._target?(s=`Yes! That's the sound ${Cs[this._target]}.`,i="good"):s=`Aim for the lane ${Cs[this._target]}. You're ${Cs[e.lane]}.`),this.verdict.textContent=s,this.verdict.className=`bc-verdict ${i}`,this.bow.classList.toggle("good",i==="good");const o=this.analyzer.cal.clean??.75,a=Math.max(0,Math.min(1,e.harmonicity/o));this.cleanBar.style.width=`${a*100}%`,this.cleanBar.className=`bc-meter-fill ${a>.8?"good":a>.55?"ok":"bad"}`;const r=e.steadiness??0;this.steadyBar.style.width=`${r*100}%`,this.steadyBar.className=`bc-meter-fill ${r>.6?"good":r>.4?"ok":"bad"}`}openCalibration(){const e=[{key:"sweet",title:"Your best sound",text:"Play the open A string with your most beautiful sound, halfway between the bridge and the fingerboard. Keep it going."},{key:"tasto",title:"Near the fingerboard",text:"Now move the bow over the end of the fingerboard and play softly. It should sound gentle and flutey."},{key:"bridge",title:"Near the bridge",text:"Now play close to the bridge. It will sound bright and glassy. That is OK for this step!"}],t={};let s=0;const i=ie("div","bc-cal"),o=ie("div","bc-cal-box");i.appendChild(o),document.body.appendChild(i);const a=()=>{this._calFeed=null,i.remove()},r=()=>{const l=t.sweet;if(!l){a();return}const d={sweet:l.b,tasto:t.tasto?Math.min(t.tasto.b,l.b-.25):l.b-(et.sweet-et.tasto),bridge:t.bridge?Math.max(t.bridge.b,l.b+.35):l.b+(et.bridge-et.sweet),clean:Math.max(.5,Math.min(.95,l.h)),calibrated:!0};this.analyzer.setCalibration(d),this.calBtn.textContent="Re-calibrate",o.innerHTML="",o.append(ie("h3",null,"All set!"),ie("p",null,"The Bow Coach now knows what your violin sounds like."));const u=ie("button","ls-btn primary","Done");u.addEventListener("click",a),o.appendChild(u)},c=()=>{const l=e[s];o.innerHTML="",o.append(ie("div","ls-eyebrow",`Calibrate · step ${s+1} of ${e.length}`),ie("h3",null,l.title),ie("p",null,l.text));const d=ie("div","bc-meter-bar big"),u=ie("div","bc-meter-fill good");d.appendChild(u);const p=ie("div","bc-cal-status","Waiting for sound…");o.append(d,p);const m=ie("div","ls-result-btns");if(s>0){const b=ie("button","ls-btn","Skip this step");b.addEventListener("click",h),m.appendChild(b)}const f=ie("button","ls-btn ghost","Cancel");f.addEventListener("click",a),m.appendChild(f),o.appendChild(m);const g=[],C=[];let M=performance.now(),w=0;const F=2500;this._calFeed=b=>{const D=performance.now(),y=Math.min(100,D-M);if(M=D,b&&b.sounding&&!b.tooHigh&&b.brightness!=null?(w+=y,g.push(b.brightness),C.push(b.harmonicity),p.textContent="Listening… keep playing"):p.textContent="Waiting for sound…",u.style.width=`${Math.min(100,w/F*100)}%`,w>=F){const E=S=>S.slice().sort((x,_)=>x-_)[Math.floor(S.length/2)];t[l.key]={b:E(g),h:E(C)},h()}}};function h(){s++,s>=e.length?r():c()}c()}}const _r="http://www.w3.org/2000/svg",Us=["frog","lower middle","upper middle","tip"];function _e(n,e={},t=null,s=null){const i=document.createElementNS(_r,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}function Pe(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const kr=360,Ke=42,Ye=336,Mr=["FROG","LOWER MID","UPPER MID","TIP"],vt=(Ye-Ke)/4;class xr{constructor(e){this.root=Pe("div","bz-root hidden");const t=Pe("div","bz-head");t.append(Pe("span","bc-title","Bow zones")),this.countEl=Pe("span","bz-count","–"),this.dirEl=Pe("span","bz-dir","Get ready"),t.append(this.countEl,this.dirEl),this.root.appendChild(t);const s=_e("svg",{viewBox:`0 0 ${kr} 96`,class:"bz-svg"});this.zoneRects=[];for(let o=0;o<4;o++){const a=_e("rect",{x:Ke+o*vt+1,y:34,width:vt-2,height:24,rx:4,class:"bz-zone"},s);this.zoneRects.push(a),_e("text",{x:Ke+(o+.5)*vt,y:14,class:"bz-zname"},s,Mr[o]),_e("text",{x:Ke+(o+.5)*vt-13,y:84,class:"bz-cnt down"},s,String(o+1)),_e("text",{x:Ke+(o+.5)*vt+13,y:84,class:"bz-cnt up"},s,String(8-o))}_e("rect",{x:Ke-4,y:22,width:Ye-Ke+10,height:7,rx:3,class:"bz-stick"},s),_e("rect",{x:8,y:22,width:36,height:36,rx:6,class:"bz-frog"},s),_e("path",{d:`M${Ye+4},22 L${Ye+16},22 L${Ye+10},58 L${Ye},58 Z`,class:"bz-tip"},s),this.marker=_e("g",{class:"bz-marker idle"},s),_e("line",{x1:0,x2:0,y1:18,y2:66,class:"bz-string"},this.marker),_e("circle",{cx:0,cy:46,r:7,class:"bz-dot"},this.marker),this.root.appendChild(s);const i=Pe("div","bz-legend");i.append(Pe("span","down","⊓ Down-bow: 1 2 3 4 (frog → tip)"),Pe("span","up","V Up-bow: 5 6 7 8 (tip → frog)")),this.root.appendChild(i),this.msg=Pe("div","bz-msg","Use the whole bow: one zone per count, the same amount of bow on every beat."),this.root.appendChild(this.msg),e.appendChild(this.root)}show(e){this.root.classList.toggle("hidden",!e)}setProgress(e,t,s){if(e==null){this.marker.classList.add("idle"),this.countEl.textContent="–",this.dirEl.textContent="Get ready";for(const o of this.zoneRects)o.classList.remove("now");return}this.marker.classList.remove("idle"),this.marker.setAttribute("transform",`translate(${Ke+e*(Ye-Ke)} 0)`),this.countEl.textContent=String(t),this.dirEl.textContent=s==="down"?"Down-bow ⟶ towards the tip":"⟵ Up-bow towards the frog",this.dirEl.className=`bz-dir ${s}`;const i=Math.min(3,Math.floor(e*4+(s==="up"?1e-4:0)));this.zoneRects.forEach((o,a)=>o.classList.toggle("now",a===i))}setZoneResults(e){this.zoneRects.forEach((t,s)=>{t.classList.remove("good","ok","bad"),e!=null&&e[s]&&t.classList.add(e[s])})}setMessage(e,t=""){this.msg.textContent=e,this.msg.className=`bz-msg ${t}`}}function Sr(n){const e=n.map(l=>{if(!l||l.length<3)return null;const d=l.slice().sort((u,p)=>u-p);return d[Math.floor(d.length/2)]}),t=e.map((l,d)=>l==null?d:-1).filter(l=>l>=0),s=e.filter(l=>l!=null);if(s.length===0)return{even:!1,results:["bad","bad","bad","bad"],weakest:null,loudest:null,spread:99,missing:t};const i=Math.max(...s),o=Math.min(...s),a=e.map(l=>l==null?"bad":i-l<=4?"good":i-l<=8?"ok":"bad");let r=null,c=null;e.forEach((l,d)=>{l!=null&&((r==null||l<e[r])&&(r=d),(c==null||l>e[c])&&(c=d))}),t.length&&(r=t[0]);const h=i-o;return{even:t.length===0&&h<=8,results:a,weakest:r,loudest:c,spread:h,missing:t}}function Lr(n){return n.even?"Even all the way. Lovely whole bow!":n.missing.length?`The sound stopped in the ${Us[n.missing[0]]} zone. Keep the bow moving and on the string the whole time.`:n.weakest===3?"The sound faded at the tip. Lean a little more weight into the index finger there.":n.weakest===0?"The sound was weak at the frog. Don't rush the start: one zone per count.":n.loudest===0?"Too heavy at the frog. Let the bow’s own weight do the work there.":`The ${Us[n.weakest]} zone was quieter. Keep the same bow speed through every zone.`}const Js={violin:{name:"My violin",color:"#ff8a3d"},reading:{name:"Reading music",color:"#7b5cff"},bowing:{name:"Bowing",color:"#2ec4b6"},sound:{name:"Sound science",color:"#4d9de0"},people:{name:"Famous people",color:"#ff6a8e"}},bt=[{id:"strings",cat:"violin",title:"Four strings",text:"The violin has four strings: G, D, A and E, from the lowest to the highest. A trick to remember them: Good Dogs Always Eat!",q:"Which violin string is the lowest?",options:["G","E","A"]},{id:"bow-signs",cat:"bowing",title:"Bow signs",text:"This sign ⊓ means down-bow: pull the bow from the frog towards the tip. This sign V means up-bow: push it from the tip back to the frog.",q:"Which sign means down-bow?",options:["⊓","V"]},{id:"bow-hair",cat:"bowing",title:"The bow’s hair",text:"Bow hair is usually horse hair from a horse’s tail: about 150 to 200 hairs in one bow!",q:"What is bow hair usually made of?",options:["Horse hair","Spaghetti","Feathers"]},{id:"rosin",cat:"bowing",title:"Rosin",text:"Rosin is made from the sticky sap of pine trees. It helps the bow hair grip the string. Without rosin, the bow slides and makes almost no sound.",q:"What does rosin help the bow do?",options:["Grip the string","Shine in the dark","Stay cold"]},{id:"bridge",cat:"violin",title:"The bridge",text:"The bridge holds the strings up. It is not glued! The strings press it down onto the violin, and it passes their wiggles into the wooden body.",q:"What holds the bridge in place?",options:["The strings pressing down","Glue","Tiny nails"]},{id:"scroll",cat:"violin",title:"Scroll and pegs",text:"The curly top of the violin is called the scroll. Just below it are the pegs. Turning a peg makes its string tighter (higher) or looser (lower).",q:"What are the pegs for?",options:["Tuning the strings","Hanging up the bow","Holding the chin rest"]},{id:"f-holes",cat:"violin",title:"F-holes",text:"The two holes in the top of the violin are shaped like a curly letter f. They let the sound out of the hollow body.",q:"Which letter do the sound holes look like?",options:["f","o","x"]},{id:"sound-post",cat:"violin",title:"The sound post",text:"Inside the violin, under the bridge, stands a small wooden stick called the sound post. In French it is called “l’âme”: the soul!",q:"What is the sound post called in French?",options:["The soul","The nose","The tail"]},{id:"staff",cat:"reading",title:"The staff",text:"Music is written on five lines called the staff. Notes sit on the lines or in the spaces between them. The higher the note on the staff, the higher it sounds.",q:"How many lines does the staff have?",options:["5","4","10"]},{id:"clef",cat:"reading",title:"The treble clef",text:"Violin music uses the treble clef. It is also called the G clef, because its curl wraps around the line where G lives.",q:"Which note does the treble clef curl around?",options:["G","C","E"]},{id:"pizzicato",cat:"bowing",title:"Pizzicato",text:"Pizzicato means plucking the string with your finger instead of bowing. It is Italian for “pinched”.",q:"What do you do when the music says pizzicato?",options:["Pluck the string","Bow very fast","Sing"]},{id:"a440",cat:"sound",title:"A = 440",text:"Sound is wiggling air. When your A string is in tune, it wiggles 440 times every second! That is why tuners say “A = 440”.",q:"How many times a second does an in-tune A string vibrate?",options:["440","4","40,000"]},{id:"note-lengths",cat:"reading",title:"Long and short notes",text:"In 4/4 time, a whole note lasts 4 beats, a half note lasts 2 beats and a quarter note lasts 1 beat. The note’s shape tells you how long to play.",q:"How many beats is a half note in 4/4 time?",options:["2","1","4"]},{id:"rests",cat:"reading",title:"Rests",text:"A rest means: be silent. Rests are part of the music too, so you count them just like notes.",q:"What do you do at a rest?",options:["Stay silent and count","Play extra loud","Stop for good"]},{id:"sweet-spot",cat:"bowing",title:"The sweet spot",text:"The best sound usually comes from bowing about halfway between the bridge and the fingerboard. That is the sweet spot on the Bow Road!",q:"Where is the sweet spot?",options:["Between the bridge and the fingerboard","On the scroll","On the chin rest"]},{id:"fifths",cat:"sound",title:"Tuned in fifths",text:"Each violin string is five notes above the one before it: G, A, B, C, D. Count them on your fingers! Musicians call that a fifth.",q:"How far apart are the violin’s strings?",options:["A fifth","An octave","One note"]},{id:"octave",cat:"sound",title:"Octaves",text:"Two notes an octave apart have the same name, like low A and high A. The high one vibrates exactly twice as fast as the low one!",q:"How much faster does a note one octave higher vibrate?",options:["Twice as fast","The same speed","Ten times as fast"]},{id:"sharp-flat",cat:"reading",title:"Sharps and flats",text:"A sharp (♯) makes a note a little higher. A flat (♭) makes it a little lower. For a sharp, your finger moves a little closer to the bridge.",q:"Which sign makes a note higher?",options:["♯ sharp","♭ flat"]},{id:"ponticello",cat:"bowing",title:"Sul ponticello",text:"Italian for “on the little bridge”. Bowing very close to the bridge makes a bright, glassy, whistly sound. Composers sometimes ask for it on purpose!",q:"What does bowing near the bridge sound like?",options:["Bright and glassy","Soft and flutey","Like a drum"]},{id:"tasto",cat:"bowing",title:"Sul tasto",text:"Italian for “on the fingerboard”. Bowing over the end of the fingerboard makes a soft, flutey, dreamy sound.",q:"What does bowing over the fingerboard sound like?",options:["Soft and flutey","Bright and glassy","Like a drum"]},{id:"family",cat:"violin",title:"The violin family",text:"The violin has bigger cousins: the viola, the cello and the double bass. The bigger the instrument, the lower its sound.",q:"Which member of the violin family is the biggest?",options:["Double bass","Viola","Violin"]},{id:"slow-practice",cat:"bowing",title:"Slow is a superpower",text:"Great violinists practise slowly so they can play fast. Slow practice gives your fingers and bow time to learn exactly the right spot.",q:"Why do great violinists practise slowly?",options:["So their fingers learn the right spot","Because they are sleepy","To finish sooner"]},{id:"stradivari",cat:"people",title:"Antonio Stradivari",text:"Stradivari made violins in the town of Cremona, in Italy, about 300 years ago. Hundreds of his instruments are still played today!",q:"Where did Stradivari make his violins?",options:["Cremona, Italy","Paris, France","London, England"]},{id:"twinkle",cat:"people",title:"Mozart and Twinkle",text:"The tune of “Twinkle, Twinkle, Little Star” comes from an old French song. Mozart wrote twelve variations on it: twelve new ways to play the same tune!",q:"Who wrote twelve variations on the Twinkle tune?",options:["Mozart","Vivaldi","Stradivari"]},{id:"leopold",cat:"people",title:"Mozart’s dad",text:"Mozart’s father, Leopold, wrote a famous book about how to play the violin. It came out in 1756, the same year Wolfgang Mozart was born!",q:"Who wrote a violin book in the year Mozart was born?",options:["His father, Leopold","His sister","His teacher"]},{id:"vibrato",cat:"sound",title:"Vibrato",text:"Vibrato is a gentle rocking of the finger that makes the pitch wobble a tiny bit up and down. It makes the note shimmer, a bit like a singer’s voice.",q:"What makes vibrato?",options:["Rocking the finger","Shaking the violin","Bowing faster"]},{id:"vivaldi",cat:"people",title:"Antonio Vivaldi",text:"Vivaldi was a violinist and teacher in Venice, Italy. He wrote “The Four Seasons”, where the violins paint birdsong, thunderstorms and slippery ice.",q:"Which famous music did Vivaldi write?",options:["The Four Seasons","The Nutcracker","Twinkle, Twinkle"]},{id:"paganini",cat:"people",title:"Niccolò Paganini",text:"Paganini was a superstar violinist about 200 years ago. His 24 Caprices are still some of the hardest violin pieces ever written.",q:"How many Caprices did Paganini write?",options:["24","3","100"]}],Tr=n=>n.options[0],$r=n=>bt.find(e=>e.id===n)||null,Yi="vaw.lessons.rewards.v1",Ys=()=>({jar:0,golden:{},owned:[],equipped:{},chests:{},cards:[],quiz:{},bandSeen:0}),St=50;function zr(){try{const n=localStorage.getItem(Yi);if(n)return{...Ys(),...JSON.parse(n)}}catch{}return Ys()}let Y=zr();function Oe(){try{localStorage.setItem(Yi,JSON.stringify(Y))}catch{}}const Zi=.7;function ts(){return Y.jar}function Nr(n){return Y.jar+=n,Oe(),Y.jar}function Vt(n,e){return Y.golden[`${n}#${e}`]||0}function Or(n,e,t){const s=`${n}#${e}`;return t>(Y.golden[s]||0)?(Y.golden[s]=t,Oe(),!0):!1}function Ft(n,e){return n>=3&&e>=Zi?"sparkly":["none","plain","colour","shiny"][Math.max(0,Math.min(3,n))]}const at={none:"No sticker yet",plain:"Sticker",colour:"Colour sticker",shiny:"Shiny sticker",sparkly:"Sparkly sticker"},Jn={none:0,plain:1,colour:2,shiny:3,sparkly:4};function Lt(n=Y.jar){return Math.floor(n/St)}function Ir(n){const e=Math.min(n,Lt()),t=Math.min(Y.bandSeen||0,e);return e<=t?[]:(Y.bandSeen=e,Oe(),Array.from({length:e-t},(s,i)=>t+i))}const Kt=[{id:"balloon-sun",kind:"balloon",name:"Sunny balloon",color:"#ffc23d"},{id:"balloon-teal",kind:"balloon",name:"Ocean balloon",color:"#2ec4b6"},{id:"balloon-pink",kind:"balloon",name:"Bubblegum balloon",color:"#ff6a8e"},{id:"balloon-violet",kind:"balloon",name:"Galaxy balloon",color:"#7b5cff"},{id:"balloon-heart",kind:"balloon",name:"Heart balloon",color:"#ff4d6d",shape:"heart",rare:!0},{id:"balloon-star",kind:"balloon",name:"Star balloon",color:"#ffb703",shape:"star",rare:!0},{id:"ribbon-rainbow",kind:"ribbon",name:"Rainbow ribbon",rare:!0},{id:"ribbon-candy",kind:"ribbon",name:"Candy ribbon"},{id:"ribbon-ocean",kind:"ribbon",name:"Ocean ribbon"},{id:"hat-party",kind:"hat",name:"Party hat"},{id:"hat-bow",kind:"hat",name:"Hair bow"},{id:"hat-flower",kind:"hat",name:"Flower"},{id:"hat-crown",kind:"hat",name:"Golden crown",rare:!0},{id:"hat-wizard",kind:"hat",name:"Wizard hat",rare:!0}];function Rr(){return Kt.filter(n=>Y.owned.includes(n.id))}function tt(n){const e=Y.equipped[n];return Kt.find(t=>t.id===e&&Y.owned.includes(e))||null}function eo(n){const e=Kt.find(t=>t.id===n);!e||!Y.owned.includes(n)||(Y.equipped[e.kind]=Y.equipped[e.kind]===n?null:n,Oe())}function Pr(n=0){const e=Kt.filter(r=>!Y.owned.includes(r.id));if(!e.length)return Y.jar+=5,Oe(),{bonus:5};const t=Math.min(.6,.15+n*.02),s=e.filter(r=>r.rare),i=e.filter(r=>!r.rare),o=s.length&&(Math.random()<t||!i.length)?s:i,a=o[Math.floor(Math.random()*o.length)];return Y.owned.push(a.id),Y.equipped[a.kind]||(Y.equipped[a.kind]=a.id),Oe(),{item:a}}function vs(n){const e=n==="plan"?`plan:${ot()}`:n;return Y.chests[e]?!1:(Y.chests[e]=Date.now(),Oe(),!0)}function Kr(){Y=Ys(),Oe()}function to(){return Y.cards.map($r).filter(Boolean)}function Hr(){const n=bt.filter(s=>!Y.cards.includes(s.id));if(!n.length)return null;const e=n.slice(0,3),t=e[Math.floor(Math.random()*e.length)];return Y.cards.push(t.id),Oe(),t}function jr(){const n=to();if(!n.length)return bt[0];const e=t=>{const s=Y.quiz[t.id];return s?(s.lastRight?0:-1e11)+s.at:-1e12};return n.slice().sort((t,s)=>e(t)-e(s))[0]}function Qr(n,e){const t=Y.quiz[n]||{asked:0,right:0};t.asked++,e&&t.right++,t.lastRight=e,t.at=Date.now(),Y.quiz[n]=t,e&&(Y.jar+=3),Oe()}const Xr="http://www.w3.org/2000/svg",se="#2B2140",qr=["idle","happy","curious","proud","play"],Wr=["golden","great","good","almost","hello"],so="#FF7E9D",wt="#7A2E3A",Yn="#FF8FA8",At="#FFC83D",Vr="#FFC23D",Fs="#F2A20C",Ur={golden:1400,great:1e3,good:800,almost:1100,hello:1400};function be(n,e,t){const s=document.createElementNS(Xr,n);for(const i in e)e[i]!=null&&s.setAttribute(i,e[i]);return t&&t.appendChild(s),s}const Be=(n,e,t,s)=>be("g",{class:e,transform:s,style:t?`transform-origin:${t[0]}px ${t[1]}px`:null},n),no=n=>n.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g,(e,t,s)=>`${+(200-t).toFixed(2)} ${s}`),Ut={d:n=>n,x:n=>n},ws={d:no,x:n=>200-n},io=n=>`${n} ${no(n)}`,Zn=([n,e,t])=>`${+n.toFixed(2)} ${+e.toFixed(2)} ${+t.toFixed(2)} ${+t.toFixed(2)}`,De=(n,e,t)=>`M${n-t} ${e} a${t} ${t} 0 1 0 ${2*t} 0 a${t} ${t} 0 1 0 ${-2*t} 0 Z`;function oo(n,e,t,s,i=5){let o="";for(let a=0;a<i*2;a++){const r=Math.PI*a/i-Math.PI/2,c=a%2?s:t;o+=`${a?"L":"M"}${(n+Math.cos(r)*c).toFixed(1)} ${(e+Math.sin(r)*c).toFixed(1)} `}return`${o}Z`}const ei=(n,e,t)=>{const s=t*.2;return`M${n} ${e-t} Q${n+s} ${e-s} ${n+t} ${e} Q${n+s} ${e+s} ${n} ${e+t} Q${n-s} ${e+s} ${n-t} ${e} Q${n-s} ${e-s} ${n} ${e-t} Z`},Jr=(n,e)=>`M${n+4.6} ${e} a4.6 3.7 0 1 1 -9.2 0 a4.6 3.7 0 1 1 9.2 0 v-17 q8 1.5 8.5 9 q-3.5 -4 -8.5 -4 Z`,Yr=(n,e,t)=>`M${n} ${e+t*.9} C${n-t*1.5} ${e-t*.1} ${n-t*.75} ${e-t*1.25} ${n} ${e-t*.35} C${n+t*.75} ${e-t*1.25} ${n+t*1.5} ${e-t*.1} ${n} ${e+t*.9} Z`;function Zr(n,e,t){const s=n==="mystery",i=n==="mono",o=s?"#43348C":se,a=l=>s?"#6C5BC0":i?l===se?se:"#FFFFFF":l,r=l=>s?"#6C5BC0":i?l===se?se:"#CBC4DA":l,c=l=>i&&l!==se&&l!=="#FFFFFF"?{stroke:"#CBC4DA","stroke-width":t*.7}:null,h=l=>l?{stroke:o,"stroke-width":l===1?e:t,"stroke-linejoin":"round","stroke-linecap":"round"}:null;return{mode:n,ink:o,lw:e,fw:t,tone:a,p:(l,d,u,p=0,m)=>be("path",{d,fill:a(u),class:m,...h(p)||c(u)},l),e:(l,d,u,p,m,f,g=0,C)=>be("ellipse",{cx:d,cy:u,rx:p,ry:m,fill:a(f),class:C,...h(g)||c(f)},l),l:(l,d,u,p,m)=>be("path",{d,fill:"none",stroke:r(u),"stroke-width":p??t,"stroke-linecap":"round","stroke-linejoin":"round",class:m},l),rod(l,d,u,p){be("path",{d,fill:"none",stroke:o,"stroke-width":p+t*2,"stroke-linecap":"round","stroke-linejoin":"round"},l),be("path",{d,fill:"none",stroke:a(u),"stroke-width":p,"stroke-linecap":"round","stroke-linejoin":"round"},l)}}}const ec="M100 38 C134 38 156 58 156 88 C156 114 132 130 100 130 C68 130 44 114 44 88 C44 58 66 38 100 38 Z",tc="M100 116 C123 116 137 140 136 161 C135 179 121 187 100 187 C79 187 65 179 64 161 C63 140 77 116 100 116 Z",ti="M100 116 C126 116 141 140 140 162 C139 180 123 188 100 188 C77 188 61 180 60 162 C59 140 74 116 100 116 Z",sc="M63.5 138 C63.5 129 78.5 129 78.5 138 L80 163 C80 175 62 175 62 163 Z",nc="M64 135 C69 128 81.5 131 81 141 C80.5 158 74 169 60 176 C57 162 58 146 64 135 Z",si=[71,139],ni=[71,169],ii=[100,126],oi=[100,196],ai=198,ri={bear:{s:1.06,k:1.12,o:-1.3,ob:0,col:{main:"#C98B5A",dark:"#A56A3C",belly:"#F6DFBD",inner:"#F6DFBD",foot:"#A56A3C"},pts:[[44,40]],face:"snout",nose:[9,6.8],muzzle:[25,17],body:ti,earPivot:[62,58],ear(n,e,t,s){n.e(e,t.x(59),50,15.5,15.5,s.main,1),n.e(e,t.x(60),51.5,7.5,7.5,s.inner)},tailPivot:[128,172],tail(n,e,t){n.e(e,131,170,8.5,8.5,t.main,1)}},dog:{s:1.04,k:.94,o:-2.1,ob:-.3,col:{main:"#8FB8EC",dark:"#5E8FD6",belly:"#EEF5FF",inner:"#5E8FD6",foot:"#5E8FD6"},pts:[[36,60]],face:"snout",nose:[8.5,6.5],muzzle:[23,16],earFront:!0,earFlop:!0,earPivot:[60,48],ear(n,e,t,s){n.p(e,t.d("M64 44 C46 40 33 58 35 82 C36 97 45 104 51 97 C57 88 56 68 68 56 Z"),s.dark,1)},marks(n,e,t){n.e(e,121,87,17,18,"#B9D5F7")},tailPivot:[124,174],tail(n,e,t){n.rod(e,"M124 174 C142 176 154 164 152 146",t.dark,9)}},cat:{s:1.04,k:1,o:0,ob:0,col:{main:"#F6C445",dark:"#DC9A1E",belly:"#FFF3CC",inner:"#FF9EB5",nose:"#F58BA6"},pts:[[56,12]],face:"cat",muzzle:[21,13.5],whiskers:!0,earPivot:[70,52],ear(n,e,t,s){n.p(e,t.d("M49 68 L56 13 Q78 22 95 43 Z"),s.main,1),n.p(e,t.d("M58 55 L61 27 Q72 33 83 45 Z"),s.inner)},marks(n,e,t,s){s||n.l(e,"M100 44.5 L100 54 M87 46.5 L89 55 M113 46.5 L111 55",t.dark,n.fw*1.15)},tailPivot:[122,176],tail(n,e,t){n.rod(e,"M122 177 C150 189 176 172 169 147 C166 135 154 136 153 145",t.main,10),n.l(e,"M169.6 150 C167.5 136 154 135.5 153 145",t.dark,10)}},bird:{s:.98,k:.86,o:-.7,ob:-.6,col:{main:"#FF8A8A",dark:"#E8606E",belly:"#FFE4DC",foot:"#FFB23D"},pts:[[90,12]],face:"beak",wings:!0,oneCrest:!0,earPivot:[100,42],ear(n,e,t,s){n.p(e,"M90 44 C82 30 86 16 96 13 C99 19 100 24 100 29 C103 19 110 11 119 12 C121 24 116 36 108 44 Z",s.dark,1)},tailPivot:[124,174],tail(n,e,t){n.p(e,"M120 170 C134 160 150 153 159 155 C158 161 154 166 149 168 C155 168 161 170 163 175 C157 179 151 180 145 180 C149 183 152 187 152 191 C140 193 128 189 120 183 Z",t.dark,1)}},fox:{s:1.02,k:.97,o:-2.9,ob:0,col:{main:"#F5843C",dark:"#C95F22",belly:"#FFF4E3",inner:"#FFF4E3",foot:"#5A3A2E",tip:"#5A3A2E"},pts:[[50,7]],face:"snout",nose:[7.5,5.8],earPivot:[70,52],ear(n,e,t,s){n.p(e,t.d("M47 68 L50 8 Q76 20 96 44 Z"),s.main,1),n.p(e,t.d("M57 56 L57 28 Q70 34 83 46 Z"),s.inner),n.p(e,t.d("M52 12 L51.5 27 Q57 22 63 17.5 Z"),s.tip)},marks(n,e,t){n.p(e,"M47.5 97 C62 91 82 97 100 105 C118 97 138 91 152.5 97 C149 115 128 127 100 127 C72 127 51 115 47.5 97 Z",t.belly)},tailPivot:[122,174],tail(n,e,t){n.p(e,"M118 176 C150 192 184 172 180 138 C178 124 167 118 160 126 C166 144 152 158 122 160 Z",t.main,1),n.p(e,"M177.5 142 C177 128 168 121 162.5 127 C165 135 170 139 177.5 142 Z",t.belly)}},owl:{s:1.02,k:1.18,o:-1.7,ob:-.3,col:{main:"#A9774F",dark:"#84563A",belly:"#F3DDBA",disc:"#FBEBD0",foot:"#FFB23D"},pts:[[46,22]],face:"beak",wings:!0,eye:{dx:22,r:1.18},earPivot:[66,52],ear(n,e,t,s){n.p(e,t.d("M51 64 L46 23 Q70 28 90 44 Z"),s.dark,1)},marks(n,e,t){n.p(e,"M100 65 C90 49 53 51 51 84 C49 110 76 123 100 113 C124 123 151 110 149 84 C147 51 110 49 100 65 Z",t.disc)},bodyMarks(n,e,t){n.l(e,"M90 150 Q94 154 98 150 M102 150 Q106 154 110 150 M96 161 Q100 165 104 161","#DDBE93",n.fw)}},bunny:{s:.98,k:.9,o:-3.4,ob:-.6,col:{main:"#EFE8F8",dark:"#CFC2E6",belly:"#FFFFFF",inner:"#FFB3C6",nose:"#F58BA6"},pts:[[70,0]],face:"cat",teeth:!0,whiskers:!0,earPivot:[74,50],ear(n,e,t,s){n.p(e,t.d("M60 58 C50 30 56 4 70 0 C84 4 90 30 87 52 Z"),s.main,1),n.p(e,t.d("M66.5 50 C61 30 64 13 70 10 C77 13 80 30 80 46 Z"),s.inner)},tailPivot:[128,172],tail(n,e,t){n.e(e,132,170,10,10,t.belly,1)}},hedgehog:{s:1.02,k:1.06,o:-.4,ob:-.9,col:{main:"#F0D2AE",dark:"#8A6A50",belly:"#FBEEDC",inner:"#E8B48E",spike:"#8A6A50",foot:"#D9B48F"},pts:[[30,108],[28,84],[44,36],[64,22],[90,13]],face:"snout",nose:[7,6],muzzle:[20,13],earPivot:[60,62],ear(n,e,t,s){n.e(e,t.x(57),60,9.5,9.5,s.main,1),n.e(e,t.x(57.5),61,4.5,4.5,s.inner)},crown(n,e,t){n.p(e,"M46 124 L30 108 L43 100 L28 84 L43 76 L32 58 L49 54 L44 36 L62 38 L64 22 L80 30 L90 13 L100 28 L110 13 L120 30 L136 22 L138 38 L156 36 L151 54 L168 58 L157 76 L172 84 L157 100 L170 108 L154 124 Z",t.spike,1)},marks(n,e,t){n.p(e,"M68 48 L79 58 L89.5 47 L100 58 L110.5 47 L121 58 L132 48 C122 41.5 110 40.5 100 40.5 C90 40.5 78 41.5 68 48 Z",t.spike)},back(n,e,t){n.p(e,"M68 128 L52 138 L64 148 L49 160 L63 168 L54 182 L72 186 L128 186 L146 182 L137 168 L151 160 L136 148 L148 138 L132 128 Z",t.spike,1)}},squirrel:{s:1.01,k:.84,o:-2.3,ob:-.15,col:{main:"#D9773F",dark:"#A8502A",belly:"#FBE3C8",inner:"#F7B79A",foot:"#A8502A"},pts:[[50,9]],face:"snout",nose:[6,4.8],muzzle:[20,13],teeth:!0,earPivot:[70,52],ear(n,e,t,s){n.p(e,t.d("M51 66 L55 28 L50 10 L62 20 Q80 28 94 44 Z"),s.main,1),n.p(e,t.d("M60 54 L62 33 Q72 37 82 46 Z"),s.inner)},tailPivot:[122,176],tail(n,e,t){n.p(e,"M116 178 C152 194 190 170 186 122 C184 96 162 84 149 98 C142 108 150 120 161 115 C166 134 156 152 122 160 Z",t.main,1),n.l(e,"M138 172 C160 168 174 150 175 128 M170 104 C164 99 158 100 155 105","#F4A572",n.fw*1.3)}},deer:{s:1.03,k:1.03,o:-1.1,ob:-.45,col:{main:"#DBA873",dark:"#B37E4C",belly:"#FBEFD5",inner:"#FFC9B0",antler:"#A9713C"},pts:[[66,12],[56,20],[28,40]],face:"snout",nose:[7.5,5.8],muzzle:[21,14],earPivot:[56,62],ear(n,e,t,s){n.p(e,t.d("M52 70 C38 62 28 50 28 38 C42 38 56 46 64 58 Z"),s.main,1),n.p(e,t.d("M49 62 C41 56 36 50 35 44.5 C43 46 51 51 56 57 Z"),s.inner)},crown(n,e,t){n.rod(e,io("M80 46 L70 16 M74 28 L59 22 M77 37 L88 26"),t.antler,4.2)},marks(n,e,t,s){s||n.p(e,De(100,49,3.4)+De(86,53,2.8)+De(114,53,2.8),t.belly)},tailPivot:[126,170],tail(n,e,t){n.p(e,"M124 166 Q142 156 139 174 Q132 178 124 176 Z",t.belly,1)},bodyMarks(n,e,t){n.p(e,De(76,150,2.6)+De(124,150,2.6)+De(121,161,2),t.belly)}},turtle:{s:1.02,k:1.25,o:-3.1,ob:-.75,col:{main:"#86D072",dark:"#4E9A52",belly:"#F6ECA9",shell:"#4E9A52",shellLine:"#3B7F45"},pts:[[44,40]],face:"wide",body:ti,faceBack(n,e,t){n.p(e,"M52 146 C54 126 76 116 100 116 C124 116 146 126 148 146 Z",t.shell,1),n.l(e,"M62 140 L70 130 M138 140 L130 130",t.shellLine,n.fw)},marks(n,e,t,s){s||n.p(e,De(100,48,3.2)+De(88,52,2.4)+De(112,52,2.4),t.dark)},back(n,e,t){n.e(e,100,154,53,41,t.shell,1),n.l(e,"M52 144 L64 136 M148 144 L136 136 M49 160 L61 163 M151 160 L139 163 M56 176 L66 172 M144 176 L134 172",t.shellLine,n.fw)},bodyMarks(n,e,t){n.l(e,"M100 138 L100 178 M83 152 L117 152 M84 166 L116 166","#D9C877",n.fw)},tailPivot:[130,180],tail(n,e,t){n.p(e,"M128 174 L150 184 L130 190 Z",t.main,1)}},mouse:{s:.96,k:.8,o:-1.9,ob:-1.05,col:{main:"#BDBBD2",dark:"#9896B4",belly:"#F2F1F9",inner:"#FFB3C6",nose:"#F58BA6",foot:"#F2A7B8"},pts:[[30,44],[44,28]],face:"cat",muzzle:[20,13],whiskers:!0,teeth:!0,earPivot:[60,58],ear(n,e,t,s){n.e(e,t.x(52),50,22,22,s.main,1),n.e(e,t.x(53),51.5,12.5,12.5,s.inner)},tailPivot:[124,178],tail(n,e,t){n.rod(e,"M124 178 C150 188 174 172 166 150 C162 140 150 143 153 152","#F2A7B8",3.6)}}};function ic(n,e,t,s,i){const o=n.mode==="colour",a={dx:21,y:86,r:1,...t.eye},r=[100-a.dx,100+a.dx],c=a.r*(i?1.12:1),h=Be(e,"crit-face");o&&n.p(h,De(62,102,7.5)+De(138,102,7.5),so,0,"crit-blush"),t.muzzle&&n.e(h,100,106,t.muzzle[0],t.muzzle[1],s.belly);const l=Be(h,"crit-eyes",[100,a.y]);for(const w of r)n.e(l,w,a.y,10*c,12*c,"#FFFFFF",2);const d=Be(l,"crit-pupils");for(const w of r)n.e(d,w,a.y+1,7*c,7*c,se),n.e(d,w+2.8*c,a.y-2.4*c,2.7*c,2.7*c,"#FFFFFF"),i||n.e(d,w-2.4*c,a.y+4*c,1.25*c,1.25*c,"#FFFFFF");const u=9.5*c;n.l(h,r.map(w=>`M${w-u} ${a.y+4} Q${w} ${a.y-10*c} ${w+u} ${a.y+4}`).join(" "),se,n.lw,"crit-eye-happy"),n.l(h,r.map(w=>`M${w-u} ${a.y-1} Q${w} ${a.y+9*c} ${w+u} ${a.y-1}`).join(" "),se,n.lw,"crit-eye-shut");const p=[100,104];if(t.face==="beak"){n.p(h,"M94 101.5 L106 101.5 L100 109.5 Z",Fs,2,"crit-m-smile");const w=Be(h,"crit-m-open");n.p(w,"M91.5 100 L108.5 100 L100 116 Z",wt,2),n.p(w,"M94.5 108 L105.5 108 L100 117.5 Z",Fs,2),n.p(h,"M94 104.5 L106 104.5 L100 113 Z",Fs,2,"crit-m-oh"),n.p(h,"M90 97.5 Q100 91.5 110 97.5 L100 108.5 Z",Vr,2);return}if(t.face==="wide"){n.p(h,De(95.5,98.5,1.6)+De(104.5,98.5,1.6),se),n.l(Be(h,"crit-m-smile",p),"M84 103.5 Q100 117 116 103.5",se,n.fw*1.15);const w=Be(h,"crit-m-open");n.p(w,"M85 103.5 Q100 107 115 103.5 Q112 121 100 121 Q88 121 85 103.5 Z",wt,2),n.e(w,100,117,6,3,Yn),n.e(h,100,109,4.6,5.4,wt,2,"crit-m-oh");return}const m=t.face==="snout",f=m?98.5:98,g=m?106.5:105;t.whiskers&&!i&&n.l(h,io("M70 107 L54 106 M70 112 L56 114.5"),n.mode==="colour"?s.dark:se,n.fw*.85);const C=Be(h,"crit-m-smile",p);n.l(C,`M100 ${f+3} L100 ${g} M100 ${g} Q94 ${g+6.5} 88 ${g+1.5} M100 ${g} Q106 ${g+6.5} 112 ${g+1.5}`,se,n.fw),t.teeth&&n.p(C,`M96 ${g+1.2} L104 ${g+1.2} L104 ${g+7} Q100 ${g+8.6} 96 ${g+7} Z M100 ${g+1.2} L100 ${g+7.6}`,"#FFFFFF",2);const M=Be(h,"crit-m-open");n.p(M,`M88.5 ${g} Q100 ${g+3.4} 111.5 ${g} Q110 ${g+15.5} 100 ${g+15.5} Q90 ${g+15.5} 88.5 ${g} Z`,wt,2),n.e(M,100,g+12,5.6,3,Yn),n.e(h,100,g+5.5,4.6,5.6,wt,2,"crit-m-oh"),m?(n.e(h,100,f,t.nose[0],t.nose[1],se,0),!i&&n.mode!=="mystery"&&n.e(h,97.4,f-1.8,t.nose[0]*.36,t.nose[1]*.3,"#FFFFFF").setAttribute("opacity",.55)):n.p(h,"M95 96.4 Q100 94.2 105 96.4 Q103.4 101.2 100 102.4 Q96.6 101.2 95 96.4 Z",s.nose,2)}const _s={"hat-party":{top:[[103,6]],draw(n,e){n.p(e,"M81 50 L103 15 L123 47 Q102 56 81 50 Z","#3BC4B5",1),n.l(e,"M93 33.5 L112 30.5 M88 44 L118 40","#FFE08A",n.fw*1.5),n.e(e,103,14.5,6.5,6.5,"#FF7E9D",1)}},"hat-bow":{top:[[94,28],[138,28]],draw(n,e){n.p(e,"M116 43 C106 29 91 29 90 39 C89 49 96 57 103 55 C109 53 113 48 116 43 Z M116 43 C126 29 141 29 142 39 C143 49 136 57 129 55 C123 53 119 48 116 43 Z","#FF6A8E",1),n.e(e,116,43,6.2,6.2,"#FF9DB6",1)}},"hat-flower":{top:[[132,30],[150,44]],draw(n,e){let t="";for(let s=0;s<5;s++){const i=s/5*Math.PI*2-Math.PI/2;t+=De(+(132+Math.cos(i)*9.5).toFixed(1),+(50+Math.sin(i)*9.5).toFixed(1),7.6)}n.p(e,t,"#FFB3C7",2),n.e(e,132,50,6.4,6.4,"#FFD95A",2)}},"hat-crown":{top:[[72,20],[100,13]],draw(n,e){n.p(e,"M76 48 L72 22 L87 33 L100 15 L113 33 L128 22 L124 48 Q100 54 76 48 Z",At,1),n.e(e,100,38.5,4.4,4.4,"#FF6A8E",2),n.p(e,De(85,41,2.4)+De(115,41,2.4),"#3BC4B5")}},"hat-wizard":{top:[[113,6],[66,46]],draw(n,e){n.p(e,"M67 50 Q100 36 133 50 Q100 61 67 50 Z","#5B4BC4",1),n.p(e,"M82 47 C85 30 93 17 113 9 C108 21 115 33 119 47 Q100 41 82 47 Z","#7565DE",1),n.p(e,oo(100,31.5,6.4,2.8),At)}}},oc="#D9853B",ac="#5A3A2A",ks="#F2B93B",ci="#EBCB95",li="#C9D2E0",di=n=>(e,t,s,i)=>e.rod(t,`M${s-8} ${i} L${s+n} ${i}`,"#F6E3B4",2.2);function hi(n,e,t,s,i){const o=be("g",{transform:`${t} scale(${s})`},e);return n.e(o,65,0,5,5,i,2),n.p(o,"M-8 0 C-8 -11 2 -14 9 -11 C12.5 -9.5 14.5 -9 17 -9.5 C20 -10 22 -12 27 -12 C33 -12 38 -7 38 0 C38 7 33 12 27 12 C22 12 20 10 17 9.5 C14.5 9 12.5 9.5 9 11 C2 14 -8 11 -8 0 Z",i,1),n.p(o,"M-5 -2.4 L3 -1.5 L3 1.5 L-5 2.4 Z M22 -2.8 L62 -2.5 L62 2.5 L22 2.8 Z",ac,2),n.l(o,"M9.5 -6.5 L9.5 6.5",se,n.fw*.9/s),o}const ui={violin:{armRBack:!0,armLBack:!0,back(n,e){hi(n,e,"translate(108 133.5) rotate(6)",1.12,oc)},heldL:{rot:6,draw:di(58)}},cello:{armRBack:!0,back(n,e){const t=hi(n,e,"translate(114.8 178.3) rotate(-57)",1.42,"#C06A2B");n.l(t,"M-8 0 L-13.5 0",se,n.fw/1.42)},heldL:{rot:16.7,draw:di(60)}},drum:{front(n,e){n.p(e,"M75 169 L75 185 Q100 197 125 185 L125 169 Z","#E5533D",1),n.l(e,"M79 176 L87 188.5 L95.5 178 L104.5 191 L113 178 L121 188.5","#FFD98A",n.fw),n.e(e,100,169,25,7.5,"#FFF6E0",1)},heldL:{rot:-21,swing:!0,draw(n,e,t,s){n.rod(e,`M${t-5} ${s} L${t+33} ${s}`,ci,2.8),n.e(e,t+35,s,4,4,"#FFD95A",2)}},heldR:{rot:21,swing:!0,draw(n,e,t,s){n.rod(e,`M${t+5} ${s} L${t-33} ${s}`,ci,2.8),n.e(e,t-35,s,4,4,"#FFD95A",2)}}},flute:{front(n,e){n.rod(e,"M60 116 L163 107.5","#DCE3EE",5),n.l(e,"M92 113.4 L92.1 113.4 M106 112.2 L106.1 112.2 M150 108.6 L150.1 108.6",se,2.6)}},triangle:{heldL:{rot:-95,swing:!0,draw(n,e,t,s){n.l(e,`M${t} ${s-2} L${t} ${s+9}`,se,n.fw),n.rod(e,`M${t} ${s+9} L${t+18} ${s+39} L${t-18} ${s+39} L${t-5} ${s+17.5}`,li,3.4)}},heldR:{rot:-58,swing:!0,draw(n,e,t,s){n.rod(e,`M${t+3} ${s} L${t-46} ${s+10}`,li,2.2)}}},xylophone:{front(n,e){n.l(e,"M63 173 L137 176 M63 189 L137 186",se,n.fw*1.5),["#FF595E","#FFCA3A","#8AC926","#3FA7E0","#9B6BD6"].forEach((t,s)=>{const i=67+s*13.6,o=165+s*2,a=197-s*2;n.p(e,`M${i+2} ${o} L${i+9} ${o} Q${i+11} ${o} ${i+11} ${o+2} L${i+11} ${a-2} Q${i+11} ${a} ${i+9} ${a} L${i+2} ${a} Q${i} ${a} ${i} ${a-2} L${i} ${o+2} Q${i} ${o} ${i+2} ${o} Z`,t,2)})},heldL:{rot:0,draw(n,e,t,s){n.l(e,`M${t} ${s-6} L${t} ${s+11}`,se,n.fw*1.1),n.e(e,t,s+13,4.4,4.4,"#FF7E9D",2)}},heldR:{rot:0,draw(n,e,t,s){n.l(e,`M${t} ${s-6} L${t} ${s+11}`,se,n.fw*1.1),n.e(e,t,s+13,4.4,4.4,"#3BC4B5",2)}}},harp:{front(n,e){n.l(e,"M158 110 L158 187 M150 114 L150 187 M142 121 L142 177 M134 127 L134 162 M126 131 L126 147","#8A6A3C",1.5),n.rod(e,"M166 190 L166 102 C150 104 140 125 118 133 L148 190 Z","#F0B429",4.6)}},tuba:{back(n,e){n.rod(e,"M101 124 C90 140 84 160 104 173 C126 187 160 172 165 134",ks,7.5),n.rod(e,"M113 151 C123 143 135 148 133 158 C131 166 119 168 114 162",ks,4.6),n.p(e,"M151 100 C158 112 160 124 158 137 L172 137 C170 124 174 112 185 100 Z",ks,1),n.e(e,168,99,19,7.5,"#FFE08A",1),n.e(e,168,99.6,11,3.6,"#C98A1B")}},bells:{heldL:{rot:-104,swing:!0,draw:pi},heldR:{rot:104,swing:!0,draw:pi}}};function pi(n,e,t,s){n.l(e,`M${t} ${s-2} L${t} ${s+8}`,se,n.fw*1.2),n.e(e,t,s+29.5,3.4,3.4,"#C98A1B",2),n.p(e,`M${t} ${s+6} C${t-9} ${s+6} ${t-10} ${s+18} ${t-13} ${s+27} L${t+13} ${s+27} C${t+10} ${s+18} ${t+9} ${s+6} ${t} ${s+6} Z`,At,1)}function Ht(n,e={}){ri[n]||(n="bear");const{size:t=100,crop:s="full",mono:i=!1,mystery:o=!1,animated:a=!0,mood:r="idle",hat:c=null,instrument:h=null}=e,l=ri[n],d=l.col,u=s==="face",p=o?"mystery":i?"mono":"colour",m=!u&&ui[h]?h:null,f=u&&t<36,g=[100-100/l.s,ai-ai/l.s,200/l.s],C=N=>{const z=[...l.pts,..._s[N]&&_s[N].top||[]],H=l.faceBack?144:133.5,q=Math.min(35,...z.map(ce=>ce[1]))-2.5,O=(q+H)/2;let W=Math.hypot(56,88-O)+2;for(const[ce,xe]of z)W=Math.max(W,Math.hypot(Math.abs(100-ce),xe-O)+2.5);const V=Math.max(H-q,2*W/1.075);return[100-V/2,O-V/2,V]},M=u?C(c):g,w=M[2]/t,b=+((u?Math.min(3.4,Math.max(1.25,t*.036)):Math.min(3.6,Math.max(1.8,t*.0225)))*w).toFixed(2),D=Zr(p,b,+(b*.64).toFixed(2)),y=be("svg",{viewBox:Zn(M),width:t,height:t,role:"img","aria-label":o?"a mystery friend":n,class:`crit crit-${n}${u?" crit-face-crop":""}${a?"":" crit-static"}${o?" crit-mystery":""}${i?" crit-mono":""}${l.earFlop?" crit-flop":""}`,style:`--crit-k:${l.k};--crit-o:${l.o}s;--crit-ob:${l.ob}s`});m&&y.setAttribute("data-inst",m);let E=y,S=y;const x=[],_=(N,z,H)=>{const q=Be(N,z,H);return x.push(q),q};if(u||(be("ellipse",{class:"crit-shadow",cx:100,cy:194.5,rx:48,ry:5,fill:se,opacity:.13,style:"transform-origin:100px 194.5px"},y),o||be("circle",{class:"crit-ring",cx:100,cy:96,r:62,fill:"none",stroke:At,"stroke-width":b*1.6,style:"transform-origin:100px 96px"},y),E=Be(y,"crit-hop",oi),S=_(E,"crit-bounce",oi)),u)l.faceBack&&l.faceBack(D,y,d);else{l.tail&&l.tail(D,_(S,"crit-tail",l.tailPivot),d),l.back&&l.back(D,S,d);const N=d.foot||d.main;D.e(S,82,188.5,16.5,7.5,N,1),D.e(S,118,188.5,16.5,7.5,N,1);const z=_(S,"crit-body",[100,188]);D.p(z,l.body||tc,d.main,1),D.e(z,100,161,l.body?25:22,22,d.belly),l.bodyMarks&&l.bodyMarks(D,z,d),p==="colour"&&D.p(z,oo(100,156,11,4.9),At,2,"crit-star")}const k=m?ui[m]:null,L=l.wings?d.dark:d.main;function G(N,z,H){const q=_(S,`crit-arm-${N}`,[z.x(si[0]),si[1]]),O=[z.x(ni[0]),ni[1]],W=()=>{const V=be("g",{transform:`rotate(${H.rot} ${O[0]} ${O[1]})`},q);H.draw(D,H.swing?_(V,`crit-held-${N}`,O):V,O[0],O[1])};H&&l.wings&&W(),D.p(q,z.d(l.wings?nc:sc),L,1),H&&!l.wings&&(W(),D.e(q,O[0],O[1]-4,9,8.2,L,1))}k&&k.armRBack&&G("r",ws,k.heldR),k&&k.back&&k.back(D,Be(S,"crit-inst-b",[135,150])),k&&k.armLBack&&G("l",Ut,k.heldL);const $=u?y:Be(S,"crit-nod",ii),T=_($,"crit-head",ii);l.ear&&!l.earFront&&Z(T),l.crown&&l.crown(D,T,d),D.p(T,ec,d.main,1),l.marks&&l.marks(D,T,d,f),o?be("path",{class:"crit-q",d:"M88.5 80 C88.5 63 113.5 63 113.5 80 C113.5 91 100 90 100 101.5 M100 114.4 L100 114.6",fill:"none",stroke:"#FFF3C4","stroke-width":b*(u?1.75:2.3),"stroke-linecap":"round","stroke-linejoin":"round",style:"transform-origin:100px 90px"},T):ic(D,T,l,d,f),l.ear&&l.earFront&&Z(T);const K=Be(T,"crit-hat");function Z(N){if(l.oneCrest){l.ear(D,_(N,"crit-ear-l",l.earPivot),Ut,d);return}l.ear(D,_(N,"crit-ear-l",l.earPivot),Ut,d),l.ear(D,_(N,"crit-ear-r",[200-l.earPivot[0],l.earPivot[1]]),ws,d)}if(!u){k&&k.front&&k.front(D,Be(S,"crit-inst-f")),k&&k.armLBack||G("l",Ut,k&&k.heldL),k&&k.armRBack||G("r",ws,k&&k.heldR);const N=Be(y,"crit-fx");if(o)for(const[z,H,q]of[[30,64,9],[170,50,6.5]])be("path",{class:"crit-twinkle",d:ei(z,H,q),fill:"#FFE48A",style:`transform-origin:${z}px ${H}px`},N);else[[28,66,9.5],[172,56,11],[18,118,6.5],[184,112,7.5],[46,24,7],[160,25,8]].forEach(([z,H,q],O)=>{const W=z-100,V=H-86,ce=Math.hypot(W,V);be("path",{class:`crit-sp crit-sp${O+1}`,d:ei(z,H,q),fill:D.tone(At),stroke:se,"stroke-width":D.fw*.85,"stroke-linejoin":"round",style:`transform-origin:${z}px ${H}px;--crit-dx:${(W/ce).toFixed(2)};--crit-dy:${(V/ce).toFixed(2)}`},N)}),[[172,62,"#FF7E9D"],[30,80,"#3BC4B5"]].forEach(([z,H,q],O)=>{be("path",{class:`crit-note crit-note${O+1}`,d:Jr(z,H),fill:D.tone(q),stroke:se,"stroke-width":D.fw*.85,"stroke-linejoin":"round",style:`transform-origin:${z}px ${H}px`},N)}),be("path",{class:"crit-heart",d:Yr(170,44,9),fill:D.tone(so),stroke:se,"stroke-width":D.fw,"stroke-linejoin":"round",style:"transform-origin:170px 44px"},N)}const U=y.querySelector(".crit-pupils");U&&x.push(U);const ae=()=>typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function re(N){if(!a||!y.isConnected||ae()||typeof T.animate!="function"){N();return}const z=x.map(H=>getComputedStyle(H).transform);N(),x.forEach((H,q)=>{if(getComputedStyle(H).transform!==z[q])try{H.animate([{transform:z[q],offset:0}],{duration:280,easing:"ease-out"})}catch{}})}let ne=null;y.setMood=N=>{const z=qr.includes(N)?N:"idle";if(z===ne)return;const H=()=>y.setAttribute("data-mood",z);ne===null?H():re(H),ne=z};let ge=0;return y.react=N=>{!a||!Wr.includes(N)||(clearTimeout(ge),re(()=>{y.removeAttribute("data-react"),y.getBoundingClientRect(),y.setAttribute("data-react",N)}),ge=setTimeout(()=>re(()=>y.removeAttribute("data-react")),Ur[N]))},y.setHat=N=>{for(;K.firstChild;)K.removeChild(K.firstChild);const z=_s[N];z&&z.draw(D,K),u&&y.setAttribute("viewBox",Zn(C(z?N:null)))},y.setMood(r),y.setHat(c),y}const rc="http://www.w3.org/2000/svg",qe="#2B2140";function ee(n,e={},t=null,s=null){const i=document.createElementNS(rc,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}function ue(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const ze=[{kind:"fox",name:"Fern the Fox",instrument:"drum",plays:"the drums"},{kind:"owl",name:"Oliver the Owl",instrument:"flute",plays:"the flute"},{kind:"bunny",name:"Bea the Bunny",instrument:"cello",plays:"the cello"},{kind:"hedgehog",name:"Hugo the Hedgehog",instrument:"triangle",plays:"the triangle"},{kind:"squirrel",name:"Suki the Squirrel",instrument:"xylophone",plays:"the xylophone"},{kind:"deer",name:"Daisy the Deer",instrument:"harp",plays:"the harp"},{kind:"turtle",name:"Toby the Turtle",instrument:"tuba",plays:"the tuba"},{kind:"mouse",name:"Mimi the Mouse",instrument:"bells",plays:"the bells"}];function gn(n,{size:e=64,hidden:t=!1,mood:s="idle",crop:i="full"}={}){const o=Ht(n.kind,{size:e,crop:i,instrument:n.instrument,mystery:t,animated:!t,mood:s});return o.classList.add("orc-mus"),t&&o.classList.add("mystery"),o}function ao(n,e){if(e)for(const t of n)t.setMood("play"),clearTimeout(t._restT),t._restT=setTimeout(()=>t.setMood("idle"),e*1e3)}function ro(n=ts()){const e=Math.min(ze.length,Lt(n)),t=e<ze.length?ze[e]:null,s=n-e*St;return{joined:e,next:t,have:t?s:0,need:St,left:t?St-s:0}}let _t=null;function Je(n,e,{f:t,t:s,dur:i,vol:o=.1,type:a="sine",attack:r=.01,lp:c=null}){const h=n.createOscillator();h.type=a,h.frequency.value=t;const l=n.createGain();l.gain.setValueAtTime(1e-4,s),l.gain.linearRampToValueAtTime(o,s+r),l.gain.exponentialRampToValueAtTime(1e-4,s+i);let d=h;if(c){const u=n.createBiquadFilter();u.type="lowpass",u.frequency.value=c,h.connect(u),d=u}d.connect(l).connect(e),h.start(s),h.stop(s+i+.05)}const ut=n=>440*Math.pow(2,(n-69)/12);function mi(n,e,t=.5){if(!n)return 0;const s=n.ctx;s.state!=="running"&&s.resume().catch(()=>{});const i=s.createGain();i.gain.value=.5+t,i.connect(n.master);const o=60/132,a=s.currentTime+.1,r=[[0,72,1],[1,76,1],[2,79,1],[3,76,1],[4,77,1],[5,74,1],[6,72,2]],c=[[0,[60,64,67],48],[2,[60,64,67],48],[4,[55,59,62],43],[6,[60,64,67],48]];for(const[d,u,p]of r)n.note(u,a+d*o,p*o*.95,.2);const h=ze.slice(0,e).map(d=>d.instrument),l=d=>h.includes(d);if(l("drum")){if(!_t||_t.sampleRate!==s.sampleRate){_t=s.createBuffer(1,s.sampleRate*.2,s.sampleRate);const d=_t.getChannelData(0);for(let u=0;u<d.length;u++)d[u]=Math.random()*2-1}for(let d=0;d<8;d++){const u=a+d*o;if(d%2===0){const p=s.createOscillator(),m=s.createGain();p.frequency.setValueAtTime(130,u),p.frequency.exponentialRampToValueAtTime(45,u+.15),m.gain.setValueAtTime(.35,u),m.gain.exponentialRampToValueAtTime(1e-4,u+.2),p.connect(m).connect(i),p.start(u),p.stop(u+.25)}else{const p=s.createBufferSource();p.buffer=_t;const m=s.createBiquadFilter();m.type="highpass",m.frequency.value=1500;const f=s.createGain();f.gain.setValueAtTime(.12,u),f.gain.exponentialRampToValueAtTime(1e-4,u+.12),p.connect(m).connect(f).connect(i),p.start(u)}}}if(l("flute"))for(const[d,u,p]of r)Je(s,i,{f:ut(u+12),t:a+d*o,dur:p*o*.9,vol:.05,attack:.04});if(l("cello"))for(const[d,,u]of c)Je(s,i,{f:ut(u),t:a+d*o,dur:o*1.9,vol:.12,type:"sawtooth",attack:.05,lp:700});if(l("triangle"))for(const d of[0,4,6])Je(s,i,{f:2637,t:a+d*o,dur:.8,vol:.025});if(l("xylophone"))for(const[d,u]of c)[...u,u[0]+12].forEach((p,m)=>Je(s,i,{f:ut(p+12),t:a+(d+m*.5)*o,dur:.18,vol:.06,type:"triangle"}));if(l("harp"))for(const d of[0,4,6]){const u=c.find(p=>p[0]===d)[1];[...u,u[0]+12,u[1]+12].forEach((p,m)=>Je(s,i,{f:ut(p),t:a+d*o+m*.045,dur:1.2,vol:.05,type:"triangle"}))}if(l("tuba"))for(const[d,,u]of c)Je(s,i,{f:ut(u-12),t:a+d*o,dur:o*.8,vol:.12,type:"square",lp:400});if(l("bells"))for(const d of[0,4,6])Je(s,i,{f:ut(r.find(u=>u[0]===d)[1]+24),t:a+d*o,dur:1,vol:.04});return setTimeout(()=>i.disconnect(),(8*o+2)*1e3),8*o+.5}function cc({onPlay:n}){const e=ro(),t=ue("section","orc-stage"),s=ue("div","orc-head"),i=ue("div","orc-title");i.append(ue("div","ls-eyebrow","My Forest Orchestra"),ue("div","orc-count",`${e.joined} of ${ze.length} friends`));const o=ue("button","ls-btn orc-play","▶ Hear my band"),a=[];o.addEventListener("click",()=>ao(a,n==null?void 0:n(e.joined,t))),s.append(i,o),t.appendChild(s);const r=ue("div","orc-row");if(ze.forEach((c,h)=>{const l=h<e.joined,d=ue("div",`orc-slot${l?" joined":""}${h===e.joined?" next":""}`),u=gn(c,{size:84,hidden:!l});l&&a.push(u),d.appendChild(u),d.appendChild(ue("div","orc-name",l?c.name.split(" ")[0]:h===e.joined?"Next friend":"???")),d.appendChild(ue("div","orc-inst",l?c.plays:`at ${(h+1)*St} golden notes`)),r.appendChild(d)}),t.appendChild(r),e.next){const c=ue("div","orc-bar"),h=ue("div","orc-bar-fill");h.style.width=`${e.have/e.need*100}%`,c.appendChild(h),t.append(c,ue("div","orc-hint",`${e.left} more golden note${e.left===1?"":"s"} and a new friend joins your band! Golden notes are in tune, clean and smooth.`))}else t.appendChild(ue("div","orc-hint","Your whole Forest Orchestra is here! Every golden note makes them cheer."));return t}function lc(n){const e=ue("div","orc-welcome"),t=gn(n,{size:96});e.critter=t,e.appendChild(t),setTimeout(()=>t.react("hello"),350);const s=ue("div","orc-welcome-t");return s.append(ue("div","orc-welcome-h",`🎉 ${n.name} joined your band!`),ue("div","orc-welcome-s",`Your golden notes brought a new friend. ${n.name.split(" ")[0]} plays ${n.plays}. Listen!`)),e.appendChild(s),e}function le(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const dc=112,fi=["#ff8a3d","#4d9de0","#ffc23d","#ff6a8e"],gi=[{name:"Bruno the Bear",short:"Bruno",intro:"I’m Bruno! G is the lowest, thickest string.",kind:"bear",body:"#c98b5a",belly:"#f1d2b0"},{name:"Dot the Dog",short:"Dot",intro:"I’m Dot! D is the second string, next to G.",kind:"dog",body:"#8fb6e8",belly:"#e3eefc"},{name:"Ava the Cat",short:"Ava",intro:"I’m Ava! A is the string we tune first.",kind:"cat",body:"#f2c84b",belly:"#fff1c4"},{name:"Eli the Bird",short:"Eli",intro:"I’m Eli! E is the highest, thinnest string.",kind:"bird",body:"#ff8a8a",belly:"#ffe0e0"}],hc={golden:["Bow-zing!","Golden!","Shiny!","Perfect!"],great:["Yay!","Lovely!","So good!","Nice one!"],good:["Got it!","Good!","Keep going!"]},uc=n=>n[Math.floor(Math.random()*n.length)];function Tt(n,e,{gap:t=.07,vol:s=.12,dur:i=.35}={}){if(!n||n.ctx.state!=="running")return 0;const o=n.ctx,a=o.currentTime+.01;return e.forEach((r,c)=>{const h=a+c*t,l=440*Math.pow(2,(r-69)/12);for(const[d,u]of[[1,1],[2.76,.25]]){const p=o.createOscillator();p.type="sine",p.frequency.value=l*d;const m=o.createGain();m.gain.setValueAtTime(1e-4,h),m.gain.linearRampToValueAtTime(s*u,h+.006),m.gain.exponentialRampToValueAtTime(1e-4,h+i),p.connect(m).connect(n.master),p.start(h),p.stop(h+i+.05)}}),(e.length-1)*t+i}class pc{constructor(e,t){this.deps=t,this.root=le("div","fx-root"),this.critterBox=le("div","fx-critter"),this.bubble=le("div","fx-bubble hidden"),this.critterSlot=le("div","fx-critter-slot"),this.critterBox.append(this.bubble,this.critterSlot),this._critters={},this._hat=null,this._playUntil=0,this.nameEl=le("div","fx-critter-name",""),this.critterBox.appendChild(this.nameEl),this.balloonBox=le("div","fx-balloon"),this._buildBalloon();const s=le("div","fx-hud");this.comboEl=le("div","fx-combo hidden"),this.comboN=le("span","fx-combo-n","0"),this.comboEl.append(this.comboN,le("span","fx-combo-l","in a row")),this.bandEl=le("div","fx-band"),this.bandPic=le("div","fx-band-pic");const i=le("div","fx-band-t");this.bandN=le("span","fx-band-n",""),this.bandL=le("span","fx-band-l","");const o=le("div","fx-band-bar");this.bandFill=le("div","fx-band-fill"),o.appendChild(this.bandFill),i.append(this.bandN,o,this.bandL),this.bandEl.append(this.bandPic,i),s.append(this.comboEl,this.bandEl);const a=le("div","fx-top");a.append(this.critterBox,this.balloonBox,s),this.root.appendChild(a),this.canvas=le("canvas","fx-ribbon"),this.root.appendChild(this.canvas),this.popLayer=le("div","fx-pops"),this.root.appendChild(this.popLayer),e.appendChild(this.root),this.combo=0,this.bestCombo=0,this._last=null,this._hue=0,this._mood="idle",this._moodSince=0,this.setString(2),this.applyTreasures()}_buildBalloon(){const e=ee("svg",{viewBox:"0 0 100 130",class:"fx-balloon-svg"});this.balloonG=ee("g",{class:"fx-bal"},e),this.balloonScale=ee("g",{},this.balloonG),this.balloonShape=ee("path",{stroke:qe,"stroke-width":3,"stroke-linejoin":"round"},this.balloonScale),this.balloonShine=ee("ellipse",{cx:38,cy:38,rx:6,ry:10,fill:"#fff",opacity:.55,transform:"rotate(25 38 38)"},this.balloonScale),ee("path",{d:"M50,92 Q46,104 52,112 Q56,120 50,128",fill:"none",stroke:qe,"stroke-width":1.5},this.balloonG),this.burstG=ee("g",{class:"fx-burst"},e);for(let t=0;t<10;t++){const s=t/10*Math.PI*2;ee("circle",{cx:50+Math.cos(s)*34,cy:50+Math.sin(s)*34,r:t%2?3:4.5,fill:["#ffc23d","#ff6a8e","#2ec4b6","#7b5cff","#ff8a3d"][t%5],stroke:qe,"stroke-width":1},this.burstG)}this.balloonBox.appendChild(e),this.setGrowth(0,!1)}_balloonPath(e){return co(e)}setString(e){const t=e==null||e<0||e>3?2:e;if(t===this._animal)return;this._animal=t;const s=gi[t];this._showCritter(),this.nameEl.textContent=s.short,this.nameEl.style.color=Ui[t],tt("balloon")||this.balloonShape.setAttribute("fill",fi[t]),this._met??(this._met=new Set),this._met.has(t)||(this._met.add(t),this.say(s.intro,2800),this.critter.react("hello"))}_showCritter(){var a;const e=performance.now()<this._playUntil,t=this._animal??2,s=e?`violin${t}`:`${t}`,i=e?"play":this._mood;let o=this._critters[s];o||(o=this._critters[s]=Ht(gi[t].kind,{size:dc,mood:i,hat:this._hat,instrument:e?"violin":null})),o!==this.critter&&((a=this.critter)==null||a.remove(),this.critterSlot.appendChild(o),this.critter=o),o.setHat(this._hat),o.setMood(i)}playAlong(e){this._playUntil=performance.now()+e,this._showCritter(),clearTimeout(this._playT),this._playT=setTimeout(()=>{this._playUntil=0,this._showCritter()},e)}_stopPlayAlong(){this._playUntil&&(clearTimeout(this._playT),this._playUntil=0,this._showCritter())}_react(e){performance.now()>=this._playUntil&&this.critter.react(e)}applyTreasures(){var t,s,i;const e=tt("balloon");this.balloonShape.setAttribute("d",this._balloonPath(e==null?void 0:e.shape)),this.balloonShape.setAttribute("fill",(e==null?void 0:e.color)??fi[this._animal??2]),this._ribbon=((t=tt("ribbon"))==null?void 0:t.id)??null,this._hat=((s=tt("hat"))==null?void 0:s.id)??null,(i=this.critter)==null||i.setHat(this._hat)}setGolden(e,t=!1){var o;const s=ro(e),i=((o=s.next)==null?void 0:o.kind)??"full";i!==this._bandKey&&(this._bandKey=i,this.bandPic.innerHTML="",s.next?this.bandPic.appendChild(gn(s.next,{size:46,hidden:!0,crop:"face"})):this.bandPic.textContent="🎺"),s.next?(this.bandN.textContent=`${s.have} / ${s.need}`,this.bandL.textContent="golden notes to the next band friend",this.bandFill.style.width=`${s.have/s.need*100}%`):(this.bandN.textContent=String(e),this.bandL.textContent="golden notes · full band!",this.bandFill.style.width="100%"),t&&(this.bandEl.classList.remove("bump"),this.bandEl.offsetWidth,this.bandEl.classList.add("bump"))}setGrowth(e,t){const s=Math.max(0,Math.min(1,e)),i=.35+s*.65;this.balloonScale.setAttribute("transform",`translate(50 90) scale(${i}) translate(-50 -90)`),this.balloonBox.classList.toggle("good",!!t&&s>0)}frame({freq:e,cents:t,inTune:s,tone:i}){const o=performance.now(),a=e?s?"happy":"curious":"idle";a!==this._mood&&o-this._moodSince>180&&(this._mood=a,this._moodSince=o,o>=this._playUntil&&this.critter.setMood(a)),this._drawRibbon(e,t,s,i)}_drawRibbon(e,t,s,i){const o=this.canvas,a=window.devicePixelRatio||1,r=Math.round(o.clientWidth*a),c=Math.round(o.clientHeight*a);if(!r||!c)return;(o.width!==r||o.height!==c)&&(o.width=r,o.height=c,this._last=null);const h=o.getContext("2d"),l=Math.max(1,Math.round(2*a));h.globalCompositeOperation="copy",h.drawImage(o,-l,0),h.globalCompositeOperation="source-over";const d=r-6*a;if(!e||t==null){this._last=null;return}const u=c/2,p=Math.max(-50,Math.min(50,t));let m=u+p/50*(c/2-8*a);const f=i==null?void 0:i.quality;(f==="scratchy"||f==="airy")&&(m+=(Math.random()-.5)*10*a);const g=(i==null?void 0:i.db)??-30,C=(i==null?void 0:i.steadiness)??.6,M=Math.max(3,Math.min(16,(g+55)*.35))*(.6+.4*C)*a;let w;this._hue=(this._hue+2)%360,this._ribbon==="ribbon-rainbow"?w=`hsl(${this._hue},85%,58%)`:this._ribbon==="ribbon-candy"?w=Math.floor(this._hue/20)%2?"#ff6a8e":"#ffd1dc":this._ribbon==="ribbon-ocean"?w=`hsl(${180+20*Math.sin(this._hue/20)},70%,50%)`:w=s?f==="clean"?"#2ec4b6":"#7bc96f":"#ff8a3d",f==="scratchy"&&(w="#e05a47");const F=this._last??{x:d-l,y:m};h.strokeStyle=w,h.lineWidth=M,h.lineCap="round",h.beginPath(),h.moveTo(F.x-l,F.y),h.lineTo(d,m),h.stroke(),s&&f==="clean"&&Math.random()<.25&&(h.fillStyle="#fff",h.beginPath(),h.arc(d-Math.random()*8*a,m+(Math.random()-.5)*M,1.6*a,0,Math.PI*2),h.fill()),this._last={x:d,y:m}}clearRibbon(){var t;const e=this.canvas;(t=e.getContext("2d"))==null||t.clearRect(0,0,e.width,e.height),this._last=null}noteDone(e,{silent:t=!1}={}){var a,r;let s=0;const i=!t&&this.deps.soundsOn()?this.deps.getSynth():null,o=.06+.12*(((r=(a=this.deps).getVolume)==null?void 0:r.call(a))??.5);return e==="golden"||e==="great"||e==="good"?(this.combo++,this.bestCombo=Math.max(this.bestCombo,this.combo),this._pop(e==="golden"?"Golden!":e==="great"?"Great!":"Good!",e),this._balloon(e==="golden"?"pop":"float"),this._react(e),e!=="good"&&this.say(uc(hc[e])),e==="golden"?s=Tt(i,[96,100,103,108],{vol:o}):e==="great"&&(s=Tt(i,[96,103],{vol:o*.8})),this.combo>=5&&this.combo%5===0&&(setTimeout(()=>this._pop(`${this.combo} in a row!`,"combo"),250),this.say(this.combo>=10?"You’re on fire!":"Wow, a combo!"),s=Math.max(s,Tt(i,[96,98,100,103,105,108],{gap:.05,vol:o})),this.comboEl.classList.remove("milestone"),this.comboEl.offsetWidth,this.comboEl.classList.add("milestone"))):(this.combo=0,this._balloon("shrink"),e==="late"&&(this.say("Almost!"),this._react("almost"))),this.comboN.textContent=String(this.combo),this.comboEl.classList.toggle("hidden",this.combo<2),s}resetRun(){this.combo=0,this.bestCombo=0,this.comboEl.classList.add("hidden"),this.setGrowth(0,!1),this.clearRibbon(),this.bubble.classList.add("hidden"),this._stopPlayAlong()}say(e,t=1400){this.bubble.textContent=e,this.bubble.classList.remove("hidden","show"),this.bubble.offsetWidth,this.bubble.classList.add("show"),clearTimeout(this._sayT),this._sayT=setTimeout(()=>this.bubble.classList.add("hidden"),t)}_pop(e,t){const s=le("div",`fx-pop ${t}`,e);this.popLayer.appendChild(s),setTimeout(()=>s.remove(),1300)}_balloon(e){const t=this.balloonBox;t.classList.remove("pop","float","shrink"),t.offsetWidth,t.classList.add(e),clearTimeout(this._balT),this._balT=setTimeout(()=>{t.classList.remove(e),this.setGrowth(0,!1)},650)}}function co(n){return n==="heart"?"M50,90 C20,68 10,48 18,32 C26,16 44,18 50,32 C56,18 74,16 82,32 C90,48 80,68 50,90 Z":n==="star"?"M50,8 L61,36 L91,37 L67,56 L76,86 L50,69 L24,86 L33,56 L9,37 L39,36 Z":"M50,90 C22,88 14,60 16,46 C18,22 34,10 50,10 C66,10 82,22 84,46 C86,60 78,88 50,90 Z"}function Ae(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const mc=["bear","dog","cat","bird"],kt=74,fc={bear:"#fde3cc",dog:"#dcebff",cat:"#fff3c2",bird:"#ffe0e6"};function gc(n){return n?n.reading?"👀":{bowzones:"🚂",tone:"🛣️",steady:"🎻",vibrato:"〰️",double:"♫",harmonic:"✧"}[n.check]??"♪":"♪"}let Ac=0;function It(n,{kind:e="cat",badge:t="♪",size:s=48,label:i=""}={}){const o=ee("svg",{viewBox:"0 0 100 100",width:s,height:s,class:`stk stk-${n}`,role:"img","aria-label":i||at[n]});if(n==="none")return ee("circle",{cx:50,cy:50,r:44,fill:"rgba(255,255,255,0.5)",stroke:"#b9ae9c","stroke-width":3,"stroke-dasharray":"7 6"},o),ee("text",{x:50,y:60,"text-anchor":"middle","font-size":28,fill:"#b9ae9c","font-weight":700},o,t),o;const a=`stk${++Ac}`,r=ee("defs",{},o);ee("circle",{cx:51,cy:53,r:47,fill:"rgba(43,33,64,0.25)"},o);let c="#ffffff";if(n==="shiny"&&(c="#ffc23d"),n==="sparkly"){const p=ee("linearGradient",{id:`${a}r`,x1:0,y1:0,x2:1,y2:1},r);["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93","#ff595e"].forEach((f,g)=>ee("stop",{offset:`${g*20}%`,"stop-color":f},p));const m=ee("linearGradient",{id:`${a}b`,x1:0,y1:0,x2:1,y2:1},r);["#ffe3f1","#fff6c8","#dcfce4","#dcecff","#efe0ff"].forEach((f,g)=>ee("stop",{offset:`${g*25}%`,"stop-color":f},m)),c=`url(#${a}r)`}ee("circle",{cx:50,cy:50,r:46,fill:c,stroke:qe,"stroke-width":2.5},o);const h=n==="plain"?"#ffffff":n==="sparkly"?`url(#${a}b)`:fc[e]??"#fff3c2";ee("circle",{cx:50,cy:50,r:n==="plain"||n==="colour"?41:39,fill:h,stroke:n==="plain"||n==="colour"?"none":qe,"stroke-width":1.5},o);const l=ee("clipPath",{id:`${a}c`},r);ee("circle",{cx:50,cy:50,r:41},l);const d=ee("g",{"clip-path":`url(#${a}c)`},o),u=Ht(e,{size:kt,crop:"face",mono:n==="plain",animated:!1,mood:n==="sparkly"?"proud":"idle"});u.style.width="",u.style.height="";for(const[p,m]of Object.entries({x:50-kt/2,y:50-kt/2,width:kt,height:kt}))u.setAttribute(p,m);if(d.appendChild(u),(n==="shiny"||n==="sparkly")&&ee("path",{d:"M22,34 C26,20 40,12 54,12",fill:"none",stroke:"#fff","stroke-width":5,"stroke-linecap":"round",opacity:.8},o),n==="sparkly"){const p=ee("g",{class:"stk-sparks"},o);for(const[m,f,g]of[[80,18,7],[16,72,5],[86,66,4]])ee("path",{d:`M${m},${f-g} L${m+g*.3},${f-g*.3} L${m+g},${f} L${m+g*.3},${f+g*.3} L${m},${f+g} L${m-g*.3},${f+g*.3} L${m-g},${f} L${m-g*.3},${f-g*.3} Z`,fill:"#fff",stroke:qe,"stroke-width":1},p)}return ee("circle",{cx:80,cy:80,r:14,fill:"#fff",stroke:qe,"stroke-width":2.5},o),ee("text",{x:80,y:86,"text-anchor":"middle","font-size":16,"font-weight":700,fill:qe},o,t),o}function bc(n){const e=Ae("div","tr-overlay"),t=Ae("div","stk-book");e.appendChild(t);let s=0,i=0;for(const d of n.levels)for(const u of d.lessons)u.exercises.forEach((p,m)=>{s++,n.stickerOf(u,m).level!=="none"&&i++});const o=Ae("div","stk-book-head");o.append(Ae("div","stk-book-title","📒 My Sticker Book"),Ae("div","stk-book-count",`${i} of ${s} stickers`));const a=Ae("button","ls-btn","Close");a.addEventListener("click",()=>e.remove()),o.appendChild(a),t.appendChild(o);const r=Ae("div","stk-legend");for(const d of["plain","colour","shiny","sparkly"]){const u=Ae("span");u.append(It(d,{kind:"cat",size:30}),Ae("span",null,`${at[d]}${d==="plain"?" (1★)":d==="colour"?" (2★)":d==="shiny"?" (3★)":" (3★ + golden notes)"}`)),r.appendChild(u)}t.appendChild(r);const c=Ae("div","stk-tabs"),h=Ae("div","stk-page");t.append(c,h);const l=d=>{[...c.children].forEach((u,p)=>u.classList.toggle("active",p===d)),h.innerHTML="";for(const u of n.levels[d].lessons){const p=Ae("div","stk-row");p.appendChild(Ae("div","stk-row-t",u.title));const m=Ae("div","stk-row-s");u.exercises.forEach((f,g)=>{const C=n.stickerOf(u,g),M=Ae("div","stk-slot");M.title=`${f.title}: ${at[C.level]}`,M.appendChild(It(C.level,{kind:C.kind,badge:C.badge,size:52})),m.appendChild(M)}),p.appendChild(m),h.appendChild(p)}};n.levels.forEach((d,u)=>{const p=Ae("button","stk-tab",`${u+1}. ${d.title}`);p.addEventListener("click",()=>l(u)),c.appendChild(p)}),l(n.startLevel??0),e.addEventListener("click",d=>{d.target===e&&e.remove()}),document.body.appendChild(e)}const Dc="http://www.w3.org/2000/svg",st="#2B2140";function pe(n,e={},t=null,s=null){const i=document.createElementNS(Dc,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}function R(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function Zs(n,e=56){if((n==null?void 0:n.kind)==="hat"){const s=Ht("cat",{size:e,crop:"face",hat:n.id,animated:!1,mood:"happy"});return s.classList.add("tr-icon"),s}const t=pe("svg",{viewBox:"0 0 100 100",width:e,height:e,class:"tr-icon"});if(!n)return pe("circle",{cx:50,cy:50,r:34,fill:"#e2dace",stroke:"#c8bfb0","stroke-width":3,"stroke-dasharray":"6 5"},t),pe("text",{x:50,y:62,"text-anchor":"middle","font-size":34,"font-weight":700,fill:"#a99f90"},t,"?"),t;if(n.kind==="balloon"){const s=pe("g",{transform:"translate(10 0) scale(0.8)"},t);pe("path",{d:co(n.shape),fill:n.color,stroke:st,"stroke-width":3.5,"stroke-linejoin":"round"},s),pe("path",{d:"M50,92 Q46,104 52,112 Q56,120 50,124",fill:"none",stroke:st,"stroke-width":2},s)}else if(n.kind==="ribbon"){const s={"ribbon-rainbow":["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93"],"ribbon-candy":["#ff6a8e","#ffd1dc","#ff6a8e","#ffd1dc","#ff6a8e"],"ribbon-ocean":["#1982c4","#2ec4b6","#5cc8f0","#2ec4b6","#1982c4"]}[n.id],i=`rg${Math.random().toString(36).slice(2,7)}`,o=pe("linearGradient",{id:i},pe("defs",{},t));s.forEach((a,r)=>pe("stop",{offset:`${r/(s.length-1)*100}%`,"stop-color":a},o)),pe("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:st,"stroke-width":18,"stroke-linecap":"round"},t),pe("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:`url(#${i})`,"stroke-width":12,"stroke-linecap":"round"},t)}return t}function en(n){try{const e=window.speechSynthesis;if(!e)return!1;e.cancel();const t=new SpeechSynthesisUtterance(n.replace(/⊓/g,"down-bow sign").replace(/♯/g,"sharp").replace(/♭/g,"flat"));return t.rate=.92,t.pitch=1.1,e.speak(t),!0}catch{return!1}}const lo=()=>typeof window<"u"&&"speechSynthesis"in window;function Ec(n){const e=n.slice();for(let t=e.length-1;t>0;t--){const s=Math.floor(Math.random()*(t+1));[e[t],e[s]]=[e[s],e[t]]}return e}function ho(n,{isNew:e=!1}={}){const t=Js[n.cat],s=R("div",`mc-card${e?" new":""}`);s.style.setProperty("--mc",t.color);const i=R("div","mc-band");if(i.append(R("span",null,t.name),R("span","mc-num",`#${bt.indexOf(n)+1}`)),s.append(i,R("div","mc-title",n.title),R("p","mc-text",n.text)),lo()){const o=R("button","ls-btn mc-read","🔊 Read to me");o.addEventListener("click",()=>en(`${n.title}. ${n.text}`)),s.appendChild(o)}return s}function Bc(n){const e=R("div","tr-overlay"),t=R("div","tr-box mc-box");t.appendChild(ho(n));const s=R("button","ls-btn primary","Close");s.addEventListener("click",()=>{var o;(o=window.speechSynthesis)==null||o.cancel(),e.remove()});const i=R("div","tr-btns");i.appendChild(s),t.appendChild(i),e.appendChild(t),e.addEventListener("click",o=>{o.target===e&&s.click()}),document.body.appendChild(e)}function yc(n){return new Promise(e=>{const t=R("div","tr-overlay"),s=R("div","tr-box");t.appendChild(s),document.body.appendChild(t);const i=()=>{var d;(d=window.speechSynthesis)==null||d.cancel(),t.remove(),e()},o=jr(),a=Tr(o);s.append(R("div","tr-title",n.title),R("div","tr-sub","Answer the treasure riddle to open the chest!"));const r=R("div","tr-riddle"),c=R("div","tr-q",o.q);if(r.appendChild(c),lo()){const d=R("button","tr-say","🔊");d.title="Read it to me",d.addEventListener("click",()=>en(`${o.q} ${o.options.join("? ")}?`)),r.appendChild(d)}const h=R("div","tr-opts");for(const d of Ec(o.options)){const u=R("button","tr-opt",d);u.addEventListener("click",()=>{const p=d===a;Qr(o.id,p);for(const f of h.children)f.disabled=!0,f.textContent===a&&f.classList.add("right");p||u.classList.add("tried");const m=R("div",`tr-fb ${p?"right":""}`,p?"Yes! ✨ +3 golden notes for remembering!":`Good try! The answer is: ${a}.`);r.appendChild(m),p&&Tt(n.synth,[96,100,103],{vol:.12}),en(p?"Yes! Well remembered!":`Good try! The answer is ${a}.`),setTimeout(()=>l(),p?1100:2200)}),h.appendChild(u)}r.appendChild(h),s.appendChild(r);function l(){s.innerHTML="",s.append(R("div","tr-title",n.title),R("div","tr-sub","Tap the chest to open it!"));const d=R("button","tr-chest");d.setAttribute("aria-label","Open the treasure chest");const u=pe("svg",{viewBox:"0 0 120 100"});pe("circle",{cx:60,cy:50,r:46,class:"tr-glow"},u).setAttribute("fill","#ffe58a"),pe("rect",{x:18,y:46,width:84,height:44,rx:6,fill:"#c98b5a",stroke:st,"stroke-width":3.5},u),pe("rect",{x:18,y:60,width:84,height:8,fill:"#ffc23d",stroke:st,"stroke-width":2.5},u);const m=pe("g",{class:"tr-lid"},u);pe("path",{d:"M18,48 L18,34 C18,18 102,18 102,34 L102,48 Z",fill:"#d99a68",stroke:st,"stroke-width":3.5,"stroke-linejoin":"round"},m),pe("rect",{x:54,y:40,width:12,height:14,rx:2,fill:"#ffc23d",stroke:st,"stroke-width":2.5},u),d.appendChild(u),s.appendChild(d);const f=R("div","tr-reveal hidden");s.appendChild(f);const g=R("div","tr-btns");s.appendChild(g);let C=!1;d.addEventListener("click",()=>{if(C)return;C=!0,d.classList.add("open"),Tt(n.synth,[84,88,91,96,100,103],{gap:.06,vol:.12});const M=Pr(n.golden??0),w=Hr();setTimeout(()=>{var D;f.classList.remove("hidden"),d.classList.add("small");const F=R("div","tr-reveal-row");if(M.item){const y=M.item,E=R("div","tr-got");E.append(Zs(y,72),R("div","tr-name",y.name),R("div","tr-kind",y.rare?"✨ Rare treasure!":`A new ${y.kind}!`)),F.appendChild(E)}else{const y=R("div","tr-got");y.append(R("div","tr-name",`+${M.bonus} golden notes!`),R("div","tr-kind","You have every treasure!")),F.appendChild(y)}if(f.appendChild(F),w&&f.append(R("div","tr-kind","📖 And a new Music Card!"),ho(w,{isNew:!0})),M.item&&((D=tt(M.item.kind))==null?void 0:D.id)!==M.item.id){const y=R("button","ls-btn primary",`Use the ${M.item.kind}!`);y.addEventListener("click",()=>{var E;eo(M.item.id),(E=n.onEquip)==null||E.call(n),i()}),g.appendChild(y)}const b=R("button","ls-btn","Yay!");b.addEventListener("click",()=>{var y;(y=n.onEquip)==null||y.call(n),i()}),g.appendChild(b)},550)})}})}function Gc(n){var p;const e=n.onChange,t=R("section","tr-shelf"),s=R("div","tr-shelf-head"),i=R("div","tr-shelf-stk");for(const m of["sparkly","shiny","colour","plain"]){const f=R("span","tr-shelf-gem");f.append(It(m,{kind:"cat",size:30}),R("b",null,String(n.stickerCounts[m]||0))),f.title=at[m],i.appendChild(f)}const o=R("button","ls-btn tr-book","📒 My sticker book");o.addEventListener("click",()=>{var m;return(m=n.onOpenBook)==null?void 0:m.call(n)}),s.append(R("div","ls-eyebrow","My treasures"),i,o),t.appendChild(s),t.appendChild(cc({onPlay:m=>{var f;return(f=n.onPlayBand)==null?void 0:f.call(n,m)}})),t.appendChild(R("div","ls-eyebrow tr-sub-h","Things for your animals"));const a=R("div","tr-grid"),r=Rr();for(const m of r){const f=((p=tt(m.kind))==null?void 0:p.id)===m.id,g=R("button",`tr-item${f?" on":""}`);g.title=f?`${m.name} (tap to take off)`:`${m.name} (tap to use)`,g.append(Zs(m,48),R("span",null,m.name)),g.addEventListener("click",()=>{eo(m.id),e==null||e()}),a.appendChild(g)}const c=Kt.length-r.length;for(let m=0;m<Math.min(c,4);m++){const f=R("div","tr-item locked");f.append(Zs(null,48),R("span",null,"???")),a.appendChild(f)}t.appendChild(a);const h=to(),l=R("div","tr-album-head");l.append(R("div","ls-eyebrow",`Music Cards · ${h.length} of ${bt.length}`)),t.appendChild(l);const d=R("div","mc-album");let u=0;for(const m of bt){const f=h.includes(m);if(!f&&++u>4)continue;const g=R(f?"button":"div",`mc-mini${f?"":" locked"}`);f?(g.style.setProperty("--mc",Js[m.cat].color),g.append(R("span","mc-mini-cat",Js[m.cat].name),R("span","mc-mini-t",m.title)),g.addEventListener("click",()=>Bc(m))):g.append(R("span","mc-mini-t","?")),d.appendChild(g)}return t.appendChild(d),u>4&&t.appendChild(R("div","tr-more",`…and ${u-4} more cards to discover!`)),t.appendChild(R("p","tr-hint",r.length?"Tap a treasure to use it, or a card to read it again. Win chests by finishing a lesson, finishing today’s practice, or when a new friend joins your band. Every chest has a riddle and a new Music Card!":"Win a treasure chest by finishing a lesson, finishing today’s practice, or when a new friend joins your band. Every chest has a riddle and a new Music Card to collect!")),t}const Cc="vaw-recordings",tn="takes";let pt=null;function vc(){return pt||(pt=new Promise((n,e)=>{if(typeof indexedDB>"u"){e(new Error("no indexedDB"));return}const t=indexedDB.open(Cc,1);t.onupgradeneeded=()=>t.result.createObjectStore(tn),t.onsuccess=()=>n(t.result),t.onerror=()=>e(t.error)}),pt.catch(()=>{pt=null}),pt)}function uo(n,e){return vc().then(t=>new Promise((s,i)=>{const o=t.transaction(tn,n),a=e(o.objectStore(tn));o.oncomplete=()=>s(a instanceof IDBRequest?a.result:a),o.onerror=()=>i(o.error)}))}const sn=(n,e,t)=>`${n}#${e}#${t}`;async function Fc(n,e,t,s={}){if(!t||!t.size)return;const i={blob:t,type:t.type,at:Date.now(),...s};try{const o=await po(n,e,"then");await uo("readwrite",a=>{o||a.put(i,sn(n,e,"then")),a.put(i,sn(n,e,"now"))})}catch{}}async function po(n,e,t){try{return await uo("readonly",s=>s.get(sn(n,e,t)))||null}catch{return null}}class An{constructor(){this.rec=null}static supported(){return typeof MediaRecorder<"u"}start(e){if(this.cancel(),!e||!An.supported()||!e.active)return!1;try{const s=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(o=>{var a;return(a=MediaRecorder.isTypeSupported)==null?void 0:a.call(MediaRecorder,o)});this.rec=new MediaRecorder(e,s?{mimeType:s,audioBitsPerSecond:48e3}:void 0);const i=[];return this.rec._chunks=i,this.rec.ondataavailable=o=>{var a;(a=o.data)!=null&&a.size&&i.push(o.data)},this.rec.start(1e3),!0}catch{return this.rec=null,!1}}stop(){const e=this.rec;return this.rec=null,!e||e.state==="inactive"?Promise.resolve(null):new Promise(t=>{const s=e._chunks;e.onstop=()=>t(s.length?new Blob(s,{type:e.mimeType||"audio/webm"}):null);try{e.stop()}catch{t(null)}})}cancel(){if(this.rec&&this.rec.state!=="inactive"){this.rec.onstop=null;try{this.rec.stop()}catch{}}this.rec=null}}function B(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Ms={golden:"Golden note! In tune, clean and even.",great:"Great! Nice and in tune.",good:"Good! Now make it shine: centre the pitch, smooth bow.",late:"Almost: hold it in tune for longer.",miss:"Missed. Keep going!"},xs=n=>n.length?n.reduce((e,t)=>e+t,0)/n.length:0,wc=["open","1st","2nd","3rd","4th"],_c=n=>`${n}${n===1?"st":n===2?"nd":n===3?"rd":"th"} position`,kc=[.6,.8,.95];function Mc(n){return kc.filter(e=>n>=e-1e-9).length}function Ss(n,e=3){return"★".repeat(n)+"☆".repeat(Math.max(0,e-n))}function Ls(n){return n.rest?"Rest":n.midis.map(e=>er(e,n.flat)).join(" + ")}function Ai(n,e){if(n.rest)return"Rest";const t=it[n.string].name;return e==="harmonic"&&n.offset===12?`Harmonic on the ${t} string: touch lightly at the midpoint`:n.finger===0?`Open ${t} string`:`${t} string · ${wc[n.finger]} finger · ${_c(n.position)}`}const xc=150,He=36,mo=330,Jt=300,mt=n=>30+n*30,Yt=n=>He+mo*(1-Math.pow(2,-n/12));class Sc{constructor(e){const t="http://www.w3.org/2000/svg";this.ns=t,this.svg=document.createElementNS(t,"svg"),this.svg.setAttribute("viewBox",`0 0 ${xc} ${Jt+4}`),this.svg.classList.add("ls-fb"),this._add("path",{d:`M18 ${He} L132 ${He} L138 ${Jt} L12 ${Jt} Z`,class:"ls-fb-board"});for(const[s,i]of[[2,"I"],[5,"III"],[8,"V"],[12,"VII"]]){const o=Yt(s);this._add("line",{x1:16,x2:134,y1:o,y2:o,class:"ls-fb-pos"});const a=this._add("text",{x:4,y:o+3,class:"ls-fb-posname"});a.textContent=i}this._add("line",{x1:16,x2:134,y1:He,y2:He,class:"ls-fb-nut"}),it.forEach((s,i)=>{this._add("line",{x1:mt(i),x2:mt(i),y1:He,y2:Jt,class:"ls-fb-string","stroke-width":2.4-i*.45});const o=this._add("text",{x:mt(i),y:12,class:"ls-fb-strname"});o.textContent=s.name}),this.targetG=this._add("g",{}),this.ghost=this._add("circle",{r:7,class:"ls-fb-ghost",cx:-50,cy:-50}),e.appendChild(this.svg)}_add(e,t){const s=document.createElementNS(this.ns,e);for(const[i,o]of Object.entries(t))s.setAttribute(i,o);return this.svg.appendChild(s),s}_dotY(e){return e===0?He-11:(Yt(e-1)+Yt(e))/2}setTarget(e,t){if(this.targetG.innerHTML="",this._target=e&&!e.rest?e:null,!this._target)return;const s=mt(e.string),i=t==="harmonic"&&e.offset===12,o=i?Yt(12):this._dotY(e.offset),a=document.createElementNS(this.ns,"circle");a.setAttribute("cx",s),a.setAttribute("cy",o),a.setAttribute("r",10),a.setAttribute("class",e.finger===0?"ls-fb-target open":i?"ls-fb-target harmonic":"ls-fb-target");const r=document.createElementNS(this.ns,"text");if(r.setAttribute("x",s),r.setAttribute("y",o+4),r.setAttribute("class","ls-fb-finger"),r.textContent=i?"◦":String(e.finger),this.targetG.append(a,r),e.midis.length>1){const c=Math.max(...e.midis);for(let h=e.string+1;h<4;h++){const l=c-it[h].midi;if(l>=0&&l<=24){const d=a.cloneNode();d.setAttribute("cx",mt(h)),d.setAttribute("cy",this._dotY(l)),d.setAttribute("class",l===0?"ls-fb-target open":"ls-fb-target"),this.targetG.appendChild(d);break}}}}setDetected(e,t){const s=this._target;if(!s||!e){this.ghost.setAttribute("cx",-50);return}const i=12*Math.log2(e/$e(it[s.string].midi));if(i<-.6||i>25){this.ghost.setAttribute("cx",-50);return}const o=i<=.5?He-11:He+mo*(1-Math.pow(2,-(i-.5)/12));this.ghost.setAttribute("cx",mt(s.string)),this.ghost.setAttribute("cy",o),this.ghost.setAttribute("class",t?"ls-fb-ghost good":"ls-fb-ghost")}}class Lc{constructor(e,t){this.container=e,this.deps=t,this.settings=fn(),this.onPlayingChange=null,this.root=B("div","ls-root"),this.browserEl=B("div","ls-browser"),this.playerEl=B("div","ls-player hidden"),this.coachEl=B("div","ls-coachview hidden"),this.root.append(this.browserEl,this.playerEl,this.coachEl),this.tone=new Fr,this._practiceMs=0,this._lastFrame=performance.now(),e.appendChild(this.root),this._run=null,this._synth=null,this._drone=null,this._demoUntil=0,this._assist={},this._sessionGolden=0,this.recorder=new An,this._renderBrowser()}get active(){return!!this._run&&this._run.state!=="done"}get coaching(){return!this.coachEl.classList.contains("hidden")}get listening(){return!this.playerEl.classList.contains("hidden")||!this.coachEl.classList.contains("hidden")}_renderBrowser(){const e=this.browserEl;e.innerHTML="";const t=B("div","ls-top"),s=B("div","ls-top-title");s.append(B("div","ls-eyebrow","Violin Lessons"),B("h2","ls-h2","From open strings to mastery"));const i=dr(),o=B("div","ls-stats");o.append(this._stat(`${i.done}/${i.total}`,"lessons"),this._stat(`${i.stars}/${i.maxStars}`,"stars"));const a=B("div","ls-top-actions"),r=Xs(),c=B("button","ls-btn primary",i.done===0?"Start first lesson":"Continue");c.disabled=!r,c.addEventListener("click",()=>r&&this.openLesson(r.lesson.id));const h=B("label","ls-check"),l=B("input");l.type="checkbox",l.checked=this.settings.unlockAll,l.addEventListener("change",()=>{this.settings.unlockAll=l.checked,Xn(this.settings),this._renderBrowser()}),h.append(l,document.createTextNode(" Unlock all lessons")),a.append(c,h),t.append(s,o,a),e.appendChild(t),e.appendChild(this._renderToday()),e.appendChild(Gc({stickerCounts:this._stickerCounts(),onOpenBook:()=>{var p;return bc({levels:ft,stickerOf:(m,f)=>this._stickerOf(m,f),startLevel:Math.max(0,ft.indexOf((p=Xs())==null?void 0:p.level))})},onPlayBand:p=>mi(this._getSynth(),p,this.settings.volume),onChange:()=>this._renderBrowser()})),ft.forEach((p,m)=>{const f=B("section","ls-level"),g=B("div","ls-level-head"),C=lr(p),M=B("div","ls-level-title");M.append(B("span","ls-level-num",`Level ${m+1}`),B("span","ls-level-name",p.title));const w=B("div","ls-level-sub",`${p.subtitle} · intonation target ±${p.tolerance}¢`),F=B("div","ls-bar"),b=B("div","ls-bar-fill");b.style.width=`${C.done/C.total*100}%`,F.appendChild(b);const D=B("div","ls-level-count",`${C.done}/${C.total}`);g.append(M,w,F,D),f.appendChild(g);const y=B("div","ls-grid");p.lessons.forEach(E=>{const S=Ee.findIndex($=>$.lesson.id===E.id),x=cs(E.id),_=Ve(E),k=B("button",`ls-card${_?" done":""}${x?"":" locked"}${(r==null?void 0:r.lesson.id)===E.id?" current":""}`);k.disabled=!x;const L=Vi(E),G=B("div","ls-card-top");G.append(B("span","ls-card-num",String(S+1)),B("span","ls-card-stars",x?Ss(Math.round(L.got/L.max*3)):"🔒")),k.append(G,B("div","ls-card-title",E.title),B("div","ls-card-sum",E.summary),B("div","ls-card-meta",`${E.exercises.length} exercises · ${L.got}/${L.max} ★`)),k.addEventListener("click",()=>this.openLesson(E.id)),y.appendChild(k)}),f.appendChild(y),e.appendChild(f)});const d=B("div","ls-foot"),u=B("button","ls-btn ghost","Reset lesson progress");u.addEventListener("click",()=>{confirm("Erase all lesson stars, stickers, band friends, treasures and progress?")&&(hr(),Kr(),this._renderBrowser())}),d.append(B("p","ls-foot-text","Tip: tune your violin in the Workstation tab before each session. Pitch detection works best in a quiet room with the microphone close to the violin."),u),e.appendChild(d)}_stickerOf(e,t){this._kindCache??(this._kindCache=new Map);const s=`${e.id}#${t}`;let i=this._kindCache.get(s);const o=e.exercises[t];if(!i){i="cat";try{const a=jn(Pn(o.notes,o.beats??1),o).filter(c=>!c.rest),r=[0,0,0,0];for(const c of a)c.string>=0&&c.string<=3&&r[c.string]++;i=mc[r.indexOf(Math.max(...r))]}catch{}this._kindCache.set(s,i)}return{level:Ft(Fe(e.id,t).stars,Vt(e.id,t)),kind:i,badge:gc(o)}}_stickerCounts(){const e={};for(const{lesson:t}of Ee)t.exercises.forEach((s,i)=>{const o=Ft(Fe(t.id,i).stars,Vt(t.id,i));e[o]=(e[o]||0)+1});return e}_stat(e,t){const s=B("div","ls-stat");return s.append(B("div","ls-stat-v",e),B("div","ls-stat-n",t)),s}_renderToday(){const e=B("section","ls-today"),t=qn(),s=B("div","ls-today-left");s.append(B("div","ls-eyebrow","Today’s practice"));const i=B("div","ls-goal"),o=Math.min(1,t.todayMin/t.goalMin);i.style.setProperty("--pct",`${o*360}deg`),i.append(B("span","ls-goal-v",`${Math.floor(t.todayMin)}`),B("span","ls-goal-n",`of ${t.goalMin} min`));const a=B("div","ls-streak",t.streak>0?`🔥 ${t.streak}-day streak`:"Start a streak today!"),r=B("button","ls-btn","🎻 Bow Coach");r.addEventListener("click",()=>this.openCoach()),s.append(i,a,r);const c=B("ol","ls-plan"),h={warmup:"Warm-up · bow",review:"Review",new:"New"};for(const d of Wn()){const u=Ee.find(g=>g.lesson.id===d.lessonId);if(!u)continue;const p=u.lesson.exercises[d.ex],m=B("li",`ls-plan-item${d.done?" done":""}`),f=B("button","ls-plan-btn");f.append(B("span","ls-plan-check",d.done?"✓":""),B("span","ls-plan-kind",h[d.kind]),B("span","ls-plan-title",`${u.lesson.title}: ${(p==null?void 0:p.title)??""}`)),f.addEventListener("click",()=>this.openLesson(d.lessonId,d.ex)),m.appendChild(f),c.appendChild(m)}const l=B("div","ls-today-right");return l.append(B("div","ls-today-hint","A good session: warm up your bow, review something you know, then learn something new."),c),e.append(s,l),e}openCoach(){var r;this.browserEl.classList.add("hidden"),this.playerEl.classList.add("hidden"),this.coachEl.classList.remove("hidden"),this.coachEl.innerHTML="";const e=B("div","ls-phead"),t=B("button","ls-btn ghost","‹ Back");t.addEventListener("click",()=>this.closeCoach());const s=B("div","ls-ptitles");s.append(B("div","ls-eyebrow","Free practice"),B("h2","ls-h2","Bow Coach"),B("p","ls-psum","Play long notes on any string. The coach listens to your tone and shows which lane of the bow highway your sound comes from: bridge, sweet spot or fingerboard. It also checks for scratchy or airy sounds and an even bow.")),e.append(t,s);const i=B("details","ls-tips");i.open=!0,i.appendChild(B("summary",null,"How to get a beautiful tone"));const o=B("ul");for(const c of["Contact point: keep the bow in the middle lane, halfway between bridge and fingerboard.","Weight: let your arm’s weight sink into the string through the index finger. Don’t squeeze.","Speed: the more bow speed, the further from the bridge; the more weight, the closer to it.","Straight bow: the bow should stay parallel to the bridge. Watch it in a mirror!","Calibrate first: play your best sound, then near the fingerboard, then near the bridge."])o.appendChild(B("li",null,c));i.appendChild(o);const a=B("div","ls-coach-stage");this.bigCoach=new Un(a,this.tone),this.coachEl.append(e,i,a),this.tone.reset(),(r=this.onPlayingChange)==null||r.call(this,!0),window.scrollTo({top:0})}closeCoach(){var e;this._flushPractice(),this.coachEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),(e=this.onPlayingChange)==null||e.call(this,!1),this._renderBrowser()}_flushPractice(){this._practiceMs>0&&ur(this._practiceMs),this._practiceMs=0}_confetti(){const e=B("div","ls-confetti"),t=["#c46a2a","#3f7cc4","#b08a1e","#c24848","#228b22","#9b7fcf"];for(let s=0;s<80;s++){const i=B("i");i.style.left=`${Math.random()*100}%`,i.style.background=t[s%t.length],i.style.animationDelay=`${Math.random()*.6}s`,i.style.animationDuration=`${1.6+Math.random()*1.4}s`,i.style.setProperty("--drift",`${(Math.random()-.5)*200}px`),e.appendChild(i)}document.body.appendChild(e),setTimeout(()=>e.remove(),3600)}openLesson(e,t=null){const s=Ee.find(i=>i.lesson.id===e);s&&(this._stopRun(),this.level=s.level,this.lesson=s.lesson,this.lessonIndex=Ee.indexOf(s),t==null&&(t=s.lesson.exercises.findIndex((i,o)=>Fe(e,o).stars<1),t<0&&(t=0)),this.browserEl.classList.add("hidden"),this.coachEl.classList.add("hidden"),this.playerEl.classList.remove("hidden"),this._buildPlayer(),this.selectExercise(t),window.scrollTo({top:0}))}closeLesson(){var e;this._stopAudio(),this._flushPractice(),this._stopRun(),this._stopDrone(),(e=this._synth)==null||e.stopAll(),this.playerEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),this._renderBrowser()}_buildPlayer(){var D;const e=this.playerEl;e.innerHTML="";const t=this.lesson,s=B("div","ls-phead"),i=B("button","ls-btn ghost","‹ All lessons");i.addEventListener("click",()=>this.closeLesson());const o=B("div","ls-ptitles");if(o.append(B("div","ls-eyebrow",`Level ${ft.indexOf(this.level)+1} · ${this.level.title} · Lesson ${this.lessonIndex+1}`),B("h2","ls-h2",t.title),B("p","ls-psum",t.summary)),s.append(i,o),e.appendChild(s),(D=t.tips)!=null&&D.length){const y=B("details","ls-tips");y.open=!0,y.appendChild(B("summary",null,"Teacher’s tips"));const E=B("ul");for(const S of t.tips)E.appendChild(B("li",null,S));y.appendChild(E),e.appendChild(y)}this.exTabs=B("div","ls-extabs"),e.appendChild(this.exTabs);const a=B("div","ls-staff-box"),r=B("div","ls-staff-head");r.append(B("span","ls-eyebrow","Music")),this.namesCb=this._checkbox(r,"Letter names",this.settings.showNames,y=>{var E;this.settings.showNames=y,this._persist(),this.staff.setShowNames(y&&!((E=this.exercise)!=null&&E.reading))}),a.appendChild(r),this.staff=new yr(a),e.appendChild(a);const c=B("div","ls-main"),h=B("div","ls-stage");this.exTitle=B("div","ls-extitle"),this.exInfo=B("div","ls-exinfo");const l=B("div","ls-target");this.repEl=B("div","ls-rep"),this.noteEl=B("div","ls-note","–"),this.descEl=B("div","ls-desc",""),this.msgEl=B("div","ls-msg","Press Start, then play the note shown."),this.holdBar=B("div","ls-hold"),this.holdFill=B("div","ls-hold-fill"),this.holdBar.appendChild(this.holdFill),l.append(this.repEl,this.noteEl,this.descEl,this.holdBar,this.msgEl);const d=B("div","ls-meter");this.meterZone=B("div","ls-meter-zone"),this.meterNeedle=B("div","ls-meter-needle");const u=B("div","ls-meter-ticks");u.append(B("span",null,"♭ flat"),B("span",null,"in tune"),B("span",null,"sharp ♯")),d.append(this.meterZone,B("div","ls-meter-center"),this.meterNeedle),this.detEl=B("div","ls-detected","Listening…"),h.append(this.exTitle,this.exInfo,l),this.fx=new pc(h,{getSynth:()=>this._getSynth(),getVolume:()=>this.settings.volume,soundsOn:()=>this.settings.rewardSounds!==!1}),this.fx.setGolden(ts()),this.zones=new xr(h),h.append(d,u,this.detEl),this.coach=new Un(h,this.tone,{compact:!0});const p=B("div","ls-side"),m=B("div","ls-fb-box");this.fb=new Sc(m),p.appendChild(m);const f=B("div","ls-controls");this.btnStart=B("button","ls-btn primary big","Start"),this.btnStart.addEventListener("click",()=>this._toggleRun()),this.btnListen=B("button","ls-btn","▶ Listen"),this.btnListen.addEventListener("click",()=>this._listen()),this.btnTone=B("button","ls-btn","♪ Play note"),this.btnTone.addEventListener("click",()=>this._playCurrentNote()),this.btnSkip=B("button","ls-btn","Skip note"),this.btnSkip.addEventListener("click",()=>this._skipNote());const g=B("div","ls-ctl-row");g.append(this.btnListen,this.btnTone,this.btnSkip);const C=B("div","ls-opts");this.waitCb=this._checkbox(C,"Wait for me (no tempo)",this.settings.waitMode,y=>{this.settings.waitMode=y,this._persist(),this._prepareExercise()}),this._checkbox(C,"Drone on the key note",this.settings.drone,y=>{this.settings.drone=y,this._persist(),y?this._startDrone():this._stopDrone()}),this._checkbox(C,"Metronome click",this.settings.click,y=>{this.settings.click=y,this._persist()}),this._checkbox(C,"Reward sounds",this.settings.rewardSounds!==!1,y=>{this.settings.rewardSounds=y,this._persist()});const M=B("label","ls-range");this.tempoVal=B("span","ls-range-v");const w=B("input");w.type="range",w.min=50,w.max=150,w.step=5,w.value=this.settings.tempoPct,w.addEventListener("input",()=>{this.settings.tempoPct=Number(w.value),this._persist(),this._updateTempoLabel()}),M.append(B("span",null,"Tempo"),w,this.tempoVal),C.appendChild(M);const F=B("label","ls-range"),b=B("input");b.type="range",b.min=0,b.max=1,b.step=.05,b.value=this.settings.volume,b.addEventListener("input",()=>{this.settings.volume=Number(b.value),this._persist(),this._applyVolume()}),F.append(B("span",null,"Volume"),b,B("span","ls-range-v","")),C.appendChild(F),f.append(this.btnStart,g,C),p.appendChild(f),c.append(h,p),e.appendChild(c),this.resultEl=B("div","ls-result hidden"),e.appendChild(this.resultEl)}_checkbox(e,t,s,i){const o=B("label","ls-check"),a=B("input");return a.type="checkbox",a.checked=s,a.addEventListener("change",()=>i(a.checked)),o.append(a,document.createTextNode(` ${t}`)),e.appendChild(o),a}_persist(){Xn(this.settings)}_renderExTabs(){this.exTabs.innerHTML="",this.lesson.exercises.forEach((e,t)=>{const s=Fe(this.lesson.id,t),i=B("button",`ls-extab${t===this.exIndex?" active":""}${s.stars?" done":""}`),o=this._stickerOf(this.lesson,t),a=B("span","ls-extab-s");a.append(It(o.level,{kind:o.kind,badge:o.badge,size:22}),document.createTextNode(` ${Ss(s.stars)}`)),a.title=at[o.level],i.append(B("span","ls-extab-n",`${t+1}. ${e.title}`),a),i.addEventListener("click",()=>this.selectExercise(t)),this.exTabs.appendChild(i)})}selectExercise(e){this._stopAudio(),this._stopRun(),this.exIndex=e,this.exercise=this.lesson.exercises[e],this._renderExTabs(),this._prepareExercise()}_assistFor(){const e=`${this.lesson.id}#${this.exIndex}`;return this._assist[e]||(this._assist[e]={tempo:1,tolAdd:0,fails:0}),this._assist[e]}_tolerance(){return(this.exercise.tol??this.level.tolerance)+this._assistFor().tolAdd}_mode(){return this.exercise.check==="bowzones"||this.exercise.mode==="tempo"&&!this.settings.waitMode?"tempo":"hold"}_bpm(){return(this.exercise.bpm||60)*this.settings.tempoPct/100*this._assistFor().tempo}_updateTempoLabel(){if(!this.tempoVal)return;const e=Math.round(this._bpm());this.tempoVal.textContent=`${this.settings.tempoPct}% · ♩=${e}`}_prepareExercise(){this._stopRun();const e=this.exercise;this.notes=jn(Pn(e.notes,e.beats??1),e),this.exTitle.textContent=e.title;const t=this._mode();this._renderExInfo(),this._updateTempoLabel(),this.btnSkip.classList.toggle("hidden",t==="tempo"),this._prepareRest(e,t)}_renderExInfo(){const e=this.exercise,t=this._mode(),s=Fe(this.lesson.id,this.exIndex),i=[t==="tempo"?`In tempo · ♩=${e.bpm}`:"Wait mode: hold each note in tune",`${e.reps} × through`,`±${this._tolerance()}¢`];e.check==="vibrato"&&i.push("vibrato required"),e.check==="double"&&i.push("double stops"),e.check==="bowzones"&&i.push("4 counts down-bow, 4 counts up-bow"),s.plays&&i.push(`best ${Math.round(s.best*100)}%`);const o=this._assistFor();o.tempo<1&&i.push(`helper: ${Math.round(o.tempo*100)}% speed`),o.tempo>1&&i.push(`challenge: ${Math.round(o.tempo*100)}% speed`),o.tolAdd>0&&i.push("helper: a little more room for tuning"),this.exInfo.textContent=i.join(" · ")}_prepareRest(e,t){var o;const s=e.check==="bowzones";this.zones.show(s),this.waitCb.disabled=s,this.waitCb.parentElement.classList.toggle("disabled",s),this.zones.setProgress(null),this.zones.setZoneResults(null),s&&this.zones.setMessage("Use the whole bow: one zone per count, the same amount of bow on every beat."),this.seq=[];for(let a=0;a<e.reps;a++)this.notes.forEach((r,c)=>{t==="hold"&&r.rest||this.seq.push({note:r,rep:a,ni:c,result:null})});this._renderStrip(0);const i=(o=this.seq[0])==null?void 0:o.note;this._showTarget(i,0),this.msgEl.textContent=t==="tempo"?"Press Start. You get a one-bar count-in, then play along with the click.":"Press Start, then play each note. Hold it in tune until the bar fills.",this.msgEl.className="ls-msg",this.holdFill.style.width="0%",this.btnStart.textContent="Start",this.resultEl.classList.add("hidden"),this.fx.resetRun(),this.fx.setGrowth(0,!1),this.settings.drone&&this._startDrone()}_renderStrip(e){var i;const t=this.exercise;this.staff.showNames=this.settings.showNames&&!t.reading,this.staff.render(this.notes,{meter:t.meter||4,pickup:t.pickup||0,check:t.check,bowMarks:t.check==="bowzones"}),this._chipRep=((i=this.seq[e])==null?void 0:i.rep)??0;const s=this.seq[e];s&&this.staff.setCurrent(s.ni)}_setCurrentChip(e){const t=this.seq[e];t&&(t.rep!==this._chipRep&&(this._chipRep=t.rep,this.staff.clearResults(),this.staff.setShowNames(this.settings.showNames&&!this.exercise.reading)),this.staff.setCurrent(t.ni))}_colorChip(e){const t=this.seq[e];!(t!=null&&t.result)||t.rep!==this._chipRep||(this.staff.setResult(t.ni,t.result),this.exercise.reading&&this.staff.revealName(t.ni))}_showTarget(e,t){var a,r;const s=this.seq[t];this.repEl.textContent=s?`Rep ${s.rep+1} of ${this.exercise.reps} · note ${s.ni+1} of ${this.notes.length}`:"",this._hintShown=!1,this._targetShownAt=performance.now();const i=this.exercise.reading&&this._run&&this._run.state==="playing";this.noteEl.textContent=e?i?"?":Ls(e):"–",this.noteEl.classList.toggle("reading",!!i),this.descEl.textContent=e?i?"Read the highlighted note on the staff and play it":Ai(e,this.exercise.check):"",this.fb.setTarget(i?null:e,this.exercise.check),(a=this.coach)==null||a.setTarget(this.exercise.check==="tone"?this.exercise.lane:this.exercise.check==="steady"?"sweet":null),e&&!e.rest&&((r=this.fx)==null||r.setString(e.string));const o=this._tolerance();this.meterZone.style.left=`${50-o}%`,this.meterZone.style.width=`${o*2}%`}_getSynth(){var t;const e=this.deps.getCtx();return e?(e.state!=="running"&&e.resume().catch(()=>{}),(!this._synth||this._synth.ctx!==e)&&((t=this._synth)==null||t.dispose(),this._synth=new Qs(e)),this._applyVolume(),this._synth):null}_applyVolume(){var t;const e=this.settings.volume;(t=this._synth)==null||t.setVolumes({guide:e,click:e,backing:e}),this._drone&&this._drone.gain.gain.setTargetAtTime(.09*e,this._drone.ctx.currentTime,.1)}_listen(){var i;const e=this._getSynth();if(!e)return;this.active&&this._stopRun(),e.stopAll();const t=60/this._bpm();let s=e.ctx.currentTime+.15;for(const o of this.notes){const a=o.beats*t;if(!o.rest)for(const r of o.midis)e.note(r,s,a*.95,.22);s+=a}this._demoUntil=performance.now()+(s-e.ctx.currentTime)*1e3+300,(i=this.fx)==null||i.playAlong((s-e.ctx.currentTime)*1e3),this.msgEl.textContent="Listen to how it should sound…",this.msgEl.className="ls-msg"}_playCurrentNote(){var o,a;const e=this._getSynth();if(!e)return;const t=this.seq[((o=this._run)==null?void 0:o.idx)??0],s=t==null?void 0:t.note;if(!s||s.rest)return;const i=e.ctx.currentTime+.05;for(const r of s.midis)e.note(r,i,1.2,.25);this._demoUntil=performance.now()+1500,(a=this.fx)==null||a.playAlong(1300)}_startDrone(){var r;this._stopDrone();const e=this.deps.getCtx(),t=(r=this.notes)==null?void 0:r.find(c=>!c.rest);if(!e||!t)return;const i=43+(t.midi%12-7+12)%12,o=e.createGain();o.gain.value=1e-4,o.connect(e.destination);const a=[i,i-12].map(c=>{const h=e.createOscillator();return h.type="triangle",h.frequency.value=$e(c),h.connect(o),h.start(),h});o.gain.setTargetAtTime(.09*this.settings.volume,e.currentTime,.3),this._drone={ctx:e,gain:o,oscs:a}}_stopDrone(){const e=this._drone;e&&(this._drone=null,e.gain.gain.setTargetAtTime(1e-4,e.ctx.currentTime,.1),setTimeout(()=>{for(const t of e.oscs)try{t.stop()}catch{}e.gain.disconnect()},500))}_toggleRun(){if(this._run&&this._run.state!=="done"){this._stopRun(),this._prepareExercise();return}this._startRun()}_startRun(){var s,i,o,a,r;this.resultEl.classList.add("hidden"),(s=this._synth)==null||s.stopAll(),this._demoUntil=0;for(const c of this.seq)c.result=null,c.tier=null,c.tone=[];this.fx.resetRun(),this.recorder.start((o=(i=this.deps).getInputStream)==null?void 0:o.call(i));const e=this._mode();this._renderStrip(0);const t={mode:e,idx:0,state:"playing",lastFrame:performance.now(),centsAll:[]};if(e==="tempo"){this._getSynth();const c=60/this._bpm();t.spb=c,t.countIn=4,t.t0=performance.now()/1e3+.3+t.countIn*c;let h=0;for(const d of this.seq)d.start=h*c,h+=d.note.beats,d.end=h*c,d.inTune=0,d.heard=0,d.frames=0,d.cents=[],d.zoneDb=[[],[],[],[]];let l=0;for(const d of this.seq)d.note.rest||(d.bowDir=l++%2===0?"down":"up");t.zoneStats=[[],[],[],[]],t.totalBeats=h,t.clickBeat=-t.countIn}else this._resetHold(t);this._run=t,this.btnStart.textContent="Stop",this._showTarget((a=this.seq[0])==null?void 0:a.note,0),this.msgEl.textContent=e==="tempo"?"Count-in…":"Play the note shown.",this.msgEl.className="ls-msg",(r=this.onPlayingChange)==null||r.call(this,!0)}_resetHold(e){e.inTuneMs=0,e.wrongMs=0,e.silentMs=0,e.missed=!1,e.noteStart=performance.now(),e.window=[]}_stopRun(){var t,s;if(!this._run)return;const e=this._run.state!=="done";this._run=null,(t=this._synth)==null||t.stopAll(),this.btnStart&&(this.btnStart.textContent="Start"),this.recorder.cancel(),e&&((s=this.onPlayingChange)==null||s.call(this,!1))}_skipNote(){const e=this._run;!e||e.mode!=="hold"||e.state!=="playing"||(this.seq[e.idx].result="miss",this.seq[e.idx].tier="miss",this.fx.noteDone("miss"),this._colorChip(e.idx),this._advanceHold())}_centsFrom(e,t){let s=null;for(const i of t.midis){const o=1200*Math.log2(e/$e(i));(s==null||Math.abs(o)<Math.abs(s))&&(s=o)}return s}_showMeter(e,t,s){var r;if((r=this.fx)==null||r.frame({freq:e,cents:t,inTune:s,tone:this._lastTone}),e==null||t==null){this.meterNeedle.classList.add("idle"),this.detEl.textContent="Listening…",this.fb.setDetected(null);return}const i=Math.max(-50,Math.min(50,t));this.meterNeedle.classList.remove("idle"),this.meterNeedle.style.left=`${50+i}%`,this.meterNeedle.classList.toggle("good",s);const o=Ns(e),a=Math.round(t);this.detEl.textContent=o?`You: ${o.name}${o.octave} · ${Math.abs(a)>99?"wrong note":`${a>0?"+":""}${a}¢`}`:"Listening…",this.fb.setDetected(e,s)}update(e,t=null,s=48e3){var h,l,d,u;const i=this._run,o=performance.now(),a=Math.min(100,o-this._lastFrame);this._lastFrame=o;const r=t&&o>=this._demoUntil?this.tone.analyze(t,s,e):null;if(this._lastTone=r,this.coachEl.classList.contains("hidden")||(h=this.bigCoach)==null||h.update(r),this.playerEl.classList.contains("hidden")||(l=this.coach)==null||l.update(r),e&&(this.active||!this.coachEl.classList.contains("hidden"))&&(this._practiceMs+=a,this._practiceMs>5e3&&this._flushPractice()),this.playerEl.classList.contains("hidden"))return;if(o<this._demoUntil){this._showMeter(null,null,!1),i&&(i.lastFrame=o);return}if(!i||i.state!=="playing"){const p=(u=(d=this.seq)==null?void 0:d[(i==null?void 0:i.idx)??0])==null?void 0:u.note;if(p&&!p.rest&&e){const m=this._centsFrom(e,p);this._showMeter(e,m,Math.abs(m)<=this._tolerance())}else this._showMeter(null,null,!1);return}const c=Math.min(100,o-i.lastFrame);i.lastFrame=o,i.mode==="hold"?this._updateHold(e,c,o):this._updateTempo(e)}_updateHold(e,t,s){var m,f;const i=this._run,o=this.seq[i.idx],a=o.note,r=this.exercise,c=this._tolerance(),h=r.check==="vibrato",l=1e3*(r.holdSec??Math.max(.35,Math.min(1.2,a.beats*.5)));let d=null,u=!1;if(e&&(d=this._centsFrom(e,a),u=Math.abs(d)<=(h?c+30:c)),this._showMeter(e,d,u),r.reading&&!this._hintShown&&s-this._targetShownAt>6e3&&(this._hintShown=!0,this.noteEl.textContent=Ls(a),this.descEl.textContent=`Hint: ${Ai(a,r.check)}`,this.fb.setTarget(a,r.check),i.missed=!0),u&&(r.check==="tone"||r.check==="steady")){const g=this._lastTone,C=g&&g.sounding&&(g.quality==="clean"||g.quality==="rough"),M=r.check==="tone"?(g==null?void 0:g.lane)===r.lane:(g==null?void 0:g.lane)==="sweet"||(g==null?void 0:g.lane)==null;if(!(C&&M)){i.inTuneMs=Math.max(0,i.inTuneMs-t),this.holdFill.style.width=`${Math.min(100,i.inTuneMs/l*100)}%`,this.msgEl.className="ls-msg warn",this.msgEl.textContent=`In tune! ${r.check==="tone"&&C?`Now move your bow ${{sweet:"to the sweet spot (lane 3)",tasto:"towards the fingerboard (lane 4–5)",bridge:"towards the bridge (lane 2)"}[r.lane]}.`:Ws(g).text}`;return}}if(!e)i.silentMs+=t,i.silentMs>250&&(i.inTuneMs=0,i.window=[]),i.wrongMs=Math.max(0,i.wrongMs-t);else if(u){for(i.silentMs=0,i.inTuneMs+=t,i.wrongMs=Math.max(0,i.wrongMs-t),i.window.push({t:s,cents:d});i.window.length&&s-i.window[0].t>l;)i.window.shift();this._sampleTone(o)}else if(i.silentMs=0,i.wrongMs+=t,i.inTuneMs=Math.max(0,i.inTuneMs-t*2),i.wrongMs>350&&!i.missed&&(i.missed=!0),i.wrongMs>200){const g=Math.round(d);this.msgEl.className="ls-msg warn";let C;Math.abs(g)>=100?C=`That’s ${((m=Ns(e))==null?void 0:m.name)??"?"}. Aim for ${Ls(a)}.`:a.finger===0?C=`Open string is ${g>0?"sharp":"flat"} (${g>0?"+":""}${g}¢): retune it in the Workstation tab.`:g>0?C=`Sharp (+${g}¢): move the finger back towards the scroll.`:C=`Flat (${g}¢): move the finger forward towards the bridge.`,this.msgEl.textContent=C}const p=Math.min(1,i.inTuneMs/l);if(this.holdFill.style.width=`${p*100}%`,this.fx.setGrowth(p,u),this.holdFill.classList.toggle("good",p>0),i.inTuneMs>=l){if(r.check==="steady"&&(((f=this._lastTone)==null?void 0:f.steadiness)??0)<.55){this.msgEl.className="ls-msg warn",this.msgEl.textContent="Nice tone! Keep the bow speed even so the volume stays steady.";return}if(h){const M=i.window.map(b=>b.cents),w=M.reduce((b,D)=>b+D,0)/(M.length||1),F=M.length?Math.max(...M)-Math.min(...M):0;if(F<20){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Good pitch. Now add vibrato (wobble ${Math.round(F)}¢, aim for 20¢+)`;return}if(Math.abs(w)>c){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Vibrato is off-centre (${Math.round(w)}¢). Rock back from the note, not past it.`;return}}const C=s-i.noteStart>l+5e3;for(const M of i.window)i.centsAll.push(M.cents);o.result=i.missed||C?"late":"clean",o.tier=this._tierFor(o,i.window.map(M=>M.cents),{longNote:l>=800}),this.msgEl.className="ls-msg good",this.msgEl.textContent=o.result!=="clean"?"Got it. Try to find it faster next time.":o.tier==="golden"?Ms.golden:`${o.tier==="great"?"Great!":"Good!"} ${this._goldenTip(o)??""}`,this._onNoteTier(o,!0),this._colorChip(i.idx),this._advanceHold()}}_sampleTone(e){const t=this._lastTone;e.tone||(e.tone=[]),t&&t.sounding&&!t.tooHigh&&t.quality&&e.tone.push({q:t.quality,lane:t.lane,st:t.steadiness??0})}_tierFor(e,t,{longNote:s=!1,inTuneShare:i=1}={}){if(e.checks=null,e.result==="miss")return"miss";if(e.result!=="clean")return"late";const o=this.exercise,a=this._tolerance()-this._assistFor().tolAdd;if(!t.length)return"good";const r=xs(t),c=o.check==="vibrato"?Math.abs(r):xs(t.map(Math.abs)),h=e.tone||[];let l=null,d=null,u=null;if(!["double","harmonic"].includes(o.check)&&h.length>=3){l=h.filter(g=>g.q==="clean").length/h.length;const f=o.check==="tone"?o.lane:"sweet";if(d=h.filter(g=>g.lane===f).length/h.length,s){const g=h.slice(-Math.max(2,Math.floor(h.length/3))).map(C=>C.st).sort((C,M)=>C-M);u=g[Math.floor(g.length/2)]}}return e.checks={pitch:c<=a*.45&&i>=.75,clean:l==null?null:l>=.75,lane:d==null?null:d>=.6,steady:u==null?null:u>=.55,even:e.stroke?e.stroke.even&&e.stroke.spread<=5:null},e.sharp=r>0,c<=a*.6&&(l??1)>=.6&&i>=.6?Object.values(e.checks).every(f=>f!==!1)?"golden":"great":"good"}_goldenTip(e){const t=e.checks;if(!t)return null;const s=this.exercise;return t.pitch===!1?e.note.finger===0?`For Golden: the open string is a little ${e.sharp?"high":"low"}. Ask a grown-up to check the tuning.`:`For Golden: centre the note. It was a tiny bit ${e.sharp?"high, so slide your finger back a hair":"low, so slide your finger up a hair"}.`:t.clean===!1?"For Golden: make the sound cleaner. Let the arm’s weight sink in and keep the bow moving.":t.lane===!1?s.check==="tone"&&s.lane!=="sweet"?`For Golden: keep the bow ${{tasto:"over the fingerboard",bridge:"close to the bridge"}[s.lane]} the whole time.`:"For Golden: keep the bow in the sweet spot, halfway between the bridge and the fingerboard.":t.steady===!1?"For Golden: keep the bow speed the same, so the sound doesn’t get louder or softer.":t.even===!1?"For Golden: use the same amount of bow in every zone.":null}_onNoteTier(e,t){const s=e.tier,i=this.fx.noteDone(s,{silent:!t});if(s==="golden"){Nr(1),this._sessionGolden++;const o=Lt(ts()-1);this.fx.setGolden(ts(),!0),Lt()>o&&o<ze.length&&this.fx.say("Someone’s coming to hear you play!",2200)}t&&i>0&&(this._demoUntil=performance.now()+i*1e3+80)}_advanceHold(){const e=this._run;if(e.idx++,this.holdFill.style.width="0%",e.idx>=this.seq.length){this._finish();return}this._resetHold(e),this._setCurrentChip(e.idx),this._showTarget(this.seq[e.idx].note,e.idx)}_updateTempo(e){var g,C,M;const t=this._run,s=(((C=(g=this.deps).getLatencyMs)==null?void 0:C.call(g))??80)/1e3,i=performance.now()/1e3,o=this._synth,a=o&&o.ctx.state==="running";for(;t.t0+t.clickBeat*t.spb<=i+.15&&t.clickBeat<=t.totalBeats;){const w=t.t0+t.clickBeat*t.spb,F=t.clickBeat<0;if(a&&w>=i-.02&&(this.settings.click||F)){const b=o.ctx.currentTime+(w-i);o.click(b,(t.clickBeat%4+4)%4===0,F?this.settings.volume:null)}t.clickBeat++}const r=i-t.t0;if(r<0){const w=Math.ceil(-r/t.spb);this.msgEl.textContent=`Count-in… ${w}`,this.msgEl.className="ls-msg";const F=(M=this.seq[0])==null?void 0:M.note;if(e&&F&&!F.rest){const b=this._centsFrom(e,F);this._showMeter(e,b,Math.abs(b)<=this._tolerance())}else this._showMeter(null,null,!1);return}let c=t.idx;for(;c<this.seq.length&&this.seq[c].end<=r;)c++;c!==t.idx&&c<this.seq.length&&(t.idx=c,this._showTarget(this.seq[c].note,c),this._setCurrentChip(c));const h=this.exercise.check==="bowzones",l=this.seq[t.idx];if(h&&l&&!l.note.rest&&r>=l.start){const w=Math.min(.999,(r-l.start)/(l.end-l.start)),F=l.bowDir==="down";this.zones.setProgress(F?w:1-w,(F?1:5)+Math.floor(w*4),l.bowDir)}const d=r-s,u=this._tolerance();let p=null,m=!1;const f=this.seq.find(w=>d>=w.start&&d<w.end);if(f&&!f.note.rest){const w=f.end-f.start,F=Math.min(.08,w*.25);if(e&&(p=this._centsFrom(e,f.note),m=Math.abs(p)<=u),d-f.start>=F){f.frames++,e&&f.heard++,m&&(f.inTune++,f.cents.push(p),this._sampleTone(f));const b=this._lastTone;if(h&&e&&b&&b.db!=null){const D=(d-f.start)/w,y=Math.min(3,Math.floor(D*4)),E=f.bowDir==="up"?3-y:y;f.zoneDb[E].push(b.db)}}}if(this._showMeter(e,p,m),f&&!f.note.rest){const w=Math.min(1,(d-f.start)/(f.end-f.start));this.holdFill.style.width=`${w*100}%`,this.holdFill.classList.toggle("good",m),this.fx.setGrowth(w*(f.frames?f.inTune/f.frames:0),m)}for(;t.scored==null||t.scored<this.seq.length;){const w=t.scored??0,F=this.seq[w];if(!F||d<F.end)break;if(F.note.rest)F.result="clean";else{const b=F.frames?F.inTune/F.frames:0,D=F.end-F.start<.2?.25:.4;if(F.result=b>=D?"clean":b>=D/2?"late":"miss",t.centsAll.push(...F.cents),this.msgEl.className=`ls-msg ${F.result==="clean"?"good":F.result==="miss"?"warn":""}`,this.msgEl.textContent=F.result==="clean"?"On it!":F.result==="late"?"Almost: hold it in tune for longer.":"Missed. Keep going!",h){const y=Sr(F.zoneDb);this.zones.setZoneResults(y.results),y.results.forEach((S,x)=>t.zoneStats[x].push(S)),F.result==="clean"&&!y.even&&(F.result="late"),F.stroke=y;const E=F.result==="miss"?"Pitch missed. ":"";this.zones.setMessage(E+Lr(y),y.even&&F.result==="clean"?"good":"warn"),this.msgEl.textContent=F.result==="clean"?"In tune and even. Great stroke!":`${E}${y.even?"Hold the note in tune for all four counts.":"Even out the bow (see the zones)."}`}}if(!F.note.rest){const b=F.frames?F.inTune/F.frames:0;F.tier=this._tierFor(F,F.cents,{longNote:F.end-F.start>=1,inTuneShare:b}),F.result==="clean"&&!h&&(this.msgEl.textContent=F.tier==="golden"?Ms.golden:this._goldenTip(F)??Ms[F.tier]),this._onNoteTier(F,!1)}t.scored=w+1,this._colorChip(w)}(t.scored??0)>=this.seq.length&&this._finish()}_finish(){var ce,xe;const e=this._run;if(!e)return;e.state="done",(ce=this.onPlayingChange)==null||ce.call(this,!1),this.btnStart.textContent="Start";const t=this.lesson.id,s=this.exIndex,i=this.seq.filter(P=>!P.note.rest),o=i.reduce((P,de)=>P+(de.result==="clean"?1:de.result==="late"?.5:0),0),a=i.length?o/i.length:0,r=Mc(a),c=Fe(t,s),h=Vt(t,s),l=Ft(c.stars,h),d=Ve(this.lesson),{improved:u}=cr(t,s,a,r),p=Ve(this.lesson),m=P=>i.filter(de=>de.tier===P).length,f=m("golden"),g=i.length?f/i.length:0;r>=1&&Or(t,s,g);const C=Ft(r,g),M=Ft(Fe(t,s).stars,Vt(t,s)),w=Jn[M]>Jn[l],F=this._stickerOf(this.lesson,s);this._renderExTabs(),this._flushPractice();const b=r>=1&&pr(t,s);(r===3||w||!d&&p)&&this._confetti();const D=this._assistFor();let y=null;r===0?(D.fails++,D.fails>=2&&(D.fails=0,e.mode==="tempo"&&D.tempo>.6?(D.tempo=Math.max(.6,+(Math.min(1,D.tempo)-.15).toFixed(2)),y=`Let’s slow it down a little, to ${Math.round(D.tempo*100)}% speed. You’ve got this!`):D.tolAdd<16&&(D.tolAdd+=8,y="I’ll give you a little more room for tuning. Try again!"))):(D.fails=0,r===3&&(D.tempo<1||D.tolAdd>0)&&(D.tempo<1&&(D.tempo=Math.min(1,+(D.tempo+.15).toFixed(2))),D.tolAdd=Math.max(0,D.tolAdd-8),y="Super! Next time a little less help.")),y&&(this._renderExInfo(),this._updateTempoLabel());const E=e.centsAll,S=xs(E),x=i.filter(P=>P.result==="clean").length,_=this.resultEl;_.innerHTML="";const k=B("div","ls-result-box"),L=B("div",`ls-result-gem stk-row-${C}${w?" peel":""}`);L.appendChild(It(C,{kind:F.kind,badge:F.badge,size:84}));const G=B("div","ls-result-gem-t");G.append(B("div","ls-result-gem-name",C==="none"?"Keep going!":`${at[C]}${C==="sparkly"?"!!":"!"}`),B("div","ls-result-stars",Ss(r))),w&&M!=="none"&&G.appendChild(B("div","ls-result-new",`New ${at[M].toLowerCase()} for your sticker book!`)),L.appendChild(G);const $=Ht(F.kind,{size:104,mood:r>0?"proud":"happy",hat:((xe=tt("hat"))==null?void 0:xe.id)??null});$.classList.add("ls-result-pal"),L.appendChild($),setTimeout(()=>$.react(C==="sparkly"?"golden":r>=3?"great":r>0?"good":"almost"),450),k.append(L,B("div","ls-result-acc",`${Math.round(a*100)}%`),B("div","ls-result-line",`${x} of ${i.length} notes in tune${u?" · new best!":""}`));const T=B("div","ls-tiers");for(const[P,de]of[["golden","Golden"],["great","Great"],["good","Good"]]){const yt=B("span",`ls-tier ${P}`);yt.append(B("b",null,String(m(P))),B("span",null,de)),T.appendChild(yt)}k.appendChild(T);const K=this._goldenChecklist(i);K&&k.appendChild(K),this.fx.bestCombo>=3&&k.appendChild(B("div","ls-result-line",`Best streak: ${this.fx.bestCombo} notes in a row`));const Z=Math.ceil(Zi*i.length),U=Math.round(h*i.length);let ae;if(C==="sparkly"?ae="A sparkly sticker! Beautiful tuning and a beautiful bow.":f>U&&U>0?ae=`New record: ${f} golden notes (was ${U})! ${Z-f>0?`${Z-f} more for the sparkly sticker.`:""}`:r>=3?ae=`Sparkly sticker challenge: ${Z} golden notes (you got ${f}). Centre each note and keep the bow smooth in the sweet spot.`:ae=f>0?`You made ${f} golden note${f>1?"s":""}! Can you make ${f+1}?`:"Golden notes: in tune, a clean sound and a smooth bow. Can you make one?",k.appendChild(B("p","ls-result-goal",ae)),E.length>4){const P=Math.round(S);k.appendChild(B("div","ls-result-line",Math.abs(P)<=3?"Tuning: right in the middle. Excellent.":`Tuning: you lean a little ${P>0?"sharp (high)":"flat (low)"}, about ${Math.abs(P)}¢.`))}let re;if(y?re=y:r===0?re=this.exercise.check==="bowzones"?"Good try! Keep the sound the same in every zone. Try again, you’re learning!":"Good try! Listen once more, then play it slowly. 60% earns a star.":r<3?re="Good work! Play it again for 3 stars.":re=C==="sparkly"?"Perfect! Ready for a challenge?":"Perfect! Try a challenge below, or go for the sparkly sticker.",k.appendChild(B("p","ls-result-advice",re)),!d&&p){const P=Ee[this.lessonIndex+1];k.appendChild(B("p","ls-result-unlock",P?`Lesson complete! Unlocked: ${P.lesson.title}`:"You have completed the entire course. Bravo, maestro!"))}if(this.exercise.check==="bowzones"&&e.zoneStats){const P=e.zoneStats.map(yt=>yt.reduce((vo,vn)=>vo+(vn==="good"?1:vn==="ok"?.5:0),0)/(yt.length||1)),de=P.indexOf(Math.min(...P));k.appendChild(B("div","ls-result-line",Math.min(...P)>=.8?"Bow: even through all four zones. Beautiful whole bows!":`Bow: the ${Us[de]} zone needs the most work (${Math.round(P[de]*100)}% even).`))}b&&k.appendChild(B("p","ls-result-unlock","✓ Ticked off today’s practice plan"));const ne=qn();k.appendChild(B("p","ls-result-line",`Today: ${Math.floor(ne.todayMin)} of ${ne.goalMin} minutes${ne.streak>1?` · 🔥 ${ne.streak}-day streak`:""}`));const ge=[];!d&&p&&vs(`lesson:${t}`)&&ge.push("You finished a whole lesson!"),b&&Wn().every(P=>P.done)&&vs("plan")&&ge.push("You finished today’s practice!");const N=Ir(ze.length),z=[];for(const P of N){const de=lc(ze[P]);z.push(de.critter),k.appendChild(de),vs(`band:${P}`)&&ge.push(`${ze[P].name.split(" ")[0]} brought you a present!`)}if(N.length){const P=()=>ao(z,mi(this._getSynth(),Lt(),this.settings.volume));setTimeout(P,1700);const de=B("button","ls-btn orc-play","▶ Hear your band");de.addEventListener("click",P),k.appendChild(de),this._confetti()}if(ge.length){const P=B("button","ls-btn chest",ge.length>1?`🎁 Open your ${ge.length} treasure chests!`:"🎁 Open your treasure chest!");P.addEventListener("click",async()=>{P.remove();for(const de of ge)await yc({title:de,golden:this._sessionGolden,synth:this._getSynth(),onEquip:()=>this.fx.applyTreasures()});this.fx.applyTreasures()}),k.appendChild(P)}const H=B("div","ls-tvn hidden");k.appendChild(H),this._renderThenNow(H,t,s,a,r);const q=B("div","ls-result-btns"),O=B("button","ls-btn","Play again");if(O.addEventListener("click",()=>{this._stopAudio(),this._prepareExercise(),this._startRun()}),q.appendChild(O),r===3&&D.tempo<=1&&D.tolAdd===0){if(e.mode==="tempo"&&D.tempo<1.3){const P=B("button","ls-btn challenge","⚡ Challenge: faster!");P.addEventListener("click",()=>{D.tempo=+(Math.max(1,D.tempo)+.1).toFixed(2),this._stopAudio(),this._prepareExercise(),this._startRun()}),q.appendChild(P)}if(this.settings.showNames&&!this.exercise.reading){const P=B("button","ls-btn challenge","👀 Challenge: no letter names");P.addEventListener("click",()=>{this.settings.showNames=!1,this._persist(),this.namesCb&&(this.namesCb.checked=!1),this._stopAudio(),this._prepareExercise(),this._startRun()}),q.appendChild(P)}}if(this.exIndex+1<this.lesson.exercises.length){const P=B("button","ls-btn primary","Next exercise ›");P.addEventListener("click",()=>{this._stopAudio(),this.selectExercise(this.exIndex+1)}),q.appendChild(P)}else{const P=Ee[this.lessonIndex+1];if(P&&cs(P.lesson.id)){const de=B("button","ls-btn primary","Next lesson ›");de.addEventListener("click",()=>{this._stopAudio(),this.openLesson(P.lesson.id,0)}),q.appendChild(de)}}const V=B("button","ls-btn ghost","Close");V.addEventListener("click",()=>{this._stopAudio(),_.classList.add("hidden")}),q.appendChild(V),k.appendChild(q),_.appendChild(k),_.classList.remove("hidden"),this.msgEl.className="ls-msg",this.msgEl.textContent="Finished. Press Start to go again."}_goldenChecklist(e){const t=e.filter(c=>c.checks);if(t.length<3)return null;const s=this.exercise,i=s.check==="tone"&&s.lane!=="sweet"?{tasto:"Bow over the fingerboard",bridge:"Bow near the bridge"}[s.lane]:"Bow in the sweet spot",o=[["pitch","🎯","Note right in the middle"],["clean","✨","Clean, ringing sound"],["lane","🛣️",i],["steady","〰️","Steady bow speed"],["even","🚂","Same sound in every bow zone"]],a=B("div","ls-gold");a.appendChild(B("div","ls-gold-title","What makes a Golden note?"));let r=null;for(const[c,h,l]of o){const d=t.map(g=>g.checks[c]).filter(g=>g!=null);if(!d.length)continue;const u=d.filter(Boolean).length/d.length;(!r||u<r.pct)&&(r={k:c,pct:u});const p=B("div",`ls-gold-row ${u>=.7?"ok":""}`),m=B("div","ls-gold-bar"),f=B("div","ls-gold-fill");f.style.width=`${Math.round(u*100)}%`,m.appendChild(f),p.append(B("span","ls-gold-i",h),B("span","ls-gold-n",l),m,B("span","ls-gold-v",u>=.7?"✓":`${Math.round(u*100)}%`)),a.appendChild(p)}if(r&&r.pct<.7){const c={pitch:"Next time: listen closely and slide your finger until the note rings right in the middle.",clean:"Next time: let your arm’s weight sink into the string, and never stop the bow.",lane:s.check==="tone"&&s.lane!=="sweet"?`Next time: keep watching the bow; try to stay ${{tasto:"over the fingerboard",bridge:"near the bridge"}[s.lane]}.`:"Next time: keep the bow halfway between the bridge and the fingerboard, like driving in the middle of the road.",steady:"Next time: move the bow at the same speed from start to end, like a slow train.",even:"Next time: count out loud and move one zone per count."};a.appendChild(B("div","ls-gold-tip",c[r.k]))}else r&&a.appendChild(B("div","ls-gold-tip good","Every part of Golden is looking great!"));return a}async _renderThenNow(e,t,s,i,o){const a=await this.recorder.stop();if(!a)return;const r=await po(t,s,"then");await Fc(t,s,a,{acc:i,stars:o});const c=new Date;c.setHours(0,0,0,0),e.innerHTML="";const h=B("div","ls-tvn-row");if(r&&r.at<c.getTime()){e.appendChild(B("div","ls-tvn-title","🎧 Then vs Now: hear how much you’ve grown!"));const l=new Date(r.at).toLocaleDateString(void 0,{month:"short",day:"numeric"});h.append(this._playBtn(`▶ Then (${l})`,r.blob),this._playBtn("▶ Now",a))}else{e.appendChild(B("div","ls-tvn-title","🎧 I saved your playing!")),h.appendChild(this._playBtn("▶ Hear yourself",a)),e.appendChild(h),e.appendChild(B("div","ls-tvn-sub","Come back another day to compare Then vs Now.")),e.classList.remove("hidden");return}e.appendChild(h),e.classList.remove("hidden")}_playBtn(e,t){const s=B("button","ls-btn tvn",e);return s.addEventListener("click",()=>{const i=s.classList.contains("playing");if(this._stopAudio(),i)return;const o=URL.createObjectURL(t),a=new Audio(o);a.volume=Math.min(1,.4+this.settings.volume),this._audio={a,url:o,b:s},s.classList.add("playing"),a.addEventListener("ended",()=>this._stopAudio()),a.play().catch(()=>this._stopAudio())}),s}_stopAudio(){if(!this._audio)return;const{a:e,url:t,b:s}=this._audio;this._audio=null,e.pause(),URL.revokeObjectURL(t),s.classList.remove("playing")}pause(){this._flushPractice(),this.active&&(this._stopRun(),this._prepareExercise()),this._stopDrone()}resume(){this.listening&&this.settings.drone&&this._startDrone()}}function ls(n){const e=((n==null?void 0:n.label)||"").toLowerCase();return/bluetooth|airpods|buds|hands-?free|\bbt\b|hfp|sco/.test(e)?"bluetooth":/usb|interface|scarlett|focusrite|irig|behringer|presonus|audient|motu|zoom|tascam|roland|boss|steinberg|line in|line-in|instrument|guitar|xlr|ux1|um2|evo|ssl/.test(e)?"usb":/headset|wired|headphone|earphone|earpiece|jack|3\.5|trrs|external/.test(e)?"wired":"builtin"}const Tc={usb:"USB audio",wired:"Wired headset",bluetooth:"Bluetooth (adds latency)",builtin:"Built-in mic"};function $c(n,e){let t=n.label||`Input ${e+1}`;return t=t.replace(/^Default\s*[-–]\s*/i,"").replace(/^Communications\s*[-–]\s*/i,""),t}class zc{constructor(e){this.onDeviceChange=null,this.onChannelMode=null,this.onGainChange=null,this.el=document.createElement("div"),this.el.className="ip-root";const t=document.createElement("span");t.className="sb-label",t.textContent="Input",this.el.appendChild(t);const s=document.createElement("div");s.className="sb-dd ip-dd",this.dd=new he(s,{placeholder:"Microphone…",title:"Audio input"}),this.dd.onChange=c=>{var h;return(h=this.onDeviceChange)==null?void 0:h.call(this,c)},this.el.appendChild(s);const i=document.createElement("div");i.className="sb-dd ip-ch",this.ch=new he(i,{placeholder:"Channel",title:"Input channel"}),this.ch.setItems([{value:"mix",label:"Mix (L+R)"},{value:"left",label:"Left / In 1"},{value:"right",label:"Right / In 2"}]),this.ch.value="mix",this.ch.onChange=c=>{var h;return(h=this.onChannelMode)==null?void 0:h.call(this,c)},this.chWrap=i,this.el.appendChild(i);const o=document.createElement("label");o.className="ip-gain",o.title="Input boost (useful for quiet line/USB inputs)";const a=document.createElement("input");a.type="range",a.min="0.25",a.max="4",a.step="0.05",a.value="1",this.gainInput=a;const r=document.createElement("span");r.textContent="×1.0",a.addEventListener("input",()=>{var c;r.textContent=`×${Number(a.value).toFixed(1)}`,(c=this.onGainChange)==null||c.call(this,Number(a.value))}),o.append(a,r),this.el.appendChild(o),this.meter=document.createElement("div"),this.meter.className="ip-meter",this.meterFill=document.createElement("div"),this.meterFill.className="ip-meter-fill",this.meter.appendChild(this.meterFill),this.el.appendChild(this.meter),this.hint=document.createElement("div"),this.hint.className="ip-hint",this.el.appendChild(this.hint),e.appendChild(this.el)}setDevices(e,t){this._inputs=e;const s=e.map((i,o)=>({value:i.deviceId,label:`${$c(i,o)}  ·  ${Tc[ls(i)]}`}));this.dd.setItems(s),t&&s.some(i=>i.value===t)&&(this.dd.value=t),this._updateHint(t)}setCurrent(e){this.dd.value=e,this._updateHint(e)}setChannelCount(e){this.chWrap.classList.toggle("hidden",e<2)}setGain(e){this.gainInput.value=String(e),this.gainInput.dispatchEvent(new Event("input"))}_updateHint(e){var i;const t=(i=this._inputs)==null?void 0:i.find(o=>o.deviceId===e),s=t?ls(t):null;this.hint.textContent=s==="bluetooth"?"Bluetooth mics add a lot of delay. Use a wired or USB input for play-along.":s==="usb"?"USB input: pick the channel your instrument is plugged into.":""}updateLevel(e){const t=Math.max(0,Math.min(1,(e+60)/60));this.meterFill.style.width=`${t*100}%`,this.meterFill.classList.toggle("hot",e>-6)}}/*! Capacitor: https://capacitorjs.com/ - MIT License */var Dt;(function(n){n.Unimplemented="UNIMPLEMENTED",n.Unavailable="UNAVAILABLE"})(Dt||(Dt={}));class Ts extends Error{constructor(e,t,s){super(e),this.message=e,this.code=t,this.data=s}}const Nc=n=>{var e,t;return n!=null&&n.androidBridge?"android":!((t=(e=n==null?void 0:n.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||t===void 0)&&t.bridge?"ios":"web"},Oc=n=>{const e=n.CapacitorCustomPlatform||null,t=n.Capacitor||{},s=t.Plugins=t.Plugins||{},i=()=>e!==null?e.name:Nc(n),o=()=>i()!=="web",a=d=>{const u=h.get(d);return!!(u!=null&&u.platforms.has(i())||r(d))},r=d=>{var u;return(u=t.PluginHeaders)===null||u===void 0?void 0:u.find(p=>p.name===d)},c=d=>n.console.error(d),h=new Map,l=(d,u={})=>{const p=h.get(d);if(p)return console.warn(`Capacitor plugin "${d}" already registered. Cannot register plugins twice.`),p.proxy;const m=i(),f=r(d);let g;const C=async()=>(!g&&m in u?g=typeof u[m]=="function"?g=await u[m]():g=u[m]:e!==null&&!g&&"web"in u&&(g=typeof u.web=="function"?g=await u.web():g=u.web),g),M=(E,S)=>{var x,_;if(f){const k=f==null?void 0:f.methods.find(L=>S===L.name);if(k)return k.rtype==="promise"?L=>t.nativePromise(d,S.toString(),L):(L,G)=>t.nativeCallback(d,S.toString(),L,G);if(E)return(x=E[S])===null||x===void 0?void 0:x.bind(E)}else{if(E)return(_=E[S])===null||_===void 0?void 0:_.bind(E);throw new Ts(`"${d}" plugin is not implemented on ${m}`,Dt.Unimplemented)}},w=E=>{let S;const x=(..._)=>{const k=C().then(L=>{const G=M(L,E);if(G){const $=G(..._);return S=$==null?void 0:$.remove,$}else throw new Ts(`"${d}.${E}()" is not implemented on ${m}`,Dt.Unimplemented)});return E==="addListener"&&(k.remove=async()=>S()),k};return x.toString=()=>`${E.toString()}() { [capacitor code] }`,Object.defineProperty(x,"name",{value:E,writable:!1,configurable:!1}),x},F=w("addListener"),b=w("removeListener"),D=(E,S)=>{const x=F({eventName:E},S),_=async()=>{const L=await x;b({eventName:E,callbackId:L},S)},k=new Promise(L=>x.then(()=>L({remove:_})));return k.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await _()},k},y=new Proxy({},{get(E,S){switch(S){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return f?D:F;case"removeListener":return b;default:return w(S)}}});return s[d]=y,h.set(d,{name:d,proxy:y,platforms:new Set([...Object.keys(u),...f?[m]:[]])}),y};return t.convertFileSrc||(t.convertFileSrc=d=>d),t.getPlatform=i,t.handleError=c,t.isNativePlatform=o,t.isPluginAvailable=a,t.registerPlugin=l,t.Exception=Ts,t.DEBUG=!!t.DEBUG,t.isLoggingEnabled=!!t.isLoggingEnabled,t},Ic=n=>n.Capacitor=Oc(n),Et=Ic(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),fs=Et.registerPlugin;class bn{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,t){let s=!1;this.listeners[e]||(this.listeners[e]=[],s=!0),this.listeners[e].push(t);const o=this.windowListeners[e];o&&!o.registered&&this.addWindowListener(o),s&&this.sendRetainedArgumentsForEvent(e);const a=async()=>this.removeListener(e,t);return Promise.resolve({remove:a})}async removeAllListeners(){this.listeners={};for(const e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,t,s){const i=this.listeners[e];if(!i){if(s){let o=this.retainedEventArguments[e];o||(o=[]),o.push(t),this.retainedEventArguments[e]=o}return}i.forEach(o=>o(t))}hasListeners(e){var t;return!!(!((t=this.listeners[e])===null||t===void 0)&&t.length)}registerWindowListener(e,t){this.windowListeners[t]={registered:!1,windowEventName:e,pluginEventName:t,handler:s=>{this.notifyListeners(t,s)}}}unimplemented(e="not implemented"){return new Et.Exception(e,Dt.Unimplemented)}unavailable(e="not available"){return new Et.Exception(e,Dt.Unavailable)}async removeListener(e,t){const s=this.listeners[e];if(!s)return;const i=s.indexOf(t);i!==-1&&this.listeners[e].splice(i,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){const t=this.retainedEventArguments[e];t&&(delete this.retainedEventArguments[e],t.forEach(s=>{this.notifyListeners(e,s)}))}}const bi=n=>encodeURIComponent(n).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),Di=n=>n.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class Rc extends bn{async getCookies(){const e=document.cookie,t={};return e.split(";").forEach(s=>{if(s.length<=0)return;let[i,o]=s.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");i=Di(i).trim(),o=Di(o).trim(),t[i]=o}),t}async setCookie(e){try{const t=bi(e.key),s=bi(e.value),i=e.expires?`; expires=${e.expires.replace("expires=","")}`:"",o=(e.path||"/").replace("path=",""),a=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${t}=${s||""}${i}; path=${o}; ${a};`}catch(t){return Promise.reject(t)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(t){return Promise.reject(t)}}async clearCookies(){try{const e=document.cookie.split(";")||[];for(const t of e)document.cookie=t.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}}fs("CapacitorCookies",{web:()=>new Rc});const Pc=async n=>new Promise((e,t)=>{const s=new FileReader;s.onload=()=>{const i=s.result;e(i.indexOf(",")>=0?i.split(",")[1]:i)},s.onerror=i=>t(i),s.readAsDataURL(n)}),Kc=(n={})=>{const e=Object.keys(n);return Object.keys(n).map(i=>i.toLocaleLowerCase()).reduce((i,o,a)=>(i[o]=n[e[a]],i),{})},Hc=(n,e=!0)=>n?Object.entries(n).reduce((s,i)=>{const[o,a]=i;let r,c;return Array.isArray(a)?(c="",a.forEach(h=>{r=e?encodeURIComponent(h):h,c+=`${o}=${r}&`}),c.slice(0,-1)):(r=e?encodeURIComponent(a):a,c=`${o}=${r}`),`${s}&${c}`},"").substr(1):null,jc=(n,e={})=>{const t=Object.assign({method:n.method||"GET",headers:n.headers},e),i=Kc(n.headers)["content-type"]||"";if(typeof n.data=="string")t.body=n.data;else if(i.includes("application/x-www-form-urlencoded")){const o=new URLSearchParams;for(const[a,r]of Object.entries(n.data||{}))o.set(a,r);t.body=o.toString()}else if(i.includes("multipart/form-data")||n.data instanceof FormData){const o=new FormData;if(n.data instanceof FormData)n.data.forEach((r,c)=>{o.append(c,r)});else for(const r of Object.keys(n.data))o.append(r,n.data[r]);t.body=o;const a=new Headers(t.headers);a.delete("content-type"),t.headers=a}else(i.includes("application/json")||typeof n.data=="object")&&(t.body=JSON.stringify(n.data));return t};class Qc extends bn{async request(e){const t=jc(e,e.webFetchExtra),s=Hc(e.params,e.shouldEncodeUrlParams),i=s?`${e.url}?${s}`:e.url,o=await fetch(i,t),a=o.headers.get("content-type")||"";let{responseType:r="text"}=o.ok?e:{};a.includes("application/json")&&(r="json");let c,h;switch(r){case"arraybuffer":case"blob":h=await o.blob(),c=await Pc(h);break;case"json":c=await o.json();break;case"document":case"text":default:c=await o.text()}const l={};return o.headers.forEach((d,u)=>{l[u]=d}),{data:c,headers:l,status:o.status,url:o.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}}const Xc=fs("CapacitorHttp",{web:()=>new Qc});var Ei;(function(n){n.Dark="DARK",n.Light="LIGHT",n.Default="DEFAULT"})(Ei||(Ei={}));var Bi;(function(n){n.StatusBar="StatusBar",n.NavigationBar="NavigationBar"})(Bi||(Bi={}));class qc extends bn{async setStyle(){this.unavailable("not available for web")}async setAnimation(){this.unavailable("not available for web")}async show(){this.unavailable("not available for web")}async hide(){this.unavailable("not available for web")}}fs("SystemBars",{web:()=>new qc});const Wc="modulepreload",Vc=function(n,e){return new URL(n,e).href},yi={},Uc=function(e,t,s){let i=Promise.resolve();if(t&&t.length>0){let a=function(l){return Promise.all(l.map(d=>Promise.resolve(d).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const r=document.getElementsByTagName("link"),c=document.querySelector("meta[property=csp-nonce]"),h=(c==null?void 0:c.nonce)||(c==null?void 0:c.getAttribute("nonce"));i=a(t.map(l=>{if(l=Vc(l,s),l in yi)return;yi[l]=!0;const d=l.endsWith(".css"),u=d?'[rel="stylesheet"]':"";if(!!s)for(let f=r.length-1;f>=0;f--){const g=r[f];if(g.href===l&&(!d||g.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${l}"]${u}`))return;const m=document.createElement("link");if(m.rel=d?"stylesheet":Wc,d||(m.as="script"),m.crossOrigin="",m.href=l,h&&m.setAttribute("nonce",h),document.head.appendChild(m),d)return new Promise((f,g)=>{m.addEventListener("load",f),m.addEventListener("error",()=>g(new Error(`Unable to preload CSS for ${l}`)))})}))}function o(a){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=a,window.dispatchEvent(r),!r.defaultPrevented)throw a}return i.then(a=>{for(const r of a||[])r.status==="rejected"&&o(r.reason);return e().catch(o)})},Jc="__capgo_keep_url_path_after_reload",$s="__capgo_history_stack__",Gi=100,Yc=typeof window<"u"&&typeof document<"u"&&typeof history<"u";if(Yc){const n=window;if(!n.__capgoHistoryPatched){n.__capgoHistoryPatched=!0;const e=()=>{try{if(n.__capgoKeepUrlPathAfterReload)return!0}catch{}try{return window.localStorage.getItem(Jc)==="1"}catch{return!1}},t=()=>{try{const b=window.sessionStorage.getItem($s);if(!b)return{stack:[],index:-1};const D=JSON.parse(b);return!D||!Array.isArray(D.stack)||typeof D.index!="number"?{stack:[],index:-1}:D}catch{return{stack:[],index:-1}}},s=(b,D)=>{try{window.sessionStorage.setItem($s,JSON.stringify({stack:b,index:D}))}catch{}},i=()=>{try{window.sessionStorage.removeItem($s)}catch{}},o=b=>{try{const D=b??window.location.href,y=new URL(D instanceof URL?D.toString():D,window.location.href);return`${y.pathname}${y.search}${y.hash}`}catch{return null}},a=(b,D)=>{if(b.length<=Gi)return{stack:b,index:D};const y=b.length-Gi,E=b.slice(y),S=Math.max(0,D-y);return{stack:E,index:S}},r=b=>{document.readyState==="complete"||document.readyState==="interactive"?b():window.addEventListener("DOMContentLoaded",b,{once:!0})};let c=!1,h=!1,l=!1;const d=()=>{if(!c)return;const b=t(),D=o();if(D){if(b.stack.length===0){b.stack.push(D),b.index=0,s(b.stack,b.index);return}(b.index<0||b.index>=b.stack.length)&&(b.index=b.stack.length-1),b.stack[b.index]!==D&&(b.stack[b.index]=D,s(b.stack,b.index))}},u=(b,D)=>{if(!c||h)return;const y=o(b);if(!y)return;let{stack:E,index:S}=t();E.length===0?(E.push(y),S=E.length-1):D?((S<0||S>=E.length)&&(S=E.length-1),E[S]=y):S>=E.length-1?(E.push(y),S=E.length-1):(E=E.slice(0,S+1),E.push(y),S=E.length-1),{stack:E,index:S}=a(E,S),s(E,S)},p=()=>{if(!c||h)return;const b=t();if(b.stack.length===0){d();return}const D=b.index>=0&&b.index<b.stack.length?b.index:b.stack.length-1,y=o();if(b.stack.length===1&&y===b.stack[0])return;const E=b.stack[0];if(!E)return;h=!0;try{history.replaceState(history.state,document.title,E);for(let _=1;_<b.stack.length;_+=1)history.pushState(history.state,document.title,b.stack[_])}catch{h=!1;return}h=!1;const S=b.stack.length-1,x=D-S;x!==0?history.go(x):(history.replaceState(history.state,document.title,b.stack[D]),window.dispatchEvent(new PopStateEvent("popstate")))},m=()=>{!c||l||(l=!0,r(()=>{l=!1,p()}))};let f=null,g=null;const C=()=>{if(!c||h)return;const b=o();if(!b)return;const D=t(),y=D.stack.lastIndexOf(b);y>=0?D.index=y:(D.stack.push(b),D.index=D.stack.length-1);const E=a(D.stack,D.index);s(E.stack,E.index)},M=()=>{f&&g||(f=history.pushState,g=history.replaceState,history.pushState=function(D,y,E){const S=f==null?void 0:f.call(history,D,y,E);return u(E,!1),S},history.replaceState=function(D,y,E){const S=g==null?void 0:g.call(history,D,y,E);return u(E,!0),S},window.addEventListener("popstate",C))},w=()=>{f&&(history.pushState=f,f=null),g&&(history.replaceState=g,g=null),window.removeEventListener("popstate",C)},F=b=>{if(c===b){c&&(d(),m());return}c=b,c?(M(),d(),m()):(w(),i())};window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload",b=>{var D;const y=b,E=(D=y==null?void 0:y.detail)===null||D===void 0?void 0:D.enabled;typeof E=="boolean"?(n.__capgoKeepUrlPathAfterReload=E,F(E)):(n.__capgoKeepUrlPathAfterReload=!0,F(!0))}),F(e())}}var Ci;(function(n){n[n.UNKNOWN=0]="UNKNOWN",n[n.UPDATE_NOT_AVAILABLE=1]="UPDATE_NOT_AVAILABLE",n[n.UPDATE_AVAILABLE=2]="UPDATE_AVAILABLE",n[n.UPDATE_IN_PROGRESS=3]="UPDATE_IN_PROGRESS"})(Ci||(Ci={}));var vi;(function(n){n[n.UNKNOWN=0]="UNKNOWN",n[n.PENDING=1]="PENDING",n[n.DOWNLOADING=2]="DOWNLOADING",n[n.INSTALLING=3]="INSTALLING",n[n.INSTALLED=4]="INSTALLED",n[n.FAILED=5]="FAILED",n[n.CANCELED=6]="CANCELED",n[n.DOWNLOADED=11]="DOWNLOADED"})(vi||(vi={}));var Fi;(function(n){n[n.OK=0]="OK",n[n.CANCELED=1]="CANCELED",n[n.FAILED=2]="FAILED",n[n.NOT_AVAILABLE=3]="NOT_AVAILABLE",n[n.NOT_ALLOWED=4]="NOT_ALLOWED",n[n.INFO_MISSING=5]="INFO_MISSING"})(Fi||(Fi={}));const Ze=fs("CapacitorUpdater",{web:()=>Uc(()=>import("./web-BnGZf1sS.js"),[],import.meta.url).then(n=>new n.CapacitorUpdaterWeb)}),Zc="https://github.com/lgkeroack/violin/releases/download/web-latest/update.json",el=1800*1e3,ss="1.2.0";let zs=!1,fo=0,wi=null;function _i(n,e){const t=String(n).split(/[.-]/).map(i=>parseInt(i,10)||0),s=String(e).split(/[.-]/).map(i=>parseInt(i,10)||0);for(let i=0;i<Math.max(t.length,s.length);i++){const o=(t[i]||0)-(s[i]||0);if(o)return o}return 0}async function tl(){const n=await Xc.get({url:`${Zc}?t=${Date.now()}`,headers:{Accept:"application/json","Cache-Control":"no-cache"},responseType:"json"});if(n.status<200||n.status>=300)throw new Error(`manifest HTTP ${n.status}`);return typeof n.data=="string"?JSON.parse(n.data):n.data}async function ki(n){var e,t;if(!(zs||wi)){zs=!0,fo=Date.now();try{const s=await tl();if(!(s!=null&&s.version)||!(s!=null&&s.url))return;const i=await Ze.current(),o=((e=i.bundle)==null?void 0:e.version)==="builtin"?ss:(t=i.bundle)==null?void 0:t.version;if(_i(s.version,o)<=0)return;if(s.minNative&&_i(i.native,s.minNative)<0){n==null||n({needsApk:!0,version:s.version});return}const{bundles:a}=await Ze.list();let r=a.find(c=>c.version===s.version&&c.status!=="error");r||(r=await Ze.download({url:s.url,version:s.version,checksum:s.checksum||void 0})),await Ze.next({id:r.id}),wi=r,n==null||n({version:s.version,notes:s.notes||"",apply:()=>Ze.set({id:r.id})})}catch(s){console.warn("Live update check failed:",(s==null?void 0:s.message)||s)}finally{zs=!1}}}async function sl({onReady:n}={}){if(Et.isNativePlatform()){try{await Ze.notifyAppReady()}catch(e){console.warn("notifyAppReady failed:",(e==null?void 0:e.message)||e)}ki(n),document.addEventListener("visibilitychange",()=>{!document.hidden&&Date.now()-fo>el&&ki(n)})}}async function nl(){var n,e;if(!Et.isNativePlatform())return{bundle:ss,native:"web"};try{const t=await Ze.current();return{bundle:((n=t.bundle)==null?void 0:n.version)==="builtin"?ss:(e=t.bundle)==null?void 0:e.version,native:t.native}}catch{return{bundle:ss,native:"?"}}}function il({notify:n}={}){if(Et.isNativePlatform())return;const e=document.getElementById("install-btn");let t=null;if(window.addEventListener("beforeinstallprompt",a=>{a.preventDefault(),t=a,e==null||e.classList.remove("hidden")}),e==null||e.addEventListener("click",async()=>{t&&(t.prompt(),await t.userChoice.catch(()=>{}),t=null,e.classList.add("hidden"))}),window.addEventListener("appinstalled",()=>e==null?void 0:e.classList.add("hidden")),!("serviceWorker"in navigator))return;const s=!!navigator.serviceWorker.controller;let i=!1;navigator.serviceWorker.addEventListener("controllerchange",()=>{i||!s||(i=!0,window.location.reload())});const o=a=>{n==null||n({text:"A new version is ready.",action:"Reload",onAction:()=>a.postMessage("SKIP_WAITING")})};navigator.serviceWorker.register("./sw.js").then(a=>{a.waiting&&navigator.serviceWorker.controller&&o(a.waiting),a.addEventListener("updatefound",()=>{const r=a.installing;r==null||r.addEventListener("statechange",()=>{r.state==="installed"&&navigator.serviceWorker.controller&&o(r)})}),document.addEventListener("visibilitychange",()=>{document.hidden||a.update().catch(()=>{})})}).catch(a=>console.warn("Service worker registration failed:",a))}function go(n){var i;(i=document.querySelector(".app-update"))==null||i.remove();const e=document.createElement("div");e.className="app-update";const t=document.createElement("span");if(n.needsApk)t.textContent=`Version ${n.version} needs a newer app install. Download the latest APK from GitHub.`,e.appendChild(t);else{t.textContent=n.customText||`Update ${n.version} downloaded.`;const o=document.createElement("button");o.textContent=n.actionLabel||"Restart now",o.addEventListener("click",()=>{var a;return(a=n.apply)==null?void 0:a.call(n)}),e.append(t,o)}const s=document.createElement("button");s.className="secondary",s.textContent=n.needsApk?"OK":"Later",s.addEventListener("click",()=>e.remove()),e.appendChild(s),document.body.appendChild(e)}sl({onReady:go});il({notify:({text:n,action:e,onAction:t})=>go({version:"",customText:n,actionLabel:e,apply:t})});nl().then(({bundle:n,native:e})=>{const t=document.getElementById("app-version");t&&(t.textContent=e==="web"?`v${n}`:`v${n} · app ${e}`)});const X=new Fo,Te=new wo,ol=new ko,al=document.getElementById("pitch-section"),rl=document.getElementById("tuning-section"),cl=document.getElementById("scale-section"),ll=document.getElementById("trainer-section"),dl=document.getElementById("metronome-section"),hl=document.getElementById("fingerboard-section"),ul=document.getElementById("mixer-section"),pl=new $o(al),Dn=new zo(rl),nn=new Xo(cl),je=new qo(ll),ke=new Vo(dl),dt=new Io(hl),oe=new So(ul);Dn.onTuningChange=n=>{dt.setTuning(n),jt.setTuning(n)};const Ao=document.getElementById("song-browser-section"),bo=document.getElementById("song-player-section"),jt=new Ka(Ao),ct=new Va(bo,{getCtx:()=>X.ctx});let We="workstation";const nt=new Lc(document.getElementById("lessons-section"),{getCtx:()=>X.ctx,getLatencyMs:()=>Ks().latencyMs,getInputStream:()=>{var n;return((n=X.inputs.get(Ue()))==null?void 0:n.stream)??null}});nt.onPlayingChange=n=>{n?(Qt(),Do()):Eo()};let Le=null;async function Do(){try{"wakeLock"in navigator&&!Le&&(Le=await navigator.wakeLock.request("screen"),Le.addEventListener("release",()=>{Le=null}))}catch{}}function Eo(){var n;(n=Le==null?void 0:Le.release)==null||n.call(Le),Le=null}function Bo(n){Ao.classList.toggle("hidden",n),bo.classList.toggle("hidden",!n),document.body.classList.toggle("playing-song",n)}const we=new zc(jt.inputSlot);let Ce=null,gt=new Set;function Ue(){return X.inputs.keys().next().value}function on(n){const e=document.createElement("div");e.className="app-toast",e.textContent=n,document.body.appendChild(e),setTimeout(()=>e.classList.add("show"),10),setTimeout(()=>{e.classList.remove("show"),setTimeout(()=>e.remove(),400)},3200)}function En(n){var e,t,s;return((s=(t=(e=n==null?void 0:n.getAudioTracks)==null?void 0:e.call(n)[0])==null?void 0:t.getSettings)==null?void 0:s.call(t).deviceId)||null}async function ds(n){const e=Ue();if(e==null)return!1;try{const t=await Te.getInputStream(n);return X.connectInputStream(e,t),lt=!0,Ce=n||En(t),oe.setInputDevice(e,Ce),we.setCurrent(Ce),we.setChannelCount(X.getInputChannelCount(e)),Rt(),!0}catch(t){return console.warn("Failed to open input:",t.message),on("Could not open that input"),!1}}we.onDeviceChange=n=>{Qt(),ds(n)};we.onChannelMode=n=>{const e=Ue();e!=null&&X.setInputChannelMode(e,n)};we.onGainChange=n=>{const e=Ue();e!=null&&X.setInputGain(e,n)};async function ml(n){oe.updateDevices(n);const e=n.inputs.filter(o=>o.deviceId),t=e.filter(o=>!gt.has(o.deviceId)&&o.deviceId!=="default"),s=gt.size>0;gt=new Set(e.map(o=>o.deviceId)),we.setDevices(e,Ce);const i=t.find(o=>["usb","wired"].includes(ls(o)));if(s&&i){await ds(i.deviceId)&&on(`Switched input to ${i.label||"external device"}`);return}Ce&&!gt.has(Ce)&&await ds(void 0)&&on("Input unplugged, using the default microphone")}jt.onPlay=(n,e,t)=>{Qt(),Bo(!0),Do(),requestAnimationFrame(()=>ct.start(n,e,t))};ct.onExit=()=>{Bo(!1),Eo(),jt.updateProgress()};ct.onRiffRequest=(n,e,t)=>{jt.openRiff(n,e,t)};function yo(n){if(n!==We){We==="songplay"&&ct.active&&ct.pause(),We==="lessons"&&nt.pause(),n==="lessons"&&nt.resume(),We=n;for(const e of document.querySelectorAll(".app-tab")){const t=e.dataset.tab===n;e.classList.toggle("active",t),e.setAttribute("aria-selected",String(t))}for(const e of document.querySelectorAll("[data-tab-panel]"))e.classList.toggle("hidden",e.dataset.tabPanel!==n);document.body.classList.toggle("tab-songplay",n==="songplay");try{localStorage.setItem("vaw.activeTab",n)}catch{}}}for(const n of document.querySelectorAll(".app-tab"))n.addEventListener("click",()=>yo(n.dataset.tab));try{const n=localStorage.getItem("vaw.activeTab");(n==="songplay"||n==="lessons")&&yo(n)}catch{}nn.onScaleChange=n=>dt.setScale(n);je.onStart=()=>{const n=nn.scaleKey,e=nn.rootPitchClass,t=Dn.currentTuning;if(!n)return;const s=Wo(t,e,n,{octaves:je.octaves,direction:je.direction});s.length!==0&&(dt.clearTrainerState(),je.beginSession(s))};je.onTargetChange=n=>{dt.setTrainerTarget(n.stringIndex,n.positionIndex)};je.onHit=n=>{dt.markTrainerHit(n.stringIndex,n.positionIndex)};je.onStop=()=>{dt.clearTrainerState()};let te=null;ke.onStart=()=>{!te&&X.ctx&&(te=new Li(X.ctx),te.onBeat=n=>{ke.flashBeat(n)}),te&&(te.bpm=ke.bpm,te.beatsPerMeasure=ke.beats,te.start())};ke.onStop=()=>{te==null||te.stop()};ke.onBpmChange=n=>{te&&(te.bpm=n)};ke.onTimeSigChange=n=>{te&&(te.beatsPerMeasure=n)};ke.onVolumeChange=n=>{te&&te.setVolume(n)};const Bn=new Map,yn=new Map;let Mi=null,xi=!1;async function Gn(){xi||(await X.init(),xi=!0,Dl())}async function Cn(n){await Gn();const e=X.createInput(),t=oe.addInputStrip(e,n);if(Bn.set(e,new Ti(t.meterCanvas)),n)try{const s=await Te.getInputStream(n);X.connectInputStream(e,s)}catch(s){console.warn("Input stream unavailable:",s.message)}return e}function fl(n){X.inputs.size<=1||(X.removeInput(n),oe.removeInputStrip(n),Bn.delete(n))}async function gl(n,e){try{const t=await Te.getInputStream(e);X.switchInputDevice(n,t),n===Ue()&&(Ce=e,we.setCurrent(e),we.setChannelCount(X.getInputChannelCount(n)))}catch(t){console.error("Failed to switch input device:",t)}}async function Go(n){try{await Gn();const e=await X.addOutput(n);if(e===-1)return;const t=oe.addOutputStrip(e,n);return yn.set(e,new Ti(t.meterCanvas)),e}catch(e){console.error("Failed to add output:",e)}}function Al(n){X.outputs.size<=1||(X.removeOutput(n),oe.removeOutputStrip(n),yn.delete(n))}async function bl(n,e){try{await X.switchOutputDevice(n,e)}catch(t){console.error("Failed to switch output device:",t)}}function Dl(){if(Mi)return;let n=0;function e(){const t=We==="workstation",s=We==="songplay"&&ct.active,i=We==="lessons"&&nt.listening,o=i&&(nt.active||nt.coaching);if(t){for(const[a,r]of Bn){const c=X.getInputLevel(a);r.draw(c.rmsDb,c.peakDb)}for(const[a,r]of yn){const c=X.getOutputLevel(a);r.draw(c.rmsDb,c.peakDb)}}if(We==="songplay"&&!s&&n%3===0){const a=Ue();a!=null&&we.updateLevel(X.getInputLevel(a).rmsDb)}if(n++,s||o||(t||i)&&n%2===0){const{data:a,sampleRate:r}=X.getPitchData(),c=ol.detect(a,r);t&&(pl.update(c),Dn.update(c),dt.update(c),je.active&&je.update(c)),s&&ct.update(c),i&&nt.update(c,a,r)}t&&oe.updateLatency(X.getLatency(),X.getBridgeLatency(),X.getLatencyBreakdown()),Mi=requestAnimationFrame(e)}e()}oe.onAddInput=()=>Cn();oe.onRemoveInput=n=>fl(n);oe.onAddOutput=()=>Go();oe.onRemoveOutput=n=>Al(n);oe.onInputDeviceChange=(n,e)=>gl(n,e);oe.onOutputDeviceChange=(n,e)=>bl(n,e);oe.onInputGainChange=(n,e)=>X.setInputGain(n,e);oe.onOutputGainChange=(n,e)=>X.setOutputGain(n,e);oe.onInputMuteToggle=n=>{const e=X.toggleInputMute(n);oe.setInputMuted(n,e)};oe.onOutputMuteToggle=n=>{const e=X.toggleOutputMute(n);oe.setOutputMuted(n,e)};oe.onBufferSizeChange=async n=>{const e=te==null?void 0:te._playing;te&&(te.stop(),te=null);const t=await X.reinitWithBufferSize(n);t&&(te=new Li(t),te.onBeat=s=>{ke.flashBeat(s)},e&&(te.bpm=ke.bpm,te.beatsPerMeasure=ke.beats,te.start()))};var Si;const El=((Si=window.matchMedia)==null?void 0:Si.call(window,"(pointer: coarse)").matches)??!1,hs=document.getElementById("mic-btn");let lt=!1;function Qt(){X.ctx&&X.ctx.state!=="running"&&X.ctx.resume().catch(()=>{}),Rt()}for(const n of["pointerdown","touchend","keydown"])window.addEventListener(n,Qt,{passive:!0});function Rt(){const n=X.ctx&&X.ctx.state!=="running",e=!lt||n;hs.classList.toggle("hidden",!e),hs.textContent=lt?"Tap to start audio":"Enable microphone"}hs.addEventListener("click",async()=>{Qt(),lt||await Co(),Rt()});async function Co(){try{const n=await Te.getInputStream();let e=X.inputs.keys().next().value;e==null&&(e=await Cn()),X.connectInputStream(e,n),lt=!0,Ce=En(n);try{const t=await Te.enumerate();oe.updateDevices(t),gt=new Set(t.inputs.map(s=>s.deviceId).filter(Boolean)),we.setDevices(t.inputs.filter(s=>s.deviceId),Ce),oe.setInputDevice(e,Ce)}catch{}}catch(n){console.warn("Microphone unavailable:",n.message),hs.textContent="Microphone blocked: check permissions"}}async function Bl(){var a,r;await Gn();let n={inputs:[],outputs:[]};try{await Te.requestPermission(),n=await Te.enumerate()}catch(c){console.warn("Mic permission denied or unavailable:",c.message);try{n=await Te.enumerate()}catch{}}oe.updateDevices(n),Te.listenForChanges(),Te.onDevicesChanged=c=>ml(c),gt=new Set(n.inputs.map(c=>c.deviceId).filter(Boolean));const e=n.inputs.length>0?n.inputs[0].deviceId:void 0,t=n.outputs.length>0?n.outputs[0].deviceId:void 0;await Cn(e),lt=[...X.inputs.values()].some(c=>c.stream),!lt&&n.inputs.length>0&&await Co();const s=X.inputs.get(Ue());Ce=En(s==null?void 0:s.stream)||e||null;const i=n.inputs.find(c=>["usb","wired"].includes(ls(c)));i&&i.deviceId!==Ce&&await ds(i.deviceId),we.setDevices(n.inputs.filter(c=>c.deviceId),Ce),we.setChannelCount(X.getInputChannelCount(Ue()));const o=await Go(t);if(El&&o!=null&&o!==-1){const c=X.toggleOutputMute(o);oe.setOutputMuted(o,c)}Rt(),(r=(a=X.ctx)==null?void 0:a.addEventListener)==null||r.call(a,"statechange",Rt)}Bl();export{Ci as A,bn as W};
