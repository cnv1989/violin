(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const a of o.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function t(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(i){if(i.ep)return;i.ep=!0;const o=t(i);fetch(i.href,o)}})();let vn=1;class Eo{constructor(){this.ctx=null,this.mixBus=null,this.pitchAnalyser=null,this.bridgeNode=null,this.inputs=new Map,this.outputs=new Map}async init(){return this.ctx=new AudioContext({latencyHint:"interactive"}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode),this.ctx}createInput(){const e=vn++,t=this.ctx.createGain(),s=this.ctx.createAnalyser();return s.fftSize=2048,s.smoothingTimeConstant=.8,t.connect(s),t.connect(this.mixBus),this.inputs.set(e,{id:e,stream:null,source:null,gain:t,analyser:s,muted:!1,gainValue:1}),e}connectInputStream(e,t){const s=this.inputs.get(e);if(!s)return;s.source&&s.source.disconnect(),s.stream&&s.stream.getTracks().forEach(o=>o.stop());const i=this.ctx.createMediaStreamSource(t);s.source=i,s.stream=t,this._routeSource(s,s.gain)}_routeSource(e,t){if(!e.source)return;try{e.source.disconnect()}catch{}if(e.splitter)try{e.splitter.disconnect()}catch{}e.splitter=null;const s=e.channelMode||"mix";if(s==="left"||s==="right"){const i=this.ctx.createChannelSplitter(2);e.source.connect(i),i.connect(t,s==="left"?0:1),e.splitter=i}else e.source.connect(t)}setInputChannelMode(e,t){const s=this.inputs.get(e);s&&(s.channelMode=t,this._routeSource(s,s.gain))}getInputChannelCount(e){var s,i,o,a;const t=(o=(i=(s=this.inputs.get(e))==null?void 0:s.stream)==null?void 0:i.getAudioTracks)==null?void 0:o.call(i)[0];return((a=t==null?void 0:t.getSettings)==null?void 0:a.call(t).channelCount)||1}removeInput(e){var s,i,o;const t=this.inputs.get(e);t&&((s=t.source)==null||s.disconnect(),(i=t.splitter)==null||i.disconnect(),t.gain.disconnect(),(o=t.stream)==null||o.getTracks().forEach(a=>a.stop()),this.inputs.delete(e))}switchInputDevice(e,t){this.connectInputStream(e,t)}setInputGain(e,t){const s=this.inputs.get(e);s&&(s.gainValue=t,s.muted||s.gain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleInputMute(e){const t=this.inputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.gain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getInputLevel(e){const t=this.inputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}async addOutput(e){const t=vn++;if(this.outputs.size===0){this.mixBus.connect(this.ctx.destination),this.ctx.setSinkId&&e&&await this.ctx.setSinkId(e);const i=this.ctx.createAnalyser();i.fftSize=2048,i.smoothingTimeConstant=.8,this.mixBus.connect(i),this.outputs.set(t,{id:t,deviceId:e,primary:!0,ctx:this.ctx,gain:null,analyser:i,outputGain:this.ctx.createGain(),muted:!1,gainValue:1}),this.mixBus.disconnect(this.ctx.destination);const o=this.outputs.get(t).outputGain;this.mixBus.connect(o),o.connect(this.ctx.destination),o.connect(i),this.mixBus.disconnect(i)}else{if(this.outputs.size>=4)return-1;const i=new AudioContext({latencyHint:"interactive"});i.setSinkId&&e&&await i.setSinkId(e);const o=i.createMediaStreamSource(this.bridgeNode.stream),a=i.createGain(),r=i.createAnalyser();r.fftSize=2048,r.smoothingTimeConstant=.8,o.connect(a),a.connect(r),a.connect(i.destination),this.outputs.set(t,{id:t,deviceId:e,primary:!1,ctx:i,bridgeSource:o,gain:a,analyser:r,outputGain:a,muted:!1,gainValue:1})}return t}removeOutput(e){const t=this.outputs.get(e);t&&(t.primary?(t.outputGain.disconnect(),this.mixBus.disconnect(t.outputGain),this.mixBus.disconnect(t.analyser)):(t.bridgeSource.disconnect(),t.outputGain.disconnect(),t.ctx.close()),this.outputs.delete(e))}async switchOutputDevice(e,t){const s=this.outputs.get(e);s&&(s.deviceId=t,s.ctx.setSinkId&&await s.ctx.setSinkId(t))}setOutputGain(e,t){const s=this.outputs.get(e);s&&(s.gainValue=t,s.muted||s.outputGain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleOutputMute(e){const t=this.outputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.outputGain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getOutputLevel(e){const t=this.outputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}_getLevel(e){const t=new Float32Array(e.fftSize);e.getFloatTimeDomainData(t);let s=0,i=0;for(let l=0;l<t.length;l++){const d=Math.abs(t[l]);s+=t[l]*t[l],d>i&&(i=d)}const o=Math.sqrt(s/t.length),a=o>0?20*Math.log10(o):-100,r=i>0?20*Math.log10(i):-100;return{rms:o,peak:i,rmsDb:a,peakDb:r}}getPitchData(){const e=this.pitchAnalyser.fftSize,t=new Float32Array(e);return this.pitchAnalyser.getFloatTimeDomainData(t),{data:t,sampleRate:this.ctx.sampleRate}}getLatency(){const e=this.ctx.baseLatency||0,t=this.ctx.outputLatency||0;return(e+t)*1e3}getLatencyBreakdown(){const e=(this.ctx.baseLatency||0)*1e3,t=(this.ctx.outputLatency||0)*1e3;return{baseMs:e,outputMs:t}}getBridgeLatency(){var e;return 128/(((e=this.ctx)==null?void 0:e.sampleRate)||48e3)*1e3}async reinitWithBufferSize(e){if(this._reinitInProgress)return this.ctx;this._reinitInProgress=!0;try{return await this._doReinit(e)}finally{this._reinitInProgress=!1}}async _doReinit(e){var o,a,r,l,d;const t=e!=null?e/(((o=this.ctx)==null?void 0:o.sampleRate)||48e3):"interactive",s=[];for(const[c,h]of this.inputs)s.push({id:c,stream:h.stream,gainValue:h.gainValue,muted:h.muted}),h.source&&h.source.disconnect(),h.gain.disconnect(),h.analyser.disconnect();const i=[];for(const[c,h]of this.outputs)i.push({id:c,deviceId:h.deviceId,primary:h.primary,gainValue:h.gainValue,muted:h.muted}),!h.primary&&h.ctx?((a=h.bridgeSource)==null||a.disconnect(),(r=h.outputGain)==null||r.disconnect(),h.ctx.close()):h.primary&&((l=h.outputGain)==null||l.disconnect(),(d=this.mixBus)==null||d.disconnect(h.outputGain));this.outputs.clear(),this.mixBus&&this.mixBus.disconnect(),this.ctx&&await this.ctx.close(),this.ctx=new AudioContext({latencyHint:t}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode);for(const c of s){const h=this.inputs.get(c.id);if(!h)continue;const u=this.ctx.createGain(),p=this.ctx.createAnalyser();if(p.fftSize=2048,p.smoothingTimeConstant=.8,u.connect(p),u.connect(this.mixBus),h.gain=u,h.analyser=p,h.gainValue=c.gainValue,h.muted=c.muted,c.muted?u.gain.value=0:u.gain.value=c.gainValue,h.stream=c.stream,c.stream&&c.stream.active)try{const f=this.ctx.createMediaStreamSource(c.stream);h.source=f,h.splitter=null,this._routeSource(h,u)}catch(f){console.warn("Failed to reconnect stream after reinit:",f),h.source=null}else h.source=null}for(const c of i)if(c.primary){const h=this.ctx.createGain(),u=this.ctx.createAnalyser();if(u.fftSize=2048,u.smoothingTimeConstant=.8,this.mixBus.connect(h),h.connect(this.ctx.destination),h.connect(u),c.muted?h.gain.value=0:h.gain.value=c.gainValue,this.ctx.setSinkId&&c.deviceId)try{await this.ctx.setSinkId(c.deviceId)}catch{}this.outputs.set(c.id,{id:c.id,deviceId:c.deviceId,primary:!0,ctx:this.ctx,gain:null,analyser:u,outputGain:h,muted:c.muted,gainValue:c.gainValue})}else{const h=new AudioContext({latencyHint:"interactive"});if(h.setSinkId&&c.deviceId)try{await h.setSinkId(c.deviceId)}catch{}const u=h.createMediaStreamSource(this.bridgeNode.stream),p=h.createGain(),f=h.createAnalyser();f.fftSize=2048,f.smoothingTimeConstant=.8,u.connect(p),p.connect(f),p.connect(h.destination),c.muted?p.gain.value=0:p.gain.value=c.gainValue,this.outputs.set(c.id,{id:c.id,deviceId:c.deviceId,primary:!1,ctx:h,bridgeSource:u,gain:p,analyser:f,outputGain:p,muted:c.muted,gainValue:c.gainValue})}return this.ctx}destroy(){for(const[e]of this.inputs)this.removeInput(e);for(const[e,t]of this.outputs)t.primary||t.ctx.close();this.outputs.clear(),this.ctx&&this.ctx.close()}}class Bo{constructor(){this.devices={inputs:[],outputs:[]},this.onDevicesChanged=null}async enumerate(){const e=await navigator.mediaDevices.enumerateDevices();return this.devices.inputs=e.filter(t=>t.kind==="audioinput"),this.devices.outputs=e.filter(t=>t.kind==="audiooutput"),this.devices}listenForChanges(){navigator.mediaDevices.addEventListener("devicechange",async()=>{var e;await this.enumerate(),(e=this.onDevicesChanged)==null||e.call(this,this.devices)})}async requestPermission(){(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(t=>t.stop())}async getInputStream(e){const t={echoCancellation:{ideal:!1},noiseSuppression:{ideal:!1},autoGainControl:{ideal:!1},channelCount:{ideal:2},latency:{ideal:0}};return e&&(t.deviceId={exact:e}),navigator.mediaDevices.getUserMedia({audio:t})}}const yo=.15;class Co{constructor(){this._yinBuffer=null}detect(e,t){const s=Math.min(Math.floor(e.length/2),Math.ceil(t/50)),i=Math.min(e.length-s,Math.max(1024,s)),o=e.length-i-s,a=s;(!this._yinBuffer||this._yinBuffer.length!==a)&&(this._yinBuffer=new Float32Array(a));const r=this._yinBuffer;let l=0;for(let f=o;f<o+i+s;f++)l+=e[f]*e[f];if(l/(i+s)<1e-7)return null;r[0]=0;for(let f=1;f<a;f++){let m=0;for(let g=0;g<i;g++){const C=e[o+g]-e[o+g+f];m+=C*C}r[f]=m}r[0]=1;let d=0;for(let f=1;f<a;f++)d+=r[f],r[f]*=f/d;let c=-1;for(let f=2;f<a;f++)if(r[f]<yo){for(;f+1<a&&r[f+1]<r[f];)f++;c=f;break}if(c===-1)return null;const h=c;let u;if(h>0&&h<a-1){const f=r[h-1],m=r[h],g=r[h+1],C=(g-f)/(2*(2*m-g-f));u=h+(isFinite(C)?C:0)}else u=h;const p=t/u;return p<50||p>5e3?null:p}}class ki{constructor(e){this.ctx=e,this.bpm=120,this.beatsPerMeasure=4,this.volume=.5,this._playing=!1,this._currentBeat=0,this._nextNoteTime=0,this._timerId=null,this._scheduleAheadTime=.1,this._lookaheadMs=25,this._gainNode=this.ctx.createGain(),this._gainNode.gain.value=this.volume,this._gainNode.connect(this.ctx.destination),this.onBeat=null}get playing(){return this._playing}start(){this._playing||(this._playing=!0,this._currentBeat=0,this._nextNoteTime=this.ctx.currentTime,this._schedule(),this._timerId=setInterval(()=>this._schedule(),this._lookaheadMs))}stop(){this._playing&&(this._playing=!1,this._timerId!==null&&(clearInterval(this._timerId),this._timerId=null))}setVolume(e){this.volume=e,this._gainNode.gain.setTargetAtTime(e,this.ctx.currentTime,.01)}_schedule(){for(;this._nextNoteTime<this.ctx.currentTime+this._scheduleAheadTime;)this._scheduleBeat(this._currentBeat,this._nextNoteTime),this._advanceBeat()}_scheduleBeat(e,t){var l;const s=e===0,i=s?1e3:800,o=.06,a=this.ctx.createOscillator();a.type="sine",a.frequency.value=i;const r=this.ctx.createGain();r.gain.setValueAtTime(s?1:.7,t),r.gain.exponentialRampToValueAtTime(.001,t+o),a.connect(r),r.connect(this._gainNode),a.start(t),a.stop(t+o),(l=this.onBeat)==null||l.call(this,e,t)}_advanceBeat(){const e=60/this.bpm;this._nextNoteTime+=e,this._currentBeat=(this._currentBeat+1)%this.beatsPerMeasure}destroy(){this.stop(),this._gainNode.disconnect()}}class de{constructor(e,t={}){this.onChange=null,this._value="",this._items=[],this._groups=[],this._isGrouped=!1,this._open=!1,this.el=document.createElement("div"),this.el.className="dropdown",t.title&&(this.el.title=t.title),this._trigger=document.createElement("button"),this._trigger.type="button",this._trigger.className="dropdown-trigger",this._trigger.setAttribute("aria-haspopup","listbox"),this._trigger.setAttribute("aria-expanded","false"),this._triggerText=document.createElement("span"),this._triggerText.className="dropdown-trigger-text",this._triggerText.textContent=t.placeholder||"Select...",this._trigger.appendChild(this._triggerText);const s=document.createElement("span");s.className="dropdown-arrow",this._trigger.appendChild(s),this.el.appendChild(this._trigger),this._listbox=document.createElement("div"),this._listbox.className="dropdown-listbox",this._listbox.setAttribute("role","listbox"),this.el.appendChild(this._listbox),this._trigger.addEventListener("click",i=>{i.stopPropagation(),this._toggle()}),this._trigger.addEventListener("keydown",i=>this._onKeydown(i)),this._listbox.addEventListener("keydown",i=>this._onKeydown(i)),this._outsideClickHandler=i=>{this.el.contains(i.target)||this.close()},e.appendChild(this.el)}get value(){return this._value}set value(e){this._value=e,this._updateDisplay(),this._updateSelection()}setItems(e){this._items=e,this._groups=[],this._isGrouped=!1,this._renderItems(),this._updateDisplay()}setGroupedItems(e){this._groups=e,this._items=[],this._isGrouped=!0,this._renderGrouped(),this._updateDisplay()}_hasOptions(){return this._isGrouped?this._groups.some(e=>e.items.length>0):this._items.length>0}_renderEmpty(){const e=document.createElement("div");e.className="dropdown-empty",e.textContent="No options available",this._listbox.appendChild(e)}_renderItems(){if(this._listbox.replaceChildren(),!this._items.length){this._renderEmpty();return}for(const e of this._items)this._listbox.appendChild(this._createOption(e))}_renderGrouped(){if(this._listbox.replaceChildren(),!this._groups.some(e=>e.items.length>0)){this._renderEmpty();return}for(const e of this._groups){const t=document.createElement("div");t.className="dropdown-group";const s=document.createElement("div");s.className="dropdown-group-label",s.textContent=e.label,t.appendChild(s);for(const i of e.items)t.appendChild(this._createOption(i));this._listbox.appendChild(t)}}_createOption(e){const t=document.createElement("div");t.className="dropdown-option",t.setAttribute("role","option"),t.dataset.value=e.value,e.value===this._value&&t.classList.add("selected");const s=document.createElement("span");s.className="dropdown-check",s.textContent="✓",t.appendChild(s);const i=document.createElement("span");return i.className="dropdown-option-text",i.textContent=e.label,t.appendChild(i),t.addEventListener("click",o=>{o.stopPropagation(),this._select(e.value),this.close()}),t}_select(e){var t;e!==this._value&&(this._value=e,this._updateDisplay(),this._updateSelection(),(t=this.onChange)==null||t.call(this,e))}_updateDisplay(){const t=(this._isGrouped?this._groups.flatMap(s=>s.items):this._items).find(s=>s.value===this._value);this._triggerText.textContent=t?t.label:this._value||"Select..."}_updateSelection(){const e=this._listbox.querySelectorAll(".dropdown-option");for(const t of e)t.classList.toggle("selected",t.dataset.value===this._value)}_toggle(){this._open?this.close():this.open()}open(){if(this._open)return;this._open=!0,this.el.classList.add("open"),this._trigger.setAttribute("aria-expanded","true"),this._positionListbox(),document.addEventListener("click",this._outsideClickHandler,!0);const e=this._listbox.querySelector(".dropdown-option.selected");e&&e.scrollIntoView({block:"nearest"})}close(){this._open&&(this._open=!1,this.el.classList.remove("open"),this._trigger.setAttribute("aria-expanded","false"),document.removeEventListener("click",this._outsideClickHandler,!0))}_positionListbox(){this._listbox.classList.remove("dropdown-listbox--above");const e=this._trigger.getBoundingClientRect();window.innerHeight-e.bottom<200&&this._listbox.classList.add("dropdown-listbox--above")}_onKeydown(e){switch(e.key){case"Escape":this.close(),this._trigger.focus(),e.preventDefault();break;case"Enter":case" ":this._open||(this.open(),e.preventDefault());break;case"ArrowDown":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(1);break;case"ArrowUp":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(-1);break}}_moveFocus(e){const t=[...this._listbox.querySelectorAll(".dropdown-option")];if(!t.length)return;const s=this._listbox.querySelector(".dropdown-option.focused");let i=s?t.indexOf(s)+e:e>0?0:t.length-1;i=Math.max(0,Math.min(t.length-1,i)),s&&s.classList.remove("focused"),t[i].classList.add("focused"),t[i].scrollIntoView({block:"nearest"});const o=t[i].dataset.value;this._select(o)}destroy(){this.close(),this.el.remove()}}class Go{constructor(e,t,s){this.kind=s,this.onChange=null,this.el=document.createElement("div"),this.el.className="strip-device",this.dropdown=new de(this.el,{title:`Select ${s} device`,placeholder:s==="input"?"Mic...":"Speaker..."}),this.dropdown.onChange=i=>{var o;(o=this.onChange)==null||o.call(this,i)},e.appendChild(this.el)}update(e){const t=this.kind==="input"?e.inputs:e.outputs,s=this.dropdown.value,i=t.map(o=>({value:o.deviceId,label:vo(o.label,this.kind,o.deviceId)}));this.dropdown.setItems(i),i.some(o=>o.value===s)&&(this.dropdown.value=s)}get value(){return this.dropdown.value}set value(e){this.dropdown.value=e}}function vo(n,e,t){if(!n)return`${e==="input"?"Mic":"Speaker"} ${t.slice(0,6)}`;let s=n;s=s.replace(/^Default\s*[-\u2013]\s*/i,""),s=s.replace(/^Communications\s*[-\u2013]\s*/i,"");const i=s.match(/^(.{6,}?)\s*\([^)]{15,}\)$/);return i&&(s=i[1].trim()),s||n}class Fo{constructor(e){this.container=e,this.onAddInput=null,this.onRemoveInput=null,this.onAddOutput=null,this.onRemoveOutput=null,this.onInputDeviceChange=null,this.onOutputDeviceChange=null,this.onInputGainChange=null,this.onOutputGainChange=null,this.onInputMuteToggle=null,this.onOutputMuteToggle=null,this.onBufferSizeChange=null,this.inputStrips=new Map,this.outputStrips=new Map,this.devices={inputs:[],outputs:[]},this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="mixer-panel";const t=document.createElement("div");t.className="mixer-section";const s=document.createElement("div");s.className="section-header";const i=document.createElement("span");i.className="section-title section-title--input",i.textContent="Inputs",s.appendChild(i),this.addInputBtn=document.createElement("button"),this.addInputBtn.className="add-strip-btn",this.addInputBtn.textContent="+ Add Input",this.addInputBtn.addEventListener("click",()=>{var f;return(f=this.onAddInput)==null?void 0:f.call(this)}),s.appendChild(this.addInputBtn),this.inputStripContainer=document.createElement("div"),this.inputStripContainer.className="strip-group",t.appendChild(s),t.appendChild(this.inputStripContainer);const o=document.createElement("div");o.className="routing-visual";const a=document.createElement("div");a.className="routing-line",o.appendChild(a);const r=document.createElement("div");r.className="routing-info";const l=document.createElement("span");l.className="routing-arrow",l.textContent="→",r.appendChild(l),this._latencyWrap=document.createElement("div"),this._latencyWrap.className="latency-wrap",this.latencyEl=document.createElement("span"),this.latencyEl.className="routing-latency",this._latencyWrap.appendChild(this.latencyEl),this._latencyTooltip=document.createElement("div"),this._latencyTooltip.className="latency-tooltip",this._latencyWrap.appendChild(this._latencyTooltip),r.appendChild(this._latencyWrap);const d=document.createElement("span");d.className="routing-arrow",d.textContent="→",r.appendChild(d),o.appendChild(r);const c=document.createElement("div");c.className="routing-line",o.appendChild(c);const h=document.createElement("div");h.className="mixer-section";const u=document.createElement("div");u.className="section-header";const p=document.createElement("span");p.className="section-title section-title--output",p.textContent="Outputs",u.appendChild(p),this.addOutputBtn=document.createElement("button"),this.addOutputBtn.className="add-strip-btn",this.addOutputBtn.textContent="+ Add Output",this.addOutputBtn.addEventListener("click",()=>{var f;return(f=this.onAddOutput)==null?void 0:f.call(this)}),u.appendChild(this.addOutputBtn),this.outputStripContainer=document.createElement("div"),this.outputStripContainer.className="strip-group",h.appendChild(u),h.appendChild(this.outputStripContainer),e.appendChild(t),e.appendChild(o),e.appendChild(h),this.container.appendChild(e),this.container.appendChild(this._buildBufferSizeRow())}_buildBufferSizeRow(){const e=document.createElement("div");e.className="buffer-size-row";const t=document.createElement("span");t.className="buffer-size-label",t.textContent="Buffer Size",e.appendChild(t);const s=document.createElement("div");return s.className="buffer-size-dropdown-wrap",this._bufferDropdown=new de(s,{placeholder:"Auto"}),this._bufferDropdown.setItems([{value:"",label:"Auto (default)"},{value:"64",label:"64 samples"},{value:"128",label:"128 samples"},{value:"256",label:"256 samples"},{value:"512",label:"512 samples"},{value:"1024",label:"1024 samples"}]),this._bufferDropdown.value="",this._bufferDropdown.onChange=i=>{var a;const o=i?parseInt(i,10):null;this._updateBufferEstimate(o),(a=this.onBufferSizeChange)==null||a.call(this,o)},e.appendChild(s),this._bufferEstimate=document.createElement("span"),this._bufferEstimate.className="buffer-size-estimate",e.appendChild(this._bufferEstimate),e}_updateBufferEstimate(e){if(!e){this._bufferEstimate.textContent="";return}const t=e/48e3*1e3;this._bufferEstimate.textContent=`~${t.toFixed(1)} ms at 48kHz`}addInputStrip(e,t){const s=this._createStrip("IN","input",e);return s.deviceSelector.onChange=i=>{var o;return(o=this.onInputDeviceChange)==null?void 0:o.call(this,e,i)},s.slider.addEventListener("input",()=>{var o;const i=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(i*100)}%`,(o=this.onInputGainChange)==null||o.call(this,e,i)}),s.muteBtn.addEventListener("click",()=>{var i;return(i=this.onInputMuteToggle)==null?void 0:i.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var i;return(i=this.onRemoveInput)==null?void 0:i.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.inputStripContainer.appendChild(s.el),this.inputStrips.set(e,s),this._updateRemoveButtons(),s}removeInputStrip(e){const t=this.inputStrips.get(e);t&&(t.el.remove(),this.inputStrips.delete(e),this._updateRemoveButtons())}addOutputStrip(e,t){const s=this._createStrip("OUT","output",e);return s.deviceSelector.onChange=i=>{var o;return(o=this.onOutputDeviceChange)==null?void 0:o.call(this,e,i)},s.slider.addEventListener("input",()=>{var o;const i=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(i*100)}%`,(o=this.onOutputGainChange)==null||o.call(this,e,i)}),s.muteBtn.addEventListener("click",()=>{var i;return(i=this.onOutputMuteToggle)==null?void 0:i.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var i;return(i=this.onRemoveOutput)==null?void 0:i.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.outputStripContainer.appendChild(s.el),this.outputStrips.set(e,s),this._updateRemoveButtons(),s}removeOutputStrip(e){const t=this.outputStrips.get(e);t&&(t.el.remove(),this.outputStrips.delete(e),this._updateRemoveButtons())}_createStrip(e,t,s){const i=document.createElement("div");i.className="mixer-strip",i.dataset.channelId=s,i.dataset.kind=t;const o=document.createElement("div");o.className="strip-label",o.textContent=e,i.appendChild(o);const a=new Go(i,e,t),r=document.createElement("canvas");r.className="meter-canvas",r.width=12,r.height=40,i.appendChild(r);const l=document.createElement("input");l.type="range",l.className="gain-slider",l.min="0",l.max="2",l.step="0.01",l.value="1",i.appendChild(l);const d=document.createElement("div");d.className="gain-value",d.textContent="100%",i.appendChild(d);const c=document.createElement("button");c.className="mute-btn",c.textContent="M",i.appendChild(c);const h=document.createElement("button");return h.className="remove-btn",h.textContent="×",h.title="Remove",i.appendChild(h),{el:i,deviceSelector:a,meterCanvas:r,slider:l,gainLabel:d,muteBtn:c,removeBtn:h}}_updateRemoveButtons(){const e=this.inputStrips.size<=1;for(const s of this.inputStrips.values())s.removeBtn.style.display=e?"none":"";const t=this.outputStrips.size<=1;for(const s of this.outputStrips.values())s.removeBtn.style.display=t?"none":""}setInputMuted(e,t){const s=this.inputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}setInputDevice(e,t){const s=this.inputStrips.get(e);s&&t&&(s.deviceSelector.value=t)}setOutputMuted(e,t){const s=this.outputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}updateDevices(e){this.devices=e;for(const t of this.inputStrips.values())t.deviceSelector.update(e);for(const t of this.outputStrips.values())t.deviceSelector.update(e)}updateLatency(e,t,s){let i=`${e.toFixed(1)} ms`;const o=t!==void 0&&this.outputStrips.size>1;if(o&&(i+=` (+${t.toFixed(1)} ms bridge)`),this.latencyEl.textContent=i,s){let a=`Base latency: ${s.baseMs.toFixed(1)} ms
`;a+=`Output latency: ${s.outputMs.toFixed(1)} ms
`,o&&(a+=`Bridge latency: ${t.toFixed(1)} ms
`);const r=s.baseMs+s.outputMs+(o?t:0);a+=`Total: ${r.toFixed(1)} ms`,this._latencyTooltip.textContent=a}}}const Bt=-60,Fn=0,wn=1500,wo=20;class Mi{constructor(e){this.canvas=e,this.canvasCtx=e.getContext("2d"),this.peakHoldDb=Bt,this.peakHoldTime=0,this.lastPeakDb=Bt}draw(e,t){const s=performance.now(),i=this.canvasCtx,o=this.canvas.width,a=this.canvas.height;if(t>=this.peakHoldDb)this.peakHoldDb=t,this.peakHoldTime=s;else if(s-this.peakHoldTime>wn){const p=(s-this.peakHoldTime-wn)/1e3;this.peakHoldDb=Math.max(t,this.peakHoldDb-wo*p)}i.fillStyle="#0f0f1a",i.fillRect(0,0,o,a);const l=this._dbToNorm(e)*a,d=a-l,c=i.createLinearGradient(0,a,0,0);c.addColorStop(0,"#00e676"),c.addColorStop(.6,"#00e676"),c.addColorStop(.8,"#ffea00"),c.addColorStop(.95,"#ff1744"),c.addColorStop(1,"#ff1744"),i.fillStyle=c,i.fillRect(2,d,o-4,l);const h=this._dbToNorm(this.peakHoldDb),u=a-h*a;i.fillStyle="#ffffff",i.fillRect(1,u-1,o-2,2),i.fillStyle="rgba(255,255,255,0.15)";for(const p of[-6,-12,-24,-48]){const f=this._dbToNorm(p),m=a-f*a;i.fillRect(0,m,o,1)}}_dbToNorm(e){return(Math.max(Bt,Math.min(Fn,e))-Bt)/(Fn-Bt)}}const _o=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],on=440,an=69;function ds(n){return Math.round(12*Math.log2(n/on)+an)}function $e(n){return on*Math.pow(2,(n-an)/12)}function ts(n){const e=_o[n%12],t=Math.floor(n/12)-1;return{name:e,octave:t}}function Si(n){const e=12*Math.log2(n/on)+an,t=Math.round(e);return(e-t)*100}function $s(n){if(!n||n<20||n>1e4)return null;const e=ds(n),{name:t,octave:s}=ts(e),i=Si(n),o=$e(e);return{name:t,octave:s,midi:e,cents:i,frequency:n,expectedFreq:o}}class xo{constructor(e){this.container=e,this._build(),this._lastNote=null}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="pitch-display";const t=document.createElement("div");t.className="pitch-left",this.noteEl=document.createElement("div"),this.noteEl.className="pitch-note inactive",this.noteEl.innerHTML="&mdash;",t.appendChild(this.noteEl),this.freqEl=document.createElement("div"),this.freqEl.className="pitch-frequency",this.freqEl.textContent="--- Hz",t.appendChild(this.freqEl),e.appendChild(t);const s=document.createElement("div");s.className="cents-gauge";const i=document.createElement("div");i.className="cents-bar-bg";const o=document.createElement("div");o.className="cents-center-line",i.appendChild(o),this.indicator=document.createElement("div"),this.indicator.className="cents-indicator",i.appendChild(this.indicator),s.appendChild(i);const a=document.createElement("div");a.className="cents-labels",a.innerHTML="<span>-50</span><span>0</span><span>+50</span>",s.appendChild(a),this.centsValueEl=document.createElement("div"),this.centsValueEl.className="cents-value",this.centsValueEl.textContent="",s.appendChild(this.centsValueEl),e.appendChild(s),this.container.appendChild(e)}update(e){if(!e){this.noteEl.classList.add("inactive");return}const t=$s(e);if(!t){this.noteEl.classList.add("inactive");return}this.noteEl.classList.remove("inactive"),this.noteEl.innerHTML=`${t.name}<span class="octave">${t.octave}</span>`,this.freqEl.textContent=`${t.frequency.toFixed(1)} Hz`;const s=t.cents,o=50+Math.max(-50,Math.min(50,s))/50*50;this.indicator.style.left=`${o}%`;const a=Math.abs(s);let r;a<5?r="var(--green)":a<15?r="var(--yellow)":r="var(--red)",this.indicator.style.background=r;const l=s>=0?"+":"";this.centsValueEl.textContent=`${l}${s.toFixed(1)} cents`,this.centsValueEl.style.color=r}}const Xe=440,H=n=>Xe*Math.pow(2,n/12),Oe={"violin-standard":{label:"Violin (GDAE)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:H(-14)},{name:"D",note:"D",octave:4,frequency:H(-7)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"E",note:"E",octave:5,frequency:H(7)}]},"violin-drop-g":{label:"Violin Drop G (GDGD)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:H(-14)},{name:"D",note:"D",octave:4,frequency:H(-7)},{name:"G",note:"G",octave:4,frequency:H(-2)},{name:"D",note:"D",octave:5,frequency:H(5)}]},"violin-cross":{label:"Violin Cross (AEAE)",family:"Violin",strings:[{name:"A",note:"A",octave:3,frequency:H(-12)},{name:"E",note:"E",octave:4,frequency:H(-5)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"E",note:"E",octave:5,frequency:H(7)}]},"5string-violin":{label:"5-String Violin (CGDAE)",family:"Violin",strings:[{name:"C",note:"C",octave:3,frequency:H(-21)},{name:"G",note:"G",octave:3,frequency:H(-14)},{name:"D",note:"D",octave:4,frequency:H(-7)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"E",note:"E",octave:5,frequency:H(7)}]},"viola-standard":{label:"Viola (CGDA)",family:"Viola",strings:[{name:"C",note:"C",octave:3,frequency:H(-21)},{name:"G",note:"G",octave:3,frequency:H(-14)},{name:"D",note:"D",octave:4,frequency:H(-7)},{name:"A",note:"A",octave:4,frequency:Xe}]},"cello-standard":{label:"Cello (CGDA)",family:"Cello",strings:[{name:"C",note:"C",octave:2,frequency:H(-33)},{name:"G",note:"G",octave:2,frequency:H(-26)},{name:"D",note:"D",octave:3,frequency:H(-19)},{name:"A",note:"A",octave:3,frequency:H(-12)}]},"bass-standard":{label:"Double Bass (EADG)",family:"Double Bass",strings:[{name:"E",note:"E",octave:1,frequency:H(-41)},{name:"A",note:"A",octave:1,frequency:H(-36)},{name:"D",note:"D",octave:2,frequency:H(-31)},{name:"G",note:"G",octave:2,frequency:H(-26)}]},"bass-5string":{label:"5-String Bass (BEADG)",family:"Double Bass",strings:[{name:"B",note:"B",octave:0,frequency:H(-46)},{name:"E",note:"E",octave:1,frequency:H(-41)},{name:"A",note:"A",octave:1,frequency:H(-36)},{name:"D",note:"D",octave:2,frequency:H(-31)},{name:"G",note:"G",octave:2,frequency:H(-26)}]},"fiddle-open-g":{label:"Fiddle Open G (GDGB)",family:"Fiddle",strings:[{name:"G",note:"G",octave:3,frequency:H(-14)},{name:"D",note:"D",octave:4,frequency:H(-7)},{name:"G",note:"G",octave:4,frequency:H(-2)},{name:"B",note:"B",octave:4,frequency:H(2)}]},"fiddle-open-d":{label:"Fiddle Open D (DADF#)",family:"Fiddle",strings:[{name:"D",note:"D",octave:3,frequency:H(-19)},{name:"A",note:"A",octave:3,frequency:H(-12)},{name:"D",note:"D",octave:4,frequency:H(-7)},{name:"F#",note:"F#",octave:4,frequency:H(-3)}]},"fiddle-calico":{label:"Fiddle Calico (AEAC#)",family:"Fiddle",strings:[{name:"A",note:"A",octave:3,frequency:H(-12)},{name:"E",note:"E",octave:4,frequency:H(-5)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"C#",note:"C#",octave:5,frequency:H(4)}]},hardingfele:{label:"Hardingfele (ADAE)",family:"Hardanger",strings:[{name:"A",note:"A",octave:3,frequency:H(-12)},{name:"D",note:"D",octave:4,frequency:H(-7)},{name:"A",note:"A",octave:4,frequency:Xe},{name:"E",note:"E",octave:5,frequency:H(7)}]},erhu:{label:"Erhu (DA)",family:"Erhu",strings:[{name:"D",note:"D",octave:4,frequency:H(-7)},{name:"A",note:"A",octave:4,frequency:Xe}]}},Tt="violin-standard";class ko{constructor(e){this.container=e,this.currentTuning=Tt,this.currentFrequency=null,this.onTuningChange=null,this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="tuning-panel";const t=document.createElement("div");t.className="tuning-header";const s=document.createElement("span");s.className="tuning-label",s.textContent="Tuning",t.appendChild(s);const i=document.createElement("div");i.className="tuning-select-wrap",this.presetDropdown=new de(i,{placeholder:"Select tuning..."});const o={};for(const[r,l]of Object.entries(Oe))o[l.family]||(o[l.family]=[]),o[l.family].push({key:r,preset:l});const a=[];for(const[r,l]of Object.entries(o))a.push({label:r,items:l.map(({key:d,preset:c})=>({value:d,label:c.label}))});this.presetDropdown.setGroupedItems(a),this.presetDropdown.value=Tt,this.presetDropdown.onChange=r=>{this.currentTuning=r,this._renderStrings(),this.onTuningChange&&this.onTuningChange(this.currentTuning)},t.appendChild(i),e.appendChild(t),this.stringsContainer=document.createElement("div"),this.stringsContainer.className="tuning-strings",e.appendChild(this.stringsContainer),this.container.appendChild(e),this._renderStrings()}_renderStrings(){const e=Oe[this.currentTuning];if(e){this.stringsContainer.innerHTML="",this.stringEls=[];for(const t of e.strings){const s=document.createElement("div");s.className="tuning-string";const i=document.createElement("div");i.className="tuning-string-note",i.textContent=t.name,s.appendChild(i);const o=document.createElement("div");o.className="tuning-string-octave",o.textContent=t.octave,s.appendChild(o);const a=document.createElement("div");a.className="tuning-string-freq",a.textContent=`${t.frequency.toFixed(1)} Hz`,s.appendChild(a);const r=document.createElement("div");r.className="tuning-string-indicator",s.appendChild(r),this.stringsContainer.appendChild(s),this.stringEls.push({el:s,indicator:r,frequency:t.frequency,note:t.name})}}}update(e){if(this.currentFrequency=e,!Oe[this.currentTuning]||!this.stringEls)return;for(const a of this.stringEls)a.el.classList.remove("active","in-tune","close","off"),a.indicator.textContent="";if(!e)return;let s=null,i=1/0;for(const a of this.stringEls){const r=1200*Math.log2(e/a.frequency);Math.abs(r)<Math.abs(i)&&(i=r,s=a)}if(!s||Math.abs(i)>100)return;s.el.classList.add("active");const o=Math.abs(i);o<5?(s.el.classList.add("in-tune"),s.indicator.textContent="✓"):o<15?(s.el.classList.add("close"),s.indicator.textContent=i>0?"↑":"↓"):(s.el.classList.add("off"),s.indicator.textContent=i>0?"↑↑":"↓↓")}}const Mo=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],_n=13;function Li(n){const e=12*Math.log2(n/440);return(Math.round(e)%12+12+9)%12}function So(n){return Mo[Li(n)]}class Lo{constructor(e){this.container=e,this.currentTuning=Tt,this.rows=[],this._scaleData=null,this._build(),this.setTuning(Tt)}_build(){this.el=document.createElement("div"),this.el.className="fingerboard",this.container.appendChild(this.el)}setTuning(e){this.currentTuning=e;const t=Oe[e];if(t){this.el.innerHTML="",this.rows=[];for(const s of t.strings){const i=document.createElement("div");i.className="fb-string-row";const o=document.createElement("span");o.className="fb-string-label",o.textContent=s.name,i.appendChild(o);const a=[];for(let r=0;r<_n;r++){const l=document.createElement("span");l.className="fb-position",r===0&&l.classList.add("open");const d=s.frequency*Math.pow(2,r/12),c=So(d),h=Li(d);l.title=r===0?`${s.name} (open)`:c,l.setAttribute("data-note",r===0?s.name:c),l.dataset.pitchClass=h,i.appendChild(l),a.push(l)}this.el.appendChild(i),this.rows.push({el:i,positions:a,frequency:s.frequency})}this._applyScaleHighlights()}}setScale(e){this._scaleData=e,this._applyScaleHighlights()}_applyScaleHighlights(){for(const e of this.rows)for(const t of e.positions){if(t.classList.remove("scale-tone","scale-root"),!this._scaleData)continue;const s=parseInt(t.dataset.pitchClass,10);this._scaleData.pitchClasses.has(s)&&(t.classList.add("scale-tone"),s===this._scaleData.root&&t.classList.add("scale-root"))}}update(e){for(const o of this.rows){o.el.classList.remove("bowed");for(const a of o.positions)a.classList.remove("active")}if(!e)return;let t=null,s=-1,i=1/0;for(const o of this.rows){const a=12*Math.log2(e/o.frequency);if(a<-.5||a>12.5)continue;const r=Math.round(a);if(r<0||r>=_n)continue;const l=Math.abs(a-r);l<i&&(i=l,t=o,s=r)}t&&s>=0&&(t.el.classList.add("bowed"),t.positions[s].classList.add("active"))}setTrainerTarget(e,t){for(const s of this.rows)for(const i of s.positions)i.classList.remove("trainer-target");if(e>=0&&e<this.rows.length){const s=this.rows[e].positions[t];s&&s.classList.add("trainer-target")}}markTrainerHit(e,t){if(e<0||e>=this.rows.length)return;const s=this.rows[e].positions[t];s&&(s.classList.remove("trainer-target"),s.classList.add("trainer-hit"),setTimeout(()=>{s.classList.remove("trainer-hit"),s.classList.add("trainer-done")},300))}clearTrainerState(){for(const e of this.rows)for(const t of e.positions)t.classList.remove("trainer-target","trainer-hit","trainer-done")}}const To=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],$o=["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"],Ns={major:{label:"Major (Ionian)",intervals:[0,2,4,5,7,9,11],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"natural-minor":{label:"Natural Minor (Aeolian)",intervals:[0,2,3,5,7,8,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"major-pentatonic":{label:"Major Pentatonic",intervals:[0,2,4,7,9],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"minor-pentatonic":{label:"Minor Pentatonic",intervals:[0,3,5,7,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"harmonic-minor":{label:"Harmonic Minor",intervals:[0,2,3,5,7,8,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"melodic-minor":{label:"Melodic Minor",intervals:[0,2,3,5,7,9,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass"]},dorian:{label:"Dorian",intervals:[0,2,3,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},mixolydian:{label:"Mixolydian",intervals:[0,2,4,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Fiddle"]},blues:{label:"Blues",intervals:[0,3,5,6,7,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},phrygian:{label:"Phrygian",intervals:[0,1,3,5,7,8,10],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},lydian:{label:"Lydian",intervals:[0,2,4,6,7,9,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass"]},locrian:{label:"Locrian",intervals:[0,1,3,5,6,8,10],difficulty:4,instruments:["Violin","Viola","Cello","Double Bass"]},"whole-tone":{label:"Whole Tone",intervals:[0,2,4,6,8,10],difficulty:3,instruments:["Violin","Viola","Cello"]},"diminished-hw":{label:"Diminished (H-W)",intervals:[0,1,3,4,6,7,9,10],difficulty:4,instruments:["Violin","Viola","Cello"]},"diminished-wh":{label:"Diminished (W-H)",intervals:[0,2,3,5,6,8,9,11],difficulty:4,instruments:["Violin","Viola","Cello"]},chromatic:{label:"Chromatic",intervals:[0,1,2,3,4,5,6,7,8,9,10,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]}},No=To.map((n,e)=>({value:String(e),label:n}));function Ti(n,e){const t=Ns[e];return t?{pitchClasses:new Set(t.intervals.map(i=>(n+i)%12)),root:n}:null}const Oo=["","Beginner","Easy","Intermediate","Advanced","Expert"];function zo(n){return Oo[n]||""}const Io=["","●","●●","●●●","●●●●","●●●●●"];class Ro{constructor(e){this.container=e,this.onScaleChange=null,this._rootPitchClass=0,this._scaleKey="",this._instrumentFilter="",this._build()}get scaleKey(){return this._scaleKey}get rootPitchClass(){return this._rootPitchClass}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="scale-panel";const t=document.createElement("div");t.className="scale-header";const s=document.createElement("span");s.className="scale-label",s.textContent="Scale",t.appendChild(s);const i=document.createElement("div");i.className="scale-root-wrap",this._rootDropdown=new de(i,{placeholder:"Root"}),this._rootDropdown.setItems(No),this._rootDropdown.value="0",this._rootDropdown.onChange=l=>{this._rootPitchClass=parseInt(l,10),this._emitChange()},t.appendChild(i);const o=document.createElement("div");o.className="scale-inst-wrap",this._instDropdown=new de(o,{placeholder:"All instruments"}),this._instDropdown.setItems([{value:"",label:"All instruments"},...$o.map(l=>({value:l,label:l}))]),this._instDropdown.value="",this._instDropdown.onChange=l=>{this._instrumentFilter=l,this._rebuildScaleDropdown()},t.appendChild(o),e.appendChild(t);const a=document.createElement("div");a.className="scale-row";const r=document.createElement("div");r.className="scale-type-wrap",this._scaleDropdown=new de(r,{placeholder:"Off"}),a.appendChild(r),this._diffBadge=document.createElement("span"),this._diffBadge.className="scale-difficulty",a.appendChild(this._diffBadge),this._scaleDropdown.onChange=l=>{this._scaleKey=l,this._updateDiffBadge(),this._emitChange()},e.appendChild(a),this.container.appendChild(e),this._rebuildScaleDropdown()}_rebuildScaleDropdown(){const e=this._scaleKey,t=[{value:"",label:"Off"}];for(const[s,i]of Object.entries(Ns)){if(this._instrumentFilter&&!i.instruments.includes(this._instrumentFilter))continue;const o=Io[i.difficulty]||"";t.push({value:s,label:`${i.label}  ${o}`})}this._scaleDropdown.setItems(t),t.some(s=>s.value===e)?(this._scaleDropdown.value=e,this._scaleKey=e):(this._scaleDropdown.value="",this._scaleKey=""),this._updateDiffBadge(),this._emitChange()}_updateDiffBadge(){const e=Ns[this._scaleKey];if(!e){this._diffBadge.textContent="",this._diffBadge.className="scale-difficulty";return}const t=zo(e.difficulty);this._diffBadge.textContent=t,this._diffBadge.className="scale-difficulty",this._diffBadge.classList.add(`diff-${e.difficulty}`)}_emitChange(){var t,s;if(!this._scaleKey){(t=this.onScaleChange)==null||t.call(this,null);return}const e=Ti(this._rootPitchClass,this._scaleKey);(s=this.onScaleChange)==null||s.call(this,e)}}class Ko{constructor(e){this.container=e,this.onStart=null,this.onTargetChange=null,this.onHit=null,this.onComplete=null,this.onStop=null,this._octaves=1,this._direction="asc",this._tolerance=20,this._state="idle",this._sequence=[],this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=0,this._build()}get active(){return this._state==="playing"}get octaves(){return this._octaves}get direction(){return this._direction}get tolerance(){return this._tolerance}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="trainer-panel";const t=document.createElement("div");t.className="trainer-header";const s=document.createElement("span");s.className="trainer-label",s.textContent="Scale Trainer",t.appendChild(s),e.appendChild(t);const i=document.createElement("div");i.className="trainer-config";const o=document.createElement("div");o.className="trainer-config-item";const a=document.createElement("span");a.className="trainer-config-label",a.textContent="Octaves",o.appendChild(a);const r=document.createElement("div");r.className="trainer-config-wrap trainer-config-wrap--small",this._octavesDropdown=new de(r,{placeholder:"1"}),this._octavesDropdown.setItems([{value:"1",label:"1"},{value:"2",label:"2"},{value:"3",label:"3"}]),this._octavesDropdown.value="1",this._octavesDropdown.onChange=g=>{this._octaves=parseInt(g,10)},o.appendChild(r),i.appendChild(o);const l=document.createElement("div");l.className="trainer-config-item";const d=document.createElement("span");d.className="trainer-config-label",d.textContent="Direction",l.appendChild(d);const c=document.createElement("div");c.className="trainer-config-wrap",this._directionDropdown=new de(c,{placeholder:"Ascending"}),this._directionDropdown.setItems([{value:"asc",label:"Ascending"},{value:"desc",label:"Descending"},{value:"both",label:"Both"}]),this._directionDropdown.value="asc",this._directionDropdown.onChange=g=>{this._direction=g},l.appendChild(c),i.appendChild(l);const h=document.createElement("div");h.className="trainer-config-item";const u=document.createElement("span");u.className="trainer-config-label",u.textContent="Tolerance",h.appendChild(u);const p=document.createElement("div");p.className="trainer-config-wrap",this._toleranceDropdown=new de(p,{placeholder:"20 cents"}),this._toleranceDropdown.setItems([{value:"10",label:"10 cents"},{value:"20",label:"20 cents"},{value:"30",label:"30 cents"},{value:"50",label:"50 cents"}]),this._toleranceDropdown.value="20",this._toleranceDropdown.onChange=g=>{this._tolerance=parseInt(g,10)},h.appendChild(p),i.appendChild(h),e.appendChild(i);const f=document.createElement("div");f.className="trainer-btn-row",this._startBtn=document.createElement("button"),this._startBtn.className="trainer-start-btn",this._startBtn.textContent="Start Practice",this._startBtn.addEventListener("click",()=>this._handleStart()),f.appendChild(this._startBtn),this._stopBtn=document.createElement("button"),this._stopBtn.className="trainer-stop-btn trainer-hidden",this._stopBtn.textContent="Stop",this._stopBtn.addEventListener("click",()=>this._handleStop()),f.appendChild(this._stopBtn),e.appendChild(f),this._progressRow=document.createElement("div"),this._progressRow.className="trainer-progress trainer-hidden";const m=document.createElement("div");m.className="trainer-progress-bar",this._progressFill=document.createElement("div"),this._progressFill.className="trainer-progress-fill",m.appendChild(this._progressFill),this._progressRow.appendChild(m),this._progressText=document.createElement("span"),this._progressText.className="trainer-progress-text",this._progressRow.appendChild(this._progressText),e.appendChild(this._progressRow),this._targetDisplay=document.createElement("div"),this._targetDisplay.className="trainer-target-display trainer-hidden",this._targetNote=document.createElement("div"),this._targetNote.className="trainer-target-note",this._targetDisplay.appendChild(this._targetNote),this._targetInstruction=document.createElement("div"),this._targetInstruction.className="trainer-target-instruction",this._targetInstruction.textContent="Play this note",this._targetDisplay.appendChild(this._targetInstruction),e.appendChild(this._targetDisplay),this._statsRow=document.createElement("div"),this._statsRow.className="trainer-stats trainer-hidden",this._hitsStat=this._createStat("0","Hits","hits"),this._missesStat=this._createStat("0","Misses","misses"),this._accuracyStat=this._createStat("-","Accuracy",""),this._centsStat=this._createStat("-","Avg Cents",""),this._statsRow.appendChild(this._hitsStat.el),this._statsRow.appendChild(this._missesStat.el),this._statsRow.appendChild(this._accuracyStat.el),this._statsRow.appendChild(this._centsStat.el),e.appendChild(this._statsRow),this._summaryEl=document.createElement("div"),this._summaryEl.className="trainer-summary trainer-hidden",e.appendChild(this._summaryEl),this.container.appendChild(e)}_createStat(e,t,s){const i=document.createElement("div");i.className="trainer-stat";const o=document.createElement("div");o.className="trainer-stat-value"+(s?` ${s}`:""),o.textContent=e,i.appendChild(o);const a=document.createElement("div");return a.className="trainer-stat-label",a.textContent=t,i.appendChild(a),{el:i,valEl:o}}_handleStart(){var e;this._state==="complete"&&this._summaryEl.classList.add("trainer-hidden"),(e=this.onStart)==null||e.call(this)}_handleStop(){var e;this._state="idle",this._updateUI(),(e=this.onStop)==null||e.call(this)}beginSession(e){!e||e.length===0||(this._sequence=e,this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=performance.now(),this._state="playing",this._updateUI(),this._emitTarget())}update(e){var o;if(this._state!=="playing")return;const t=this._sequence[this._currentIndex];if(!t)return;if(!e||e<20){this._consecutiveHits=0;return}const s=ds(e),i=Si(e);s===t.midi&&Math.abs(i)<=this._tolerance?(this._consecutiveHits++,this._consecutiveHits>=3&&(this._hits++,this._centsSum+=Math.abs(i),this._centsCount++,(o=this.onHit)==null||o.call(this,t),this._advance())):(this._consecutiveHits=0,s!==t.midi&&e>20&&(s===this._lastWrongMidi?(this._wrongNoteFrames++,this._wrongNoteFrames>=5&&(this._misses++,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._updateStats())):(this._lastWrongMidi=s,this._wrongNoteFrames=1)))}_advance(){var e,t;this._currentIndex++,this._consecutiveHits=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._currentIndex>=this._sequence.length?(this._state="complete",this._updateUI(),this._showSummary(),(e=this.onComplete)==null||e.call(this,{hits:this._hits,misses:this._misses,accuracy:this._getAccuracy(),avgCents:this._getAvgCents(),elapsed:performance.now()-this._startTime}),(t=this.onStop)==null||t.call(this)):(this._updateStats(),this._updateProgress(),this._emitTarget())}_emitTarget(){var t;if(this._currentIndex>=this._sequence.length)return;const e=this._sequence[this._currentIndex];if(e){this._targetNote.textContent="",this._targetNote.appendChild(document.createTextNode(e.noteName));const s=document.createElement("span");s.className="octave",s.textContent=e.octave,this._targetNote.appendChild(s),(t=this.onTargetChange)==null||t.call(this,e)}}_getAccuracy(){const e=this._hits+this._misses;return e===0?0:Math.round(this._hits/e*100)}_getAvgCents(){return this._centsCount===0?0:(this._centsSum/this._centsCount).toFixed(1)}_updateStats(){this._hitsStat.valEl.textContent=this._hits,this._missesStat.valEl.textContent=this._misses;const e=this._hits+this._misses;this._accuracyStat.valEl.textContent=e>0?`${this._getAccuracy()}%`:"-",this._centsStat.valEl.textContent=this._centsCount>0?`${this._getAvgCents()}c`:"-"}_updateProgress(){const e=this._sequence.length,t=this._currentIndex,s=e>0?t/e*100:0;this._progressFill.style.width=`${s}%`,this._progressText.textContent=`${t} / ${e}`}_updateUI(){const e=this._state==="idle",t=this._state==="playing",s=this._state==="complete";this._startBtn.textContent=s?"Restart":"Start Practice",this._startBtn.classList.toggle("trainer-hidden",t),this._stopBtn.classList.toggle("trainer-hidden",!t),this._progressRow.classList.toggle("trainer-hidden",e),t&&this._updateProgress(),s&&(this._progressFill.style.width="100%",this._progressText.textContent=`${this._sequence.length} / ${this._sequence.length}`),this._targetDisplay.classList.toggle("trainer-hidden",!t),this._statsRow.classList.toggle("trainer-hidden",e),(t||s)&&this._updateStats(),s||this._summaryEl.classList.add("trainer-hidden")}_showSummary(){const e=performance.now()-this._startTime,t=Math.round(e/1e3),s=Math.floor(t/60),i=t%60,o=s>0?`${s}m ${i}s`:`${i}s`;this._summaryEl.replaceChildren(),this._summaryEl.classList.remove("trainer-hidden");const a=document.createElement("div");a.className="trainer-summary-title",a.textContent="Practice Complete!",this._summaryEl.appendChild(a);const r=document.createElement("div");r.className="trainer-summary-stats";const l=[{value:`${this._getAccuracy()}%`,label:"Accuracy"},{value:`${this._getAvgCents()}c`,label:"Avg Deviation"},{value:`${this._hits}`,label:"Hits"},{value:`${this._misses}`,label:"Misses"},{value:o,label:"Time"}];for(const d of l){const c=document.createElement("div");c.className="trainer-summary-stat";const h=document.createElement("div");h.className="trainer-summary-stat-value",h.textContent=d.value,c.appendChild(h);const u=document.createElement("div");u.className="trainer-summary-stat-label",u.textContent=d.label,c.appendChild(u),r.appendChild(c)}this._summaryEl.appendChild(r)}}function Po(n,e,t,s={}){const{octaves:i=1,direction:o="asc"}=s,a=Oe[n];if(!a)return[];const r=Ti(e,t);if(!r)return[];const{pitchClasses:l}=r,d=[];for(let g=0;g<a.strings.length;g++){const C=a.strings[g];for(let w=0;w<=12;w++){const x=C.frequency*Math.pow(2,w/12),F=ds(x),b=F%12;if(l.has(b)){const{name:D,octave:G}=ts(F);d.push({midi:F,freq:$e(F),noteName:D,octave:G,pitchClass:b,stringIndex:g,positionIndex:w})}}}if(d.length===0)return[];d.sort((g,C)=>g.midi-C.midi);const c=[];let h=-1;for(const g of d)g.midi!==h&&(c.push(g),h=g.midi);const u=c.filter(g=>g.pitchClass===e);if(u.length===0)return c;const p=u[0].midi,f=p+i*12,m=c.filter(g=>g.midi>=p&&g.midi<=f);if(m.length===0)return[];if(o==="desc")return m.slice().reverse();if(o==="both"){const g=m.slice(),C=m.slice().reverse().slice(1);return g.concat(C)}return m.slice()}const xn=[{value:"2/4",label:"2/4",beats:2},{value:"3/4",label:"3/4",beats:3},{value:"4/4",label:"4/4",beats:4},{value:"5/4",label:"5/4",beats:5},{value:"6/8",label:"6/8",beats:6},{value:"7/8",label:"7/8",beats:7},{value:"9/8",label:"9/8",beats:9},{value:"12/8",label:"12/8",beats:12}];class Ho{constructor(e){this.container=e,this.onStart=null,this.onStop=null,this.onBpmChange=null,this.onTimeSigChange=null,this.onVolumeChange=null,this._bpm=120,this._beats=4,this._playing=!1,this._beatDots=[],this._build()}get bpm(){return this._bpm}get beats(){return this._beats}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="metronome-panel";const t=document.createElement("div");t.className="metronome-header";const s=document.createElement("span");s.className="metronome-label",s.textContent="Metronome",t.appendChild(s),this._playBtn=document.createElement("button"),this._playBtn.className="metronome-play-btn",this._playBtn.textContent="▶",this._playBtn.title="Start / Stop",this._playBtn.addEventListener("click",()=>{var u,p;this._playing?(this._playing=!1,this._playBtn.textContent="▶",this._playBtn.classList.remove("active"),this._clearBeatDots(),(u=this.onStop)==null||u.call(this)):(this._playing=!0,this._playBtn.textContent="■",this._playBtn.classList.add("active"),(p=this.onStart)==null||p.call(this))}),t.appendChild(this._playBtn),e.appendChild(t);const i=document.createElement("div");i.className="metronome-controls";const o=document.createElement("div");o.className="metronome-bpm-group";const a=document.createElement("button");a.className="metronome-bpm-btn",a.textContent="−",a.addEventListener("click",()=>this._setBpm(this._bpm-1)),o.appendChild(a),this._bpmSlider=document.createElement("input"),this._bpmSlider.type="range",this._bpmSlider.className="metronome-bpm-slider",this._bpmSlider.min="40",this._bpmSlider.max="220",this._bpmSlider.value=String(this._bpm),this._bpmSlider.addEventListener("input",()=>{this._setBpm(parseInt(this._bpmSlider.value,10))}),o.appendChild(this._bpmSlider),this._bpmDisplay=document.createElement("input"),this._bpmDisplay.type="text",this._bpmDisplay.className="metronome-bpm-display",this._bpmDisplay.value=String(this._bpm),this._bpmDisplay.addEventListener("change",()=>{const u=parseInt(this._bpmDisplay.value,10);isNaN(u)?this._bpmDisplay.value=String(this._bpm):this._setBpm(u)}),this._bpmDisplay.addEventListener("keydown",u=>{u.key==="Enter"&&this._bpmDisplay.blur()}),o.appendChild(this._bpmDisplay);const r=document.createElement("span");r.className="metronome-bpm-unit",r.textContent="BPM",o.appendChild(r);const l=document.createElement("button");l.className="metronome-bpm-btn",l.textContent="+",l.addEventListener("click",()=>this._setBpm(this._bpm+1)),o.appendChild(l),i.appendChild(o);const d=document.createElement("div");d.className="metronome-timesig-wrap",this._timeSigDropdown=new de(d,{placeholder:"4/4"}),this._timeSigDropdown.setItems(xn.map(u=>({value:u.value,label:u.label}))),this._timeSigDropdown.value="4/4",this._timeSigDropdown.onChange=u=>{var f;const p=xn.find(m=>m.value===u);p&&(this._beats=p.beats,this._buildBeatDots(),(f=this.onTimeSigChange)==null||f.call(this,p.beats))},i.appendChild(d);const c=document.createElement("div");c.className="metronome-vol-group";const h=document.createElement("span");h.className="metronome-vol-icon",h.textContent="🔊",c.appendChild(h),this._volSlider=document.createElement("input"),this._volSlider.type="range",this._volSlider.className="metronome-vol-slider",this._volSlider.min="0",this._volSlider.max="1",this._volSlider.step="0.01",this._volSlider.value="0.5",this._volSlider.addEventListener("input",()=>{var u;(u=this.onVolumeChange)==null||u.call(this,parseFloat(this._volSlider.value))}),c.appendChild(this._volSlider),i.appendChild(c),e.appendChild(i),this._beatContainer=document.createElement("div"),this._beatContainer.className="metronome-beats",e.appendChild(this._beatContainer),this.container.appendChild(e),this._buildBeatDots()}_setBpm(e){var t;this._bpm=Math.max(40,Math.min(220,e)),this._bpmSlider.value=String(this._bpm),this._bpmDisplay.value=String(this._bpm),(t=this.onBpmChange)==null||t.call(this,this._bpm)}_buildBeatDots(){this._beatContainer.replaceChildren(),this._beatDots=[];for(let e=0;e<this._beats;e++){const t=document.createElement("span");t.className="metronome-beat-dot",e===0&&t.classList.add("accent"),this._beatContainer.appendChild(t),this._beatDots.push(t)}}_clearBeatDots(){for(const e of this._beatDots)e.classList.remove("lit")}flashBeat(e){this._clearBeatDots(),e>=0&&e<this._beatDots.length&&this._beatDots[e].classList.add("lit")}}const jo=[{id:"twinkle",genre:"Beginner",abc:`X:1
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
"D"A2A E2G|F A F D3|"G"B3 "A"E2G|"D"F3 D3|]`}],Qo=[{id:"greensleeves",genre:"Folk",abc:`X:1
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
"D"D3 E F2 A2|"G"B2 d2 "D"A4|F2 D2 "A"E2 E2|"D"D6|]`}],Xo=[{id:"soldiers-joy",genre:"Old-Time",abc:`X:1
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
"D"d4 d4|"A"c4 c4|"G"B2 B2 "A"A2 G2|"D"F2 E2 D2|]`}],qo=[{id:"ode-to-joy",genre:"Classical",abc:`X:1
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
"Gm"E3 E G2 F2|E4 D4|"A"^C2 D2 E2 F2|"D"D8|]`}],Vo=[{id:"jingle-bells",genre:"Holiday",abc:`X:1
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
"D"F6 F3 A3|A2 G2 B2 G6|F3 A3 "A"E3 F2 E|"D"D12|]`}],Wo=[{id:"riff-power-e",genre:"Rock & Metal",abc:`X:1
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
"C7"z2 C2 E2 G2|B4 G4|"C7"z2 G2 F2 G2|"F"A8|]`}],Uo=[{id:"tech-open-strings",genre:"Technique",abc:`X:1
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
AAAA BBBB cccc dddd|eeee dddd cccc BBBB|AcBd ceBd cAeA a4|]`}],Yo=[...jo,...Qo,...Xo,...qo,...Vo,...Wo,...Uo].map(n=>({...n,source:"builtin"})),Jo=["Beginner","Folk","World","Celtic","Old-Time","Bluegrass","Classical","Rock & Metal","Blues & Jazz","Hymns","Holiday","Technique"],$i={C:0,D:2,E:4,F:5,G:7,A:9,B:11},kn=["F","C","G","D","A","E","B"],Mn=["B","E","A","D","G","C","F"],Zo={C:0,G:1,D:2,A:3,E:4,B:5,"F#":6,"C#":7,F:-1,Bb:-2,Eb:-3,Ab:-4,Db:-5,Gb:-6,Cb:-7,"G#":8,"D#":9,"A#":10,"E#":11,"B#":12,Fb:-8},Sn={maj:0,ion:0,mix:-1,dor:-2,min:-3,aeo:-3,m:-3,phr:-4,loc:-5,lyd:1};function Os(n){const e=(n||"").trim(),t={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(/^(HP|Hp)\b/.test(e))return t.tonic="A",t.mode="mix",t.tonicPc=9,t.accidentals={F:1,C:1},t.label="A Mix",t;if(/^none\b/i.test(e)||e==="")return t;const s=e.match(/^([A-Ga-g])([#b]?)\s*([A-Za-z]*)\s*(.*)$/);if(!s)return t;const i=s[1].toUpperCase()+s[2],o=s[3].toLowerCase();let a="maj";if(o==="m")a="min";else if(o.length>=3){const m=o.slice(0,3);m in Sn&&(a=m==="aeo"?"min":m==="ion"?"maj":m)}const l=(Zo[i]??0)+Sn[a],d={};if(l>0){for(let m=0;m<Math.min(l,7);m++)d[kn[m]]=1;for(let m=7;m<l;m++)d[kn[m-7]]=2}else if(l<0){for(let m=0;m<Math.min(-l,7);m++)d[Mn[m]]=-1;for(let m=7;m<-l;m++)d[Mn[m-7]]=-2}const c=s[4]||"",h=/(\^\^|\^|__|_|=)([A-Ga-g])/g;let u;for(;u=h.exec(c);){const m={"^^":2,"^":1,__:-2,_:-1,"=":0}[u[1]];d[u[2].toUpperCase()]=m}const p=($i[i[0]]+(i[1]==="#"?1:i[1]==="b"?-1:0)+12)%12,f={maj:"",min:"m",mix:" Mix",dor:" Dor",phr:" Phr",lyd:" Lyd",loc:" Loc"}[a];return t.tonic=i,t.mode=a,t.accidentals=d,t.tonicPc=p,t.label=i+f,t}function Ni(n){const e=(n||"").trim();if(e==="C")return{num:4,den:4,text:"4/4"};if(e==="C|")return{num:2,den:2,text:"2/2"};const t=e.match(/^(\d+)(?:\+\d+)*\s*\/\s*(\d+)/);if(t){const i=e.split("/")[0].split("+").map(Number).reduce((o,a)=>o+a,0);return{num:i,den:Number(t[2]),text:`${i}/${t[2]}`}}return null}function rn(n){const e=(n||"").trim().match(/^(\d+)\s*\/\s*(\d+)/);if(e)return Number(e[1])/Number(e[2]);const t=parseFloat(n);return isFinite(t)?t:null}function ea(n){const e=(n||"").replace(/"[^"]*"/g,"").trim(),t=e.match(/((?:\d+\/\d+\s*)+)=\s*(\d+)/);if(t){const i=t[1].trim().split(/\s+/).reduce((o,a)=>o+(rn(a)||0),0);return Number(t[2])*i*4}const s=e.match(/^(\d+)/);return s?Number(s[1]):null}const ta={reel:150,jig:165,"slip jig":165,hornpipe:130,polka:140,waltz:120,march:110,strathspey:100,slide:180,mazurka:120,barndance:130,"three-two":120,air:80,hymn:90};function sa(n){const e=n.replace(/\r\n?/g,`
`).split(`
`),t=[];let s=null;for(const i of e)/^X:/.test(i)?(s&&t.push(s.join(`
`)),s=[i]):s?s.push(i):/^[TKM]:/.test(i)&&(s=["X:1",i]);return s&&t.push(s.join(`
`)),t}function zs(n){const e=n.replace(/\r\n?/g,`
`).split(`
`),t={title:"",titles:[],composer:"",origin:"",rhythm:""};let s={num:4,den:4,text:"4/4"},i=!1,o=null,a=null,r=Os("C"),l=!1;const d=[];for(const p of e){const f=p.replace(/(^|[^\\])%.*$/,"$1");if(l)d.push(f);else{const m=f.match(/^([A-Za-z]):\s?(.*)$/);if(!m){if(f.trim()==="")continue;l=!0,d.push(f);continue}const[,g,C]=m;switch(g){case"T":t.titles.push(C.trim());break;case"C":t.composer=t.composer||C.trim();break;case"O":t.origin=t.origin||C.trim();break;case"R":t.rhythm=C.trim().toLowerCase();break;case"M":{const w=Ni(C);w&&(s=w,i=!0);break}case"L":o=rn(C);break;case"Q":a=ea(C);break;case"K":r=Os(C),l=!0;break}}}if(t.title=t.titles[0]||"Untitled",!o){const p=s.num/s.den;o=i&&p<.75?1/16:1/8}a||(a=ta[t.rhythm]||120);const c={meter:s,unitLen:o,tempo:a,key:r},{bars:h}=na(d,c),u=ia(h);return oa(t,c,u)}function na(n,e){let{unitLen:t,key:s}=e,i=e.meter;const o=[];let a=g(),r={},l=null,d=null,c="",h=null,u=!1,p=0,f=1,m=1;function g(){return{events:[],startRepeat:!1,endRepeat:!1,ending:null,part:"",doubleBar:!1,meter:null}}function C(b={}){(a.events.length>0||b.force)&&(a.ending=l,a.part=c,a.meter=i,o.push(a)),a=g(),r={}}function w(){for(let b=a.events.length-1;b>=0;b--)if(a.events[b].type!=="marker")return a.events[b];for(let b=o.length-1;b>=0;b--){const D=o[b].events;for(let G=D.length-1;G>=0;G--)if(D[G].type!=="marker")return D[G]}return null}function x(b,D){switch(b){case"K":s=Os(D);break;case"L":{const G=rn(D);G&&(t=G);break}case"M":{const G=Ni(D);G&&(i=G);break}case"P":c=D.trim();break}}for(const b of n){let D=b;const G=D.match(/^([A-Za-z]):\s?(.*)$/);if(G){const[,k,_]=G;if(k==="V"){const M=_.trim().split(/\s+/)[0];h===null&&(h=M),u=M!==h}else k==="w"||k==="W"||u||x(k,_);continue}if(u)continue;D=D.replace(/\\\s*$/,"");let E=0;const L=D.length;for(;E<L;){const k=D[E];if(k===" "||k==="	"||k==="y"||k==="`"){E++;continue}if(k==="["&&/[A-Za-z]/.test(D[E+1]||"")&&D[E+2]===":"){const y=D.indexOf("]",E);if(y>E){const $=D[E+1],N=D.slice(E+3,y);if($==="V"){const X=N.trim().split(/\s+/)[0];h===null&&(h=X),u=X!==h}else x($,N);if(E=y+1,u)break;continue}}if(k==='"'){const y=D.indexOf('"',E+1),$=y>E?D.slice(E+1,y):"";/^[A-G]/.test($)&&(d=$.split(/[\s(/]/)[0]),E=y>E?y+1:L;continue}if(k==="!"||k==="+"){const y=D.indexOf(k,E+1);E=y>E?y+1:E+1;continue}if(k==="{"){const y=D.indexOf("}",E);E=y>E?y+1:L;continue}if(".~HLMOPSTuvJR".includes(k)){E++;continue}if(k===")"){E++;continue}if(k==="("){const y=D.slice(E).match(/^\((\d)(?::(\d)?)?(?::(\d)?)?/);if(y){const $=Number(y[1]);let N=y[2]?Number(y[2]):null;const X=y[3]?Number(y[3]):$;if(!N){const ee=i.num%3===0&&i.num>3;N={2:3,3:2,4:3,6:2,8:3}[$]??(ee?3:2)}f=N/$,p=X,E+=y[0].length;continue}E++;continue}if(k==="|"||k===":"||k==="["&&(D[E+1]==="|"||/\d/.test(D[E+1]||""))){const y=D.slice(E).match(/^(:*)(\|\]|\[\||\|\||\||\[(?=\d))?(:*)(\[?\d+(?:[-,]\d+)*)?/);if(y&&y[0].length>0){const $=y[1],N=y[2]||"";let X=y[3],ee=y[4]||"";const V=$.length>0;!N&&$.length>=2&&(X=":");const re=X.length>0,ce=N==="||"||N==="|]"||N==="[|";if(N||V||re){if(a.events.length===0){const ie=o[o.length-1];ie&&(V&&(ie.endRepeat=!0),ce&&(ie.doubleBar=!0))}else V&&(a.endRepeat=!0),ce&&(a.doubleBar=!0),C();(V||ce)&&(l=null)}if(re&&(a.startRepeat=!0,l=null),ee){ee=ee.replace("[","");const ie=[];for(const Ae of ee.split(",")){const[U,Y]=Ae.split("-").map(Number);if(Y)for(let R=U;R<=Y;R++)ie.push(R);else ie.push(U)}l=ie}E+=y[0].length;continue}E++;continue}if(k===">"||k==="<"){let y=0;const $=k;for(;D[E]===$;)y++,E++;const N=1-Math.pow(.5,y),X=w();X&&($===">"?(X.dur*=1+N,m=1-N):(X.dur*=1-N,m=1+N));continue}if(k==="-"){const y=w();y&&y.type==="note"&&(y.tie=!0),E++;continue}if(k==="["){const y=D.indexOf("]",E);if(y>E){const $=D.slice(E+1,y);let N=null,X=null;const ee=/(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/g;let V;for(;V=ee.exec($);){const ie=Ln(V[1],V[2],V[3],s,r);X===null&&(X=Qt(V[4])),(N===null||ie>N)&&(N=ie)}E=y+1;const re=D.slice(E).match(/^(\d*\/*\d*)/);let ce=X??1;re&&re[1]&&(ce=Qt(re[1]),E+=re[1].length),N!==null&&F({type:"note",midi:N},ce);continue}E++;continue}const _=D.slice(E).match(/^(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/);if(_){const y=Ln(_[1],_[2],_[3],s,r);F({type:"note",midi:y},Qt(_[4])),E+=_[0].length;continue}const M=D.slice(E).match(/^([zx])(\d*\/*\d*)/);if(M){F({type:"rest"},Qt(M[2])),E+=M[0].length;continue}const S=D.slice(E).match(/^Z(\d*)/);if(S){const y=S[1]?Number(S[1]):1,$=i.num*(4/i.den);for(let N=0;N<y;N++)a.events.push({type:"rest",dur:$}),N<y-1&&C();E+=S[0].length;continue}E++}}C();function F(b,D){let G=D*t*4;p>0&&(G*=f,p--),m!==1&&(G*=m,m=1),b.dur=G,d&&(b.chord=d,d=null),a.events.push(b)}return{bars:o}}function Qt(n){if(!n)return 1;const e=n.match(/^(\d*)(\/*)(\d*)$/);if(!e)return 1;const t=e[1]?Number(e[1]):1;let s=1;return e[2].length>0&&(s=e[3]?Number(e[3]):Math.pow(2,e[2].length),e[3]&&e[2].length>1&&(s=Number(e[3])*Math.pow(2,e[2].length-1))),t/s}function Ln(n,e,t,s,i){const o=e.toUpperCase();let a=e===o?4:5;for(const d of t||"")d==="'"?a++:d===","&&a--;const r=o+a;let l;return n?(l={"^^":2,"^":1,__:-2,_:-1,"=":0}[n],i[r]=l):r in i?l=i[r]:l=s.accidentals[o]||0,(a+1)*12+$i[o]+l}function ia(n){const e=[];let t=0,s=1,i=-1,o=0,a=0,r=0;for(;a<n.length&&o++<1e4;){const c=n[a];if(c.startRepeat&&i!==a&&(t=a,s=1),i=-1,c.ending&&!c.ending.includes(s)){a++;continue}if(e.push({...c,pass:s,blockStart:t}),c.endRepeat){if(s<2){s++,a=t,i=t;continue}s=1,t=a+1}else c.doubleBar&&(t=a+1,s=1);a++}const l="ABCDEFGHIJKLMNOPQRSTUVWXYZ",d=new Map;for(const c of e){const h=c.part||c.blockStart;d.has(h)||d.set(h,c.part||l[r++%26]);const u=d.get(h),p=`${h}|${c.pass}`;c.section=c.pass>1?`${u} (repeat)`:u,c.sectionKey=p}return e}function oa(n,e,t){const s=[],i=[],o=[];let a=0;for(const l of t){const d=a;for(const h of l.events){if(h.chord&&i.push({start:a,symbol:h.chord}),h.type==="note"){const u=s[s.length-1];u&&u.tie&&u.midi===h.midi&&Math.abs(u.start+u.dur-a)<1e-6?(u.dur+=h.dur,u.tie=!!h.tie):s.push({midi:h.midi,start:a,dur:h.dur,tie:!!h.tie,bar:o.length})}a+=h.dur}const c=l.meter||e.meter;o.push({start:d,dur:a-d,section:l.section,sectionKey:l.sectionKey,meter:c})}for(const l of s)delete l.tie;const r=[];for(let l=0;l<o.length;l++){const d=o[l],c=r[r.length-1];c&&c.key===d.sectionKey?(c.end=d.start+d.dur,c.barEnd=l+1):r.push({key:d.sectionKey,name:d.section,start:d.start,end:d.start+d.dur,barStart:l,barEnd:l+1})}return{title:n.title,composer:n.composer,origin:n.origin,rhythm:n.rhythm,meter:e.meter,key:e.key,tempo:e.tempo,notes:s,bars:o,sections:r,chords:i,totalBeats:a}}const Be=5,aa=[.3,.45,.6,.75,.88,1],ra=17,ca=12,la={1:1,2:1,3:2,4:2,5:3,6:3,7:4,8:4},Xt=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];function da(n){const e=["th","st","nd","rd"],t=n%100;return n+(e[(t-20)%10]||e[t]||e[0])}function ha(n){return Oe[n].strings.map(t=>ds(t.frequency))}function ua(n,e){if(n.length===0)return 0;const t=Math.min(...n.map(l=>l.midi)),s=Math.max(...n.map(l=>l.midi)),i=e[0],o=e[e.length-1]+12;let a=0,r=1/0;for(let l=-36;l<=36;l+=12){const d=t+l,c=s+l;let h=0;d<i&&(h+=(i-d)*10),c>o&&(h+=c-o),h+=Math.abs(l)*.01,h<r&&(r=h,a=l)}return a}function pa(n,e){var r;const t=e.length,s=n.map(l=>{const d=[];for(let c=0;c<t;c++){const h=l.midi-e[c],u=c===t-1?ra:ca;if(h>=0&&h<=u){let p=h<=6?0:h===7?1:4+h;p+=h*.01,d.push({s:c,off:h,cost:p})}}if(d.length===0){const c=l.midi<e[0]?0:t-1;d.push({s:c,off:Math.max(0,l.midi-e[c]),cost:50})}return d}),i=s.map(l=>l.map(()=>({cost:1/0,prev:-1})));(r=s[0])==null||r.forEach((l,d)=>{i[0][d].cost=l.cost});for(let l=1;l<s.length;l++)for(let d=0;d<s[l].length;d++){const c=s[l][d];for(let h=0;h<s[l-1].length;h++){const u=s[l-1][h];let p=Math.abs(c.s-u.s)*.25;u.off>7&&c.off>7?p+=Math.abs(c.off-u.off)*.1:u.off>7!=c.off>7&&c.off!==0&&(p+=.5);const f=i[l-1][h].cost+c.cost+p;f<i[l][d].cost&&(i[l][d]={cost:f,prev:h})}}const o=i.length-1;if(o<0)return;let a=i[o].reduce((l,d,c,h)=>d.cost<h[l].cost?c:l,0);for(let l=o;l>=0;l--){const d=s[l][a];n[l].string=d.s,n[l].offset=d.off,a=i[l][a].prev}}function ma(n){let e=0;for(let t=0;t<n.length;t++){const s=n[t],i=s.offset;if(i===0){s.finger=0,s.base=e,s.position=Xt[Math.min(e,Xt.length-1)];continue}const o=i-e;if(o<1||o>8){let a=Math.max(0,i-7),r=-1;for(let l=Math.max(0,i-8);l<=i-1;l++){let d=0;for(let c=t;c<Math.min(n.length,t+8);c++){const h=n[c].offset;if(h===0)continue;const u=h-l;if(u>=1&&u<=8)d++;else break}d+=[0,2,4,5,7,9,10,12].includes(l)?.3:0,d-=l*.01,d>r&&(r=d,a=l)}e=a}s.base=e,s.finger=la[i-e]??4,s.position=Xt[Math.min(e,Xt.length-1)]}}function fa(n){return n.num%3===0&&n.num>3?4/n.den*3:4/n.den}function ga(n,e){return Math.abs(n-e)<.001}function ms(n,e){const t=n/e;return Math.abs(t-Math.round(t))<.001}function Aa(n){const e=[];for(const t of n.sections){const s=t.barEnd-t.barStart,i=s>8?Math.ceil(s/4):s>4?2:1,o=Math.ceil(s/i);for(let a=0;a<i;a++){const r=t.barStart+a*o,l=Math.min(t.barEnd,r+o);if(r>=l)continue;const d=n.bars[r],c=n.bars[l-1];e.push({name:i>1?`${t.name} · ${a+1}`:t.name,section:t.name,start:d.start,end:c.start+c.dur,barStart:r,barEnd:l})}}return e.length===0&&e.push({name:"A",section:"A",start:0,end:n.totalBeats,barStart:0,barEnd:n.bars.length}),e}function ba(n,e,t){for(let s=0;s<e.length;s++){const i=e[s],o=[];if(n.forEach((r,l)=>{r.phrase===s&&o.push(l)}),o.length===0)continue;const a=o.map((r,l)=>{const d=n[r],c=t.bars[d.bar]||{start:0,meter:t.meter},h=c.meter||t.meter,u=fa(h),p=d.start-c.start;let f=0;return ga(p,0)?f=4:ms(p,u*2)?f=3:ms(p,u)?f=2:ms(p,u/2)&&(f=1),d.dur>=u-.001&&(f+=1.5),l===0&&(f+=10),f-=l*1e-4,{i:r,w:f}});a.sort((r,l)=>l.w-r.w),a.forEach((r,l)=>{let d=Be;for(let c=0;c<=Be;c++)if(l<Math.ceil(o.length*aa[c])){d=c;break}n[r.i].minLevel=d}),i.noteCount=o.length}}function Da(n){const e=n.notes;if(e.length===0)return{score:1,label:"Beginner"};const t=n.totalBeats*60/n.tempo,s=e.length/Math.max(1,t),i=Math.max(...e.map(p=>p.position||1)),o=Math.max(...e.map(p=>p.midi))-Math.min(...e.map(p=>p.midi));new Set([0,2,4,5,7,9,11].map(p=>(p+n.key.tonicPc)%12));const a=new Set,r={C:0,D:2,E:4,F:5,G:7,A:9,B:11};for(const[p,f]of Object.entries(r))a.add((f+(n.key.accidentals[p]||0)+12)%12);const l=e.filter(p=>!a.has(p.midi%12)).length/e.length,d=e.reduce((p,f,m)=>p+(m>0&&f.offset!==0&&e[m-1].offset!==0&&f.base!==e[m-1].base?1:0),0),c=Math.min(...e.map(p=>p.dur))*60/n.tempo;let h=1+Math.min(4,s*.75)+(i-1)*.7+l*5+Math.min(1.5,d/Math.max(1,e.length)*15)+(o>19?.8:o>12?.4:0)+(c<.15?1:c<.25?.5:0)+(Object.keys(n.key.accidentals).length>=4?.5:0);h=Math.max(1,Math.min(10,h));const u=h<=2.5?"Beginner":h<=4.5?"Easy":h<=6.5?"Intermediate":h<=8?"Advanced":"Expert";return{score:Math.round(h*10)/10,label:u}}function Ea(n,e){const t=ha(e),s=ua(n.notes,t),i=n.notes.map(l=>({...l,midi:l.midi+s}));pa(i,t),ma(i);const o=Aa(n);let a=0;for(const l of i){for(;a<o.length-1&&l.start>=o[a].end-1e-6;)a++;l.phrase=a}ba(i,o,n);const r={title:n.title,tempo:n.tempo,meter:n.meter,key:n.key,totalBeats:n.totalBeats,bars:n.bars,chords:n.chords.map(l=>({...l})),transpose:s,tuningKey:e,openMidis:t,notes:i,phrases:o};return r.difficulty=Da(r),r.maxPosition=Math.max(1,...i.map(l=>l.position||1)),r.range=i.length?{lo:Math.min(...i.map(l=>l.midi)),hi:Math.max(...i.map(l=>l.midi))}:{lo:0,hi:0},r}const cn="vaw.songplay.progress.v1",Oi="vaw.songplay.usersongs.v1",zi="vaw.songplay.settings.v1";function ln(n,e){try{const t=localStorage.getItem(n);return t?JSON.parse(t):e}catch{return e}}function hs(n,e){try{localStorage.setItem(n,JSON.stringify(e))}catch{}}let $t=ln(cn,{});function Is(n){return $t[n]||{plays:0,lastPlayed:0,phraseLevels:{},phraseMastered:{},mastery:0,bestScore:{},bestAccuracy:0,bestStreak:0,medal:{}}}function Tn(n,e){$t[n]=e,hs(cn,$t)}function Ba(n){delete $t[n],hs(cn,$t)}function dn(){return ln(Oi,[])}function Ii(n){hs(Oi,n)}function Rs(){const n={tolerance:35,latencyMs:80,guideVolume:.35,clickVolume:.5,backingVolume:.4,guide:!0,click:!0,backing:!0,showNoteNames:!0,tuningCheck:!0,masterMode:!0,...ln(zi,{})};return n.guide=!0,n.click=!0,n.backing=!0,n.showNoteNames=!0,n}function fs(n){hs(zi,n)}const Ks=new Map;let ya=0;const ss=new Map;function $n(){return[...Yo,...dn().map(n=>({...n,source:"user"}))]}function hn(n){if(n.parsed)return n.parsed;let e=Ks.get(n.id);return e||(e=zs(n.abc),Ks.set(n.id,e)),e}function Yt(n,e){const t=`${n.id}|${e}`;let s=ss.get(t);return s||(s=Ea(hn(n),e),ss.set(t,s)),s}function Ca(n,e){const t=hn(n),s=Yt(n,e);return{title:t.title,composer:t.composer||t.origin||"",key:t.key.label,meter:t.meter.text,tempo:Math.round(t.tempo),notes:s.notes.length,duration:t.totalBeats*60/t.tempo,difficulty:s.difficulty,maxPosition:s.maxPosition,phrases:s.phrases.length,rhythm:t.rhythm}}function Ga(n){return n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)}function gs({title:n,abc:e,parsed:t,genre:s="My Songs",origin:i=""}){const o=dn(),r={id:`user-${Ga(n||"song")}-${Date.now().toString(36)}${(ya++).toString(36)}`,title:n,genre:s,origin:i};return e&&(r.abc=e),t&&(r.parsed=t),o.push(r),Ii(o),{...r,source:"user"}}function va(n){Ii(dn().filter(e=>e.id!==n)),Ks.delete(n);for(const e of[...ss.keys()])e.startsWith(n+"|")&&ss.delete(e)}const Ps="https://thesession.org",Ri={reel:"4/4",jig:"6/8","slip jig":"9/8",hornpipe:"4/4",polka:"2/4",slide:"12/8",waltz:"3/4",barndance:"4/4",strathspey:"4/4","three-two":"3/2",mazurka:"3/4",march:"4/4"},Fa={reel:"1/4=140",jig:"3/8=110","slip jig":"3/8=110",hornpipe:"1/4=120",polka:"1/4=140",slide:"3/8=120",waltz:"1/4=120",barndance:"1/4=130",strathspey:"1/4=100","three-two":"1/2=80",mazurka:"1/4=120",march:"1/4=110"},wa=Object.keys(Ri);async function Ki(n){const e=await fetch(n,{headers:{Accept:"application/json"}});if(!e.ok)throw new Error(`The Session returned ${e.status}`);return e.json()}async function _a(n,{type:e="",page:t=1}={}){const s=new URLSearchParams({format:"json",perpage:"50",page:String(t)});let i="/tunes/popular";n&&(i="/tunes/search",s.set("q",n)),e&&s.set("type",e);const o=await Ki(`${Ps}${i}?${s}`);return{tunes:(o.tunes||[]).map(a=>({id:a.id,name:a.name,type:a.type,url:a.url})),page:o.page||1,pages:o.pages||1,total:o.total||0}}function xa(n){const e=(n||"").match(/^([A-G][b#]?)(major|minor|dorian|mixolydian|lydian|phrygian|locrian)?/i);if(!e)return"C";const t=(e[2]||"major").toLowerCase(),s={major:"",minor:"m",dorian:"dor",mixolydian:"mix",lydian:"lyd",phrygian:"phr",locrian:"loc"}[t];return e[1]+s}async function ka(n){const e=await Ki(`${Ps}/tunes/${encodeURIComponent(n)}?format=json`),t=(e.type||"").toLowerCase(),s=Ri[t]||"4/4",i=Fa[t]||"1/4=110",o=(e.settings||[]).map((a,r)=>{const l=String(a.abc||"").replace(/\\r\\n|\\n/g,`
`),d=[`X:${r+1}`,`T:${e.name}`,`R:${t}`,`M:${s}`,"L:1/8",`Q:${i}`,`O:The Session #${e.id} (setting ${r+1})`,`K:${xa(a.key)}`,l].join(`
`);return{settingId:a.id,key:a.key,abc:d}});return{id:e.id,name:e.name,type:t,url:e.url||`${Ps}/tunes/${e.id}`,settings:o}}function As(n,e){let t=0,s;do s=n.getUint8(e.i++),t=t<<7|s&127;while(s&128);return t}function bs(n,e,t){let s="";for(let i=0;i<t;i++)s+=String.fromCharCode(n.getUint8(e+i));return s}function Ma(n){const e=new DataView(n);if(bs(e,0,4)!=="MThd")throw new Error("Not a MIDI file");const t=e.getUint32(4),s=e.getUint16(10),i=e.getUint16(12);if(i&32768)throw new Error("SMPTE-timed MIDI files are not supported");let o=8+t;const a=[],r={tempo:null,timeSig:null,keySig:null,title:""};for(let l=0;l<s&&o<e.byteLength;l++){const d=bs(e,o,4),c=e.getUint32(o+4),h=o+8,u=h+c;if(o=u,d!=="MTrk")continue;const p={i:h};let f=0,m=0;const g=new Map,C=[];let w="",x=null;const F=new Set;for(;p.i<u;){f+=As(e,p);let b=e.getUint8(p.i);if(b&128)m=b,p.i++;else if(!m)break;const D=m&240,G=m&15;if(m===255){const E=e.getUint8(p.i++),L=As(e,p);if(E===81&&r.tempo==null){const k=e.getUint8(p.i)<<16|e.getUint8(p.i+1)<<8|e.getUint8(p.i+2);r.tempo=6e7/k}else E===88&&!r.timeSig?r.timeSig={num:e.getUint8(p.i),den:Math.pow(2,e.getUint8(p.i+1))}:E===89&&!r.keySig?r.keySig={sf:e.getInt8(p.i),minor:e.getUint8(p.i+1)===1}:E===3&&(w=bs(e,p.i,L),l===0&&!r.title&&(r.title=w));p.i+=L,m=0;continue}if(m===240||m===247){const E=As(e,p);p.i+=E,m=0;continue}if(D===144||D===128){const E=e.getUint8(p.i++),L=e.getUint8(p.i++),k=G*128+E;if(D===144&&L>0)g.has(k)||g.set(k,{start:f,vel:L});else{const _=g.get(k);_&&(C.push({midi:E,start:_.start,end:f,ch:G,vel:_.vel}),g.delete(k))}F.add(G)}else if(D===160||D===176||D===224)p.i+=2;else if(D===192)x=e.getUint8(p.i++);else if(D===208)p.i+=1;else break}if(C.length>0){C.sort((D,G)=>D.start-G.start||G.midi-D.midi);const b=F.has(9)&&F.size===1;a.push({index:l,name:w||`Track ${l+1}`,notes:C,program:x,isDrums:b})}}return{division:i,tracks:a,meta:r}}const Sa=["Piano","Chromatic Perc.","Organ","Guitar","Bass","Strings","Ensemble","Brass","Reed","Pipe","Synth Lead","Synth Pad","Synth FX","Ethnic","Percussive","SFX"];function La(n){const e=n.tracks.filter(i=>!i.isDrums).map(i=>{const o=i.notes.reduce((r,l)=>r+l.midi,0)/i.notes.length,a=i.program!=null?Sa[Math.floor(i.program/8)]:"";return{index:i.index,name:i.name,family:a,count:i.notes.length,avgPitch:o}});let t=null,s=-1/0;for(const i of e){let o=Math.log(i.count+1)*2-Math.abs(i.avgPitch-72)*.15;/lead|melody|vocal|voice|violin|fiddle|solo/i.test(i.name)&&(o+=4),["Synth Lead","Strings","Reed","Pipe","Brass"].includes(i.family)&&(o+=1.5),i.family==="Bass"&&(o-=4),o>s&&(s=o,t=i.index)}return{tracks:e,suggested:t}}function Ta(n,e,t){const s=n.tracks.find(_=>_.index===e);if(!s)throw new Error("Track not found");const i=n.division,o=i/8,a=[];for(const _ of s.notes){if(_.end-_.start<o)continue;const M=a[a.length-1];if(M&&Math.abs(M.start-_.start)<i/16){_.midi>M.midi&&Object.assign(M,_);continue}a.push({..._})}for(let _=0;_<a.length-1;_++)a[_].end>a[_+1].start&&(a[_].end=a[_+1].start);const r=i/4,l=_=>Math.round(_/r)*r,d=[];for(const _ of a){const M=l(_.start),S=Math.max(M+r,l(_.end)),y=d[d.length-1];y&&y.startTick===M||(y&&y.endTick>M&&(y.endTick=M),d.push({midi:_.midi,startTick:M,endTick:S}))}const c=n.meta.timeSig||{num:4,den:4},h=i*c.num*(4/c.den),p=(d.length?Math.floor(d[0].startTick/h):0)*h,f=d.map((_,M)=>({midi:_.midi,start:(_.startTick-p)/i,dur:Math.max(.0625,(_.endTick-_.startTick)/i),i:M})),m=f.length?Math.ceil((f[f.length-1].start+f[f.length-1].dur)/(h/i))*(h/i):h/i,g=h/i,C={num:c.num,den:c.den,text:`${c.num}/${c.den}`},w=[],x=[],F=Math.round(m/g);for(let _=0;_<F;_++){const S=`Part ${Math.floor(_/8)+1}`;w.push({start:_*g,dur:g,section:S,sectionKey:S,meter:C})}for(let _=0;_*8<F;_++){const M=_*8,S=Math.min(F,M+8);x.push({key:`Part ${_+1}`,name:`Part ${_+1}`,start:M*g,end:S*g,barStart:M,barEnd:S})}for(const _ of f)_.bar=Math.min(F-1,Math.floor(_.start/g+1e-6));const b=n.meta.keySig,D=["Cb","Gb","Db","Ab","Eb","Bb","F","C","G","D","A","E","B","F#","C#"],G={C:0,"C#":1,Db:1,D:2,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,Ab:8,A:9,Bb:10,B:11,Cb:11},E=["F","C","G","D","A","E","B"],L=["B","E","A","D","G","C","F"];let k={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(b){const _=D[b.sf+7]||"C",M={};b.sf>0&&E.slice(0,b.sf).forEach($=>{M[$]=1}),b.sf<0&&L.slice(0,-b.sf).forEach($=>{M[$]=-1});const S=b.minor?(G[_]+9)%12:G[_],y=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];k={tonic:y[S],mode:b.minor?"min":"maj",accidentals:M,tonicPc:S,label:y[S]+(b.minor?"m":"")}}return{title:t||n.meta.title||s.name||"Imported MIDI",composer:"",origin:"Imported MIDI",rhythm:"",meter:C,key:k,tempo:Math.round(n.meta.tempo||120),notes:f,bars:w,sections:x,chords:[],totalBeats:m}}function v(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function Nn(n){const e=Math.floor(n/60),t=Math.round(n%60);return`${e}:${String(t).padStart(2,"0")}`}const $a=["Beginner","Easy","Intermediate","Advanced","Expert"];class Na{constructor(e){this.container=e,this.onPlay=null,this.tuningKey=Tt,this._view="library",this._query="",this._genre="All",this._difficulty="All",this._sort="recommended",this._selected=null,this._metaCache=new Map,this._build(),this.refresh()}setTuning(e){!Oe[e]||e===this.tuningKey||(this.tuningKey=e,this._metaCache.clear(),this.tuningDropdown&&(this.tuningDropdown.value=e),this.refresh())}_meta(e){const t=`${e.id}|${this.tuningKey}`;let s=this._metaCache.get(t);if(!s){try{s=Ca(e,this.tuningKey)}catch(i){console.warn("Bad song",e.id,i),s=null}this._metaCache.set(t,s)}return s}_build(){const e=v("div","sb-root");this.root=e;const t=v("div","sb-top"),s=v("div","sb-brand");s.append(v("div","sb-brand-title","Song Play")),t.appendChild(s);const i=v("div","sb-tabs");this._tabBtns={};for(const[d,c]of[["library","Library"],["mine","My Songs"],["online","Find Online"],["import","Import"]]){const h=v("button","sb-tab",c);h.addEventListener("click",()=>this.showView(d)),i.appendChild(h),this._tabBtns[d]=h}t.appendChild(i);const o=v("div","sb-tuning");o.append(v("span","sb-label","Instrument"));const a=v("div","sb-dd");this.tuningDropdown=new de(a,{placeholder:"Tuning"});const r={};for(const[d,c]of Object.entries(Oe))(r[c.family]=r[c.family]||[]).push({value:d,label:c.label});this.tuningDropdown.setGroupedItems(Object.entries(r).map(([d,c])=>({label:d,items:c}))),this.tuningDropdown.value=this.tuningKey,this.tuningDropdown.onChange=d=>this.setTuning(d),o.appendChild(a),t.appendChild(o),e.appendChild(t),this.inputSlot=v("div","sb-input-slot"),e.appendChild(this.inputSlot);const l=v("div","sb-body");this.listPane=v("div","sb-list-pane"),this.detailPane=v("div","sb-detail-pane"),l.append(this.listPane,this.detailPane),e.appendChild(l),this.container.appendChild(e)}showView(e){var t,s;this._view=e,this._query="",this._selected=null,this._onlineAutoRun=!0,this._onlineQuery="",this._onlineType="",this.root.classList.remove("detail-open"),this.refresh(),(s=(t=this.root).scrollIntoView)==null||s.call(t,{block:"start"})}refresh(){for(const[e,t]of Object.entries(this._tabBtns))t.classList.toggle("active",e===this._view);this.listPane.replaceChildren(),this._view==="library"||this._view==="mine"?this._renderList():this._view==="online"?this._renderOnline():this._renderImport(),this._renderDetail()}_renderList(){const e=this.listPane,t=this._view==="mine",s=v("div","sb-filters"),i=v("input","sb-search");i.type="search",i.placeholder=t?"Search my songs…":"Search songs, composers, origins…",i.value=this._query,i.addEventListener("input",()=>{this._query=i.value,this._renderCards(c,t)}),s.appendChild(i);const o=v("div","sb-filter-row"),a=v("div","sb-dd sb-dd--small"),r=new de(a,{placeholder:"Difficulty"});r.setItems([{value:"All",label:"All levels"},...$a.map(h=>({value:h,label:h}))]),r.value=this._difficulty,r.onChange=h=>{this._difficulty=h,this._renderCards(c,t)};const l=v("div","sb-dd sb-dd--small"),d=new de(l,{placeholder:"Sort"});if(d.setItems([{value:"recommended",label:"Recommended"},{value:"title",label:"Title A–Z"},{value:"easy",label:"Easiest first"},{value:"hard",label:"Hardest first"},{value:"mastery",label:"Mastery"},{value:"recent",label:"Recently played"},{value:"short",label:"Shortest"}]),d.value=this._sort,d.onChange=h=>{this._sort=h,this._renderCards(c,t)},o.append(a,l),s.appendChild(o),!t){const h=v("div","sb-chips");for(const u of["All",...Jo]){const p=v("button","sb-chip",u);p.classList.toggle("active",this._genre===u),p.addEventListener("click",()=>{this._genre=u,h.querySelectorAll(".sb-chip").forEach(f=>f.classList.toggle("active",f===p)),this._renderCards(c,t)}),h.appendChild(p)}s.appendChild(h)}e.appendChild(s),this._countEl=v("div","sb-count"),e.appendChild(this._countEl);const c=v("div","sb-cards");e.appendChild(c),this._renderCards(c,t)}_filteredSongs(e){const t=this._query.trim().toLowerCase();let s=$n().filter(a=>e?a.source==="user":a.source==="builtin");const i=[];for(const a of s){const r=this._meta(a);if(r&&!(!e&&this._genre!=="All"&&a.genre!==this._genre)&&!(this._difficulty!=="All"&&r.difficulty.label!==this._difficulty)){if(t){const l=`${r.title} ${r.composer} ${a.genre} ${r.key} ${r.rhythm}`.toLowerCase();if(!t.split(/\s+/).every(d=>l.includes(d)))continue}i.push({song:a,meta:r,progress:Is(a.id)})}}const o={recommended:(a,r)=>(r.progress.lastPlayed?1:0)-(a.progress.lastPlayed?1:0)||a.meta.difficulty.score-r.meta.difficulty.score,title:(a,r)=>a.meta.title.localeCompare(r.meta.title),easy:(a,r)=>a.meta.difficulty.score-r.meta.difficulty.score,hard:(a,r)=>r.meta.difficulty.score-a.meta.difficulty.score,mastery:(a,r)=>(r.progress.mastery||0)-(a.progress.mastery||0),recent:(a,r)=>(r.progress.lastPlayed||0)-(a.progress.lastPlayed||0),short:(a,r)=>a.meta.duration-r.meta.duration}[this._sort];return i.sort(o),i}_renderCards(e,t){var o;e.replaceChildren();const s=this._filteredSongs(t);if(this._countEl.textContent=`${s.length} song${s.length===1?"":"s"}`,s.length===0){e.appendChild(v("div","sb-empty",t?'No songs yet. Use "Find Online" or "Import" to add tunes, or load a MIDI file of any song you own.':"No songs match these filters."));return}const i=document.createDocumentFragment();for(const{song:a,meta:r,progress:l}of s){const d=v("button","sb-card");((o=this._selected)==null?void 0:o.id)===a.id&&d.classList.add("selected"),d.addEventListener("click",()=>{this._selected=a,e.querySelectorAll(".sb-card").forEach(w=>w.classList.toggle("selected",w===d)),this._renderDetail(),this.root.classList.add("detail-open")});const c=v("div","sb-ring"),h=Math.min(110,l.mastery||0);c.style.setProperty("--pct",String(Math.min(100,h))),c.appendChild(v("span",null,`${h}%`)),h>=100&&c.classList.add("mastered");const u=v("div","sb-card-info");u.append(v("div","sb-card-title",r.title)),u.append(v("div","sb-card-sub",r.composer||a.genre));const p=v("div","sb-card-tags");p.append(v("span","sb-pill sb-pill--genre",a.genre)),p.append(v("span","sb-pill",`${r.key} · ${r.meter}`)),p.append(v("span","sb-pill",Nn(r.duration))),u.appendChild(p);const f=v("div","sb-diff"),m=v("div","sb-diff-bars"),g=Math.ceil(r.difficulty.score/2);for(let w=1;w<=5;w++)m.appendChild(v("span",w<=g?"on":""));f.append(m,v("div","sb-diff-label",r.difficulty.label));const C=Object.values(l.medal||{});if(C.length){const w=["platinum","gold","silver","bronze"].find(x=>C.includes(x));f.appendChild(v("div",`sb-medal-dot sb-medal-dot--${w}`,"●"))}d.append(c,u,f),i.appendChild(d)}e.appendChild(i)}_renderDetail(){var U,Y,R,q;const e=this.detailPane;e.replaceChildren();const t=this._selected;if(!t){const T=v("div","sb-detail-empty");T.append(v("div","sb-detail-empty-title","Choose a song")),e.appendChild(T);return}let s,i;try{s=Yt(t,this.tuningKey),i=this._meta(t)}catch(T){e.appendChild(v("div","sb-error",`This song could not be loaded: ${T.message}`));return}const o=Is(t.id),a=v("button","sb-detail-close","←  Songs");a.addEventListener("click",()=>this.root.classList.remove("detail-open")),e.appendChild(a),e.append(v("h2","sb-detail-title",i.title)),e.append(v("div","sb-detail-sub",[i.composer,t.genre].filter(Boolean).join(" · ")));const r=v("div","sb-stats"),l=(T,W)=>{const te=v("div","sb-stat");te.append(v("div","sb-stat-v",W),v("div","sb-stat-l",T)),r.appendChild(te)};l("Difficulty",`${i.difficulty.score}/10`),l("Notes",String(i.notes)),l("Length",Nn(i.duration)),l("Tempo (bpm)",String(i.tempo)),l("Key",i.key),l("Positions",i.maxPosition>1?`1st–${i.maxPosition}${["","st","nd","rd"][i.maxPosition]||"th"}`:"1st"),e.appendChild(r),s.transpose&&e.appendChild(v("div","sb-note",`Transposed ${s.transpose>0?"up":"down"} ${Math.abs(s.transpose/12)} octave${Math.abs(s.transpose)>12?"s":""} to fit ${Oe[this.tuningKey].label}.`));const d=v("div","sb-progress"),c=v("div","sb-mastery");c.append(v("div","sb-mastery-label","Mastery"));const h=v("div","sb-mastery-bar"),u=v("div","sb-mastery-fill");u.style.width=`${Math.min(100,o.mastery||0)/1.1}%`,(o.mastery||0)>100&&u.classList.add("over"),h.appendChild(u),c.append(h,v("div","sb-mastery-val",`${o.mastery||0}%`)),d.appendChild(c);const p=v("div","sb-levels");for(const T of s.phrases){const W=T.name.replace(" (repeat)",""),te=((U=o.phraseLevels)==null?void 0:U[W])??0,fe=(Y=o.phraseMastered)==null?void 0:Y[W],we=v("div","sb-level");we.title=`${T.name}: level ${te}/${Be}${fe?" (mastered)":""}`;const P=v("div","sb-level-fill");P.style.height=`${20+te/Be*80}%`,fe&&P.classList.add("mastered"),we.appendChild(P),p.appendChild(we)}d.appendChild(p);const f=v("div","sb-best"),m=o.bestScore||{},g=["easy","medium","hard","master"].filter(T=>m[T]).map(T=>{var W;return`${T[0].toUpperCase()+T.slice(1)} ${m[T].toLocaleString()}${(W=o.medal)!=null&&W[T]?` (${o.medal[T]})`:""}`}).join(" · ");f.textContent=`Plays: ${o.plays||0} · Best accuracy: ${o.bestAccuracy||0}% · Best streak: ${o.bestStreak||0}${g?` · ${g}`:""}`,d.appendChild(f),e.appendChild(d);const C=v("div","sb-modes"),w=v("div","sb-mode");w.append(v("div","sb-mode-title","Learn a Song"));const x=v("button","sb-btn sb-btn-primary","Play");x.addEventListener("click",()=>{var T;return(T=this.onPlay)==null?void 0:T.call(this,t,s,{mode:"learn"})}),w.appendChild(x),C.appendChild(w);const F=v("div","sb-mode");F.append(v("div","sb-mode-title","Score Attack"));const b=v("div","sb-btn-row");for(const[T,W]of[["easy","Easy"],["medium","Medium"],["hard","Hard"],["master","Master"]]){const te=v("button","sb-btn",W);T==="master"&&!(((R=o.medal)==null?void 0:R.hard)==="gold"||((q=o.medal)==null?void 0:q.hard)==="platinum")&&(te.title="Tip: earn Gold on Hard first. Master hides the notes as they approach."),te.addEventListener("click",()=>{var fe;return(fe=this.onPlay)==null?void 0:fe.call(this,t,s,{mode:"score",difficulty:T})}),b.appendChild(te)}F.appendChild(b),C.appendChild(F);const D=v("div","sb-mode");D.append(v("div","sb-mode-title","Riff Repeater"));const G=v("div","sb-riff-grid"),E=s.phrases.map((T,W)=>({value:String(W),label:`${W+1}. ${T.name}`})),L=v("div","sb-dd sb-dd--small"),k=new de(L,{placeholder:"From"});k.setItems(E),k.value="0";const _=v("div","sb-dd sb-dd--small"),M=new de(_,{placeholder:"To"});M.setItems(E),M.value=String(Math.min(s.phrases.length-1,1));const S=v("div","sb-dd sb-dd--small"),y=new de(S,{placeholder:"Level"});y.setItems([{value:"dynamic",label:"Dynamic"},...Array.from({length:Be+1},(T,W)=>({value:String(W),label:W===Be?`Level ${W} (all notes)`:`Level ${W}`}))]),y.value=String(Be);const $=(T,W)=>{const te=v("label","sb-field");return te.append(v("span","sb-label",T),W),te};G.append($("From",L),$("To",_),$("Level",S));const N=v("label","sb-field sb-field--wide");N.append(v("span","sb-label","Speed"));const X=v("input");X.type="range",X.min="25",X.max="125",X.step="5",X.value="70";const ee=v("span","sb-speed-val","70%");X.addEventListener("input",()=>{ee.textContent=`${X.value}%`}),N.append(X,ee),G.appendChild(N);const V=v("label","sb-check"),re=v("input");re.type="checkbox",re.checked=!0,V.append(re,v("span",null,"Speed Trainer")),G.appendChild(V),D.appendChild(G);const ce=v("button","sb-btn sb-btn-primary","Start loop");ce.addEventListener("click",()=>{var fe;let T=Number(k.value||0),W=Number(M.value||0);W<T&&([T,W]=[W,T]);const te=y.value==="dynamic"?"dynamic":Number(y.value);(fe=this.onPlay)==null||fe.call(this,t,s,{mode:"riff",riff:{from:T,to:W,level:te,speed:Number(X.value),trainer:re.checked}})}),D.appendChild(ce),C.appendChild(D),e.appendChild(C);const ie=v("div","sb-detail-foot"),Ae=v("button","sb-link","Reset progress");if(Ae.addEventListener("click",()=>{confirm(`Reset all progress for "${i.title}"?`)&&(Ba(t.id),this.refresh())}),ie.appendChild(Ae),t.source==="user"){const T=v("button","sb-link sb-link--danger","Remove from My Songs");T.addEventListener("click",()=>{confirm(`Remove "${i.title}"?`)&&(va(t.id),this._selected=null,this.refresh())}),ie.appendChild(T)}if(t.abc){const T=v("button","sb-link","View ABC");T.addEventListener("click",()=>{const W=v("pre","sb-abc",t.abc);T.replaceWith(W)}),ie.appendChild(T)}e.appendChild(ie)}openRiff(e,t,s){var o;const i=Yt(e,this.tuningKey);(o=this.onPlay)==null||o.call(this,e,i,{mode:"riff",riff:{from:t,to:s,level:Be,speed:70,trainer:!0}})}_renderOnline(){const e=this.listPane,t=v("div","sb-online");t.append(v("div","sb-online-title","Search The Session")),t.append(v("p","sb-muted","Tens of thousands of traditional Irish, Scottish and other folk tunes, transcribed by the community at thesession.org. Search by name, or leave the box empty to browse the most popular tunes."));const s=v("div","sb-online-row"),i=v("input","sb-search");i.type="search",i.placeholder="e.g. Drowsy Maggie, Kesh, Butterfly…",i.value=this._onlineQuery||"";const o=v("div","sb-dd sb-dd--small"),a=new de(o,{placeholder:"Any type"});a.setItems([{value:"",label:"Any type"},...wa.map(h=>({value:h,label:h[0].toUpperCase()+h.slice(1)}))]),a.value=this._onlineType||"";const r=v("button","sb-btn sb-btn-primary","Search");s.append(i,o,r),t.appendChild(s);const l=v("div","sb-online-results");t.appendChild(l);const d=v("div","sb-credit");d.innerHTML='Contains information from <a href="https://thesession.org" target="_blank" rel="noopener">The Session</a>, made available under the <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">Open Database License (ODbL)</a>.',t.appendChild(d),e.appendChild(t);const c=async(h=1)=>{this._onlineQuery=i.value.trim(),this._onlineType=a.value,l.replaceChildren(v("div","sb-muted","Searching…"));try{const u=await _a(this._onlineQuery,{type:this._onlineType,page:h});l.replaceChildren(),l.appendChild(v("div","sb-count",`${u.total.toLocaleString()} tunes · page ${u.page} of ${u.pages}`));for(const f of u.tunes){const m=v("div","sb-online-item");m.append(v("div","sb-online-name",f.name),v("span","sb-pill",f.type));const g=v("button","sb-btn","Open");g.addEventListener("click",()=>this._openSessionTune(f.id,m)),m.appendChild(g),l.appendChild(m)}const p=v("div","sb-btn-row");if(u.page>1){const f=v("button","sb-btn","← Prev");f.addEventListener("click",()=>c(u.page-1)),p.appendChild(f)}if(u.page<u.pages){const f=v("button","sb-btn","Next →");f.addEventListener("click",()=>c(u.page+1)),p.appendChild(f)}l.appendChild(p)}catch(u){l.replaceChildren(v("div","sb-error",`Could not reach The Session (${u.message}). Check your internet connection.`))}};r.addEventListener("click",()=>c(1)),i.addEventListener("keydown",h=>{h.key==="Enter"&&c(1)}),this._onlineAutoRun!==!1&&(this._onlineAutoRun=!1,c(1))}async _openSessionTune(e,t){const s=v("div","sb-online-settings");s.textContent="Loading…",t.after(s);try{const i=await ka(e);s.replaceChildren(),s.appendChild(v("div","sb-muted",`${i.settings.length} setting${i.settings.length===1?"":"s"}. Each one is a different transcription:`)),i.settings.slice(0,12).forEach((a,r)=>{const l=v("div","sb-online-setting");let d="";try{const h=zs(a.abc),u=Yt({id:`session-${e}-${a.settingId}`,abc:a.abc},this.tuningKey);d=`${h.key.label} · ${u.notes.length} notes · ${u.difficulty.label}`}catch{d="unparseable"}l.append(v("span",null,`Setting ${r+1}`),v("span","sb-muted",d));const c=v("button","sb-btn sb-btn-primary","Add to My Songs");c.addEventListener("click",()=>{const h=gs({title:i.name,abc:a.abc,origin:`The Session #${i.id}`});this._selected=h,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),l.appendChild(c),s.appendChild(l)});const o=v("a","sb-link","View on thesession.org ↗");o.href=i.url,o.target="_blank",o.rel="noopener",s.appendChild(o)}catch(i){s.textContent=`Failed to load tune: ${i.message}`}}_renderImport(){const e=this.listPane,t=v("div","sb-import");t.append(v("div","sb-online-title","Import songs")),t.append(v("p","sb-muted","Bring your own music. Load a MIDI file (any song you own: rock, pop, film, games…) and pick the melody track. Or paste or load ABC notation from sites like abcnotation.com. Imported songs stay in this browser under My Songs."));const s=v("div","sb-file-row"),i=v("input");i.type="file",i.accept=".mid,.midi,.abc,.txt,audio/midi,audio/x-midi",i.id="sb-file-input";const o=v("label","sb-btn sb-btn-primary","Choose MIDI / ABC file…");o.htmlFor="sb-file-input",s.append(o,i),t.appendChild(s);const a=v("div","sb-import-out");t.appendChild(a),i.addEventListener("change",async()=>{var h;const c=(h=i.files)==null?void 0:h[0];if(c){a.replaceChildren();try{if(/\.(mid|midi)$/i.test(c.name)){const u=await c.arrayBuffer(),p=Ma(u),{tracks:f,suggested:m}=La(p);if(f.length===0)throw new Error("No melodic tracks found");a.appendChild(v("div","sb-muted","Pick the track to play (the likely melody is highlighted):"));const g=c.name.replace(/\.(mid|midi)$/i,"");for(const C of f){const w=v("div","sb-online-setting");C.index===m&&w.classList.add("suggested"),w.append(v("span",null,C.name),v("span","sb-muted",`${C.family||"Instrument"} · ${C.count} notes`));const x=v("button","sb-btn sb-btn-primary","Add");x.addEventListener("click",()=>{const F=Ta(p,C.index,`${g}${f.length>1?` (${C.name})`:""}`),b=gs({title:F.title,parsed:F,origin:"MIDI import"});this._selected=b,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),w.appendChild(x),a.appendChild(w)}}else{const u=await c.text();this._importAbcText(u,a)}}catch(u){a.appendChild(v("div","sb-error",`Import failed: ${u.message}`))}i.value=""}}),t.appendChild(v("div","sb-label sb-label--block","Paste ABC notation"));const r=v("textarea","sb-abc-input");r.placeholder=`X:1
T:My Tune
M:4/4
L:1/8
Q:1/4=100
K:D
|:DEFG A2 FA|...`,r.rows=9,t.appendChild(r);const l=v("div","sb-import-out"),d=v("button","sb-btn sb-btn-primary","Add tune(s)");d.addEventListener("click",()=>this._importAbcText(r.value,l)),t.append(d,l),e.appendChild(t)}_importAbcText(e,t){t.replaceChildren();const s=sa(e);if(s.length===0){t.appendChild(v("div","sb-error","No ABC tunes found. A tune needs at least a K: (key) line."));return}let i=0,o=null;for(const a of s)try{const r=zs(a);if(r.notes.length<2)throw new Error("no notes");o=gs({title:r.title,abc:a,origin:"ABC import"}),i++}catch(r){t.appendChild(v("div","sb-error",`Skipped a tune: ${r.message}`))}i&&(t.appendChild(v("div","sb-ok",`Added ${i} tune${i===1?"":"s"} to My Songs.`)),this._selected=o,this._view="mine",this.refresh(),this.root.classList.add("detail-open"))}findSong(e){return $n().find(t=>t.id===e)||null}updateProgress(){this._view==="library"||this._view==="mine"?this.refresh():this._renderDetail()}static parsedFor(e){return hn(e)}}const Oa=[[/^(maj7|M7)/,[0,4,7,11]],[/^(m7|min7|-7)/,[0,3,7,10]],[/^(dim|°)/,[0,3,6]],[/^(aug|\+)/,[0,4,8]],[/^(sus4|sus)/,[0,5,7]],[/^sus2/,[0,2,7]],[/^(m|min|-)/,[0,3,7]],[/^7/,[0,4,7,10]],[/^6/,[0,4,7,9]],[/^/,[0,4,7]]],za={C:0,D:2,E:4,F:5,G:7,A:9,B:11};function Ia(n){const e=(n||"").match(/^([A-G])([#b]?)(.*)$/);if(!e)return null;const t=(za[e[1]]+(e[2]==="#"?1:e[2]==="b"?-1:0)+12)%12,s=e[3];for(const[i,o]of Oa)if(i.test(s))return{root:t,intervals:o};return{root:t,intervals:[0,4,7]}}class Hs{constructor(e){this.ctx=e,this.master=e.createGain(),this.master.gain.value=.8,this.master.connect(e.destination),this.guideBus=e.createGain(),this.backingBus=e.createGain(),this.clickBus=e.createGain();for(const t of[this.guideBus,this.backingBus,this.clickBus])t.connect(this.master);this._active=new Set}setVolumes({guide:e,backing:t,click:s}){const i=this.ctx.currentTime;e!=null&&this.guideBus.gain.setTargetAtTime(e,i,.02),t!=null&&this.backingBus.gain.setTargetAtTime(t,i,.02),s!=null&&this.clickBus.gain.setTargetAtTime(s,i,.02)}_track(e,t){this._active.add(e),e.onended=()=>this._active.delete(e),e.stop(t)}note(e,t,s,i=.25){const o=this.ctx,a=$e(e),r=o.createOscillator();r.type="sawtooth",r.frequency.value=a;const l=o.createOscillator(),d=o.createGain();l.frequency.value=5.5,d.gain.setValueAtTime(0,t),d.gain.linearRampToValueAtTime(a*.006,t+Math.min(.35,s)),l.connect(d).connect(r.frequency);const c=o.createBiquadFilter();c.type="lowpass",c.frequency.value=Math.min(5e3,a*5),c.Q.value=.8;const h=o.createGain(),u=Math.max(.06,s*.95);h.gain.setValueAtTime(1e-4,t),h.gain.linearRampToValueAtTime(i,t+.04),h.gain.setTargetAtTime(i*.75,t+.05,.1),h.gain.setTargetAtTime(1e-4,t+u,.04),r.connect(c).connect(h).connect(this.guideBus),r.start(t),l.start(t),this._track(r,t+u+.3),this._track(l,t+u+.3)}chord(e,t,s){const i=Ia(e);if(!i)return;const o=this.ctx,a=Math.max(.2,s);for(const d of i.intervals){const c=55+(i.root+d-7+12)%12+0,h=o.createOscillator();h.type="triangle",h.frequency.value=$e(c);const u=o.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.linearRampToValueAtTime(.07,t+.08),u.gain.setTargetAtTime(1e-4,t+a-.05,.08),h.connect(u).connect(this.backingBus),h.start(t),this._track(h,t+a+.4)}const r=o.createOscillator();r.type="sine",r.frequency.value=$e(36+i.root);const l=o.createGain();l.gain.setValueAtTime(1e-4,t),l.gain.linearRampToValueAtTime(.35,t+.01),l.gain.setTargetAtTime(1e-4,t+.05,Math.min(.5,a/2)),r.connect(l).connect(this.backingBus),r.start(t),this._track(r,t+a+.4)}drone(e,t,s){const i=this.ctx;for(const o of[43+(e-7+12)%12,50+(e-2+12)%12]){const a=i.createOscillator();a.type="triangle",a.frequency.value=$e(o);const r=i.createGain();r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.06,t+.3),r.gain.setTargetAtTime(1e-4,t+s,.2),a.connect(r).connect(this.backingBus),a.start(t),this._track(a,t+s+1)}}click(e,t=!1,s=null){const i=this.ctx,o=i.createOscillator();o.type="square",o.frequency.value=t?1600:1100;const a=i.createGain();if(a.gain.setValueAtTime(t?.35:.2,e),a.gain.exponentialRampToValueAtTime(1e-4,e+.04),s!=null){const r=i.createGain();r.gain.value=s,o.connect(a).connect(r).connect(this.master)}else o.connect(a).connect(this.clickBus);o.start(e),this._track(o,e+.05)}stopAll(){for(const e of this._active)try{e.stop()}catch{}this._active.clear()}dispose(){this.stopAll(),this.master.disconnect()}}const Ra={C:"#5fae6a",G:"#d9894a",D:"#5b93d6",A:"#d8b04a",E:"#cf5c5c",B:"#9b7fcf","F#":"#c97aa8","C#":"#5fb0a8",F:"#c97aa8"},On=["#d9894a","#5b93d6","#d8b04a","#cf5c5c","#9b7fcf","#5fae6a"],Ge="Georgia, 'Palatino Linotype', Palatino, serif",Ds=2.6,Ka=.16,zn=.14,yt={easy:{label:"Easy",level:1,strikes:5},medium:{label:"Medium",level:3,strikes:4},hard:{label:"Hard",level:Be,strikes:3},master:{label:"Master",level:Be,strikes:3,fade:!0}};function Pa(n,e){return Ra[n==null?void 0:n.name]||On[e%On.length]}function O(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function In(n){n=Math.max(0,n);const e=Math.floor(n/60),t=Math.floor(n%60);return`${e}:${String(t).padStart(2,"0")}`}function dt(n){return n.name.replace(" (repeat)","")}class Ha{constructor(e,t){this.container=e,this.deps=t,this.onExit=null,this.onRiffRequest=null,this.settings=Rs(),this._state="idle",this._freq=null,this._freqTime=0,this._raf=null,this._particles=[],this._popups=[],this._synth=null,this._cam=0,this._build(),this._onKey=s=>this._handleKey(s),this._onVisibility=()=>{document.hidden&&this._state==="playing"&&this.pause()},document.addEventListener("visibilitychange",this._onVisibility)}get active(){return this._state==="playing"||this._state==="tuning"||this._state==="paused"}_build(){const e=O("div","sp-root");this.root=e;const t=O("div","sp-hud"),s=O("div","sp-hud-left");this.hudTitle=O("div","sp-title"),this.hudSub=O("div","sp-sub"),s.append(this.hudTitle,this.hudSub);const i=O("div","sp-hud-stats"),o=d=>{const c=O("div","sp-stat"),h=O("div","sp-stat-value","0");return c.append(h,O("div","sp-stat-label",d)),i.appendChild(c),{box:c,v:h}};this.stScore=o("Score"),this.stMult=o("Multiplier"),this.stStreak=o("Streak"),this.stAcc=o("Accuracy"),this.stStrikes=o("Strikes"),t.append(s,i),this.timeline=O("canvas","sp-timeline");const a=O("div","sp-stage");this.canvas=O("canvas","sp-canvas"),a.appendChild(this.canvas),this.stage=a,this.overlay=O("div","sp-overlay hidden"),a.appendChild(this.overlay);const r=O("div","sp-controls");this.btnPause=O("button","sp-btn sp-btn-primary","Pause"),this.btnPause.addEventListener("click",()=>this._state==="paused"?this.resume():this.pause()),this.btnRestart=O("button","sp-btn","Restart"),this.btnRestart.addEventListener("click",()=>this.restart()),this.btnExit=O("button","sp-btn sp-exit","Library"),this.btnExit.addEventListener("click",()=>this.exit());const l=O("label","sp-speed");l.append(O("span",null,"Speed")),this.speedInput=O("input"),this.speedInput.type="range",this.speedInput.min="25",this.speedInput.max="125",this.speedInput.step="5",this.speedInput.value="100",this.speedVal=O("span","sp-speed-val","100%"),this.speedInput.addEventListener("input",()=>this._setSpeed(Number(this.speedInput.value)/100)),l.append(this.speedInput,this.speedVal),r.append(this.btnPause,this.btnRestart,l,this.btnExit),e.append(t,this.timeline,a,r),this.container.appendChild(e),this._ro=new ResizeObserver(()=>this._resize()),this._ro.observe(a),this._ro.observe(this.timeline)}_resize(){const e=window.devicePixelRatio||1,t=this.stage.getBoundingClientRect();this._w=Math.max(200,t.width),this._h=Math.max(160,t.height),this.canvas.width=Math.round(this._w*e),this.canvas.height=Math.round(this._h*e),this.canvas.style.width=this._w+"px",this.canvas.style.height=this._h+"px",this._dpr=e;const s=this.timeline.getBoundingClientRect();this.timeline.width=Math.round(Math.max(100,s.width)*e),this.timeline.height=Math.round(Math.max(10,s.height)*e)}start(e,t,s){var l,d;this.song=e,this.chart=t,this.opts={mode:"learn",difficulty:"hard",...s},this.settings=Rs(),this.progress=Is(e.id),this.preset=Oe[t.tuningKey],this.beatSec=60/t.tempo,this.notes=t.notes.map((c,h)=>({...c,i:h,sec:c.start*this.beatSec,durSec:c.dur*this.beatSec})),this.phrases=t.phrases.map(c=>({...c,sec:c.start*this.beatSec,endSec:c.end*this.beatSec})),this.endSec=t.totalBeats*this.beatSec;{const c=t.meter,h=c.num%3===0&&c.num>3;this._clickSec=(h?3*(4/c.den):4/c.den)*this.beatSec;const u=c.num*(4/c.den)*this.beatSec,p=Math.round(u/this._clickSec);this._countInSec=p>=3?u:u*2}this._barStartSecs=new Set(t.bars.map(c=>Math.round(c.start*this.beatSec*1e3)));const i=this.opts.mode;let o=1;i==="riff"&&(o=(((l=this.opts.riff)==null?void 0:l.speed)??100)/100),this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this.speed=o,this.title=e.title||t.title,this.hudTitle.textContent=this.title;const a=i==="learn"?"Learn a Song":i==="score"?`Score Attack · ${yt[this.opts.difficulty].label}`:"Riff Repeater";this.hudSub.textContent=`${a} · ${t.key.label} · ${t.meter.text} · ${Math.round(t.tempo)} bpm`,this.stMult.box.style.display=i==="score"?"":"none",this.stStrikes.box.style.display=i==="score"?"":"none",this.stScore.box.style.display=i==="learn"?"none":"",document.addEventListener("keydown",this._onKey),this._resize();const r=this.deps.getCtx();(d=r==null?void 0:r.resume)==null||d.call(r),this._resetRun(),this._pausedAt=null,this._anchorSong=0,this.settings.tuningCheck&&i!=="riff"?this._showTuningCheck():this._beginPlay(),this._loop()}_resetRun(){const e=this.opts.mode;this.score=0,this.streak=0,this.bestStreak=0,this.multiplier=1,this.hits=0,this.misses=0,this.perfects=0,this.strikes=0,this.consecMiss=0,this.failed=!1,this._particles=[],this._popups=[];for(const t of this.notes)t.state="pending",t.frames=0,t.firstMatch=null,t.cents=null,t.holdFrames=0;for(const t of this.phrases)t.level=null,t.evaluated=!1,t.hits=0,t.total=0,t.faded=!1;if(e==="riff"){const t=this.opts.riff;this.rangeStart=this.phrases[t.from].sec,this.rangeEnd=this.phrases[t.to].endSec,this.loopCount=0,this.loopStats=[]}else this.rangeStart=0,this.rangeEnd=this.endSec;this._levelByKey={};for(let t=0;t<this.phrases.length;t++){const s=dt(this.phrases[t]);s in this._levelByKey||(this._levelByKey[s]=this.progress.phraseLevels[s]??0)}}_levelFor(e){const t=this.opts.mode;if(t==="score")return yt[this.opts.difficulty].level;if(t==="riff"){const s=this.opts.riff.level;return s==="dynamic"?this._levelByKey[dt(this.phrases[e])]:s}return this._levelByKey[dt(this.phrases[e])]}_isMasterFade(e){const t=this.opts.mode;return t==="score"?!!yt[this.opts.difficulty].fade:t==="learn"&&this.settings.masterMode?!!this.progress.phraseMastered[dt(this.phrases[e])]:!1}_beginPlay(){this._hideOverlay(),this._resetRun();const e=this.deps.getCtx();e&&!this._synth?this._synth=new Hs(e):e&&this._synth&&this._synth.ctx!==e&&(this._synth.dispose(),this._synth=new Hs(e)),this._applyVolumes(),this._seek(this.rangeStart-this._countInSec),this._state="playing",this.btnPause.textContent="Pause",this.btnPause.disabled=!1}_applyVolumes(){if(!this._synth)return;const e=this.settings;this._synth.setVolumes({guide:e.guide?e.guideVolume:0,backing:e.backing?e.backingVolume:0,click:e.click?e.clickVolume:0})}_now(){const e=this.deps.getCtx();return e&&e.state==="running"?e.currentTime:performance.now()/1e3}_clockIsCtx(){const e=this.deps.getCtx();return!!(e&&e.state==="running")}_seek(e){var t;this._anchorSong=e,this._anchorClock=this._now(),this._anchorIsCtx=this._clockIsCtx(),this._scheduledUntil=e,(t=this._synth)==null||t.stopAll(),this._nextBeat=Math.ceil(e/this._clickSec-1e-6)}get songSec(){if(this._state==="paused"||this._state!=="playing")return this._pausedAt??this._anchorSong??0;if(this._anchorIsCtx!==this._clockIsCtx()){const e=this._anchorSong;this._seek(e)}return this._anchorSong+(this._now()-this._anchorClock)*this.speed}_setSpeed(e){const t=this.songSec;this.speed=e,this.speedVal.textContent=`${Math.round(e*100)}%`,this._state==="playing"&&this._seek(t)}pause(){var e;this._state==="playing"&&(this._pausedAt=this.songSec,this._state="paused",(e=this._synth)==null||e.stopAll(),this.btnPause.textContent="Resume",this._showPauseMenu())}resume(){if(this._state!=="paused")return;this._hideOverlay();const e=this._pausedAt-2*this.beatSec;this._state="playing",this._pausedAt=null,this._seek(Math.max(this.rangeStart-this._countInSec,e)),this.btnPause.textContent="Pause"}restart(){this.chart&&(this._pausedAt=null,this._beginPlay())}exit(){var e;this.stop(),(e=this.onExit)==null||e.call(this)}stop(){var e;this._state="idle",(e=this._synth)==null||e.stopAll(),this._hideOverlay(),document.removeEventListener("keydown",this._onKey),this._raf&&cancelAnimationFrame(this._raf),this._raf=null}_handleKey(e){e.target&&(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")||(e.code==="Space"?(e.preventDefault(),this._state==="playing"?this.pause():this._state==="paused"&&this.resume()):e.key==="Escape"?this._state==="playing"?this.pause():this.exit():(e.key==="r"||e.key==="R")&&this.restart())}update(e){this._freq=e,this._freqTime=performance.now(),this._state==="tuning"?this._updateTuning(e):this._state==="playing"&&this._judge(e)}_evalSec(){return this.songSec-this.settings.latencyMs/1e3*this.speed}_visible(e){const s=this.phrases[e.phrase].level??this._levelFor(e.phrase);return e.minLevel<=s}_judge(e){const t=this._evalSec(),s=Ka*this.speed,i=zn*this.speed,o=this.settings.tolerance;let a=null;e&&(a=69+12*Math.log2(e/440));for(const r of this.notes){if(r.state!=="pending"||r.sec<this.rangeStart-1e-6||r.sec>=this.rangeEnd-1e-6)continue;if(r.sec-s>t)break;if(!this._visible(r))continue;const l=r.sec+Math.max(Math.min(r.durSec,.6*this.speed),.12*this.speed)+i;if(t>l){this._registerMiss(r);continue}if(a==null)continue;const d=(a-r.midi)*100;if(Math.abs(d)<=o){r.firstMatch==null&&(r.firstMatch=t),r.frames++,r.cents=r.cents==null?d:r.cents*.6+d*.4;const c=r.durSec/this.speed<.18?1:2;r.frames>=c&&this._registerHit(r);break}}for(const r of this.notes)if(r.state==="hit"&&!(r.sec+r.durSec<t)){if(r.sec-s>t)break;r.holding=a!=null&&Math.abs((a-r.midi)*100)<=o}this._evaluatePhrases(t)}_registerHit(e){e.state="hit";const t=(e.firstMatch-e.sec)/this.speed,s=Math.abs(t)<.08&&Math.abs(e.cents??0)<20;e.grade=s?"perfect":"good",this.hits++,s&&this.perfects++,this.streak++,this.consecMiss=0,this.bestStreak=Math.max(this.bestStreak,this.streak),this.multiplier=Math.min(4,1+Math.floor(this.streak/10)),this.score+=(s?150:100)*this.multiplier;const i=this.phrases[e.phrase];i.hits++,i.total++;const o=this._notePos(e,0);this._burst(o.x,o.y,this._colorOf(e.string),s?22:12);let a=s?"Perfect":t<0?"Early":"Late";!s&&Math.abs(e.cents??0)>=20&&Math.abs(t)<.08&&(a=e.cents>0?"Sharp":"Flat"),this._popup(o.x,o.y-30,a,s?"#9fd8a4":"#f0d58a"),this.streak>0&&this.streak%25===0&&this._popup(this._w/2,this._h*.3,`${this.streak} note streak!`,"#f5f0e8",1.6)}_registerMiss(e){e.state="miss",this.misses++,this.streak=0,this.multiplier=1,this.consecMiss++;const t=this.phrases[e.phrase];t.total++;const s=this._notePos(e,0);this._popup(s.x,s.y-30,"Miss","#e48a8a"),this.opts.mode==="score"&&this.consecMiss>=3&&(this.consecMiss=0,this.strikes++,this._popup(this._w/2,this._h*.35,`STRIKE ${this.strikes}`,"#e06b6b",2),this.strikes>=yt[this.opts.difficulty].strikes&&(this.failed=!0,this._finish()))}_evaluatePhrases(e){const t=this.opts.mode;for(let s=0;s<this.phrases.length;s++){const i=this.phrases[s];if(i.level==null&&i.sec-Ds*this.speed<=this.songSec&&(i.level=this._levelFor(s),i.faded=this._isMasterFade(s)),i.evaluated||e<i.endSec+zn*this.speed+.05)continue;if(i.sec<this.rangeStart-1e-6||i.endSec>this.rangeEnd+1e-6){i.evaluated=!0;continue}if(i.evaluated=!0,i.total===0)continue;const o=i.hits/i.total;if(i.acc=o,t==="learn"||t==="riff"&&this.opts.riff.level==="dynamic"){const a=dt(i),r=this._levelByKey[a];o>=.85&&r<Be?(this._levelByKey[a]=r+1,this._popup(this._w/2,this._h*.22,"LEVEL UP","#a9c8ee",1.8)):o>=.9&&r===Be?this.progress.phraseMastered[a]?i.faded&&(this.progress.phraseMasterCleared=this.progress.phraseMasterCleared||{},this.progress.phraseMasterCleared[a]=!0):(this.progress.phraseMastered[a]=!0,this._popup(this._w/2,this._h*.22,"PHRASE MASTERED","#c9b6ec",2)):o<.4&&r>0&&(this._levelByKey[a]=r-1,this._popup(this._w/2,this._h*.22,"Level down","#e8b98a",1.4))}}}_schedule(){var l;if(!this._synth||!this._clockIsCtx()||this._state!=="playing")return;const e=.3*this.speed,t=this._scheduledUntil,s=this.songSec+e;if(s<=t)return;const i=d=>this._anchorClock+(d-this._anchorSong)/this.speed,o=this._now(),a=this._clickSec;for(;this._nextBeat*a<s;){const d=this._nextBeat*a;if(d>=t-1e-6&&d<=this.rangeEnd+1e-6){const c=d<this.rangeStart-1e-6;if(this.settings.click||c){const h=c?!1:this._barStartSecs.has(Math.round(d*1e3)),u=i(d);u>=o-.01&&this._synth.click(u,h,c&&!this.settings.click?this.settings.clickVolume:null)}}this._nextBeat++}for(const d of this.notes){if(d.sec<t||d.sec>=s||d.sec<this.rangeStart-1e-6||d.sec>=this.rangeEnd-1e-6||!this._visible(d))continue;const c=i(d.sec);c>=o-.01&&this._synth.note(d.midi,c,d.durSec/this.speed)}const r=this.chart.chords;if(r.length>0)for(let d=0;d<r.length;d++){const c=r[d],h=c.start*this.beatSec;if(h<t||h>=s||h<this.rangeStart-1e-6||h>=this.rangeEnd-1e-6)continue;const u=(((l=r[d+1])==null?void 0:l.start)??this.chart.totalBeats)*this.beatSec,p=i(h);p>=o-.01&&this._synth.chord(c.symbol,p,Math.min(u,this.rangeEnd)/this.speed-h/this.speed)}else for(const d of this.chart.bars){const c=d.start*this.beatSec;if(c<t||c>=s||c<this.rangeStart-1e-6||c>=this.rangeEnd-1e-6)continue;const h=i(c);h>=o-.01&&this._synth.drone(this.chart.key.tonicPc,h,d.dur*this.beatSec/this.speed)}this._scheduledUntil=s}_loop(){this._raf&&cancelAnimationFrame(this._raf);const e=()=>{this._raf=requestAnimationFrame(e),this._state==="playing"&&(performance.now()-this._freqTime>100&&this._judge(null),this._schedule(),this._checkEnd()),this._render(),this._renderTimeline(),this._updateHud()};e()}_checkEnd(){const e=this.songSec;if(this.opts.mode==="riff"){e>=this.rangeEnd+.4*this.speed&&this._riffLoop();return}e>=this.endSec+1.2*this.speed&&this._finish()}_riffLoop(){const e=this.opts.riff;let t=0,s=0;for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state==="hit"&&s++,(o.state==="hit"||o.state==="miss")&&t++);const i=t?s/t:0;if(this.loopCount++,this.loopStats.push({acc:i,speed:this.speed}),e.trainer&&i>=.9&&this.speed<1){const o=Math.min(1,Math.round((this.speed+.05)*100)/100);this.speed=o,this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this._popup(this._w/2,this._h*.25,`Speed up → ${Math.round(o*100)}%`,"#a9c8ee",1.8)}this._popup(this._w/2,this._h*.4,`Loop ${this.loopCount}: ${Math.round(i*100)}%`,"#f5f0e8",1.6);for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state="pending",o.frames=0,o.firstMatch=null,o.cents=null);for(const o of this.phrases)o.evaluated=!1,o.hits=0,o.total=0,o.level=null;this._saveDynamicLevels(),this._seek(this.rangeStart-2*this.beatSec)}_saveDynamicLevels(){(this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic")&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery(),Tn(this.song.id,this.progress))}_recomputeMastery(){var s;const e=Object.keys(this._levelByKey);if(e.length===0)return;let t=0;for(const i of e){let a=(this._levelByKey[i]??0)/Be*100;this.progress.phraseMastered[i]&&(a=100),(s=this.progress.phraseMasterCleared)!=null&&s[i]&&(a=110),t+=a}this.progress.mastery=Math.round(t/e.length)}_finish(){var a;if(this._state==="results")return;this._pausedAt=this.songSec,this._state="results",this.btnPause.disabled=!0,(a=this._synth)==null||a.stopAll();const e=this.hits+this.misses,t=e?this.hits/e:0,s=this.progress;s.plays=(s.plays||0)+1,s.lastPlayed=Date.now(),s.bestAccuracy=Math.max(s.bestAccuracy||0,Math.round(t*100)),s.bestStreak=Math.max(s.bestStreak||0,this.bestStreak);let i=null,o=!1;if(this.opts.mode==="score"){const r=this.opts.difficulty;this.failed||(i=t>=.98?"platinum":t>=.9?"gold":t>=.75?"silver":t>=.5?"bronze":null),(s.bestScore[r]||0)<this.score&&(s.bestScore[r]=this.score,o=!0);const l={bronze:1,silver:2,gold:3,platinum:4};i&&l[i]>(l[s.medal[r]]||0)&&(s.medal[r]=i)}this.opts.mode==="learn"&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery()),Tn(this.song.id,s),this._showResults({acc:t,medal:i,newBest:o})}_colorOf(e){var t;return Pa((t=this.preset)==null?void 0:t.strings[e],e)}_geometry(){const e=this._w,t=this._h,s=this.preset?this.preset.strings.length:4,i=t<360,o=t*(i?.56:.6),a=t*.86,r=(a-o)/Math.max(1,s-1||1),l=a+r*.55,d={x:e/2,y:t*.04},c=e<520?7:9,h=Math.max(26,e*.08),u=(e-h-Math.max(12,e*.08))/c,p=(1/.1-1)/(Ds*this.speed);return{W:e,H:t,nStr:s,nearTop:o,nearBottom:a,rowH:r,floorY:l,vp:d,span:c,left:h,colW:u,k:p}}_project(e,t,s,i){const o=1/(1+Math.max(-.4/i.k,s)*i.k);return{x:i.vp.x+(e-i.vp.x)*o,y:i.vp.y+(t-i.vp.y)*o,f:o}}_rowY(e,t){return t.nearTop+e*t.rowH}_colX(e,t){return t.left+(e-this._cam+.5)*t.colW}_notePos(e,t){const s=this._geometry();return this._project(this._colX(e.offset,s),this._rowY(e.string,s),t,s)}_render(){const e=this.canvas.getContext("2d");if(!e||!this._w)return;const t=this._dpr||1;e.setTransform(t,0,0,t,0,0);const s=this._geometry(),{W:i,H:o}=s,a=e.createLinearGradient(0,0,0,o);if(a.addColorStop(0,"#111a2e"),a.addColorStop(.6,"#1a2744"),a.addColorStop(1,"#1e3a6e"),e.fillStyle=a,e.fillRect(0,0,i,o),!this.chart)return;const r=this.songSec,l=this._state==="playing"?this._evalSec():r,d=Ds*this.speed;let c=1/0,h=-1/0,u=null;for(const y of this.notes)if(!(y.sec+y.durSec<r-.2)){if(y.sec>r+d*.8)break;this._visible(y)&&(u===null&&y.offset>0&&(u=y.base),y.offset>0&&(c=Math.min(c,y.offset),h=Math.max(h,y.offset)))}let p=this._cam;c!==1/0&&(c-1<this._cam&&(p=Math.max(0,c-1)),h+1>this._cam+s.span&&(p=Math.max(0,h+1-s.span)),h<=s.span-1&&(p=0)),this._cam+=(p-this._cam)*.08,this._anchorBase=u??this._anchorBase??0;const f=y=>y-r,m=Math.floor(this._cam),g=Math.ceil(this._cam+s.span),C=this._project(this._colX(m-.5,s),s.floorY,0,s),w=this._project(this._colX(g+.5,s),s.floorY,0,s),x=this._project(this._colX(m-.5,s),s.floorY,d,s),F=this._project(this._colX(g+.5,s),s.floorY,d,s),b=e.createLinearGradient(0,x.y,0,C.y);b.addColorStop(0,"rgba(236,229,216,0)"),b.addColorStop(1,"rgba(236,229,216,0.07)"),e.fillStyle=b,e.beginPath(),e.moveTo(C.x,C.y),e.lineTo(w.x,w.y),e.lineTo(F.x,F.y),e.lineTo(x.x,x.y),e.closePath(),e.fill();const D=this._anchorBase;{const y=this._project(this._colX(D+.5,s),s.floorY,0,s),$=this._project(this._colX(D+8.5,s),s.floorY,0,s),N=this._project(this._colX(D+8.5,s),s.floorY,d*.6,s),X=this._project(this._colX(D+.5,s),s.floorY,d*.6,s),ee=e.createLinearGradient(0,X.y,0,y.y);ee.addColorStop(0,"rgba(196,154,42,0)"),ee.addColorStop(1,"rgba(196,154,42,0.14)"),e.fillStyle=ee,e.beginPath(),e.moveTo(y.x,y.y),e.lineTo($.x,$.y),e.lineTo(N.x,N.y),e.lineTo(X.x,X.y),e.closePath(),e.fill()}for(let y=m;y<=g+1;y++){const $=this._project(this._colX(y-.5,s),s.floorY,0,s),N=this._project(this._colX(y-.5,s),s.floorY,d,s),X=y-D===2||y-D===4||y-D===5||y-D===7;e.strokeStyle=X?"rgba(236,229,216,0.25)":"rgba(236,229,216,0.1)",e.lineWidth=1,e.beginPath(),e.moveTo($.x,$.y),e.lineTo(N.x,N.y),e.stroke()}const G=Math.floor(r/this.beatSec),E=Math.ceil((r+d)/this.beatSec),L=this.chart.bars,k=new Set(L.map(y=>Math.round(y.start*1e3)));for(let y=G;y<=E;y++){const $=y*this.beatSec,N=f($);if(N<-.05||N>d)continue;const X=k.has(Math.round(y*1e3)),ee=this._project(this._colX(m-.5,s),s.floorY,N,s),V=this._project(this._colX(g+.5,s),s.floorY,N,s);e.strokeStyle=X?"rgba(236,229,216,0.38)":"rgba(236,229,216,0.12)",e.lineWidth=X?2*ee.f+.5:1,e.beginPath(),e.moveTo(ee.x,ee.y),e.lineTo(V.x,V.y),e.stroke()}e.textAlign="left";for(const y of this.phrases){const $=f(y.sec);if($<0||$>d)continue;const N=this._project(this._colX(g+.6,s),s.floorY,$,s);e.fillStyle="rgba(236,229,216,0.65)",e.font=`600 ${Math.max(9,14*N.f)}px ${Ge}`,e.fillText(y.name,Math.min(i-60,N.x+4),N.y-4)}const _=s.nStr;for(let y=0;y<_;y++){const $=this._rowY(y,s),N=this._project(this._colX(m-.5,s),$,0,s),X=this._project(this._colX(g+.5,s),$,0,s);e.strokeStyle=this._colorOf(y),e.globalAlpha=.85,e.lineWidth=2.5+(_-y)*.5,e.beginPath(),e.moveTo(N.x,$),e.lineTo(X.x,$),e.stroke(),e.globalAlpha=1,e.fillStyle=this._colorOf(y),e.font=`700 13px ${Ge}`,e.textAlign="left",e.fillText(this.preset.strings[y].name,6,$+4)}e.textAlign="center",e.font=`600 11px ${Ge}`;for(let y=Math.max(0,m);y<=g;y++){const $=this._colX(y,s),N=y-D;e.fillStyle=N>=1&&N<=8?"rgba(232,206,140,0.9)":"rgba(236,229,216,0.4)",e.fillText(String(y),$,s.floorY+14)}e.fillStyle="rgba(232,206,140,0.9)",e.font=`600 11px ${Ge}`,e.textAlign="left",e.fillText(`${da(this._positionOfBase(D))} position`,10,38);const M=[];for(const y of this.notes)if(!(y.sec+y.durSec<r-.4*this.speed)){if(y.sec>r+d)break;y.sec<this.rangeStart-1e-6||y.sec>=this.rangeEnd-1e-6||this._visible(y)&&M.push(y)}for(let y=M.length-1;y>=0;y--)this._drawNote(e,M[y],r,s,d);if(this._drawPitchCursor(e,s,l),this._drawFx(e),this._state==="playing"&&r<this.rangeStart){const y=Math.ceil((this.rangeStart-r)/this._clickSec-1e-6);y>0&&(e.fillStyle="rgba(245,240,232,0.92)",e.font=`700 ${Math.min(96,o*.22)}px ${Ge}`,e.textAlign="center",e.fillText(String(y),i/2,o*.4))}const S=this.phrases.find(y=>r>=y.sec&&r<y.endSec);if(e.textAlign="left",e.fillStyle="rgba(236,229,216,0.85)",e.font=`600 13px ${Ge}`,S){const y=S.level??this._levelFor(this.phrases.indexOf(S)),$=this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic"?` · Level ${y}/${Be}`:"";e.fillText(`${S.name}${$}${S.faded?" · MASTER MODE":""}`,10,20)}e.textAlign="right",e.fillText(`${In(Math.max(0,r)/this.speed)} / ${In(this.endSec/this.speed)}`,i-10,20)}_positionOfBase(e){const t=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];return t[Math.max(0,Math.min(t.length-1,Math.round(e)))]}_drawNote(e,t,s,i,o){const a=t.sec-s,r=t.sec+t.durSec-s,l=this._colorOf(t.string),d=this._rowY(t.string,i),c=t.offset===0,h=Math.floor(this._cam),u=Math.ceil(this._cam+i.span);let p=1;if(this.phrases[t.phrase].faded&&(p=Math.max(0,Math.min(1,(a/o-.35)/.25))),t.state==="miss"&&(p*=.35),p<=.01&&t.state!=="hit")return;if(e.save(),e.globalAlpha=p,t.durSec>.3*this.beatSec*2||t.durSec/this.speed>.35){const b=Math.max(0,a),D=Math.min(o,r);if(D>b){const G=c?null:this._colX(t.offset,i),E=c?null:i.colW*.22,L=c?null:this._project(G-E,d,b,i),k=c?null:this._project(G+E,d,b,i),_=c?null:this._project(G+E,d,D,i),M=c?null:this._project(G-E,d,D,i);if(e.fillStyle=l,e.globalAlpha=p*(t.state==="hit"?t.holding?.85:.45:.4),!c)e.beginPath(),e.moveTo(L.x,L.y),e.lineTo(k.x,k.y),e.lineTo(_.x,_.y),e.lineTo(M.x,M.y),e.closePath(),e.fill();else{const S=this._project(this._colX(h,i),d,b,i),y=this._project(this._colX(u,i),d,b,i),$=this._project(this._colX(h,i),d,D,i),N=this._project(this._colX(u,i),d,D,i);e.globalAlpha=p*.18,e.beginPath(),e.moveTo(S.x,S.y),e.lineTo(y.x,y.y),e.lineTo(N.x,N.y),e.lineTo($.x,$.y),e.closePath(),e.fill()}e.globalAlpha=p}}if(t.state==="hit"){e.restore();return}a<-.02&&t.state;const m=Math.max(0,a);if(c){const b=this._project(this._colX(h+.1,i),d,m,i),D=this._project(this._colX(u-.1,i),d,m,i),G=i.rowH*.32*b.f+3;if(e.fillStyle=l,e.globalAlpha=p*.85,this._roundRect(e,b.x,b.y-G/2,D.x-b.x,G,G/2),e.fill(),e.globalAlpha=p,e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,18*b.f)}px ${Ge}`,e.textAlign="center",e.fillText("0",(b.x+D.x)/2,b.y+6*b.f),this.settings.showNoteNames&&b.f>.35){const E=ts(t.midi);e.fillStyle="rgba(255,255,255,0.85)",e.font=`600 ${Math.max(8,12*b.f)}px ${Ge}`,e.fillText(`${E.name}${E.octave}`,(b.x+D.x)/2+40*b.f,b.y-G)}e.restore();return}const g=this._project(this._colX(t.offset,i),d,m,i),C=this._project(this._colX(t.offset,i),i.floorY,m,i),w=i.colW*.78*g.f,x=Math.min(i.rowH*.8,i.colW*.6)*g.f+4;e.strokeStyle=l,e.globalAlpha=p*.35,e.lineWidth=Math.max(1,3*g.f),e.beginPath(),e.moveTo(g.x,g.y),e.lineTo(C.x,C.y),e.stroke(),e.fillStyle=l,e.globalAlpha=p*.25,e.beginPath(),e.ellipse(C.x,C.y,w*.45,3*g.f+1,0,0,Math.PI*2),e.fill(),e.globalAlpha=p;const F=e.createLinearGradient(0,g.y-x/2,0,g.y+x/2);if(F.addColorStop(0,"#f5f0e8"),F.addColorStop(.25,l),F.addColorStop(1,l),e.fillStyle=F,this._roundRect(e,g.x-w/2,g.y-x/2,w,x,Math.min(8,x/3)),e.fill(),e.strokeStyle=t.state==="miss"?"#e06b6b":"rgba(245,240,232,0.9)",e.lineWidth=Math.max(1,2*g.f),e.stroke(),e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,x*.62)}px ${Ge}`,e.textAlign="center",e.fillText(String(t.finger),g.x,g.y+x*.22),this.settings.showNoteNames&&g.f>.3){const b=ts(t.midi);e.fillStyle="rgba(255,255,255,0.9)",e.font=`600 ${Math.max(8,12*g.f)}px ${Ge}`,e.fillText(`${b.name}${b.octave}`,g.x,g.y-x/2-4*g.f)}e.restore()}_drawPitchCursor(e,t,s){if(!(this._freq&&performance.now()-this._freqTime<150))return;const o=69+12*Math.log2(this._freq/440);let a=null;for(const p of this.notes)if(!(p.state!=="pending"||!this._visible(p))&&!(p.sec+p.durSec<s-.2)){a=p;break}let r;if(a&&Math.abs(a.sec-s)<1.2*this.speed)r=a.string;else{r=0;const p=this.chart.openMidis;for(let f=p.length-1;f>=0;f--)if(o>=p[f]-.5){r=f;break}}const l=o-this.chart.openMidis[r];if(l<-1||l>20)return;const d=this._colX(l,t),c=this._rowY(r,t);let h="#c9d3e6",u="";if(a&&a.string===r){const p=(o-a.midi)*100;Math.abs(p)<=this.settings.tolerance?h="#8fd19a":h="#e8b25f",Math.abs(p)<150&&(u=`${p>0?"+":""}${Math.round(p)}¢`)}e.save(),e.shadowColor=h,e.shadowBlur=16,e.strokeStyle=h,e.lineWidth=3,e.beginPath(),e.arc(d,c,11,0,Math.PI*2),e.stroke(),e.restore(),u&&(e.fillStyle=h,e.font=`700 11px ${Ge}`,e.textAlign="center",e.fillText(u,d,c+26))}_roundRect(e,t,s,i,o,a){e.beginPath(),e.moveTo(t+a,s),e.arcTo(t+i,s,t+i,s+o,a),e.arcTo(t+i,s+o,t,s+o,a),e.arcTo(t,s+o,t,s,a),e.arcTo(t,s,t+i,s,a),e.closePath()}_burst(e,t,s,i){for(let o=0;o<i;o++){const a=Math.random()*Math.PI*2,r=1.5+Math.random()*4;this._particles.push({x:e,y:t,vx:Math.cos(a)*r,vy:Math.sin(a)*r-2,life:1,color:s})}}_popup(e,t,s,i,o=1){this._popups.push({x:e,y:t,text:s,color:i,life:1,scale:o})}_drawFx(e){for(const t of this._particles)t.x+=t.vx,t.y+=t.vy,t.vy+=.15,t.life-=.03,e.globalAlpha=Math.max(0,t.life),e.fillStyle=t.color,e.fillRect(t.x-2,t.y-2,4,4);this._particles=this._particles.filter(t=>t.life>0),e.textAlign="center";for(const t of this._popups)t.y-=.6,t.life-=.018,e.globalAlpha=Math.max(0,Math.min(1,t.life*1.5)),e.fillStyle=t.color,e.font=`800 ${Math.round(15*t.scale)}px ${Ge}`,e.fillText(t.text,t.x,t.y);this._popups=this._popups.filter(t=>t.life>0).slice(-14),e.globalAlpha=1}_renderTimeline(){const e=this.timeline,t=e.getContext("2d");if(!t||!this.chart)return;const s=this._dpr||1,i=e.width/s,o=e.height/s;t.setTransform(s,0,0,s,0,0),t.clearRect(0,0,i,o),t.fillStyle="#e2dace",t.fillRect(0,0,i,o);const a=this.endSec||1;for(let l=0;l<this.phrases.length;l++){const d=this.phrases[l],c=d.sec/a*i,h=d.endSec/a*i,u=d.level??this._levelFor(l),p=dt(d),f=this.opts.mode==="learn"&&this.progress.phraseMastered[p],m=d.sec>=this.rangeStart-1e-6&&d.endSec<=this.rangeEnd+1e-6,g=.25+.75*(u/Be);t.fillStyle=m?f?"#6b4c9a":d.evaluated&&d.acc!=null?d.acc>=.85?"#228b22":d.acc>=.5?"#c49a2a":"#b83a3a":"#5a6a88":"rgba(90,106,136,0.25)",t.fillRect(c+1,o-o*g,Math.max(1,h-c-2),o*g)}const r=Math.max(0,this.songSec)/a*i;t.fillStyle="#1a2744",t.fillRect(r-1,0,2,o)}_updateHud(){if(!this.chart||this._state==="idle")return;const e=(this.hits||0)+(this.misses||0);this.stScore.v.textContent=(this.score||0).toLocaleString(),this.stMult.v.textContent=`×${this.multiplier||1}`,this.stStreak.v.textContent=String(this.streak||0),this.stAcc.v.textContent=e?`${Math.round(this.hits/e*100)}%`:"—";const t=this.opts.mode==="score"?yt[this.opts.difficulty].strikes:0;this.stStrikes.v.textContent=t?`${"✕".repeat(this.strikes||0)}${"·".repeat(Math.max(0,t-(this.strikes||0)))}`:""}_hideOverlay(){this.overlay.classList.add("hidden"),this.overlay.replaceChildren()}_showOverlay(...e){this.overlay.replaceChildren(...e),this.overlay.classList.remove("hidden")}_showTuningCheck(){this._state="tuning";const e=O("div","sp-card");e.append(O("h3",null,"Tune Up")),e.append(O("p","sp-muted",`Play each open string. This song is arranged for ${this.preset.label}.`));const t=O("div","sp-tune-list");this._tuneRows=this.preset.strings.map((a,r)=>{const l=O("div","sp-tune-row"),d=O("span","sp-tune-name",`${a.name}${a.octave}`);d.style.color=this._colorOf(r);const c=O("div","sp-tune-meter"),h=O("div","sp-tune-needle");c.appendChild(h);const u=O("span","sp-tune-val","—");return l.append(d,c,u),t.appendChild(l),{row:l,needle:h,val:u,freq:a.frequency,okFrames:0,done:!1}}),e.appendChild(t);const s=O("div","sp-card-btns"),i=O("button","sp-btn sp-btn-primary","Start song");i.addEventListener("click",()=>this._beginPlay());const o=O("button","sp-btn","Always skip tuning");o.addEventListener("click",()=>{this.settings.tuningCheck=!1,fs(this.settings),this._beginPlay()}),s.append(i,o),e.appendChild(s),this._showOverlay(e)}_updateTuning(e){if(this._tuneRows){for(const t of this._tuneRows){if(!e)continue;const s=1200*Math.log2(e/t.freq);if(Math.abs(s)>80)continue;const i=Math.max(-50,Math.min(50,s));t.needle.style.left=`${50+i}%`,t.val.textContent=`${s>0?"+":""}${Math.round(s)}¢`,Math.abs(s)<8?t.okFrames++:t.okFrames=Math.max(0,t.okFrames-1),t.okFrames>12&&!t.done&&(t.done=!0,t.row.classList.add("ok"),t.val.textContent="✓ in tune")}this._tuneRows.every(t=>t.done)&&(this._tuneRows=null,setTimeout(()=>{this._state==="tuning"&&this._beginPlay()},600))}}_showPauseMenu(){const e=O("div","sp-card");e.append(O("h3",null,"Paused"));const t=O("div","sp-card-btns sp-card-btns--col"),s=O("button","sp-btn sp-btn-primary","Resume");s.addEventListener("click",()=>this.resume());const i=O("button","sp-btn","Restart");i.addEventListener("click",()=>this.restart());const o=O("button","sp-btn","Riff Repeater this phrase");o.addEventListener("click",()=>{var m;const p=this._pausedAt??0;let f=this.phrases.findIndex(g=>p>=g.sec&&p<g.endSec);f<0&&(f=0),this.stop(),(m=this.onRiffRequest)==null||m.call(this,this.song,f,f)});const a=O("button","sp-btn","Back to library");a.addEventListener("click",()=>this.exit()),t.append(s,i,o,a),e.appendChild(t);const r=O("label","sp-setting");r.append(O("span",null,"Latency offset"));const l=O("input");l.type="range",l.min="0",l.max="300",l.step="10",l.value=String(this.settings.latencyMs);const d=O("span",null,`${this.settings.latencyMs} ms`);l.addEventListener("input",()=>{this.settings.latencyMs=Number(l.value),d.textContent=`${l.value} ms`,fs(this.settings)}),r.append(l,d);const c=O("label","sp-setting");c.append(O("span",null,"Pitch tolerance"));const h=O("input");h.type="range",h.min="10",h.max="60",h.step="5",h.value=String(this.settings.tolerance);const u=O("span",null,`±${this.settings.tolerance}¢`);h.addEventListener("input",()=>{this.settings.tolerance=Number(h.value),u.textContent=`±${h.value}¢`,fs(this.settings)}),c.append(h,u),e.append(r,c),this._showOverlay(e)}_showResults({acc:e,medal:t,newBest:s}){const i=O("div","sp-card sp-results"),o=this.failed?"Song Failed":"Song Complete";i.append(O("h3",null,o)),i.append(O("div","sp-muted",this.title));const a=O("div","sp-res-grid"),r=(p,f)=>{const m=O("div","sp-res-item");m.append(O("div","sp-res-value",f),O("div","sp-res-label",p)),a.appendChild(m)};if(r("Accuracy",`${Math.round(e*100)}%`),r("Notes hit",`${this.hits}/${this.hits+this.misses}`),r("Best streak",String(this.bestStreak)),r("Perfect",String(this.perfects)),this.opts.mode==="score"&&r("Score",this.score.toLocaleString()),this.opts.mode==="learn"&&r("Mastery",`${this.progress.mastery}%`),i.appendChild(a),t){const p=O("div",`sp-medal sp-medal--${t}`,`${t.toUpperCase()} MEDAL`);i.appendChild(p)}s&&i.appendChild(O("div","sp-newbest","New high score!"));const l=O("div","sp-res-phrases");let d=null;this.phrases.forEach((p,f)=>{if(p.total===0)return;const m=p.hits/p.total;(!d||m<d.a)&&(d={i:f,a:m});const g=O("div","sp-res-phrase");g.title=`${p.name}: ${Math.round(m*100)}%`;const C=O("div","sp-res-phrase-fill");C.style.height=`${Math.max(6,m*100)}%`,C.style.background=m>=.85?"var(--green)":m>=.5?"var(--yellow)":"var(--red)",g.appendChild(C),l.appendChild(g)}),i.appendChild(l);const c=O("div","sp-card-btns"),h=O("button","sp-btn sp-btn-primary","Play again");if(h.addEventListener("click",()=>this.restart()),c.appendChild(h),d&&d.a<.9){const p=O("button","sp-btn",`Practice "${this.phrases[d.i].name}"`);p.addEventListener("click",()=>{var f;this.stop(),(f=this.onRiffRequest)==null||f.call(this,this.song,d.i,d.i)}),c.appendChild(p)}const u=O("button","sp-btn","Library");u.addEventListener("click",()=>this.exit()),c.appendChild(u),i.appendChild(c),this._showOverlay(i)}static noteFreq(e){return $e(e)}}const ja={C:0,D:2,E:4,F:5,G:7,A:9,B:11},Qa=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"],Xa=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"],nt=[{name:"G",midi:55},{name:"D",midi:62},{name:"A",midi:69},{name:"E",midi:76}],qa={G:0,D:1,A:2,E:3};function at(n){const e=/^([A-Ga-g])([#b♯♭]?)(-?\d)$/.exec(n);if(!e)throw new Error(`Bad note "${n}"`);const t=e[2]==="#"||e[2]==="♯"?1:e[2]==="b"||e[2]==="♭"?-1:0;return(Number(e[3])+1)*12+ja[e[1].toUpperCase()]+t}function Va(n,e=!1){return`${(e?Xa:Qa)[(n%12+12)%12]}${Math.floor(n/12)-1}`}function Rn(n,e=1){const t=[];for(const s of n.trim().split(/\s+/)){if(!s||s==="|")continue;let i=s,o=e,a=null;const r=i.indexOf(":");r>=0&&(o=Number(i.slice(r+1)),i=i.slice(0,r));let l=null;const d=i.indexOf("^");d>=0&&(l=Number(i.slice(d+1)),i=i.slice(0,d));const c=i.indexOf("@");if(c>=0&&(a=qa[i.slice(c+1).toUpperCase()],i=i.slice(0,c)),i==="r"){t.push({midi:null,midis:[],beats:o,string:null,pos:null,flat:!1,rest:!0});continue}const h=i.split("+"),u=h.map(at);t.push({midi:u[0],midis:u,beats:o,string:a,pos:l,flat:h.some(p=>/b|♭/.test(p.slice(1))),rest:!1})}return t}const Kn=19,Pn=[1,1,1,2,2,3,3,4,5,5,6,6,7,8,8,9,9,10,10,11];function Wa(n){return n===-1||n===0?1:n===1||n===2?2:n===3||n===4?3:n===5||n===6?4:null}function Es(n){return Pn[Math.max(0,Math.min(Pn.length-1,n))]}function Hn(n,e={}){const t=e.minPos??1,s=e.maxPos??11,i=n.filter(d=>!d.rest);if(i.length===0)return n;const o=i.map(d=>{const c=[],h=d.midis.length>1?Math.min(...d.midis):d.midi;for(let u=0;u<4;u++){if(d.string!=null&&d.string!==u)continue;const p=h-nt[u].midi;if(!(p<0)){if(p===0&&!e.noOpen){for(let f=1;f<=Kn;f++){const m=Es(f);m<t||m>s||d.pos!=null&&m!==d.pos||c.push({s:u,h:f,finger:0,cost:f>=5?.8:0,open:!0})}continue}for(let f=1;f<=Kn;f++){const m=Es(f);if(d.pos!=null?m!==d.pos:m<t||m>s)continue;const g=Wa(p-f);if(g==null)continue;let C=.04*f+(m>1?.6:0);const w=p-f;w===6&&(C+=1.2),w===5&&f<=2&&u<3&&(C+=.8),w===-1&&(C+=.25),f===1&&(C+=.2),(f===6||f===9||f===11)&&(C+=.3),c.push({s:u,h:f,finger:g,cost:C,open:!1})}}}return c.length===0&&c.push({s:3,h:2,finger:4,cost:99,open:!1}),c}),a=o.map(d=>d.map(()=>({cost:1/0,prev:-1})));o[0].forEach((d,c)=>{a[0][c].cost=d.cost});for(let d=1;d<o.length;d++)for(let c=0;c<o[d].length;c++){const h=o[d][c];for(let u=0;u<o[d-1].length;u++){const p=a[d-1][u].cost;if(p===1/0)continue;const f=o[d-1][u];let m=Math.abs(h.s-f.s)*.3;if(h.h!==f.h){if(h.open)continue;m+=2+.08*Math.abs(h.h-f.h),h.s!==f.s&&(m+=1)}const g=p+h.cost+m;g<a[d][c].cost&&(a[d][c]={cost:g,prev:u})}}const r=o.length-1;let l=0;for(let d=1;d<a[r].length;d++)a[r][d].cost<a[r][l].cost&&(l=d);for(let d=r;d>=0;d--){const c=o[d][l],h=i[d];h.string=c.s,h.finger=c.finger,h.position=c.open?null:Es(c.h),h.offset=(h.midis.length>1?Math.min(...h.midis):h.midi)-nt[c.s].midi,l=a[d][l].prev}return n}const Ua=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Ya=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"],ns={major:[2,2,1,2,2,2,1],minor:[2,1,2,2,1,2,2],harmonic:[2,1,2,2,1,3,1],melodic:[2,1,2,2,2,2,1]},Ja={major:[4,3,5],minor:[3,4,5],dom7:[4,3,3,2],dim7:[3,3,3,3]};function Rt(n,e=!1,t=null){const s=`${(e?Ya:Ua)[n%12]}${Math.floor(n/12)-1}`;return t==null?s:`${s}:${t}`}function Nt(n,e,t){const s=[n];let i=n;for(let o=0;o<t;o++)i+=e[o%e.length],s.push(i);return s}function j(n,e="major",t=1,{flat:s=!1,beats:i=null,up:o=!0,down:a=!0}={}){const r=at(n),l=7*t,d=Nt(r,ns[e],l);let c=d.slice().reverse();if(e==="melodic"){const u=d[d.length-1];c=Nt(u,ns.minor.slice().reverse().map(p=>-p),l)}return[...o?d:[],...a?c.slice(o?1:0):[]].map(u=>Rt(u,s,i)).join(" ")}function ge(n,e="major",t=1,{flat:s=!1,beats:i=null}={}){const o=at(n),a=Ja[e],r=Nt(o,a,a.length*t);return[...r,...r.slice(0,-1).reverse()].map(d=>Rt(d,s,i)).join(" ")}function Jt(n,e="major",t=1,{flat:s=!1,beats:i=null}={}){const o=at(n),a=7*t,r=Nt(o,ns[e],a+2),l=[];for(let c=0;c<a-1;c++)l.push(r[c],r[c+2]);l.push(r[a]);const d=[];for(let c=a;c>=2;c--)d.push(r[c],r[c-2]);return[...l,...d.slice(1)].map(c=>Rt(c,s,i)).join(" ")}function jn(n,e="major",{flat:t=!1,beats:s=null}={}){const i=at(n),o=Nt(i,ns[e],7),a=[];for(const r of o)a.push(r,r+12);return a.map(r=>Rt(r,t,s)).join(" ")}function is(n,e,{beats:t=null}={}){const s=at(n),i=at(e),o=[];for(let r=s;r<=i;r++)o.push(r);return[...o,...o.slice(0,-1).reverse()].map(r=>Rt(r,!1,t)).join(" ")}function pe(n,e){return Array.from({length:e},()=>n).join(" ")}function os(n,e,t=null){return n.trim().split(/\s+/).map(s=>{const i=t==null?s:`${s.split(":")[0]}:${t}`;return pe(i,e)}).join(" ")}const A=(n,e,t={})=>({title:n,notes:e,reps:4,bpm:60,mode:"hold",...t}),Pi={id:"beginner",title:"Beginner",subtitle:"Open strings, first fingers and first songs",tolerance:40,lessons:[{id:"b-hello",title:"Hello, Violin!",summary:"Meet your violin and bow, learn the names of the four strings, and make your very first sounds.",tips:["Stand or sit tall. The violin rests on your left shoulder, held by your jaw, not squeezed.",'String names from low to high: G – D – A – E. Remember them with "Good Dogs Always Eat".','Make a soft "bunny" bow hold: thumb bent under the stick, fingers draped over the top.',"It's fine to pluck (pizzicato) first. Use your right index finger over the fingerboard."],exercises:[A("Say hello to each string","G3:2 D4:2 A4:2 E5:2",{reps:3,holdSec:.6,tol:50}),A("Find the A string","A4:2",{reps:6,holdSec:.8,tol:50})]},{id:"b-a-string",title:"The A String",summary:"Your first sound. Bow the open A string with long, even strokes.",tips:["Hold the bow loosely, with a bent thumb opposite your middle finger.","Keep the bow halfway between the bridge and the fingerboard, parallel to the bridge.","Let the weight of your arm sink into the string. Don't press."],exercises:[A("Long open A","A4:4",{reps:8,holdSec:2}),A("A-string rhythm","A4 A4 A4 A4 A4:2 A4:2 A4:4",{mode:"tempo",reps:4,bpm:60})]},{id:"b-bow-highway",title:"The Bow Highway",summary:"Between the bridge and the fingerboard is a five-lane highway. Drive your bow in the middle lane: the sweet spot.",tips:["Lane 1 is right next to the bridge, lane 5 is over the fingerboard. Lane 3 is the sweet spot.","Keep the bow parallel to the bridge, like a train on its tracks.","The Bow Coach listens to your sound and shows where your bow seems to be. Calibrate it once first!"],exercises:[A("Sweet spot on A","A4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),A("Sweet spot on D","D4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),A("Smooth and even","A4:4 D4:4",{reps:4,holdSec:2.5,check:"steady"})]},{id:"b-e-string",title:"The E String",summary:"The highest, brightest string. Lower your bow arm slightly to reach it.",tips:["Your bow arm sits at a different height for each string: highest for E, lowest for G.","The E string is thin, so use a little less weight than on A."],exercises:[A("Long open E","E5:4",{reps:8,holdSec:2}),A("E-string rhythm","E5 E5 E5 E5 E5:2 E5:2 E5:4",{mode:"tempo",reps:4}),A("A and E","A4:2 E5:2",{reps:6})]},{id:"b-d-string",title:"The D String",summary:"Move your bow arm up a level to the warm D string.",tips:["Raise the elbow together with the hand when you move to a lower string."],exercises:[A("Long open D","D4:4",{reps:8,holdSec:2}),A("D-string rhythm","D4 D4 D4 D4 D4:2 D4:2 D4:4",{mode:"tempo",reps:4}),A("D and A","D4:2 A4:2",{reps:6})]},{id:"b-g-string",title:"The G String",summary:"The lowest, darkest string. It needs the most arm weight and the slowest bow.",tips:["Raise your arm the most for the G string. Avoid touching the D string by accident."],exercises:[A("Long open G","G3:4",{reps:8,holdSec:2}),A("G-string rhythm","G3 G3 G3 G3 G3:2 G3:2 G3:4",{mode:"tempo",reps:4}),A("G and D","G3:2 D4:2",{reps:6})]},{id:"b-crossings",title:"Open String Crossings",summary:"Move smoothly between neighbouring strings using only your arm level.",tips:["Prepare the new arm level just before the string change.","Keep the bow speed steady through the crossing."],exercises:[A("Open string ladder","G3 D4 A4 E5 E5 A4 D4 G3",{reps:6,beats:2}),A("Pairs in time","G3 G3 D4 D4 A4 A4 E5 E5 | E5 E5 A4 A4 D4 D4 G3 G3",{mode:"tempo",reps:4,bpm:66}),A("Skipping strings","G3 A4 D4 E5 | E5 D4 A4 G3",{reps:4,beats:2})]},{id:"b-reading-open",title:"Reading Music: Open Strings",summary:"Find each open string on the staff. The letter names are hidden. Read the note, then play it!",tips:["Open E sits in the top space of the staff. Open A is in the second space from the bottom.","Open D hangs just below the staff. Open G is way down, under two little ledger lines.","Stuck? After a few seconds the app shows you a hint."],exercises:[A("A or E?","A4:2 E5:2 E5:2 A4:2 E5:2 A4:2 A4:2 E5:2",{reps:2,reading:!0,holdSec:.6}),A("D or A?","D4:2 A4:2 A4:2 D4:2 D4:2 A4:2 D4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),A("All four strings","G3:2 E5:2 D4:2 A4:2 E5:2 G3:2 A4:2 D4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-long-tones",title:"Long Tones & Bow Control",summary:"A beautiful tone comes from a steady bow. Hold each open string for a full bow.",tips:["Divide the bow evenly: reach the middle exactly halfway through the note.","Listen for a clear sound with no scratch or whistle."],exercises:[A("Four slow bows","G3:4 D4:4 A4:4 E5:4",{reps:3,holdSec:4}),A("Whole-bow rhythm","G3:4 D4:4 A4:4 E5:4 E5:4 A4:4 D4:4 G3:4",{mode:"tempo",reps:2,bpm:60})]},{id:"b-bow-zones",title:"Whole Bows: 4 Bow Zones",summary:"Split the bow into four zones: frog, lower middle, upper middle, tip. Count 1-2-3-4 going down-bow, one zone per count, then 5-6-7-8 coming back up.",tips:["Before you start, find the four zones on your bow. Your teacher may mark them with little stickers or tape.","Down-bow (⊓) on 1-2-3-4: from the frog to the tip. Up-bow (V) on 5-6-7-8: from the tip back to the frog.","Move the same distance on every count. The orange dot shows where the string should be on the bow.","Keep the sound the same from frog to tip: use a little more weight near the tip, a little less at the frog."],exercises:[A("Open A, 8 counts","A4:4 A4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),A("Open D, 8 counts","D4:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),A("Open E and G","E5:4 E5:4 G3:4 G3:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("All four strings","G3:4 G3:4 D4:4 D4:4 A4:4 A4:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-first-finger",title:"First Finger",summary:"Place your first finger a whole step above each open string.",tips:["Keep your left wrist straight and your fingertips curved.","Press with the fingertip just enough to stop the string.","On the A string, first finger plays B. On E it plays F♯, on D it plays E, on G it plays A."],exercises:[A("A string: A–B","A4 B4 A4 B4",{reps:6,beats:2}),A("E string: E–F♯","E5 F#5 E5 F#5",{reps:6,beats:2}),A("D string: D–E","D4 E4@D D4 E4@D",{reps:6,beats:2}),A("G string: G–A","G3 A3 G3 A3",{reps:6,beats:2})]},{id:"b-second-finger",title:"Second Finger (High 2)",summary:"Second finger goes right next to third finger’s spot, a whole step above first finger.",tips:['In D and A major, second finger is "high": C♯ on A, F♯ on D, B on G, G♯ on E.',"Leave first finger down while you add second finger."],exercises:[A("A string: A B C♯","A4 B4 C#5 B4",{reps:6,beats:2}),A("D string: D E F♯","D4 E4@D F#4 E4@D",{reps:6,beats:2}),A("E string: E F♯ G♯","E5 F#5 G#5 F#5",{reps:4,beats:2}),A("G string: G A B","G3 A3 B3 A3",{reps:4,beats:2})]},{id:"b-hot-cross-buns",title:"First Song: Hot Cross Buns",summary:"Your first melody, on the A string with fingers 0–1–2.",tips:["Count steadily. Each short note gets half a beat."],exercises:[A("Slowly, note by note","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{reps:3}),A("In time","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{mode:"tempo",reps:3,bpm:72})]},{id:"b-reading-a",title:"Reading Music: A-String Notes",summary:"A, B and C♯ on the staff. Each finger moves the note up one line or space.",tips:["A is in a space, B is on the middle line, C♯ is in the next space up (with a sharp sign ♯).","Notes going up the staff = fingers going down onto the string."],exercises:[A("A, B, C♯","A4:2 B4:2 C#5:2 B4:2 A4:2 C#5:2 B4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),A("Add open E","E5:2 C#5:2 A4:2 B4:2 E5:2 B4:2 C#5:2 A4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-third-finger",title:"Third Finger",summary:"Third finger sits a half step above high second finger: D on A, G on D, C on G, A on E.",tips:["Third finger on A (D) should match the open D string an octave higher. Listen for that ring.","Keep fingers 1 and 2 down while you place 3."],exercises:[A("A string: up to D","A4 B4 C#5 D5 C#5 B4",{reps:4,beats:2}),A("D string: up to G","D4 E4@D F#4 G4 F#4 E4@D",{reps:4,beats:2}),A("Ringing D: open D, then 3rd finger D","D4:2 D5:2",{reps:6})]},{id:"b-octaves",title:"Octaves with Whole Bows",summary:"Play an open string for 8 counts, then the same note an octave higher with your finger for 8 counts, using all four bow zones each time.",tips:["An octave is the same note, higher. Open D and 3rd finger D on the A string are an octave apart.","When the octave is in tune, the open string underneath rings along with it. Listen for that ring!","1-2-3-4 down-bow, 5-6-7-8 up-bow, just like the bow-zone lesson."],exercises:[A("D octave: open D → 3rd finger on A","D4:4 D4:4 D5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("G octave: open G → 3rd finger on D","G3:4 G3:4 G4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("A octave: open A → 3rd finger on E","A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("E octave: 1st finger on D → open E","E4@D:4 E4@D:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("All four octaves","G3:4 G3:4 G4:4 G4:4 D4:4 D4:4 D5:4 D5:4 A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-mary-lamb",title:"Mary Had a Little Lamb",summary:"A classic tune for practising fingers 1, 2 and 3 on the A string.",tips:["Let each finger fall from above onto the string, like a hammer."],exercises:[A("Slowly","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{reps:2}),A("In time","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{mode:"tempo",reps:2,bpm:80})]},{id:"b-d-major",title:"D Major Scale",summary:"Your first scale: D string and A string, fingers 0-1-2-3.",tips:["The half steps are between 2 and 3 on each string: F♯–G and C♯–D. Keep those fingers touching.","Practise slowly with a drone in your ear. Play each note four times to settle the hand."],exercises:[A("Four on each note",os(j("D4","major",1,{up:!0,down:!1}),4),{reps:1,bpm:80}),A("Up and down",j("D4"),{reps:4,beats:2}),A("In time",j("D4"),{mode:"tempo",reps:4,bpm:72})]},{id:"b-twinkle",title:"Twinkle, Twinkle, Little Star",summary:"A tune that uses the A and E strings with fingers up to 2.",tips:["Watch the string crossing between A and E: move the arm, not the wrist."],exercises:[A("Slowly","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{reps:2}),A("In time","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{mode:"tempo",reps:2,bpm:80})]},{id:"b-a-major",title:"A Major Scale",summary:"The same finger pattern, moved over to the A and E strings.",tips:["Half steps fall between 2 and 3 again: C♯–D and G♯–A."],exercises:[A("Up and down",j("A4"),{reps:4,beats:2}),A("In time",j("A4"),{mode:"tempo",reps:4,bpm:76})]},{id:"b-fourth-finger",title:"Fourth Finger",summary:"Your little finger plays the same note as the next open string.",tips:["Keep the 4th finger curved. Let the hand lean towards it rather than stretching.","Check it against the open string: the two should sound identical."],exercises:[A("A string 4 = open E","E5@A:2 E5:2",{reps:6}),A("D string 4 = open A","A4@D:2 A4:2",{reps:6}),A("G string 4 = open D","D4@G:2 D4:2",{reps:6}),A("Walk up with 4","A4 B4 C#5 D5 E5@A D5 C#5 B4",{reps:4,beats:2})]},{id:"b-ode-to-joy",title:"Ode to Joy",summary:"Beethoven’s famous theme in D major. The graduation piece for Level 1.",tips:["Notice the dotted rhythm at the end of each phrase: long–short–long."],exercises:[A("Slowly","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{reps:2}),A("In time","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{mode:"tempo",reps:3,bpm:84})]}]},Hi={id:"elementary",title:"Elementary",subtitle:"Finger patterns, all four strings, rhythm and new keys",tolerance:30,lessons:[{id:"e-g-major",title:"G Major Scale, Two Octaves",summary:"Use all four strings in one scale: from open G up to G on the E string.",tips:["On the E string, second finger is LOW (G natural), touching first finger."],exercises:[A("One octave",j("G3"),{reps:4,beats:2}),A("Two octaves",j("G3","major",2),{reps:3}),A("Two octaves in time",j("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-two",title:"Low Second Finger",summary:"Second finger slides back to touch first finger: C on A, F on D, B♭ on G, G on E.",tips:["Practise high and low 2 back to back. Feel the half-step difference.","Low 2 should touch the side of first finger."],exercises:[A("A string: C♯ vs C","B4 C#5 B4 C5",{reps:6,beats:2}),A("D string: F♯ vs F","E4@D F#4 E4@D F4",{reps:6,beats:2}),A("E string: G♯ vs G","F#5 G#5 F#5 G5",{reps:6,beats:2}),A("G string: B vs B♭","A3 B3 A3 Bb3",{reps:6,beats:2})]},{id:"e-c-major",title:"C Major Scale",summary:"Low 2 on the D and A strings, starting with third finger on the G string.",tips:["C major has no sharps: every 2nd finger is low except on the G string."],exercises:[A("Up and down",j("C4"),{reps:4,beats:2}),A("In time",j("C4"),{mode:"tempo",reps:4,bpm:84})]},{id:"e-lightly-row",title:"Lightly Row",summary:"A cheerful folk tune that crosses between the A and E strings.",tips:["Keep the bow close to the next string to make crossings easy."],exercises:[A("Slowly","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{reps:2}),A("In time","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{mode:"tempo",reps:3,bpm:92})]},{id:"e-bow-lanes",title:"Bow Lanes: Soft and Strong",summary:"Change lanes on purpose. Near the fingerboard sounds soft and gentle, nearer the bridge sounds strong and bright.",tips:["For a soft sound, move to lane 4 or 5 and use a lighter, faster bow.","For a strong sound, move to lane 2 and use more arm weight with a slower bow.","Too close to the bridge with too little weight makes a glassy whistle. Find the balance!"],exercises:[A("Soft lane (near the fingerboard)","A4:4",{reps:4,holdSec:2,check:"tone",lane:"tasto"}),A("Strong lane (near the bridge)","D4:4",{reps:4,holdSec:2,check:"tone",lane:"bridge"}),A("Back to the sweet spot","G3:4 D4:4 A4:4 E5:4",{reps:2,holdSec:2,check:"tone",lane:"sweet"})]},{id:"e-reading-dg",title:"Reading Music: D and G Strings",summary:"Notes below the staff and on the bottom lines: the D and G string notes.",tips:["E (D string, 1st finger) is on the bottom line. F♯ is in the first space, G on the second line.",'On the G string, A and B are below the staff. C sits on its own ledger line ("middle C").'],exercises:[A("D-string notes","D4:2 E4@D:2 F#4:2 G4:2 F#4:2 D4:2 G4:2 E4@D:2",{reps:2,reading:!0,holdSec:.6}),A("G-string notes","G3:2 A3:2 B3:2 C4:2 B3:2 G3:2 C4:2 A3:2",{reps:2,reading:!0,holdSec:.6})]},{id:"e-whole-bow-scales",title:"Whole-Bow Scales",summary:"A slow scale with a whole bow on every note: 4 counts each, alternating down-bow and up-bow, through all four zones.",tips:["Change notes exactly at the frog and the tip, without a bump in the sound.","Let each finger land just before the bow change."],exercises:[A("D major, whole bows","D4:4 E4:4 F#4:4 G4:4 A4:4 B4:4 C#5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),A("G major, whole bows","G3:4 A3:4 B3:4 C4:4 D4:4 E4:4 F#4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),A("Octave check: D4 / D5 / D4","D4:4 D5:4 D5:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2})]},{id:"e-eighths",title:"Rhythm: Eighth Notes",summary:"Two notes per beat. Use shorter bow strokes in the middle of the bow.",tips:['Count "1-and-2-and". Keep the bow strokes the same length.'],exercises:[A("Open strings in eighths",pe("A4:0.5",8)+" "+pe("E5:0.5",8)+" "+pe("D4:0.5",8)+" "+pe("G3:0.5",8),{mode:"tempo",reps:2,bpm:72}),A("D major in eighths",os(j("D4"),2,.5),{mode:"tempo",reps:2,bpm:72})]},{id:"e-dotted",title:"Rhythm: Dotted & Long Notes",summary:"Dotted quarter + eighth, half notes and whole notes. Save bow on the short notes.",tips:["A dotted note lasts one and a half beats. Use more bow for it, less for the short note after it."],exercises:[A("Dotted A major","A4:1.5 B4:0.5 C#5:1.5 D5:0.5 E5:1.5 F#5:0.5 G#5:1.5 A5:0.5 | A5:2 E5:2 C#5:2 A4:2",{mode:"tempo",reps:3,bpm:72}),A("Long and short","G3:4 D4:2 D4 D4 A4:3 A4 E5:4",{mode:"tempo",reps:3,bpm:72})]},{id:"e-arpeggios",title:"First Arpeggios",summary:"Arpeggios outline a chord: root, third, fifth, octave.",tips:["Tune each note against the open strings: the root and fifth often match an open string."],exercises:[A("D major",ge("D4"),{reps:4,beats:2}),A("A major",ge("A4"),{reps:4,beats:2}),A("G major, two octaves",ge("G3","major",2),{reps:3}),A("In time",ge("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-one",title:"Low First Finger & F Major",summary:"First finger moves back a half step: B♭ on A, F on E, E♭ on D.",tips:["Low 1 sits close to the nut. Keep the rest of the hand in place."],exercises:[A("A string: B vs B♭","A4 B4 A4 Bb4",{reps:6,beats:2}),A("E string: F♯ vs F","E5 F#5 E5 F5",{reps:6,beats:2}),A("F major scale",j("F4","major",1,{flat:!0}),{reps:4,beats:2}),A("B♭ major scale",j("Bb3","major",1,{flat:!0}),{reps:4,beats:2})]},{id:"e-minor",title:"Minor Scales",summary:"Natural minor scales in A, E and D. They sound darker than major.",tips:["A minor uses the same notes as C major, but starts on A."],exercises:[A("A minor",j("A4","minor"),{reps:4,beats:2}),A("E minor",j("E4","minor"),{reps:4,beats:2}),A("D minor",j("D4","minor",1,{flat:!0}),{reps:4,beats:2}),A("A minor in time",j("A3","minor",2),{mode:"tempo",reps:2,bpm:84})]},{id:"e-crossing-patterns",title:"String Crossing Patterns",summary:"Alternate a fingered note with the neighbouring open string. Smooth, small arm motions.",tips:["Stay close to both strings. The motion comes from the arm, with a relaxed wrist."],exercises:[A("Rocking A–E","C#5 E5 B4 E5 A4 E5 B4 E5",{mode:"tempo",reps:4,bpm:76,beats:.5}),A("Rocking D–A","F#4 A4 E4@D A4 D4 A4 E4@D A4",{mode:"tempo",reps:4,bpm:76,beats:.5}),A("Across all four","G3 D4 A4 E5 A4 D4 | B3 D4 A4 E5 A4 D4",{mode:"tempo",reps:3,bpm:72,beats:.5})]},{id:"e-minuet",title:"Minuet in G",summary:"From the Notebook for Anna Magdalena Bach. Your first classical piece.",tips:["A minuet is a dance in 3: lean into beat one of every bar."],exercises:[A("Slowly","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{reps:2,meter:3}),A("In time","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{mode:"tempo",reps:3,bpm:96,meter:3})]},{id:"e-amazing-grace",title:"Amazing Grace",summary:"A slow hymn in 3/4 that sings on the D and G strings.",tips:["Connect the notes with a smooth bow change. Imagine singing it."],exercises:[A("In time","D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4@D | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | D5:3 | D5:2 B4 | D5:1.5 B4:0.5 D5:0.5 B4:0.5 | G4:2 D4 | E4@D:1.5 G4:0.5 G4:0.5 E4@D:0.5 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:3",{mode:"tempo",reps:2,bpm:80,meter:3,pickup:1})]},{id:"e-speed",title:"Speed Builder",summary:"Play the same scale faster in three steps. Accuracy first, speed second.",tips:["Only move to the next tempo when you get 3 stars at the current one."],exercises:[A("G major 2 oct · ♩=72",j("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72}),A("G major 2 oct · ♩=88",j("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:88}),A("G major 2 oct · ♩=104",j("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:104})]}]},Za={id:"intermediate",title:"Intermediate",subtitle:"Third position, shifting, vibrato and double stops",tolerance:25,lessons:[{id:"i-third-position",title:"Third Position",summary:"Move the whole hand up so first finger plays where third finger used to be.",tips:["Your palm touches the edge of the violin body in third position: use it as a landmark.","The thumb moves with the hand. Keep it relaxed and opposite first/second finger."],exercises:[A("A string in 3rd","D5@A^3 E5@A^3 F#5@A^3 G5@A^3 F#5@A^3 E5@A^3",{reps:4,beats:2}),A("E string in 3rd","A5@E^3 B5@E^3 C#6@E^3 D6@E^3 C#6@E^3 B5@E^3",{reps:4,beats:2}),A("D string in 3rd","G4@D^3 A4@D^3 B4@D^3 C5@D^3 B4@D^3 A4@D^3",{reps:4,beats:2}),A("G string in 3rd","C4@G^3 D4@G^3 E4@G^3 F4@G^3 E4@G^3 D4@G^3",{reps:4,beats:2})]},{id:"i-shifting",title:"Shifting 1st ↔ 3rd",summary:"Slide the hand between positions on one finger, releasing pressure while you travel.",tips:["Lighten the finger during the shift, then press again on arrival.","Shift with the whole arm, thumb included. Don't stretch."],exercises:[A("Same-finger shift on A","B4@A^1:2 D5@A^3:2",{reps:8}),A("Same-finger shift on E","F#5@E^1:2 A5@E^3:2",{reps:8}),A("Shift on 2nd finger","C#5@A^1:2 E5@A^3:2",{reps:6}),A("Scale with a shift","A4 B4@A^1 C#5@A^1 D5@A^1 E5@A^3 F#5@A^3 G#5@A^3 A5@A^3 G#5@A^3 F#5@A^3 E5@A^3 D5@A^1 C#5@A^1 B4@A^1 A4",{reps:3})]},{id:"i-second-position",title:"Second Position",summary:"The in-between position: first finger plays C on the A string.",tips:["Second position has no landmark. Tune the first note carefully against an open string."],exercises:[A("C major in 2nd","C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2",{reps:4,beats:2}),A("Across strings in 2nd","F4@D^2 G4@D^2 A4@D^2 Bb4@D^2 C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2 C5@A^2 Bb4@D^2 A4@D^2 G4@D^2 F4@D^2",{reps:3})]},{id:"i-two-octave-scales",title:"Two-Octave Scales With Shifts",summary:"C, D and B♭ major across two octaves, shifting up for the top notes.",tips:["Plan the shift: it usually happens on the A or E string, from first to third position."],exercises:[A("C major, 2 octaves",j("C4","major",2),{reps:3}),A("D major, 2 octaves",j("D4","major",2),{reps:3}),A("B♭ major, 2 octaves",j("Bb3","major",2,{flat:!0}),{reps:3}),A("D major in time",j("D4","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:80})]},{id:"i-vibrato",title:"Vibrato Basics",summary:"A gentle rocking of the finger that warms the tone. The app checks the pitch wobble.",tips:["Start slowly: rock the finger back from the note (flat) and return to it.","Keep the thumb soft. The motion comes from the wrist or forearm, not from squeezing.","The app looks for a pitch wave of at least ±10 cents, centred on the note."],exercises:[A("Vibrato on 3rd finger","D5:4 G4:4 A5:4",{reps:2,holdSec:3,check:"vibrato"}),A("Vibrato on 2nd finger","C#5:4 F#4:4 G#5:4",{reps:2,holdSec:3,check:"vibrato"}),A("Vibrato in 3rd position","E5@A^3:4 F#5@A^3:4 G5@A^3:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"i-contact-point",title:"Contact Point & Dynamics",summary:"Great players change contact point, weight and speed together. Play soft near the fingerboard and loud near the bridge, always with a clean tone.",tips:["Higher notes (shorter strings) need the bow closer to the bridge.","Crescendo = slowly move towards the bridge while adding weight. Diminuendo = the reverse."],exercises:[A("Piano on fingered notes","B4:4 C#5:4 D5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),A("Forte on fingered notes","E4@D:4 F#4:4 G4:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),A("Even long tones in 3rd position","D5@A^3:4 E5@A^3:4 F#5@A^3:4",{reps:2,holdSec:3,check:"steady"})]},{id:"i-reading-high",title:"Reading High Notes",summary:"Ledger lines above the staff: the notes of the E string in 3rd position and higher.",tips:["Count ledger lines from the staff: A (1st ledger line above), B above it, C on the 2nd line, D above it."],exercises:[A("E-string high notes","G5:2 A5:2 B5:2 C#6:2 D6:2 B5:2 A5:2 G5:2",{reps:2,reading:!0,holdSec:.6}),A("Mixed jumps","A5:2 D6:2 B5:2 E6:2 C#6:2 A5:2 E6:2 D6:2",{reps:2,reading:!0,holdSec:.6})]},{id:"i-chromatic",title:"Chromatic Scale",summary:"Every half step from G to A on the E string. Trains fine finger placement.",tips:["Slide the same finger for sharps (1–1, 2–2…), keeping the fingers close to the string."],exercises:[A("G string",is("G3","D4"),{reps:2}),A("Full first position",is("G3","B5"),{reps:2})]},{id:"i-double-stops",title:"Double Stops",summary:"Play two strings at once. Balance the bow weight evenly between them.",tips:["Find the bow level where both strings sound equally.","Pitch detection can only follow one voice, so the app accepts either note. Listen for a ringing, beat-free sound."],exercises:[A("Open fifths","G3+D4:4 D4+A4:4 A4+E5:4",{reps:3,check:"double",holdSec:2}),A("Fingered + open","B4+E5:2 C#5+E5:2 D5+E5:2 E5+E5@A:2",{reps:3,check:"double",holdSec:1.5}),A("Sixths on D and A","F#4+D5:2 G4+E5:2 A4+F#5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"i-sixteenths",title:"Sixteenth Notes",summary:"Four notes per beat. Small, even strokes in the upper half of the bow.",tips:["Lock the left fingers to the bow. Both hands must change at exactly the same time."],exercises:[A("Each note four times",os(j("D4","major",1),4,.25),{mode:"tempo",reps:2,bpm:66}),A("Running scale",j("G3","major",2,{beats:.25}),{mode:"tempo",reps:3,bpm:72})]},{id:"i-triplets",title:"Triplets & Syncopation",summary:"Three notes per beat, and accents off the beat.",tips:["For syncopation, place the long note between the clicks and feel the click underneath it."],exercises:[A("Triplet scale",os(j("A4","major",1),3,1/3),{mode:"tempo",reps:2,bpm:72}),A("Syncopation","A4:0.5 B4 C#5 D5:0.5 | E5:0.5 F#5 G#5 A5:0.5 | A5:0.5 G#5 F#5 E5:0.5 | D5:0.5 C#5 B4 A4:0.5",{mode:"tempo",reps:3,bpm:72})]},{id:"i-arpeggios",title:"Two-Octave Arpeggios",summary:"Major and minor arpeggios across two octaves, with a shift at the top.",tips:["Each arpeggio note is a chord tone: listen for the open strings ringing in sympathy."],exercises:[A("G major",ge("G3","major",2),{reps:3}),A("A major",ge("A3","major",2),{reps:3}),A("D minor",ge("D4","minor",2,{flat:!0}),{reps:3}),A("B♭ major",ge("Bb3","major",2,{flat:!0}),{reps:3})]},{id:"i-minor-forms",title:"Harmonic & Melodic Minor",summary:"The raised 7th (harmonic) and raised 6th and 7th going up (melodic).",tips:["Harmonic minor has an augmented second: an extra-wide step between 6 and 7."],exercises:[A("A harmonic minor",j("A3","harmonic",2),{reps:2}),A("A melodic minor",j("A3","melodic",2),{reps:2}),A("G melodic minor",j("G3","melodic",2,{flat:!0}),{reps:2}),A("D harmonic minor",j("D4","harmonic",2,{flat:!0}),{reps:2})]},{id:"i-canon",title:"Canon Theme (Pachelbel)",summary:"Long, singing notes in D major. Ideal for tone, bow distribution and vibrato.",tips:["Use the whole bow on every half note. Add vibrato on the long notes once it feels natural."],exercises:[A("Bass-line melody","F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2",{mode:"tempo",reps:3,bpm:66}),A("Canon-style variation","D5 C#5 D5 D4 C#4 A4 E4@D F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4@D G4 F#4 E4@D",{mode:"tempo",reps:2,bpm:72})]},{id:"i-greensleeves",title:"Greensleeves",summary:"A haunting English tune in A minor. Shape each phrase like a sentence.",tips:["Use a little more bow on the high E and slightly less on the following notes."],exercises:[A("In time","A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4@D:2 A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3",{mode:"tempo",reps:2,bpm:96,meter:3,pickup:1})]},{id:"i-ode-third",title:"Ode to Joy in Third Position",summary:"A familiar tune in a new place: the whole melody stays in third position.",tips:["Avoid open strings so the tone stays even. Your hand never leaves third position."],exercises:[A("In 3rd position","C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | C#5^3:1.5 B4^3:0.5 B4^3:2 | C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | B4^3:1.5 A4^3:0.5 A4^3:2",{mode:"tempo",reps:3,bpm:84})]}]},er={id:"advanced",title:"Advanced",subtitle:"High positions, three octaves, thirds, harmonics and speed",tolerance:18,lessons:[{id:"a-fifth-position",title:"Fourth & Fifth Positions",summary:"Climb higher on the E and A strings. The fingers get closer together as you go up.",tips:["Bring the thumb under the neck and let the elbow swing to the right as you go higher."],exercises:[A("E string, 4th position","B5@E^4 C#6@E^4 D6@E^4 E6@E^4 D6@E^4 C#6@E^4",{reps:4,beats:2}),A("E string, 5th position","C6@E^5 D6@E^5 E6@E^5 F6@E^5 E6@E^5 D6@E^5",{reps:4,beats:2}),A("A string, 5th position","F5@A^5 G5@A^5 A5@A^5 Bb5@A^5 A5@A^5 G5@A^5",{reps:4,beats:2})]},{id:"a-shift-ladder",title:"Shifting Ladder",summary:"Shift 1 → 3 → 5 and back on one string, with the same finger.",tips:["Shifts get shorter as you go higher. Hear the target note before you move."],exercises:[A("First finger ladder (A string)","B4@A^1:2 D5@A^3:2 F#5@A^5:2 D5@A^3:2",{reps:6}),A("Second finger ladder (E string)","G#5@E^1:2 B5@E^3:2 D6@E^5:2 B5@E^3:2",{reps:6}),A("Third finger ladder (D string)","G4@D^1:2 B4@D^3:2 D5@D^5:2 B4@D^3:2",{reps:6})]},{id:"a-three-octave-g",title:"Three-Octave G Major",summary:"The essential three-octave scale, from the open G to the very top of the E string.",tips:["Standard fingering: shift to 3rd on A, then 5th and 7th position on E. Keep the hand frame steady."],exercises:[A("Slowly",j("G3","major",3),{reps:2}),A("In time",j("G3","major",3,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-arps",title:"Three-Octave Arpeggios",summary:"Major and minor arpeggios through three octaves.",tips:["Shift on the note before the string change so the arrival note is secure."],exercises:[A("G major",ge("G3","major",3),{reps:2}),A("G minor",ge("G3","minor",3,{flat:!0}),{reps:2}),A("A major",ge("A3","major",3),{reps:2})]},{id:"a-thirds",title:"Broken Thirds",summary:"Scales in broken thirds develop the hand frame and the ear.",tips:["Think of finger pairs: 1–3, 2–4. Keep the lower finger down while you play the upper one."],exercises:[A("G major thirds",Jt("G3","major",2),{reps:2}),A("D major thirds",Jt("D4","major",2),{reps:2}),A("Thirds in time",Jt("A3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-harmonics",title:"Natural Harmonics",summary:"Touch the string lightly at its midpoint, without pressing, for a flute-like tone.",tips:["The octave harmonic is exactly halfway along the string, where 4th position 3rd finger would be.","Use a fast, light bow near the fingerboard."],exercises:[A("Octave harmonics","G4@G:4 D5@D:4 A5@A:4 E6@E:4",{reps:3,check:"harmonic",holdSec:1.5}),A("Open string, then harmonic","A4:2 A5@A:2 E5:2 E6@E:2",{reps:4,check:"harmonic",holdSec:1})]},{id:"a-double-thirds",title:"Double Stops: Thirds & Sixths",summary:"Two fingered notes at once. Tune the lower note first, then fit the upper note to it.",tips:["Thirds are fingered 1–3 or 2–4. Sixths are 1–2, 2–3 or 3–4 on neighbouring strings."],exercises:[A("D major thirds","D4+F#4:2 E4+G4:2 F#4+A4:2 G4+B4:2 A4+C#5:2 B4+D5:2",{reps:3,check:"double",holdSec:1.5}),A("G major sixths","B3+G4:2 C4+A4:2 D4+B4:2 E4+C5:2 F#4+D5:2 G4+E5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"a-tone-colours",title:"Tone Colours: Sul Tasto & Sul Ponticello",summary:"Composers sometimes ask for special colours: sul tasto (over the fingerboard, misty) and sul ponticello (at the bridge, glassy). Control them on purpose.",tips:["Sul tasto: light, fast bow over the fingerboard.","Sul ponticello: bow very close to the bridge with light weight, bringing out the high harmonics.","Then return to a rich, clean ordinario (normal) sound."],exercises:[A("Sul tasto","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),A("Sul ponticello","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),A("Ordinario, even bow","G4:4 D5:4 A5:4",{reps:2,holdSec:3,check:"steady"})]},{id:"a-detache-etude",title:"Détaché Étude",summary:"An original study in even sixteenths, mixing scale runs and string crossings.",tips:["Play at the balance point of the bow. Every note should be the same length and volume."],exercises:[A("Étude · ♩=72","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:72,beats:.25}),A("Étude · ♩=96","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:96,beats:.25})]},{id:"a-vibrato-scale",title:"Vibrato on Every Note",summary:"Continuous vibrato through a slow scale, without stopping between notes.",tips:["Keep the vibrato going through the finger change: the next finger starts vibrating as it lands."],exercises:[A("D major with vibrato",j("D4","major",2),{reps:1,holdSec:1.8,check:"vibrato"}),A("Wider, slower vibrato","A4@D^3:4 B4@D^3:4 C#5@A^3:4 D5@A^3:4",{reps:2,holdSec:2.5,check:"vibrato"})]},{id:"a-bariolage",title:"Bariolage",summary:"Rapid alternation between a stopped note and an open string, like a Baroque prelude.",tips:["A small circular arm motion drives the crossing. The left hand only changes every few notes."],exercises:[A("A against open E",pe("C#5 E5 A4 E5",2)+" "+pe("D5 E5 B4 E5",2)+" "+pe("C#5 E5 A4 E5",2)+" "+pe("B4 E5 G#4 E5",2),{mode:"tempo",reps:2,bpm:76,beats:.25}),A("D against open A",pe("F#4 A4 D4 A4",2)+" "+pe("G4 A4 E4@D A4",2)+" "+pe("F#4 A4 D4 A4",2)+" "+pe("E4@D A4 C#4 A4",2),{mode:"tempo",reps:2,bpm:84,beats:.25})]},{id:"a-chromatic-shifts",title:"Two-Octave Chromatic Scale",summary:"Chromatic scale from D to D two octaves up, with shifts on the E string.",tips:["Keep half steps narrow. Upper half steps are smaller than you think."],exercises:[A("D to D",is("D4","D6"),{reps:2}),A("In time",is("D4","D6",{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-minor",title:"Three-Octave Melodic Minor",summary:"A melodic minor over three octaves: the scale that tests everything.",tips:["Remember: raised 6 and 7 on the way up, natural on the way down."],exercises:[A("A melodic minor",j("A3","melodic",3),{reps:2}),A("G melodic minor",j("G3","melodic",3,{flat:!0}),{reps:2})]},{id:"a-caprice",title:"Arpeggio Caprice",summary:"An original étude of broken chords through a chord progression.",tips:["Prepare the chord shape in the left hand before the bow arrives."],exercises:[A("Chord progression","G3 D4 B4 G5 B4 D4 | A3 E4 C5 A5 C5 E4 | A3 D4 A4 D5 A4 D4 | G3 D4 B4 G5 D5 B4 | C4 E4 C5 G5 E5 C5 | D4 F#4 C5 A5 F#5 D5 | G3 G4 D5 B5 G5 D5 | G3:2",{mode:"tempo",reps:2,bpm:80,beats:.5})]}]},tr={id:"master",title:"Master",subtitle:"The top of the fingerboard, precision intonation and virtuosity",tolerance:12,lessons:[{id:"m-seventh-position",title:"Seventh Position & Beyond",summary:"The highest register of the E string, up to two octaves above open E.",tips:["Notes are very close together up here: let the fingers overlap slightly.","Bow closer to the bridge so the short string speaks clearly."],exercises:[A("7th position","E6@E^7 F#6@E^7 G6@E^7 A6@E^7 G6@E^7 F#6@E^7",{reps:4}),A("Up to E7","E6@E G#6@E B6@E E7@E B6@E G#6@E E6@E",{reps:3,beats:2})]},{id:"m-three-octave-scales",title:"Three-Octave Scales in Every Key",summary:"Major scales from A, B♭, C and D through three octaves, with a single fingering system.",tips:["Use the same shifting pattern for every key: change position on the same scale degrees."],exercises:[A("A major",j("A3","major",3),{reps:1}),A("B♭ major",j("Bb3","major",3,{flat:!0}),{reps:1}),A("C major",j("C4","major",3),{reps:1}),A("D major",j("D4","major",3),{reps:1}),A("A major in time",j("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-precision",title:"Precision Intonation",summary:"Pure intervals at a ±8 cent tolerance: fifths, fourths and octaves.",tips:["Play with a drone or against the open strings. Pure intervals have no beating."],exercises:[A("Octaves against open strings","G3:2 G4@D:2 D4:2 D5@A:2 A4:2 A5@E:2",{reps:3,tol:8}),A("Fifths and fourths","D4:2 A4@D:2 A4:2 E5@A:2 E5:2 B5:2 B5:2 E6:2",{reps:3,tol:8}),A("Leading notes","C#5:2 D5:2 G#5:2 A5:2 F#4:2 G4:2 B3:2 C4:2",{reps:3,tol:8})]},{id:"m-octaves",title:"Broken Octaves",summary:"Octaves with 1st and 4th fingers, keeping the frame of the hand fixed as it shifts.",tips:["Don't release the hand shape while shifting: the 1–4 frame travels as one unit."],exercises:[A("G major octaves",jn("G3","major"),{reps:2}),A("D major octaves",jn("D4","major"),{reps:2}),A("Double-stop octaves","G3+G4:2 A3+A4:2 B3+B4:2 C4+C5:2 D4+D5:2",{reps:2,check:"double",holdSec:1.5})]},{id:"m-arps-advanced",title:"Dominant & Diminished Arpeggios",summary:"Four-note arpeggios: dominant 7th and diminished 7th through three octaves.",tips:["Diminished 7ths are all minor thirds: the same finger spacing repeats all the way up."],exercises:[A("D dominant 7th",ge("D4","dom7",2),{reps:2}),A("G diminished 7th",ge("G3","dim7",3,{flat:!0}),{reps:2}),A("G major in time",ge("G3","major",3,{beats:1/3}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-vibrato-high",title:"Expressive Vibrato up High",summary:"Narrow, fast vibrato on long notes in high positions.",tips:["Up high, use a narrower vibrato: the string is shorter, so small motions move the pitch more."],exercises:[A("Long notes, 5th–7th position","D6@E^5:4 E6@E^5:4 F#6@E^7:4 G6@E^7:4 A6@E^7:4",{reps:2,holdSec:3,check:"vibrato"}),A("Singing on the G string","D4@G:4 G4@G:4 B4@G:4 D5@G:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"m-velocity",title:"Velocity Étude",summary:"Original moto-perpetuo study: continuous sixteenths across the full range.",tips:["Practise in rhythms (long–short, short–long) away from the app, then return for a clean run."],exercises:[A("♩=96",j("G3","major",3,{beats:.25})+" "+ge("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:96}),A("♩=120",j("G3","major",3,{beats:.25})+" "+ge("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:120}),A("♩=132",j("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:132})]},{id:"m-lullaby",title:"Brahms Lullaby up High",summary:"A simple melody played entirely in high positions on the E string. Pure, sweet tone.",tips:["Stay on the E string. Shift slowly, with an expressive slide where the phrase allows."],exercises:[A("On the E string","B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 D6@E:0.5 G6@E F#6@E:1.5 E6@E:0.5 E6@E D6@E | A5@E:0.5 B5@E:0.5 C6@E A5@E A5@E:0.5 B5@E:0.5 C6@E:2 | A5@E:0.5 C6@E:0.5 F#6@E:0.5 E6@E:0.5 D6@E F#6@E G6@E:2",{mode:"tempo",reps:2,bpm:72,meter:3})]},{id:"m-prelude",title:"Prelude in E (original)",summary:"A bariolage prelude in the Baroque style, crossing three strings at speed.",tips:["The open E rings throughout. Keep the bow arm relaxed and let the strings do the work."],exercises:[A("Prelude",pe("E5 B4 G#4 B4",2)+" "+pe("E5 C#5 A4 C#5",2)+" "+pe("E5 D5@A B4 D5@A",2)+" "+pe("E5 B4 G#4 B4",2)+" "+pe("F#5 D#5 B4 D#5",2)+" E5:4",{mode:"tempo",reps:2,bpm:100,beats:.25})]},{id:"m-recital",title:"Master’s Recital",summary:"The final exam: a three-octave scale, arpeggio, thirds and a high-position melody at ±12 cents.",tips:["Warm up first. Treat it like a performance: one clean run counts."],exercises:[A("Three-octave D major",j("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Three-octave D arpeggio",ge("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Thirds in D",Jt("D4","major",2,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Cantabile","F#6@E^7:2 E6@E:1 D6@E:1 C#6@E:2 B5@E:2 A5@E:2 B5@E:2 C#6@E:4",{mode:"tempo",reps:2,bpm:60})]}]},mt=[Pi,Hi,Za,er,tr];for(const n of[Pi,Hi])for(const e of n.lessons)for(const t of e.exercises)t.maxPos??(t.maxPos=1);const Ee=mt.flatMap(n=>n.lessons.map(e=>({level:n,lesson:e}))),un="vaw.lessons.progress.v1",ji="vaw.lessons.settings.v1";function pn(n,e){try{const t=localStorage.getItem(n);return t?JSON.parse(t):e}catch{return e}}function Dt(n,e){try{localStorage.setItem(n,JSON.stringify(e))}catch{}}let Ot=pn(un,{});const Qi=(n,e)=>`${n}#${e}`;function ve(n,e){return Ot[Qi(n,e)]||{stars:0,best:0,plays:0,last:0}}function sr(n,e,t,s){const i=ve(n,e),o={stars:Math.max(i.stars,s),best:Math.max(i.best,t),plays:i.plays+1,last:Date.now()};return Ot[Qi(n,e)]=o,Dt(un,Ot),{improved:s>i.stars||t>i.best,record:o}}function Xi(n){let e=0;return n.exercises.forEach((t,s)=>{e+=ve(n.id,s).stars}),{got:e,max:n.exercises.length*3}}function Ve(n){return n.exercises.every((e,t)=>ve(n.id,t).stars>=1)}function as(n){if(mn().unlockAll)return!0;const e=Ee.findIndex(t=>t.lesson.id===n);return e<=0?!0:Ve(Ee[e-1].lesson)}function js(){for(const n of Ee)if(!Ve(n.lesson))return as(n.lesson.id)?n:null;return Ee[Ee.length-1]}function nr(n){return{done:n.lessons.filter(Ve).length,total:n.lessons.length}}function ir(){let n=0,e=0,t=0;for(const s of mt)for(const i of s.lessons){Ve(i)&&n++;const o=Xi(i);e+=o.got,t+=o.max}return{done:n,total:Ee.length,stars:e,maxStars:t}}function or(){Ot={},Dt(un,Ot)}function mn(){return{unlockAll:!1,waitMode:!1,tempoPct:100,drone:!1,click:!0,volume:.5,showNames:!0,dailyGoal:10,rewardSounds:!0,...pn(ji,{})}}function Qn(n){Dt(ji,n)}const us="vaw.lessons.practice.v1";let ke=pn(us,{days:{},plans:{}});function it(n=new Date){return`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`}function ar(n){if(!(n>0))return;const e=it();ke.days[e]=(ke.days[e]||0)+n,Dt(us,ke)}function Xn(){const n=mn().dailyGoal||10,e=(ke.days[it()]||0)/6e4;let t=0;const s=new Date;for((ke.days[it(s)]||0)<6e4&&s.setDate(s.getDate()-1);(ke.days[it(s)]||0)>=6e4;)t++,s.setDate(s.getDate()-1);return{todayMin:e,goalMin:n,streak:t}}function qn(){const n=it();let e=ke.plans[n];if(!e){const t=[],i=Ee.filter(u=>as(u.lesson.id)).filter(u=>u.lesson.exercises.some(p=>p.check==="tone"||p.check==="steady")),o=i[i.length-1]||Ee[0],a=Math.max(0,o.lesson.exercises.findIndex(u=>u.check==="tone"||u.check==="steady"));t.push({kind:"warmup",lessonId:o.lesson.id,ex:a});const r=js(),l=Ee.filter(u=>Ve(u.lesson)&&u!==r&&u!==o),d=[];for(const u of l)u.lesson.exercises.forEach((p,f)=>{const m=ve(u.lesson.id,f);d.push({lessonId:u.lesson.id,ex:f,score:m.stars*10+(Date.now()-m.last<864e5?15:0)-Math.min(10,(Date.now()-m.last)/864e5)})});d.sort((u,p)=>u.score-p.score);const c=new Set;for(const u of d)if(!c.has(u.lessonId)&&(c.add(u.lessonId),t.push({kind:"review",lessonId:u.lessonId,ex:u.ex}),c.size>=2))break;if(r){let u=r.lesson.exercises.findIndex((p,f)=>ve(r.lesson.id,f).stars<1);u<0&&(u=0),t.push({kind:"new",lessonId:r.lesson.id,ex:u})}e={items:t.filter((u,p)=>t.findIndex(f=>f.lessonId===u.lessonId&&f.ex===u.ex)===p).map(u=>({...u,done:!1}))},ke.plans={[n]:e},Dt(us,ke)}return e.items}function rr(n,e){const t=ke.plans[it()];if(!t)return!1;let s=!1;for(const i of t.items)!i.done&&i.lessonId===n&&i.ex===e&&(i.done=!0,s=!0);return s&&Dt(us,ke),s}const cr="http://www.w3.org/2000/svg",Qs=10,Bs=Qs/2,Me=30,lr=93,qi=["#c46a2a","#3f7cc4","#b08a1e","#c24848"],dr=[[0,0],[0,1],[1,0],[1,1],[2,0],[3,0],[3,1],[4,0],[4,1],[5,0],[5,1],[6,0]],hr=[[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[4,-1],[4,0],[5,-1],[5,0],[6,-1],[6,0]],ur=["C","D","E","F","G","A","B"],pr={1:"♯","-1":"♭",0:"♮"};function Vn(n,e){const t=(n%12+12)%12,[s,i]=(e?hr:dr)[t];return{step:(Math.floor(n/12)-1)*7+s,acc:i,letter:ur[s]}}function mr(n){const e=[];for(const s of[4,2,1,.5,.25])e.push({base:s,dot:!1,len:s}),e.push({base:s,dot:!0,len:s*1.5});let t=e[0];for(const s of e)Math.abs(s.len-n)<Math.abs(t.len-n)&&(t=s);return{...t,triplet:Math.abs(n-1/3)<.01||Math.abs(n-2/3)<.01}}function J(n,e={},t=null,s=null){const i=document.createElementNS(cr,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}const fr="M17,33 C12,34 10,27 15,25.5 C21,24 25,30 23,35 C21,41 11,42 7.5,36 C3,29 8,20 15,14 C21,8.5 23,1 21,-7 C19.5,-12 15.5,-11 15,-4 L19,47 C19.8,53 15,56 11.5,53.5";class gr{constructor(e){this.wrap=document.createElement("div"),this.wrap.className="ls-staff-wrap",e.appendChild(this.wrap),this.showNames=!0,this._items=[]}render(e,t={}){this.notes=e,this.opts=t;const s=t.meter||4,i=t.pickup||0,o=i?s-i:0;this.wrap.innerHTML="",this._items=[];let a=Me,r=Me+8;const l=e.map(k=>{if(k.rest)return{rest:!0};const _=Math.min(...k.midis)>=lr,M=[...new Set(k.midis)].sort((S,y)=>S-y).map(S=>Vn(_?S-12:S,k.flat));for(const S of M)a=Math.min(a,S.step),r=Math.max(r,S.step);return{heads:M,ottava:_}}),c=34+Math.max(0,r-(Me+8))*Bs+14,h=k=>c+(Me+8-k)*Bs,u=h(Me),p=Math.max(0,Me-a)*Bs,f=u+p+34,m=f+26;let g=58,C=o;const w=[],x=[];e.forEach((k,_)=>{var S;const M=(S=l[_].heads)!=null&&S.some(y=>y.acc!==0)?10:0;g+=M,w.push(g),g+=30+Math.min(4,k.beats)*9,C+=k.beats,Math.abs(C/s-Math.round(C/s))<1e-6&&_<e.length-1&&(x.push(g-8),g+=6)});const F=g+20,b=J("svg",{class:"ls-staff",width:F,height:m,viewBox:`0 0 ${F} ${m}`});this.svg=b,this.highlight=J("rect",{class:"ls-staff-hl",x:-100,y:4,width:36,height:m-8,rx:8},b);for(let k=0;k<5;k++){const _=c+k*Qs;J("line",{x1:8,x2:F-8,y1:_,y2:_,class:"ls-st-line"},b)}J("line",{x1:8,x2:8,y1:c,y2:u,class:"ls-st-line"},b),J("line",{x1:F-8,x2:F-8,y1:c,y2:u,class:"ls-st-bar end"},b);for(const k of x)J("line",{x1:k,x2:k,y1:c,y2:u,class:"ls-st-line"},b);J("path",{d:fr,class:"ls-st-clef",transform:`translate(6 ${c}) scale(0.95)`},b),J("circle",{cx:6+11*.95,cy:c+52*.95,r:2.6,class:"ls-st-clefdot"},b),J("text",{x:40,y:c+18,class:"ls-st-time"},b,String(s)),J("text",{x:40,y:c+38,class:"ls-st-time"},b,"4"),J("text",{x:10,y:f,class:"ls-st-rowlabel"},b,"Note"),J("text",{x:10,y:18,class:"ls-st-rowlabel"},b,"Finger");let D=0,G=new Map,E=o,L=0;e.forEach((k,_)=>{const M=J("g",{class:"ls-st-note"},b),S=w[_],y=l[_],$=mr(k.beats);if(y.rest)this._drawRest(M,S,h(Me+4),$);else{const N=y.heads,X=$.base<=1,V=(N[0].step+N[N.length-1].step)/2<Me+4;for(const U of N){const Y=h(U.step);for(let q=Me-2;q>=U.step;q-=2)J("line",{x1:S-10,x2:S+10,y1:h(q),y2:h(q),class:"ls-st-ledger"},M);for(let q=Me+10;q<=U.step;q+=2)J("line",{x1:S-10,x2:S+10,y1:h(q),y2:h(q),class:"ls-st-ledger"},M);const R=G.has(U.step)?G.get(U.step):0;U.acc!==R&&(J("text",{x:S-12,y:Y+5,class:"ls-st-acc"},M,pr[U.acc]),G.set(U.step,U.acc)),J("ellipse",{cx:S,cy:Y,rx:6.2,ry:4.4,transform:`rotate(-20 ${S} ${Y})`,class:`ls-st-head${X?"":" open"}`},M),$.dot&&J("circle",{cx:S+10,cy:U.step%2===0?Y-3:Y,r:1.6,class:"ls-st-dot"},M)}if($.base<4){const U=h(N[0].step),Y=h(N[N.length-1].step),R=V?S+5.6:S-5.6,q=V?U:Y,T=V?Y-34:U+34;J("line",{x1:R,x2:R,y1:q,y2:T,class:"ls-st-stem"},M);const W=$.base===.5?1:$.base===.25?2:0;for(let te=0;te<W;te++){const fe=T+(V?te*7:-te*7),we=V?`M${R},${fe} c1,6 10,8 8,18 c2,-8 -4,-12 -8,-13 z`:`M${R},${fe} c1,-6 10,-8 8,-18 c2,8 -4,12 -8,13 z`;J("path",{d:we,class:"ls-st-flag"},M)}$.triplet&&J("text",{x:S,y:V?T-4:T+12,class:"ls-st-trip"},M,"3")}if(y.ottava){const U=h(N[N.length-1].step);J("text",{x:S,y:Math.max(32,(V?U-38:U)-10),class:"ls-st-8va"},M,"8va")}if(this.opts.bowMarks){const U=h(N[N.length-1].step),Y=Math.max(30,Math.min(c-8,U-12));L++%2===0?J("path",{d:`M${S-6},${Y} L${S-6},${Y-9} L${S+6},${Y-9} L${S+6},${Y}`,class:"ls-st-bowmark"},M):J("path",{d:`M${S-5},${Y-10} L${S},${Y} L${S+5},${Y-10}`,class:"ls-st-bowmark"},M)}const re=qi[k.string]??"currentColor";if(k.finger!=null){const U=this.opts.check==="harmonic"&&k.offset===12;J("text",{x:S,y:18,class:"ls-st-finger",fill:re},M,U?"◦":String(k.finger)).classList.toggle("hidden-name",!this.showNames)}const ce=k.midis.map(U=>{const Y=Vn(U,k.flat);return Y.letter+(Y.acc===1?"♯":Y.acc===-1?"♭":"")}).join("+");J("text",{x:S,y:f,class:"ls-st-name",fill:re},M,ce).classList.toggle("hidden-name",!this.showNames),J("text",{x:S,y:f+15,class:"ls-st-str"},M,k.string!=null?nt[k.string].name:"").classList.toggle("hidden-name",!this.showNames)}E+=k.beats,x[D]!=null&&Math.abs(E/s-Math.round(E/s))<1e-6&&(G=new Map,D++),this._items.push({g:M,x:S})}),this.wrap.appendChild(b),this.setCurrent(-1)}_drawRest(e,t,s,i){if(i.base>=2){const o=i.base===4?s-Qs:s-4;J("rect",{x:t-6,y:o,width:12,height:5,class:"ls-st-rest"},e);return}if(i.base===1){J("path",{d:`M${t-2},${s-14} l6,7 l-5,6 l6,7 c-5,-2 -8,1 -4,6`,class:"ls-st-restq"},e);return}J("circle",{cx:t-2,cy:s-4,r:2.4,class:"ls-st-rest"},e),J("path",{d:`M${t-2},${s-3} l7,-2 l-5,14`,class:"ls-st-restq"},e)}setShowNames(e){this.showNames=e;for(const t of this.wrap.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))t.classList.toggle("hidden-name",!e)}revealName(e){const t=this._items[e];if(t)for(const s of t.g.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))s.classList.remove("hidden-name")}setCurrent(e){var i,o;const t=this._items[e];for(const a of this._items)a.g.classList.remove("current");if(!t){this.highlight.setAttribute("x",-100);return}t.g.classList.add("current"),this.highlight.setAttribute("x",t.x-18);const s=t.x-this.wrap.clientWidth/3;(o=(i=this.wrap).scrollTo)==null||o.call(i,{left:Math.max(0,s),behavior:"smooth"})}setResult(e,t){const s=this._items[e];s&&(s.g.classList.remove("good","ok","bad"),t&&s.g.classList.add(t==="clean"?"good":t==="late"?"ok":"bad"))}clearResults(){for(const e of this._items)e.g.classList.remove("good","ok","bad")}}const Vi="vaw.bowcoach.calibration.v1",Ze={tasto:1.5,sweet:2.4,bridge:3.8,clean:.75,calibrated:!1};function Ar(){try{const n=localStorage.getItem(Vi);return n?{...Ze,...JSON.parse(n)}:{...Ze}}catch{return{...Ze}}}function br(n){try{localStorage.setItem(Vi,JSON.stringify(n))}catch{}}const Ie=2048;let xt=null;function Dr(n,e,t,s,i){const o=2*Math.PI*s/i,a=2*Math.cos(o);let r=0,l=0;for(let d=0;d<t;d++){const c=n[e+d]*xt[d]+a*r-l;l=r,r=c}return r*r+l*l-a*r*l}class Er{constructor(){this.cal=Ar(),this._levels=[],this._smooth=null,this.reset()}reset(){this._levels=[],this._smooth=null,this.last=null}setCalibration(e){this.cal={...e},br(this.cal)}analyze(e,t,s){const i=performance.now();if(!e||e.length<Ie)return this.last=null;if(!xt){xt=new Float32Array(Ie);for(let L=0;L<Ie;L++)xt[L]=.5-.5*Math.cos(2*Math.PI*L/(Ie-1))}const o=e.length-Ie;let a=0,r=0;for(let L=0;L<Ie;L++){const k=e[o+L];a+=k*k;const _=k*xt[L];r+=_*_}const l=Math.sqrt(a/Ie),d=20*Math.log10(l+1e-9);for(s&&d>-55?this._levels.push({t:i,rms:l}):s||(this._levels=[]);this._levels.length&&i-this._levels[0].t>1200;)this._levels.shift();if(!s||d<-55||s>1400)return this.last={sounding:!!s&&d>=-55,tooHigh:!!s&&s>1400,db:d,rms:l},this.last;const c=Math.max(3,Math.min(40,Math.floor(Math.min(7e3,.45*t)/s))),h=Math.min(8,c);let u=0,p=0,f=0;for(let L=1;L<=c;L++){const _=3*Dr(e,o,Ie,s*L,t)/Ie;u+=_,L<=h&&(p+=_,f+=L*_)}const m=Math.max(0,Math.min(1,u/(r+1e-12))),g=p>0?f/p:1;let C=null;if(this._levels.length>20&&i-this._levels[0].t>700){const L=this._levels.map(M=>M.rms),k=L.reduce((M,S)=>M+S,0)/L.length,_=Math.sqrt(L.reduce((M,S)=>M+(S-k)**2,0)/L.length);C=Math.max(0,Math.min(1,1-_/(k+1e-9)/.35))}const w=this._smooth,x=.25;this._smooth=w?{brightness:w.brightness+x*(g-w.brightness),harmonicity:w.harmonicity+x*(m-w.harmonicity)}:{brightness:g,harmonicity:m};const F=this.lanePosition(this._smooth.brightness),b=this._smooth.harmonicity;let D="clean";const G=Math.max(.5,Math.min(.95,this.cal.clean??.75));b<G*.55?D=d>-32?"scratchy":"airy":b<G*.8&&(D="rough");const E=F<.3?"bridge":F>.7?"tasto":"sweet";return this.last={sounding:!0,db:d,rms:l,f0:s,brightness:this._smooth.brightness,harmonicity:b,steadiness:C,lanePos:F,lane:E,quality:D},this.last}lanePosition(e){const{tasto:t,sweet:s,bridge:i}=this.cal;let o;return e>=s?o=.5-.35*(e-s)/Math.max(.2,i-s):o=.5+.35*(s-e)/Math.max(.2,s-t),Math.max(.04,Math.min(.96,o))}}function Xs(n){return!n||!n.sounding?{text:"Play a long note so I can listen to your bow.",mood:""}:n.tooHigh?{text:"This note is too high for the Bow Coach to judge.",mood:""}:n.quality==="scratchy"?{text:"Scratchy! Use a little less weight, or a bit more bow speed.",mood:"bad"}:n.quality==="airy"?{text:"Airy and whispery. Sink more arm weight into the string.",mood:"bad"}:n.lane==="bridge"?{text:"Very bright and glassy: the bow is drifting towards the bridge.",mood:"warn"}:n.lane==="tasto"?{text:"Soft and flutey: the bow is drifting over the fingerboard.",mood:"warn"}:n.steadiness!=null&&n.steadiness<.45?{text:"Good spot! Now keep the bow speed even so the sound stays steady.",mood:"warn"}:n.quality==="rough"?{text:"Nearly there. Keep the bow straight, parallel to the bridge.",mood:"warn"}:{text:"Beautiful tone! Right in the sweet spot.",mood:"good"}}const Br="http://www.w3.org/2000/svg";function ye(n,e={},t=null,s=null){const i=document.createElementNS(Br,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}function ne(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Re=260,qt=150,kt=22,qs=128,Qe=n=>kt+6+n*(qs-kt-12),ys={bridge:"near the bridge",sweet:"in the sweet spot",tasto:"near the fingerboard"};class Wn{constructor(e,t,{compact:s=!1}={}){this.analyzer=t,this.root=ne("div",`bc-root${s?" compact":""}`);const i=ne("div","bc-head");i.append(ne("span","bc-title","Bow Coach")),this.calBtn=ne("button","bc-cal-btn",t.cal.calibrated?"Re-calibrate":"Calibrate"),this.calBtn.addEventListener("click",()=>this.openCalibration()),i.appendChild(this.calBtn),this.root.appendChild(i);const o=ye("svg",{viewBox:`0 0 ${Re} ${qt}`,class:"bc-svg"}),a=["#e9a3a3","#f1d39a","#a9d8a4","#a9d8a4","#a9c4ec"];for(let l=0;l<5;l++){const d=Qe(l/5),c=Qe((l+1)/5);ye("rect",{x:20,y:d,width:Re-40,height:c-d,fill:a[l],opacity:.55},o)}this.targetRect=ye("rect",{x:18,y:0,width:Re-36,height:0,class:"bc-target"},o);for(let l=0;l<4;l++){const d=70+l*40;ye("line",{x1:d,x2:d,y1:kt-4,y2:qt-4,class:"bc-string","stroke-width":2.4-l*.4},o)}ye("rect",{x:40,y:kt-10,width:Re-80,height:9,rx:3,class:"bc-bridge"},o),ye("text",{x:Re/2,y:kt-13,class:"bc-label"},o,"BRIDGE"),ye("rect",{x:46,y:qs,width:Re-92,height:qt-qs,rx:3,class:"bc-board"},o),ye("text",{x:Re/2,y:qt-6,class:"bc-label light"},o,"FINGERBOARD"),ye("text",{x:4,y:Qe(.1)+4,class:"bc-side"},o,"1"),ye("text",{x:4,y:Qe(.5)+4,class:"bc-side"},o,"3"),ye("text",{x:4,y:Qe(.9)+4,class:"bc-side"},o,"5"),this.bow=ye("g",{class:"bc-bow idle"},o),ye("rect",{x:4,y:-4,width:Re-8,height:8,rx:4,class:"bc-bow-stick"},this.bow),ye("rect",{x:8,y:-1.5,width:Re-16,height:3,class:"bc-bow-hair"},this.bow),this.root.appendChild(o),this.verdict=ne("div","bc-verdict","Play a long note so I can listen to your bow."),this.root.appendChild(this.verdict);const r=ne("div","bc-meters");this.cleanBar=this._meter(r,"Clean tone"),this.steadyBar=this._meter(r,"Even bow"),this.root.appendChild(r),s||this.root.appendChild(ne("p","bc-note","The coach listens to the sound: bright and glassy means the bow is near the bridge, soft and flutey means it is over the fingerboard, noise means too much weight or too slow a bow. Calibrate once on your own violin for the best results.")),e.appendChild(this.root),this._target=null}_meter(e,t){const s=ne("div","bc-meter");s.appendChild(ne("span","bc-meter-l",t));const i=ne("div","bc-meter-bar"),o=ne("div","bc-meter-fill");return i.appendChild(o),s.appendChild(i),e.appendChild(s),o}setTarget(e){this._target=e;const s={bridge:[0,.3],sweet:[.3,.7],tasto:[.7,1]}[e];if(!s){this.targetRect.setAttribute("height",0);return}const i=Qe(s[0]);this.targetRect.setAttribute("y",i-1),this.targetRect.setAttribute("height",Qe(s[1])-i+2)}update(e){var l;if((l=this._calFeed)==null||l.call(this,e),!e||!e.sounding||e.tooHigh||e.lanePos==null){this.bow.classList.add("idle");const d=Xs(e);this.verdict.textContent=d.text,this.verdict.className="bc-verdict",this.cleanBar.style.width="0%",this.steadyBar.style.width="0%";return}this.bow.classList.remove("idle"),this.bow.setAttribute("transform",`translate(0 ${Qe(e.lanePos)})`);const t=Xs(e);let s=t.text,i=t.mood;this._target&&this._target!=="sweet"&&e.quality!=="scratchy"&&e.quality!=="airy"&&(e.lane===this._target?(s=`Yes! That's the sound ${ys[this._target]}.`,i="good"):s=`Aim for the lane ${ys[this._target]}. You're ${ys[e.lane]}.`),this.verdict.textContent=s,this.verdict.className=`bc-verdict ${i}`,this.bow.classList.toggle("good",i==="good");const o=this.analyzer.cal.clean??.75,a=Math.max(0,Math.min(1,e.harmonicity/o));this.cleanBar.style.width=`${a*100}%`,this.cleanBar.className=`bc-meter-fill ${a>.8?"good":a>.55?"ok":"bad"}`;const r=e.steadiness??0;this.steadyBar.style.width=`${r*100}%`,this.steadyBar.className=`bc-meter-fill ${r>.6?"good":r>.4?"ok":"bad"}`}openCalibration(){const e=[{key:"sweet",title:"Your best sound",text:"Play the open A string with your most beautiful sound, halfway between the bridge and the fingerboard. Keep it going."},{key:"tasto",title:"Near the fingerboard",text:"Now move the bow over the end of the fingerboard and play softly. It should sound gentle and flutey."},{key:"bridge",title:"Near the bridge",text:"Now play close to the bridge. It will sound bright and glassy. That is OK for this step!"}],t={};let s=0;const i=ne("div","bc-cal"),o=ne("div","bc-cal-box");i.appendChild(o),document.body.appendChild(i);const a=()=>{this._calFeed=null,i.remove()},r=()=>{const c=t.sweet;if(!c){a();return}const h={sweet:c.b,tasto:t.tasto?Math.min(t.tasto.b,c.b-.25):c.b-(Ze.sweet-Ze.tasto),bridge:t.bridge?Math.max(t.bridge.b,c.b+.35):c.b+(Ze.bridge-Ze.sweet),clean:Math.max(.5,Math.min(.95,c.h)),calibrated:!0};this.analyzer.setCalibration(h),this.calBtn.textContent="Re-calibrate",o.innerHTML="",o.append(ne("h3",null,"All set!"),ne("p",null,"The Bow Coach now knows what your violin sounds like."));const u=ne("button","ls-btn primary","Done");u.addEventListener("click",a),o.appendChild(u)},l=()=>{const c=e[s];o.innerHTML="",o.append(ne("div","ls-eyebrow",`Calibrate · step ${s+1} of ${e.length}`),ne("h3",null,c.title),ne("p",null,c.text));const h=ne("div","bc-meter-bar big"),u=ne("div","bc-meter-fill good");h.appendChild(u);const p=ne("div","bc-cal-status","Waiting for sound…");o.append(h,p);const f=ne("div","ls-result-btns");if(s>0){const b=ne("button","ls-btn","Skip this step");b.addEventListener("click",d),f.appendChild(b)}const m=ne("button","ls-btn ghost","Cancel");m.addEventListener("click",a),f.appendChild(m),o.appendChild(f);const g=[],C=[];let w=performance.now(),x=0;const F=2500;this._calFeed=b=>{const D=performance.now(),G=Math.min(100,D-w);if(w=D,b&&b.sounding&&!b.tooHigh&&b.brightness!=null?(x+=G,g.push(b.brightness),C.push(b.harmonicity),p.textContent="Listening… keep playing"):p.textContent="Waiting for sound…",u.style.width=`${Math.min(100,x/F*100)}%`,x>=F){const E=L=>L.slice().sort((k,_)=>k-_)[Math.floor(L.length/2)];t[c.key]={b:E(g),h:E(C)},d()}}};function d(){s++,s>=e.length?r():l()}l()}}const yr="http://www.w3.org/2000/svg",Vs=["frog","lower middle","upper middle","tip"];function _e(n,e={},t=null,s=null){const i=document.createElementNS(yr,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}function Ke(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Cr=360,Pe=42,Ye=336,Gr=["FROG","LOWER MID","UPPER MID","TIP"],Ct=(Ye-Pe)/4;class vr{constructor(e){this.root=Ke("div","bz-root hidden");const t=Ke("div","bz-head");t.append(Ke("span","bc-title","Bow zones")),this.countEl=Ke("span","bz-count","–"),this.dirEl=Ke("span","bz-dir","Get ready"),t.append(this.countEl,this.dirEl),this.root.appendChild(t);const s=_e("svg",{viewBox:`0 0 ${Cr} 96`,class:"bz-svg"});this.zoneRects=[];for(let o=0;o<4;o++){const a=_e("rect",{x:Pe+o*Ct+1,y:34,width:Ct-2,height:24,rx:4,class:"bz-zone"},s);this.zoneRects.push(a),_e("text",{x:Pe+(o+.5)*Ct,y:14,class:"bz-zname"},s,Gr[o]),_e("text",{x:Pe+(o+.5)*Ct-13,y:84,class:"bz-cnt down"},s,String(o+1)),_e("text",{x:Pe+(o+.5)*Ct+13,y:84,class:"bz-cnt up"},s,String(8-o))}_e("rect",{x:Pe-4,y:22,width:Ye-Pe+10,height:7,rx:3,class:"bz-stick"},s),_e("rect",{x:8,y:22,width:36,height:36,rx:6,class:"bz-frog"},s),_e("path",{d:`M${Ye+4},22 L${Ye+16},22 L${Ye+10},58 L${Ye},58 Z`,class:"bz-tip"},s),this.marker=_e("g",{class:"bz-marker idle"},s),_e("line",{x1:0,x2:0,y1:18,y2:66,class:"bz-string"},this.marker),_e("circle",{cx:0,cy:46,r:7,class:"bz-dot"},this.marker),this.root.appendChild(s);const i=Ke("div","bz-legend");i.append(Ke("span","down","⊓ Down-bow: 1 2 3 4 (frog → tip)"),Ke("span","up","V Up-bow: 5 6 7 8 (tip → frog)")),this.root.appendChild(i),this.msg=Ke("div","bz-msg","Use the whole bow: one zone per count, the same amount of bow on every beat."),this.root.appendChild(this.msg),e.appendChild(this.root)}show(e){this.root.classList.toggle("hidden",!e)}setProgress(e,t,s){if(e==null){this.marker.classList.add("idle"),this.countEl.textContent="–",this.dirEl.textContent="Get ready";for(const o of this.zoneRects)o.classList.remove("now");return}this.marker.classList.remove("idle"),this.marker.setAttribute("transform",`translate(${Pe+e*(Ye-Pe)} 0)`),this.countEl.textContent=String(t),this.dirEl.textContent=s==="down"?"Down-bow ⟶ towards the tip":"⟵ Up-bow towards the frog",this.dirEl.className=`bz-dir ${s}`;const i=Math.min(3,Math.floor(e*4+(s==="up"?1e-4:0)));this.zoneRects.forEach((o,a)=>o.classList.toggle("now",a===i))}setZoneResults(e){this.zoneRects.forEach((t,s)=>{t.classList.remove("good","ok","bad"),e!=null&&e[s]&&t.classList.add(e[s])})}setMessage(e,t=""){this.msg.textContent=e,this.msg.className=`bz-msg ${t}`}}function Fr(n){const e=n.map(c=>{if(!c||c.length<3)return null;const h=c.slice().sort((u,p)=>u-p);return h[Math.floor(h.length/2)]}),t=e.map((c,h)=>c==null?h:-1).filter(c=>c>=0),s=e.filter(c=>c!=null);if(s.length===0)return{even:!1,results:["bad","bad","bad","bad"],weakest:null,loudest:null,spread:99,missing:t};const i=Math.max(...s),o=Math.min(...s),a=e.map(c=>c==null?"bad":i-c<=4?"good":i-c<=8?"ok":"bad");let r=null,l=null;e.forEach((c,h)=>{c!=null&&((r==null||c<e[r])&&(r=h),(l==null||c>e[l])&&(l=h))}),t.length&&(r=t[0]);const d=i-o;return{even:t.length===0&&d<=8,results:a,weakest:r,loudest:l,spread:d,missing:t}}function wr(n){return n.even?"Even all the way. Lovely whole bow!":n.missing.length?`The sound stopped in the ${Vs[n.missing[0]]} zone. Keep the bow moving and on the string the whole time.`:n.weakest===3?"The sound faded at the tip. Lean a little more weight into the index finger there.":n.weakest===0?"The sound was weak at the frog. Don't rush the start: one zone per count.":n.loudest===0?"Too heavy at the frog. Let the bow’s own weight do the work there.":`The ${Vs[n.weakest]} zone was quieter. Keep the same bow speed through every zone.`}const Ws={violin:{name:"My violin",color:"#ff8a3d"},reading:{name:"Reading music",color:"#7b5cff"},bowing:{name:"Bowing",color:"#2ec4b6"},sound:{name:"Sound science",color:"#4d9de0"},people:{name:"Famous people",color:"#ff6a8e"}},gt=[{id:"strings",cat:"violin",title:"Four strings",text:"The violin has four strings: G, D, A and E, from the lowest to the highest. A trick to remember them: Good Dogs Always Eat!",q:"Which violin string is the lowest?",options:["G","E","A"]},{id:"bow-signs",cat:"bowing",title:"Bow signs",text:"This sign ⊓ means down-bow: pull the bow from the frog towards the tip. This sign V means up-bow: push it from the tip back to the frog.",q:"Which sign means down-bow?",options:["⊓","V"]},{id:"bow-hair",cat:"bowing",title:"The bow’s hair",text:"Bow hair is usually horse hair from a horse’s tail: about 150 to 200 hairs in one bow!",q:"What is bow hair usually made of?",options:["Horse hair","Spaghetti","Feathers"]},{id:"rosin",cat:"bowing",title:"Rosin",text:"Rosin is made from the sticky sap of pine trees. It helps the bow hair grip the string. Without rosin, the bow slides and makes almost no sound.",q:"What does rosin help the bow do?",options:["Grip the string","Shine in the dark","Stay cold"]},{id:"bridge",cat:"violin",title:"The bridge",text:"The bridge holds the strings up. It is not glued! The strings press it down onto the violin, and it passes their wiggles into the wooden body.",q:"What holds the bridge in place?",options:["The strings pressing down","Glue","Tiny nails"]},{id:"scroll",cat:"violin",title:"Scroll and pegs",text:"The curly top of the violin is called the scroll. Just below it are the pegs. Turning a peg makes its string tighter (higher) or looser (lower).",q:"What are the pegs for?",options:["Tuning the strings","Hanging up the bow","Holding the chin rest"]},{id:"f-holes",cat:"violin",title:"F-holes",text:"The two holes in the top of the violin are shaped like a curly letter f. They let the sound out of the hollow body.",q:"Which letter do the sound holes look like?",options:["f","o","x"]},{id:"sound-post",cat:"violin",title:"The sound post",text:"Inside the violin, under the bridge, stands a small wooden stick called the sound post. In French it is called “l’âme”: the soul!",q:"What is the sound post called in French?",options:["The soul","The nose","The tail"]},{id:"staff",cat:"reading",title:"The staff",text:"Music is written on five lines called the staff. Notes sit on the lines or in the spaces between them. The higher the note on the staff, the higher it sounds.",q:"How many lines does the staff have?",options:["5","4","10"]},{id:"clef",cat:"reading",title:"The treble clef",text:"Violin music uses the treble clef. It is also called the G clef, because its curl wraps around the line where G lives.",q:"Which note does the treble clef curl around?",options:["G","C","E"]},{id:"pizzicato",cat:"bowing",title:"Pizzicato",text:"Pizzicato means plucking the string with your finger instead of bowing. It is Italian for “pinched”.",q:"What do you do when the music says pizzicato?",options:["Pluck the string","Bow very fast","Sing"]},{id:"a440",cat:"sound",title:"A = 440",text:"Sound is wiggling air. When your A string is in tune, it wiggles 440 times every second! That is why tuners say “A = 440”.",q:"How many times a second does an in-tune A string vibrate?",options:["440","4","40,000"]},{id:"note-lengths",cat:"reading",title:"Long and short notes",text:"In 4/4 time, a whole note lasts 4 beats, a half note lasts 2 beats and a quarter note lasts 1 beat. The note’s shape tells you how long to play.",q:"How many beats is a half note in 4/4 time?",options:["2","1","4"]},{id:"rests",cat:"reading",title:"Rests",text:"A rest means: be silent. Rests are part of the music too, so you count them just like notes.",q:"What do you do at a rest?",options:["Stay silent and count","Play extra loud","Stop for good"]},{id:"sweet-spot",cat:"bowing",title:"The sweet spot",text:"The best sound usually comes from bowing about halfway between the bridge and the fingerboard. That is the sweet spot on the Bow Road!",q:"Where is the sweet spot?",options:["Between the bridge and the fingerboard","On the scroll","On the chin rest"]},{id:"fifths",cat:"sound",title:"Tuned in fifths",text:"Each violin string is five notes above the one before it: G, A, B, C, D. Count them on your fingers! Musicians call that a fifth.",q:"How far apart are the violin’s strings?",options:["A fifth","An octave","One note"]},{id:"octave",cat:"sound",title:"Octaves",text:"Two notes an octave apart have the same name, like low A and high A. The high one vibrates exactly twice as fast as the low one!",q:"How much faster does a note one octave higher vibrate?",options:["Twice as fast","The same speed","Ten times as fast"]},{id:"sharp-flat",cat:"reading",title:"Sharps and flats",text:"A sharp (♯) makes a note a little higher. A flat (♭) makes it a little lower. For a sharp, your finger moves a little closer to the bridge.",q:"Which sign makes a note higher?",options:["♯ sharp","♭ flat"]},{id:"ponticello",cat:"bowing",title:"Sul ponticello",text:"Italian for “on the little bridge”. Bowing very close to the bridge makes a bright, glassy, whistly sound. Composers sometimes ask for it on purpose!",q:"What does bowing near the bridge sound like?",options:["Bright and glassy","Soft and flutey","Like a drum"]},{id:"tasto",cat:"bowing",title:"Sul tasto",text:"Italian for “on the fingerboard”. Bowing over the end of the fingerboard makes a soft, flutey, dreamy sound.",q:"What does bowing over the fingerboard sound like?",options:["Soft and flutey","Bright and glassy","Like a drum"]},{id:"family",cat:"violin",title:"The violin family",text:"The violin has bigger cousins: the viola, the cello and the double bass. The bigger the instrument, the lower its sound.",q:"Which member of the violin family is the biggest?",options:["Double bass","Viola","Violin"]},{id:"slow-practice",cat:"bowing",title:"Slow is a superpower",text:"Great violinists practise slowly so they can play fast. Slow practice gives your fingers and bow time to learn exactly the right spot.",q:"Why do great violinists practise slowly?",options:["So their fingers learn the right spot","Because they are sleepy","To finish sooner"]},{id:"stradivari",cat:"people",title:"Antonio Stradivari",text:"Stradivari made violins in the town of Cremona, in Italy, about 300 years ago. Hundreds of his instruments are still played today!",q:"Where did Stradivari make his violins?",options:["Cremona, Italy","Paris, France","London, England"]},{id:"twinkle",cat:"people",title:"Mozart and Twinkle",text:"The tune of “Twinkle, Twinkle, Little Star” comes from an old French song. Mozart wrote twelve variations on it: twelve new ways to play the same tune!",q:"Who wrote twelve variations on the Twinkle tune?",options:["Mozart","Vivaldi","Stradivari"]},{id:"leopold",cat:"people",title:"Mozart’s dad",text:"Mozart’s father, Leopold, wrote a famous book about how to play the violin. It came out in 1756, the same year Wolfgang Mozart was born!",q:"Who wrote a violin book in the year Mozart was born?",options:["His father, Leopold","His sister","His teacher"]},{id:"vibrato",cat:"sound",title:"Vibrato",text:"Vibrato is a gentle rocking of the finger that makes the pitch wobble a tiny bit up and down. It makes the note shimmer, a bit like a singer’s voice.",q:"What makes vibrato?",options:["Rocking the finger","Shaking the violin","Bowing faster"]},{id:"vivaldi",cat:"people",title:"Antonio Vivaldi",text:"Vivaldi was a violinist and teacher in Venice, Italy. He wrote “The Four Seasons”, where the violins paint birdsong, thunderstorms and slippery ice.",q:"Which famous music did Vivaldi write?",options:["The Four Seasons","The Nutcracker","Twinkle, Twinkle"]},{id:"paganini",cat:"people",title:"Niccolò Paganini",text:"Paganini was a superstar violinist about 200 years ago. His 24 Caprices are still some of the hardest violin pieces ever written.",q:"How many Caprices did Paganini write?",options:["24","3","100"]}],_r=n=>n.options[0],xr=n=>gt.find(e=>e.id===n)||null,Wi="vaw.lessons.rewards.v1",Us=()=>({jar:0,golden:{},owned:[],equipped:{},chests:{},cards:[],quiz:{},bandSeen:0}),Mt=50;function kr(){try{const n=localStorage.getItem(Wi);if(n)return{...Us(),...JSON.parse(n)}}catch{}return Us()}let Z=kr();function ze(){try{localStorage.setItem(Wi,JSON.stringify(Z))}catch{}}const Ui=.7;function Zt(){return Z.jar}function Mr(n){return Z.jar+=n,ze(),Z.jar}function Vt(n,e){return Z.golden[`${n}#${e}`]||0}function Sr(n,e,t){const s=`${n}#${e}`;return t>(Z.golden[s]||0)?(Z.golden[s]=t,ze(),!0):!1}function Gt(n,e){return n>=3&&e>=Ui?"sparkly":["none","plain","colour","shiny"][Math.max(0,Math.min(3,n))]}const ot={none:"No sticker yet",plain:"Sticker",colour:"Colour sticker",shiny:"Shiny sticker",sparkly:"Sparkly sticker"},Un={none:0,plain:1,colour:2,shiny:3,sparkly:4};function St(n=Z.jar){return Math.floor(n/Mt)}function Lr(n){const e=Math.min(n,St()),t=Math.min(Z.bandSeen||0,e);return e<=t?[]:(Z.bandSeen=e,ze(),Array.from({length:e-t},(s,i)=>t+i))}const Kt=[{id:"balloon-sun",kind:"balloon",name:"Sunny balloon",color:"#ffc23d"},{id:"balloon-teal",kind:"balloon",name:"Ocean balloon",color:"#2ec4b6"},{id:"balloon-pink",kind:"balloon",name:"Bubblegum balloon",color:"#ff6a8e"},{id:"balloon-violet",kind:"balloon",name:"Galaxy balloon",color:"#7b5cff"},{id:"balloon-heart",kind:"balloon",name:"Heart balloon",color:"#ff4d6d",shape:"heart",rare:!0},{id:"balloon-star",kind:"balloon",name:"Star balloon",color:"#ffb703",shape:"star",rare:!0},{id:"ribbon-rainbow",kind:"ribbon",name:"Rainbow ribbon",rare:!0},{id:"ribbon-candy",kind:"ribbon",name:"Candy ribbon"},{id:"ribbon-ocean",kind:"ribbon",name:"Ocean ribbon"},{id:"hat-party",kind:"hat",name:"Party hat"},{id:"hat-bow",kind:"hat",name:"Hair bow"},{id:"hat-flower",kind:"hat",name:"Flower"},{id:"hat-crown",kind:"hat",name:"Golden crown",rare:!0},{id:"hat-wizard",kind:"hat",name:"Wizard hat",rare:!0}];function Tr(){return Kt.filter(n=>Z.owned.includes(n.id))}function et(n){const e=Z.equipped[n];return Kt.find(t=>t.id===e&&Z.owned.includes(e))||null}function Yi(n){const e=Kt.find(t=>t.id===n);!e||!Z.owned.includes(n)||(Z.equipped[e.kind]=Z.equipped[e.kind]===n?null:n,ze())}function $r(n=0){const e=Kt.filter(r=>!Z.owned.includes(r.id));if(!e.length)return Z.jar+=5,ze(),{bonus:5};const t=Math.min(.6,.15+n*.02),s=e.filter(r=>r.rare),i=e.filter(r=>!r.rare),o=s.length&&(Math.random()<t||!i.length)?s:i,a=o[Math.floor(Math.random()*o.length)];return Z.owned.push(a.id),Z.equipped[a.kind]||(Z.equipped[a.kind]=a.id),ze(),{item:a}}function Cs(n){const e=n==="plan"?`plan:${it()}`:n;return Z.chests[e]?!1:(Z.chests[e]=Date.now(),ze(),!0)}function Nr(){Z=Us(),ze()}function Ji(){return Z.cards.map(xr).filter(Boolean)}function Or(){const n=gt.filter(s=>!Z.cards.includes(s.id));if(!n.length)return null;const e=n.slice(0,3),t=e[Math.floor(Math.random()*e.length)];return Z.cards.push(t.id),ze(),t}function zr(){const n=Ji();if(!n.length)return gt[0];const e=t=>{const s=Z.quiz[t.id];return s?(s.lastRight?0:-1e11)+s.at:-1e12};return n.slice().sort((t,s)=>e(t)-e(s))[0]}function Ir(n,e){const t=Z.quiz[n]||{asked:0,right:0};t.asked++,e&&t.right++,t.lastRight=e,t.at=Date.now(),Z.quiz[n]=t,e&&(Z.jar+=3),ze()}const me="#2B2140",Rr=["idle","happy","curious","proud","play"],Kr=["golden","great","good","almost","hello"],Pr=["hat-party","hat-bow","hat-flower","hat-crown","hat-wizard"],Hr=["violin","drum","flute","cello","triangle","xylophone","harp","tuba","bells"],jr={golden:1300,great:900,good:800,almost:1e3,hello:1400},Qr="http://www.w3.org/2000/svg",Xr="#FF7E9D",Gs="#8E2F45",Yn="#FF8FA8",Le="#FFC93D",vt="#FFA9BE",Ys="#FFB52E",qr="#DE8B3A",Vr="#F7E0AE",Jn="#C9D8E6",Zn="translate(120 0) scale(-1 1)",I=(n,e,t,s=t)=>`M${n-t},${e}a${t},${s} 0 1,0 ${2*t},0a${t},${s} 0 1,0 ${-2*t},0Z`,vs=(n,e)=>n.replace(/-?\d+(\.\d+)?/g,t=>String(+(t*e).toFixed(2)));function Wr(n){if(n==="none"||n===me)return n;const e=parseInt(n.slice(1),16),t=(.299*(e>>16&255)+.587*(e>>8&255)+.114*(e&255))/255;return t>.8?"#FFFFFF":t>.5?"#FFFBF1":"#F1E7D4"}function Ur(n,e,t){const s=a=>n?Wr(a):a,i=(a,r,l,d)=>{const c=document.createElementNS(Qr,r);d&&c.setAttribute("class",d);for(const h in l)l[h]!=null&&c.setAttribute(h,l[h]);return a&&a.appendChild(c),c};return{lw:e,fw:t,mk:i,col:s,g:(a,r,l)=>i(a,"g",{transform:l},r),o:(a,r,l,d)=>i(a,"path",{d:r,fill:s(l),stroke:me,"stroke-width":e,"stroke-linejoin":"round"},d),f:(a,r,l,d,c=t)=>i(a,"path",{d:r,fill:s(l),stroke:me,"stroke-width":c,"stroke-linejoin":"round"},d),n:(a,r,l,d)=>i(a,"path",{d:r,fill:s(l)},d),l:(a,r,l=t,d=me,c="")=>i(a,"path",{d:r,fill:"none",stroke:s(d),"stroke-width":l,"stroke-linecap":"round","stroke-linejoin":"round"},`crit-ln ${c}`),t:(a,r,l,d)=>(i(a,"path",{d:r,fill:"none",stroke:me,"stroke-width":l+2*e,"stroke-linecap":"round","stroke-linejoin":"round"},"crit-tubeo"),i(a,"path",{d:r,fill:"none",stroke:s(d),"stroke-width":l,"stroke-linecap":"round","stroke-linejoin":"round"},"crit-tube"))}}const ei="M60,22 C80,22 93,33 93,50 C93,66 80,76 60,76 C40,76 27,66 27,50 C27,33 40,22 60,22Z",Yr="M60,22 C80,22 93,33 93,49 C93,52.5 92.4,55.5 91.3,58.2 L96.5,62.6 L89.2,63.8 C83.5,71.5 73,76 60,76 C47,76 36.5,71.5 30.8,63.8 L23.5,62.6 L28.7,58.2 C27.6,55.5 27,52.5 27,49 C27,33 40,22 60,22Z",Jr="M60,22 C79,22 92,33 92.6,48 C92.7,51 92.3,53.5 91.6,56 L99.5,61 L90.2,64.6 C85,71.2 74,76.5 60,76.5 C46,76.5 35,71.2 29.8,64.6 L20.5,61 L28.4,56 C27.7,53.5 27.3,51 27.4,48 C28,33 41,22 60,22Z",ti={bear:{m:"#C98B5B",d:"#A56A3E",l:"#F7E1C3",p:"#F7E1C3",s:1,k:1.14,o:-.9,bw:1.1,ep:[41,33],tp:[46,100],fb:[60,46.5,77],tie:"#2EC4B6",hat:[60,26.5,6,1]},dog:{m:"#8FBAF0",d:"#5B8FD8",l:"#F0F6FF",p:"#F0F6FF",s:.97,k:.95,o:-1.7,ep:[38,27],tp:[47,99],fb:[60,47.5,80],tie:"#FF7A59",hat:[60,26.5,6,1]},cat:{m:"#F8CA4B",d:"#E59E22",l:"#FFF5D2",p:vt,s:.97,k:1,o:0,ep:[43,31],tp:[48,103],fb:[60,44,85],tie:"#7B5CFF",hat:[60,27,6,1],head:Yr},bird:{m:"#FF8D8D",d:"#EA6474",l:"#FFE9E0",p:vt,s:.93,k:.84,o:-.4,ep:[60,25],tp:[47,104],fb:[60,42.5,75],tie:"#2EC4B6",hat:[66,27.5,14,.95],arm:"wing",feet:Ys},fox:{m:"#FF8A3C",d:"#DB5F1E",l:"#FFF6EA",p:"#5A3440",s:.97,k:.92,o:-2.3,ep:[42,31],tp:[48,103],fb:[60,42,90],tie:"#2EC4B6",hat:[60,27,6,1],head:Jr,rim:!0},owl:{m:"#A97B5C",d:"#7E563E",l:"#F5E4C8",p:"#F5E4C8",s:.95,k:1.2,o:-.3,ep:[40,32],tp:[47,104],fb:[60,43.5,84],tie:"#FF6A6A",hat:[60,26.5,6,1],arm:"wing",feet:Ys,eye:1.14},bunny:{m:"#EEE7F8",d:"#CFC2E8",l:"#FFFFFF",p:vt,s:.94,k:.9,o:-2.9,ep:[45,33],tp:[46,101],fb:[60,40.5,82],tie:"#FF8FB3",hat:[60,27,6,1]},hedgehog:{m:"#F3D5B0",d:"#8B6349",l:"#FDF0DE",p:"#E9B58E",s:.94,k:1.06,o:-3.4,ep:[37,33],tp:[60,100],fb:[60,43.5,85],tie:"#5BB8F0",hat:[60,27.5,6,1],rim:!0},squirrel:{m:"#D8703E",d:"#AC4F28",l:"#FCE3C8",p:"#FCE3C8",s:.94,k:.8,o:-.6,ep:[43,31],tp:[48,104],fb:[60,43,88],tie:"#3FBF8F",hat:[60,27,6,1]},deer:{m:"#DDA873",d:"#B37E4B",l:"#FDF1DA",p:vt,s:.95,k:1.04,o:-1.9,ep:[38,34],tp:[46,101],fb:[60,42.5,95],tie:"#FF8FB3",hat:[60,27,6,1]},turtle:{m:"#86D17A",d:"#4FA356",l:"#EDF8CC",p:"#EDF8CC",s:.96,k:1.3,o:-2.6,ep:[40,30],tp:[46,107],fb:[60,49,72],tie:"#FF9F45",hat:[60,26.5,6,1]},mouse:{m:"#C4C2D8",d:"#9D9ABA",l:"#F5F3FA",p:vt,s:.9,k:.78,o:-1.4,ep:[39,35],tp:[47,104],fb:[60,44,90],tie:"#7B5CFF",hat:[60,26.5,6,1]}};function si(n,e,t,s){switch(t){case"bear":n.o(e,I(36.5,28.5,9.6),s.m),n.n(e,I(36.5,29,4.8),s.l);break;case"dog":n.o(e,"M38.5,24.5 C28.5,23 20.6,31 20,45 C19.7,54.5 23,61.5 28,61.5 C33,61.5 35.2,54.5 35.6,46.5 C36,38.5 38.2,32.5 41.8,28Z",s.d);break;case"cat":n.o(e,"M31,41 C29.5,29 31.5,17 35,9.8 C36,7.8 38,7.8 39.4,9.2 C45.5,14.5 51.5,20.5 57,27Z",s.m),n.n(e,"M35.6,31 C35,24.5 36,19 37.6,15 C41.5,18.5 45,22 48.5,26Z",s.p);break;case"fox":n.o(e,"M29.5,43 C27,30 28.5,16 32.5,6.5 C33.5,4.5 35.8,4.5 37.2,6 C44.5,13 51.5,20 57.5,27.5Z",s.m),n.n(e,"M34,33 C33,25.5 33.8,18.5 35.6,12.5 C40,17 44.5,22 48.5,27.5Z",s.p);break;case"owl":n.o(e,"M31.5,41 C29,31.5 28.6,22.5 30.2,14 C30.5,12.6 31.8,12.2 33,12.8 C39.5,16.5 45.5,21.5 51,28Z",s.d);break;case"bunny":n.o(e,"M39,36 C33.5,24 33.5,9.5 40.5,3.5 C41.8,2.4 43.6,2.6 44.6,4 C50,11.5 52.5,24 51.5,34Z",s.m),n.n(e,"M41.6,31 C38.6,22 38.9,12.5 42,8.6 C45.5,13 47.5,22 47,30.5Z",s.p);break;case"hedgehog":n.o(e,I(34.5,33.5,5.6),s.m),n.n(e,I(34.5,34,2.6),s.p);break;case"squirrel":n.o(e,"M32.5,40 C30.5,30 31.2,20 33.5,13 L35.5,5.5 L39.5,11.5 C45.5,16.5 51.5,22 56,27.5Z",s.m),n.n(e,"M36,31 C35.5,25 36.2,19.5 37.6,15.5 C41.5,19 45,22.5 48,26Z",s.l);break;case"deer":n.o(e,"M37,37.5 C28.5,38 20,33 15.5,24.5 C15,23.2 15.8,22 17,22 C26.5,21.5 35.5,25.5 41.5,32.5Z",s.m),n.n(e,"M34.5,34 C29,33.5 23.5,30.5 20,26 C26,26 31.5,28.5 35.5,32Z",s.p);break;case"mouse":n.o(e,I(31.5,27.5,13),s.m),n.n(e,I(31.5,28,7.8),s.p);break}}function Zr(n,e,t,s){t==="hedgehog"?n.o(e,"M27,60 L19,53 L26,47 L19,39 L28,35 L24,25 L34,25 L33,14.5 L43,19 L46,8.5 L55,16 L61,6.5 L67,16 L75,9 L78,19.5 L88,15.5 L87,26 L97,26.5 L92.5,35.5 L101,40 L94.5,47 L101.5,53.5 L93,60Z",s.d):t==="deer"&&n.t(e,"M48,27 C46,21 45.5,15 47,8.5 M46.2,17.5 C43,16 40.8,13.5 40,10 M72,27 C74,21 74.5,15 73,8.5 M73.8,17.5 C77,16 79.2,13.5 80,10",2.6,"#A9743F")}function ec(n,e,t,s){switch(t){case"bear":n.n(e,I(60,62.5,12,8.8),s.l);break;case"dog":n.n(e,I(74.6,52,12,13),s.d),n.n(e,I(60,62.5,11.5,8.6),s.l);break;case"cat":n.l(e,"M60,25.5 v5.5 M52.6,26.6 l1.2,5 M67.4,26.6 l-1.2,5",2.6,s.d),n.n(e,I(60,63.2,10,6.4),s.l);break;case"bird":n.n(e,I(60,63,18,10.5),s.l);break;case"fox":n.n(e,"M27.4,50 C35,53 42,62.5 60,57.5 C78,62.5 85,53 92.6,50 L91.6,56 L99.5,61 L90.2,64.6 C85,71.2 74,76.5 60,76.5 C46,76.5 35,71.2 29.8,64.6 L20.5,61 L28.4,56Z",s.l);break;case"owl":n.n(e,`${I(45.4,52.4,14,14.4)}${I(74.6,52.4,14,14.4)}`,s.l),n.n(e,"M52,23.2 Q60,21.5 68,23.2 L60,32Z",s.d);break;case"bunny":n.n(e,I(60,63.2,10.5,6.6),s.l);break;case"hedgehog":n.n(e,"M31.5,39.5 C36.5,29 47,22 60,22 C73,22 83.5,29 88.5,39.5 L82,35 L78,40.5 L72,33.5 L66.5,39 L60,32.5 L53.5,39 L48,33.5 L42,40.5 L38,35Z",s.d),n.n(e,I(60,62.5,11,8.2),s.l);break;case"squirrel":n.n(e,I(60,63.5,14,7.6),s.l);break;case"deer":n.n(e,`${I(52.5,29.5,1.9)}${I(60,26.8,2.1)}${I(67.5,29.5,1.9)}`,s.l),n.n(e,I(60,63,11.5,8.2),s.l);break;case"turtle":n.n(e,`${I(49.5,28.5,2.6,1.9)}${I(60,26,3,2.1)}${I(70.5,28.5,2.6,1.9)}`,s.d);break;case"mouse":n.n(e,I(60,63.2,9.6,6.2),s.l);break}}const tc={bear:{nose:"big",mouth:"smile",my:63.2},dog:{nose:"big",mouth:"smile",my:63.2},cat:{nose:"pink",mouth:"w",my:63.4,whisk:!0},bird:{mouth:"beak"},fox:{nose:"mid",mouth:"smile",my:63.6},owl:{mouth:"beak"},bunny:{nose:"pink",mouth:"w",my:63.4,teeth:!0},hedgehog:{nose:"big",mouth:"smile",my:63.2},squirrel:{nose:"mid",mouth:"w",my:63.6,teeth:!0},deer:{nose:"big",mouth:"smile",my:63.4},turtle:{mouth:"wide",my:62.5},mouse:{nose:"pink",mouth:"w",my:63.4,whisk:!0}};function sc(n,e,t,s,i){const o=tc[t],a=s.eye||1,r=14.4,l=52.4;i||n.n(e,`${I(36,62.6,5,3.2)}${I(84,62.6,5,3.2)}`,Xr,"crit-blush");const d=n.g(e,"crit-eyes");for(const[u,p]of[["l",-1],["r",1]]){const f=60+p*r,m=n.g(d,`crit-eye crit-eye-${u}`);m.style.transformOrigin=`${f}px ${l}px`,n.f(m,I(f,l,7.5*a,8.6*a),"#FFFFFF");const g=4.7*a,C=n.mk(m,"path",{d:`${I(f,l+.5,g)}${I(f+g*.38,l+.5-g*.42,g*.36)}${I(f-g*.34,l+.5+g*.44,g*.17)}`,fill:me,"fill-rule":"evenodd"},"crit-pupil");C.style.transformOrigin=`${f}px ${l}px`,n.l(e,`M${f-7*a},${l+2.4} Q${f},${l-8*a} ${f+7*a},${l+2.4}`,n.lw*.9,me,`crit-arc crit-arc-${u}`)}if(o.mouth==="beak"){n.f(e,"M55.4,61.5 Q60,64.2 64.6,61.5 Q64.2,69 60,70 Q55.8,69 55.4,61.5Z",Gs,"crit-open crit-oh",n.fw*1.15),n.f(e,"M53.6,58 Q60,54.6 66.4,58 Q63.6,63.6 60,65.2 Q56.4,63.6 53.6,58Z",Ys,"crit-beak",n.fw*1.15);return}const c=o.my;o.nose==="big"?n.n(e,I(60,58.4,4.4,3.2),me):o.nose==="mid"?n.n(e,I(60,59,3.6,2.7),me):o.nose==="pink"?n.f(e,"M57.4,58.4 Q60,57.4 62.6,58.4 Q61.6,61.3 60,61.8 Q58.4,61.3 57.4,58.4Z",Yn):n.n(e,`${I(57.5,59.2,.95)}${I(62.5,59.2,.95)}`,me),o.whisk&&n.l(e,"M35.5,58.8 l-6.5,-1.3 M35.5,62.4 l-6.5,1 M84.5,58.8 l6.5,-1.3 M84.5,62.4 l6.5,1",n.fw*.8,me,"crit-whisk");const h={smile:`M60,${c-3} V${c-.4} M54.6,${c-.8} Q60,${c+5} 65.4,${c-.8}`,w:`M60,${c-2.2} V${c} M54,${c-.8} Q57,${c+3.4} 60,${c} Q63,${c+3.4} 66,${c-.8}`,wide:`M52,${c-.5} Q60,${c+6.5} 68,${c-.5}`}[o.mouth];n.l(e,h,n.fw,me,"crit-smile"),o.teeth&&n.f(e,`M57.7,${c+1.3} h4.6 v3.2 q-2.3,1.3 -4.6,0Z M60,${c+1.3} v3.6`,"#FFFFFF","crit-smile crit-teeth",n.fw*.8),n.f(e,`M53.4,${c-1} Q60,${c+1.6} 66.6,${c-1} Q66.2,${c+8.2} 60,${c+8.2} Q53.8,${c+8.2} 53.4,${c-1}Z`,Gs,"crit-open"),n.n(e,`M56.4,${c+5.9} Q60,${c+2.8} 63.6,${c+5.9} Q62.6,${c+7.4} 60,${c+7.4} Q57.4,${c+7.4} 56.4,${c+5.9}Z`,Yn,"crit-open crit-tongue"),n.f(e,I(60,c+2.6,2.5,3),Gs,"crit-oh")}function nc(n,e,t,s){switch(t){case"bear":n.o(e,I(41,99,6.6),s.m);break;case"dog":n.o(e,"M47,102 C39.5,101 32.5,96 30,87.5 C29.3,85 32.4,83.2 34.2,85.2 C38.2,90 43.5,93 49,94.5Z",s.m);break;case"cat":n.t(e,"M48,103 C38,108.5 25.5,104.5 24,92.5 C23.3,86.5 26.5,82.5 30,84.5",4.6,s.m);break;case"bird":n.o(e,"M48.5,96 C40,91 27,92.5 25.5,100 C24.5,106 31,112.5 40,112 C45,111.5 48.5,108 49,104Z",s.d),n.l(e,"M45,100 C39,99 33,99.5 29.5,101.5 M45.5,105 C40,105.5 35,106.5 32,108.5",n.fw*.8);break;case"fox":n.o(e,"M49,105 C37,111.5 20,105 17,90 C15,80 17,72 21,67.5 C24,74 30,78.5 36,84.5 C42,90.5 47.5,97 49,105Z",s.m),n.o(e,"M21,67.5 C17,72 15.2,79 16.2,86.5 C19,83 21.5,84.5 24.5,81.5 C27,79 30,81 32.5,81 C28,76.5 23.5,72.5 21,67.5Z",s.l);break;case"owl":n.o(e,"M48,98 C40,95 29.5,98 29,104 C28.6,109.5 36,113 43,112 C46.5,111.5 48.5,108.5 48.5,105Z",s.d),n.l(e,"M44.5,102 C39,101.5 34.5,103 32.5,105.5",n.fw*.8);break;case"bunny":n.o(e,I(41.5,101,6.4),"#FFFFFF");break;case"hedgehog":n.o(e,"M46,78 L32.5,80 L38,87 L28.5,91.5 L36.5,97 L30.5,104.5 L44,104 L76,104 L89.5,104.5 L83.5,97 L91.5,91.5 L82,87 L87.5,80 L74,78Z",s.d);break;case"squirrel":if(n.faceOnly){n.o(e,"M36,73 C26,78 14,71 14,58 C14,49 21,45 27.5,47.5 C32.5,49.5 33,56.5 29,59.5 C32,62 34.5,67 36,73Z",s.m);break}n.o(e,"M49,105.5 C33,114 7.5,104 7.5,78 C7.5,59 15.5,45.5 25.5,46 C33,46.5 34.5,56.5 28.5,60 C24,62.5 22.5,68.5 24,75 C27,87.5 41,95.5 49,105.5Z",s.m),n.l(e,"M15.5,84 C13.5,72 16,61 22.5,54.5",2.8,s.d);break;case"deer":n.o(e,"M47,97.5 C40.5,96.5 36,99.5 36.3,104.5 C40,106.2 45,105.2 48,103Z",s.l);break;case"turtle":n.o(e,"M47,102 C41,101.5 35,103.5 33,107.5 C37.5,110.5 43,110.5 47.5,109Z",s.m);break;case"mouse":n.t(e,"M47,104.5 C36,110 23.5,106.5 23,96.5 C22.7,90 30,88.5 31.5,94",2.2,"#F4AEBF");break}}function ic(n,e,t,s){const i=20*(s.bw||1);t==="turtle"&&(n.o(e,I(60,88,30,23),"#6FA349"),n.l(e,"M32.5,84 l7,3 M32,95 l7.5,-2 M87.5,84 l-7,3 M88,95 l-7.5,-2 M39,104.5 l4.5,-4.5 M81,104.5 l-4.5,-4.5 M36,74 l6,5 M84,74 l-6,5",2,"#4C7D33")),n.o(e,`M60,70 C${60+i*.6},70 ${60+i},80 ${60+i},93 C${60+i},103 ${60+i*.58},108 60,108 C${60-i*.58},108 ${60-i},103 ${60-i},93 C${60-i},80 ${60-i*.6},70 60,70Z`,s.m),n.n(e,I(60,93.5,i*.6,11.5),s.l),t==="turtle"&&n.l(e,"M49.5,90 H70.5 M51,98.5 H69 M60,82.5 V104.5",1.5,"#C9DE95"),(t==="owl"||t==="bird")&&n.l(e,"M54,89.5 q3,3 6,0 q3,3 6,0 M57,95.5 q3,3 6,0",1.7,s.d),s.tie&&(n.f(e,"M60,79.8 L50.6,75.6 Q48.8,80.6 50.6,85.8 L60,81.6 L69.4,85.8 Q71.2,80.6 69.4,75.6Z",s.tie,"crit-tie",n.lw*.8),n.f(e,I(60,80.7,2.5,2.9),s.tie,"crit-tie",n.lw*.8));const o=s.feet||s.m;n.o(e,I(50.4,108.6,8,4.6),o),n.o(e,I(69.6,108.6,8,4.6),o)}const oc="M39.7,80.5 a4.8,4.8 0 0 1 9.6,0 v13 a4.8,4.8 0 0 1 -9.6,0Z",ac="M39.4,80.3 C39.4,75.6 50.2,75.6 50.2,80.6 C50.5,88 48.6,94 44.6,99 C41,94 39.1,88 39.4,80.3Z";function rc(n,e,t){switch(t){case"hat-party":n.o(e,"M-9.5,0.5 Q0,4.5 9.5,0.5 L0.6,-19Z","#7B5CFF"),n.l(e,"M-5.6,-6.5 Q0,-4 6,-7.6 M-2.4,-13 Q0.6,-12 3.2,-13.6",2.2,Le),n.f(e,I(.6,-20,3.3),"#FF6A8E");break;case"hat-bow":n.o(e,"M0,-3.5 C-5,-10.5 -13.5,-11.5 -14,-5 C-14.4,0 -8,3.2 0,-1Z M0,-3.5 C5,-10.5 13.5,-11.5 14,-5 C14.4,0 8,3.2 0,-1Z","#FF6A8E"),n.o(e,I(0,-2.6,3.4,3.8),"#FF4D78");break;case"hat-flower":{let s="";for(let i=0;i<5;i++){const o=i/5*Math.PI*2-Math.PI/2;s+=I(+(13+Math.cos(o)*5.4).toFixed(2),+(-1.5+Math.sin(o)*5.4).toFixed(2),4.1)}n.f(e,s,"#FFFFFF",null,n.lw*.8),n.f(e,I(13,-1.5,3.4),Le,null,n.lw*.8);break}case"hat-crown":n.o(e,"M-11.5,1 Q0,4.5 11.5,1 L13,-11.5 L6.4,-6 L0,-14.5 L-6.4,-6 L-13,-11.5Z",Le),n.n(e,`${I(0,-3,2)}${I(-7,-2,1.4)}${I(7,-2,1.4)}`,"#FF5C8A");break;case"hat-wizard":n.o(e,"M-15.5,1.5 Q0,6.5 15.5,1.5 L8.4,-1.8 Q5.5,-12 6.5,-21.5 Q-2.5,-13.5 -8,-1.6Z","#5546B8"),n.l(e,"M-7.6,-1.4 Q0,2 8,-1.6",2.2,Le),n.n(e,"M1.5,-13.2 l1.2,2.3 l2.5,0.4 l-1.8,1.8 l0.4,2.5 l-2.3,-1.2 l-2.3,1.2 l0.4,-2.5 l-1.8,-1.8 l2.5,-0.4Z",Le);break}}const ni=1.3,cc={"hat-party":24.5,"hat-bow":12,"hat-flower":12,"hat-crown":16,"hat-wizard":23.5};function ii(n,e,t,s){n.o(e,vs("M-26,0 C-26,-5.5 -23.5,-7.3 -20.5,-7.3 C-17.5,-7.3 -16.8,-4.9 -15,-4.9 C-13.2,-4.9 -12.6,-6.1 -10.2,-6.1 C-7,-6.1 -5,-3.6 -5,0 C-5,3.6 -7,6.1 -10.2,6.1 C-12.6,6.1 -13.2,4.9 -15,4.9 C-16.8,4.9 -17.5,7.3 -20.5,7.3 C-23.5,7.3 -26,5.5 -26,0Z",t),s),n.n(e,vs("M-14.5,-1.5 H6 V1.5 H-14.5Z M-25,0 L-20,-1.8 V1.8Z",t),me),n.f(e,I(7.6*t,0,2.7*t),s,null,n.lw*.75),n.l(e,vs("M-19.8,-4.3 q1.8,1.2 3.6,0 M-19.8,4.3 q1.8,-1.2 3.6,0",t),n.fw*.85)}const oi=(n,e)=>{n.f(e,"M-5,-1.9 H40 C42.6,-1.9 42.6,1.9 40,1.9 H-5 C-7.6,1.9 -7.6,-1.9 -5,-1.9Z","#F2C98A",null,n.lw*.66)},Ft=(n,e,t,{ball:s=null,club:i=!1,colour:o=Vr}={})=>{const a=i?`M-3,-1.9 H${t-2.5} Q${t-.5},-1.9 ${t+.3},-2.7 A3,3 0 1 1 ${t+.3},2.7 Q${t-.5},1.9 ${t-2.5},1.9 H-3 C-5.4,1.9 -5.4,-1.9 -3,-1.9Z`:`M-3,-1.8 H${t} C${t+2.4},-1.8 ${t+2.4},1.8 ${t},1.8 H-3 C-5.4,1.8 -5.4,-1.8 -3,-1.8Z`;n.f(e,a,o,null,n.lw*.62),s&&n.f(e,I(t+.6,0,3.1),s,null,n.lw*.62)};function lc(n,e,t,s){switch(e){case"violin":ii(n,n.g(t.far(),null,"translate(4.3 0)"),1.3,qr),oi(n,t.near());break;case"cello":{const i=n.g(t.prop(),null,"translate(89.9 69) rotate(-55)");n.l(i,"M-49,0 H-54.8",n.lw),ii(n,i,1.9,"#C8622E"),oi(n,t.near());break}case"drum":{const i=t.prop();n.o(i,"M43.5,99.5 V107.5 C43.5,113 76.5,113 76.5,107.5 V99.5Z","#EC5151"),n.l(i,"M45.2,104 L50.5,109.6 L56,104.6 L61.5,110 L67,104.6 L72.5,109.6 L75,105.6",1.7,"#FFE08A"),n.o(i,I(60,99.5,16.5,5),"#FFF6E0"),Ft(n,t.near(),16.4,{club:!0}),Ft(n,t.far(),16.4,{club:!0});break}case"flute":{const i=t.near();n.f(i,"M-19.5,-2.1 H19.5 C22.3,-2.1 22.3,2.1 19.5,2.1 H-19.5 C-22.3,2.1 -22.3,-2.1 -19.5,-2.1Z","#BFE6F2",null,n.lw*.75),n.n(i,`${I(-14,0,1)}${I(-9.5,0,1)}${I(-5,0,1)}${I(6,0,1)}${I(10.5,0,1)}`,me);break}case"triangle":{const i=t.far();n.l(i,"M0,0 V5",n.fw),n.t(i,"M0,5.5 L-8.6,20.5 H8.6 L3.4,11.5",2.2,Jn),Ft(n,t.near(),15,{colour:Jn});break}case"xylophone":{const i=t.prop();n.o(i,"M36.5,102 L83.5,103.5 L82.5,109 L37.5,110Z","#B9793F"),["#FF6A6A","#FFB52E","#FFE066","#5FD08A","#5BB8F0"].forEach((o,a)=>{const r=42+a*9;n.f(i,`M${r-3.6},${97+a} h7.2 v${15.4-a*1.6} h-7.2Z`,o,null,n.lw*.72)}),Ft(n,t.near(),13.5,{ball:"#FF6A8E"}),Ft(n,t.far(),13.5,{ball:"#FF6A8E"});break}case"harp":{const i=t.prop();n.l(i,"M81.5,75 V85 M85.5,73 V93 M89.5,71 V101 M93.5,69 V104.5",1.3),n.mk(i,"path",{d:"M71.5,74 C76,61 87,68 91.5,60.5 C94.5,55 102,55.2 102.6,61.5 L100.5,111 L85.5,111Z M78,76.5 C83.5,70 90,73 95.6,65.5 L95.6,105 L89,105Z",fill:n.col("#F6BC42"),"fill-rule":"evenodd",stroke:me,"stroke-width":n.lw,"stroke-linejoin":"round"});break}case"tuba":{const i=t.front();n.t(i,"M57.5,91 C54.5,83 57.5,74 60,68.5",1.8,Le),n.t(i,"M91,84 C93,97 86,106.5 72,106.5 C60,106.5 53,99 55,91 C56.5,85 64,83 69,87 C73,90.5 71,96.5 66,96.5",4.2,Le);const o=n.g(i,"crit-bell");n.o(o,"M86.2,88 C86.8,81 85.5,76 84,72.5 C90,65.5 106,65 113,72 C107,76 96.8,81 95.8,88Z",Le),n.o(o,I(98.5,70.8,14.6,5),"#FFE48F"),n.n(o,I(98.5,71.3,9.6,2.5),"#C98A1B"),n.o(i,I(83.5,98,4.7),s.m,"crit-paw");break}case"bells":for(const i of[t.near(),t.far()])n.l(i,"M-2.5,0 H4",n.lw*1.1),n.n(i,I(19.6,0,2.5),me),n.o(i,"M3.6,-2.6 C7.5,-3.2 11.5,-6 16,-10.5 C18.6,-6.5 18.6,6.5 16,10.5 C11.5,6 7.5,3.2 3.6,2.6Z",Le);break}}const Zi=n=>`M0,${-n} C${n*.16},${-n*.4} ${n*.4},${-n*.16} ${n},0 C${n*.4},${n*.16} ${n*.16},${n*.4} 0,${n} C${-n*.16},${n*.4} ${-n*.4},${n*.16} ${-n},0 C${-n*.4},${-n*.16} ${-n*.16},${-n*.4} 0,${-n}Z`,dc="M-0.6,-17 L8,-14.4 V-8 L2.2,-9.7 V-0.9 A4.4,3.5 0 1 1 -0.6,-4.2Z";function ai(n,e,t,s){t.forEach(([i,o,a],r)=>{const l=n.f(e,Zi(a),Le,`crit-spark crit-spark-${r+1}`,n.fw*.8);l.style.setProperty("--x",`${i}px`),l.style.setProperty("--y",`${o}px`)}),s.forEach(([i,o,a],r)=>{const l=n.f(e,dc,a,`crit-note crit-note-${r+1}`,n.fw*.8);l.style.setProperty("--x",`${i}px`),l.style.setProperty("--y",`${o}px`)})}function Pt(n,e={}){ti[n]||(n="bear");const{size:t=100,crop:s="full",mono:i=!1,mystery:o=!1,animated:a=!0,mood:r="idle",hat:l=null,instrument:d=null}=e,c=ti[n],h=s==="face",u=!h&&Hr.includes(d)?d:null,p=c.fb[2],f=h?Math.min(Math.max(p*.042,1.2*p/t),p*.07):Math.max(2.4,125/t)/c.s,m=Ur(i,+f.toFixed(2),+(f*.6).toFixed(2));m.faceOnly=h;const g=["crit",`crit-${n}`,h?"crit-face":"crit-full",a?"":"crit-static",i?"crit-mono":"",o?"crit-mystery":""].filter(Boolean).join(" "),C=m.mk(null,"svg",{viewBox:"9 11 102 102",width:t,height:t,class:g,role:"img","aria-label":o?"a mystery friend":n});C.style.setProperty("--crit-k",String(c.k)),C.style.setProperty("--crit-o",`${c.o}s`),u&&(C.dataset.ins=u);const w=m.g(C,"crit-stage");let x=w,F=null;h||(c.s!==1&&w.setAttribute("transform",`translate(60 113) scale(${c.s}) translate(-60 -113)`),m.n(w,I(60,113.4,25,3.3),me,"crit-shadow").setAttribute("opacity","0.14"),x=m.g(m.g(w,"crit-all"),"crit-hop"));const b=(R,[q,T])=>(R.style.transformOrigin=`${q}px ${T}px`,R),D=()=>{const R=b(m.g(b(m.g(x,"crit-tail"),c.tp),"crit-taill"),c.tp);nc(m,R,n,c)};h?n==="squirrel"&&D():(D(),ic(m,m.g(x,"crit-body"),n,c));let G=null,E=null,L=null,k=null,_=null,M=null,S=null;if(!h){G=m.g(x,"crit-prop");const R=c.arm==="wing"?ac:oc,q=c.arm==="wing"?c.d:c.m;S=m.g(x,null,Zn),_=m.g(m.g(S,"crit-arm crit-arm-f"),"crit-arml crit-arml-f"),m.o(_,R,q,"crit-armp"),E=m.g(m.g(m.g(_,null,"translate(44.5 93.5)"),"crit-held crit-held-f"),"crit-heldl crit-heldl-f"),F={armPath:R,armFill:q}}const y=m.g(m.g(x,"crit-head"),"crit-headl");Zr(m,y,n,c);const $=()=>{if(n==="bird"){N();return}n!=="turtle"&&(si(m,b(m.g(y,"crit-ear crit-ear-l"),c.ep),n,c),si(m,b(m.g(m.g(y,null,Zn),"crit-ear crit-ear-r"),c.ep),n,c))},N=()=>{m.o(b(m.g(y,"crit-ear crit-ear-r"),c.ep),"M53.5,26 C49.5,16 53.5,9 57.6,15.5 C58.5,7.5 65.5,7 64.2,16.2 C68.5,11.5 72.5,17.5 66.8,26Z",c.d)};n!=="dog"&&$(),m.o(y,c.head||ei,c.m,"crit-skull"),ec(m,y,n,c),c.rim&&m.mk(y,"path",{d:c.head||ei,fill:"none",stroke:me,"stroke-width":m.lw,"stroke-linejoin":"round"},"crit-rim"),o||sc(m,m.g(y,"crit-facef"),n,c,i),n==="dog"&&$();const X=m.g(m.g(y,null,`translate(${c.hat[0]} ${c.hat[1]}) rotate(${c.hat[2]}) scale(${c.hat[3]*ni})`),"crit-hat");if(!h){if(u!=="violin"&&x.appendChild(S),k=m.g(x,"crit-front"),M=m.g(m.g(x,"crit-arm crit-arm-n"),"crit-arml crit-arml-n"),L=m.g(m.g(m.g(M,null,"translate(44.5 93.5)"),"crit-held crit-held-n"),"crit-heldl crit-heldl-n"),m.o(M,F.armPath,F.armFill),u){let R=!1;lc(m,u,{prop:()=>G,front:()=>k,near:()=>L,far:()=>(R=!0,E)},c),R&&m.o(_,I(44.5,93.2,4.9),c.arm==="wing"?c.d:c.m,"crit-grip")}for(const R of[G,k,E.parentNode.parentNode,L.parentNode.parentNode])R.querySelector("path")||R.remove()}const ee=m.g(w,"crit-fx");if(o){const R=m.g(m.g(ee,null,h?"translate(60 50)":"translate(60 49)"),"crit-q");m.l(R,"M-7.5,-8 C-7.5,-17.5 7.5,-17.5 7.5,-8.5 C7.5,-2.5 0,-3 0,3.5",6,"#FFFFFF","crit-qm"),m.n(R,I(0,11.5,3.5),"#FFFFFF","crit-qd"),m.n(m.g(ee,null,h?`translate(${c.fb[0]+c.fb[2]*.36} ${c.fb[1]-c.fb[2]*.3})`:"translate(96 24)"),Zi(6),"#FFE08A","crit-qs")}else if(h){const[R,q,T]=c.fb;ai(m,ee,[[R-T*.4,q-T*.33,T*.075],[R+T*.41,q-T*.2,T*.09],[R+T*.36,q+T*.36,T*.06]],[])}else ai(m,ee,[[16,31,7.5],[103,21,9],[107,58,6.5],[12,66,5.5],[101,91,5.5]],[[103,41,"#FF7E9D"],[111,58,"#5BB8F0"]]);let V=null;const re=()=>{if(!h)return;let[R,q,T]=c.fb;if(V){const W=Math.min(q-T/2,c.hat[1]-cc[V]*c.hat[3]*ni-3),te=q+T/2;T=Math.max(T,te-W),q=te-T/2}C.setAttribute("viewBox",`0 0 ${T} ${T}`),w.setAttribute("transform",`translate(${+(T/2-R).toFixed(2)} ${+(T/2-q).toFixed(2)})`)},ce=a&&typeof C.animate=="function"&&typeof DOMMatrix=="function",ie=ce?[...C.querySelectorAll(".crit-hop, .crit-headl, .crit-taill, .crit-arml, .crit-heldl, .crit-bell")]:[],Ae=R=>{const q=getComputedStyle(R).transform;return new DOMMatrix(q==="none"?"":q)},U=R=>Math.abs(R.a-1)+Math.abs(R.b)+Math.abs(R.c)+Math.abs(R.d-1)<.004&&Math.abs(R.e)+Math.abs(R.f)<.08;C.setMood=R=>{const q=Rr.includes(R)?R:"idle";if(C.dataset.mood===q)return;let T=null;try{ce&&C.dataset.mood&&C.isConnected&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&(T=ie.map(Ae))}catch{T=null}C.dataset.mood=q,T&&ie.forEach((W,te)=>{try{const fe=Ae(W).inverse().multiply(T[te]);if(U(fe))return;const we=W.animate([{transform:fe.toString()},{transform:"none"}],{duration:320,easing:"cubic-bezier(0.3, 0, 0.3, 1)",composite:"add"});we.effect.composite!=="add"&&we.cancel()}catch{}})},C.setHat=R=>{V=Pr.includes(R)?R:null,X.textContent="",V&&rc(m,X,V),re()};let Y=0;return C.react=R=>{Kr.includes(R)&&(clearTimeout(Y),delete C.dataset.react,C.getBoundingClientRect(),C.dataset.react=R,Y=setTimeout(()=>{delete C.dataset.react},jr[R]+40))},C.setMood(r),C.setHat(l),C}const hc="http://www.w3.org/2000/svg",De="#2B2140";function z(n,e={},t=null,s=null){const i=document.createElementNS(hc,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}function he(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Ne=[{kind:"fox",name:"Fern the Fox",instrument:"drum",plays:"the drums"},{kind:"owl",name:"Oliver the Owl",instrument:"flute",plays:"the flute"},{kind:"bunny",name:"Bea the Bunny",instrument:"cello",plays:"the cello"},{kind:"hedgehog",name:"Hugo the Hedgehog",instrument:"triangle",plays:"the triangle"},{kind:"squirrel",name:"Suki the Squirrel",instrument:"xylophone",plays:"the xylophone"},{kind:"deer",name:"Daisy the Deer",instrument:"harp",plays:"the harp"},{kind:"turtle",name:"Toby the Turtle",instrument:"tuba",plays:"the tuba"},{kind:"mouse",name:"Mimi the Mouse",instrument:"bells",plays:"the bells"}];function fn(n,{size:e=64,hidden:t=!1,mood:s="idle",crop:i="full"}={}){const o=Pt(n.kind,{size:e,crop:i,instrument:n.instrument,mystery:t,animated:!t,mood:s});return o.classList.add("orc-mus"),t&&o.classList.add("mystery"),o}function eo(n,e){if(e)for(const t of n)t.setMood("play"),clearTimeout(t._restT),t._restT=setTimeout(()=>t.setMood("idle"),e*1e3)}function to(n=Zt()){const e=Math.min(Ne.length,St(n)),t=e<Ne.length?Ne[e]:null,s=n-e*Mt;return{joined:e,next:t,have:t?s:0,need:Mt,left:t?Mt-s:0}}let wt=null;function Ue(n,e,{f:t,t:s,dur:i,vol:o=.1,type:a="sine",attack:r=.01,lp:l=null}){const d=n.createOscillator();d.type=a,d.frequency.value=t;const c=n.createGain();c.gain.setValueAtTime(1e-4,s),c.gain.linearRampToValueAtTime(o,s+r),c.gain.exponentialRampToValueAtTime(1e-4,s+i);let h=d;if(l){const u=n.createBiquadFilter();u.type="lowpass",u.frequency.value=l,d.connect(u),h=u}h.connect(c).connect(e),d.start(s),d.stop(s+i+.05)}const ht=n=>440*Math.pow(2,(n-69)/12);function ri(n,e,t=.5){if(!n)return 0;const s=n.ctx;s.state!=="running"&&s.resume().catch(()=>{});const i=s.createGain();i.gain.value=.5+t,i.connect(n.master);const o=60/132,a=s.currentTime+.1,r=[[0,72,1],[1,76,1],[2,79,1],[3,76,1],[4,77,1],[5,74,1],[6,72,2]],l=[[0,[60,64,67],48],[2,[60,64,67],48],[4,[55,59,62],43],[6,[60,64,67],48]];for(const[h,u,p]of r)n.note(u,a+h*o,p*o*.95,.2);const d=Ne.slice(0,e).map(h=>h.instrument),c=h=>d.includes(h);if(c("drum")){if(!wt||wt.sampleRate!==s.sampleRate){wt=s.createBuffer(1,s.sampleRate*.2,s.sampleRate);const h=wt.getChannelData(0);for(let u=0;u<h.length;u++)h[u]=Math.random()*2-1}for(let h=0;h<8;h++){const u=a+h*o;if(h%2===0){const p=s.createOscillator(),f=s.createGain();p.frequency.setValueAtTime(130,u),p.frequency.exponentialRampToValueAtTime(45,u+.15),f.gain.setValueAtTime(.35,u),f.gain.exponentialRampToValueAtTime(1e-4,u+.2),p.connect(f).connect(i),p.start(u),p.stop(u+.25)}else{const p=s.createBufferSource();p.buffer=wt;const f=s.createBiquadFilter();f.type="highpass",f.frequency.value=1500;const m=s.createGain();m.gain.setValueAtTime(.12,u),m.gain.exponentialRampToValueAtTime(1e-4,u+.12),p.connect(f).connect(m).connect(i),p.start(u)}}}if(c("flute"))for(const[h,u,p]of r)Ue(s,i,{f:ht(u+12),t:a+h*o,dur:p*o*.9,vol:.05,attack:.04});if(c("cello"))for(const[h,,u]of l)Ue(s,i,{f:ht(u),t:a+h*o,dur:o*1.9,vol:.12,type:"sawtooth",attack:.05,lp:700});if(c("triangle"))for(const h of[0,4,6])Ue(s,i,{f:2637,t:a+h*o,dur:.8,vol:.025});if(c("xylophone"))for(const[h,u]of l)[...u,u[0]+12].forEach((p,f)=>Ue(s,i,{f:ht(p+12),t:a+(h+f*.5)*o,dur:.18,vol:.06,type:"triangle"}));if(c("harp"))for(const h of[0,4,6]){const u=l.find(p=>p[0]===h)[1];[...u,u[0]+12,u[1]+12].forEach((p,f)=>Ue(s,i,{f:ht(p),t:a+h*o+f*.045,dur:1.2,vol:.05,type:"triangle"}))}if(c("tuba"))for(const[h,,u]of l)Ue(s,i,{f:ht(u-12),t:a+h*o,dur:o*.8,vol:.12,type:"square",lp:400});if(c("bells"))for(const h of[0,4,6])Ue(s,i,{f:ht(r.find(u=>u[0]===h)[1]+24),t:a+h*o,dur:1,vol:.04});return setTimeout(()=>i.disconnect(),(8*o+2)*1e3),8*o+.5}function uc({onPlay:n}){const e=to(),t=he("section","orc-stage"),s=he("div","orc-head"),i=he("div","orc-title");i.append(he("div","ls-eyebrow","My Forest Orchestra"),he("div","orc-count",`${e.joined} of ${Ne.length} friends`));const o=he("button","ls-btn orc-play","▶ Hear my band"),a=[];o.addEventListener("click",()=>eo(a,n==null?void 0:n(e.joined,t))),s.append(i,o),t.appendChild(s);const r=he("div","orc-row");if(Ne.forEach((l,d)=>{const c=d<e.joined,h=he("div",`orc-slot${c?" joined":""}${d===e.joined?" next":""}`),u=fn(l,{size:84,hidden:!c});c&&a.push(u),h.appendChild(u),h.appendChild(he("div","orc-name",c?l.name.split(" ")[0]:d===e.joined?"Next friend":"???")),h.appendChild(he("div","orc-inst",c?l.plays:`at ${(d+1)*Mt} golden notes`)),r.appendChild(h)}),t.appendChild(r),e.next){const l=he("div","orc-bar"),d=he("div","orc-bar-fill");d.style.width=`${e.have/e.need*100}%`,l.appendChild(d),t.append(l,he("div","orc-hint",`${e.left} more golden note${e.left===1?"":"s"} and a new friend joins your band! Golden notes are in tune, clean and smooth.`))}else t.appendChild(he("div","orc-hint","Your whole Forest Orchestra is here! Every golden note makes them cheer."));return t}function pc(n){const e=he("div","orc-welcome"),t=fn(n,{size:96});e.critter=t,e.appendChild(t),setTimeout(()=>t.react("hello"),350);const s=he("div","orc-welcome-t");return s.append(he("div","orc-welcome-h",`🎉 ${n.name} joined your band!`),he("div","orc-welcome-s",`Your golden notes brought a new friend. ${n.name.split(" ")[0]} plays ${n.plays}. Listen!`)),e.appendChild(s),e}function oe(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const ci=()=>typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function Fs(n,e,...t){n.classList.remove(e,...t),n.getBoundingClientRect(),n.classList.add(e)}let li=0;const ws=n=>{const e=+(n*.22).toFixed(2);return`M0 ${-n} Q${e} ${-e} ${n} 0 Q${e} ${e} 0 ${n} Q${-e} ${e} ${-n} 0 Q${-e} ${-e} 0 ${-n} Z`},mc="M4.6 0 a4.6 3.7 0 1 1 -9.2 0 a4.6 3.7 0 1 1 9.2 0 v-17 q8 1.5 8.5 9 q-3.5 -4 -8.5 -4 Z",di="M50,92 Q46,104 52,112 Q56,120 50,128",fc=["M-5.5 -3 Q0 -6.5 6 -2.5 Q3.5 2 1 5.5 Q-3 2 -5.5 -3 Z","M-6 -1.5 Q0 -5 5.5 -4 L2 4.5 Z","M-4.5 -4.5 Q3 -5.5 5 0 Q0.5 1.5 -3 5 Z"],hi=["#ffc23d","#ff6a8e","#2ec4b6","#7b5cff","#ffffff"],gc=2600,Ac=112,ui=["#ff8a3d","#4d9de0","#ffc23d","#ff6a8e"],pi=[{name:"Bruno the Bear",short:"Bruno",intro:"I’m Bruno! G is the lowest, thickest string.",kind:"bear",body:"#c98b5a",belly:"#f1d2b0"},{name:"Dot the Dog",short:"Dot",intro:"I’m Dot! D is the second string, next to G.",kind:"dog",body:"#8fb6e8",belly:"#e3eefc"},{name:"Ava the Cat",short:"Ava",intro:"I’m Ava! A is the string we tune first.",kind:"cat",body:"#f2c84b",belly:"#fff1c4"},{name:"Eli the Bird",short:"Eli",intro:"I’m Eli! E is the highest, thinnest string.",kind:"bird",body:"#ff8a8a",belly:"#ffe0e0"}],bc={golden:["Bow-zing!","Golden!","Shiny!","Perfect!"],great:["Yay!","Lovely!","So good!","Nice one!"],good:["Got it!","Good!","Keep going!"]},Dc=n=>n[Math.floor(Math.random()*n.length)];function Lt(n,e,{gap:t=.07,vol:s=.12,dur:i=.35}={}){if(!n||n.ctx.state!=="running")return 0;const o=n.ctx,a=o.currentTime+.01;return e.forEach((r,l)=>{const d=a+l*t,c=440*Math.pow(2,(r-69)/12);for(const[h,u]of[[1,1],[2.76,.25]]){const p=o.createOscillator();p.type="sine",p.frequency.value=c*h;const f=o.createGain();f.gain.setValueAtTime(1e-4,d),f.gain.linearRampToValueAtTime(s*u,d+.006),f.gain.exponentialRampToValueAtTime(1e-4,d+i),p.connect(f).connect(n.master),p.start(d),p.stop(d+i+.05)}}),(e.length-1)*t+i}class Ec{constructor(e,t){this.deps=t,this.root=oe("div","fx-root"),this._temp=new Set,this.critterBox=oe("div","fx-critter"),this.bubble=oe("div","fx-bubble hidden"),this.critterSlot=oe("div","fx-critter-slot"),this.critterBox.append(this.bubble,this.critterSlot),this._critters={},this._hat=null,this._playUntil=0,this._shownAt=0,this.nameEl=oe("div","fx-critter-name",""),this.critterBox.appendChild(this.nameEl),this.balloonBox=oe("div","fx-balloon"),this._grow=0,this._was=0,this._wasT=-1e9,this._buildBalloon();const s=oe("div","fx-hud");this.comboEl=oe("div","fx-combo hidden"),this.comboN=oe("span","fx-combo-n","0"),this.comboEl.append(this.comboN,oe("span","fx-combo-l","in a row"));for(const[r,l]of[7,5,6].entries()){const d=z("svg",{class:`fx-combo-s fx-combo-s${r+1}`,viewBox:"-10 -10 20 20",width:l*2.6,height:l*2.6,"aria-hidden":"true"});z("path",{d:ws(8),fill:"#ffe07a",stroke:De,"stroke-width":1.8,"stroke-linejoin":"round"},d),this.comboEl.appendChild(d)}this.bandEl=oe("div","fx-band"),this.bandPic=oe("div","fx-band-pic");const i=oe("div","fx-band-t");this.bandN=oe("span","fx-band-n"),this.bandNow=oe("span","fx-band-now",""),this.bandN.appendChild(this.bandNow),this.bandL=oe("span","fx-band-l","");const o=oe("div","fx-band-bar");this.bandFill=oe("div","fx-band-fill"),o.appendChild(this.bandFill),i.append(this.bandN,o,this.bandL),this.bandEl.append(this.bandPic,i),s.append(this.comboEl,this.bandEl);const a=oe("div","fx-top");a.append(this.critterBox,this.balloonBox,s),this.root.appendChild(a),this.canvas=oe("canvas","fx-ribbon"),this.root.appendChild(this.canvas),this.popLayer=oe("div","fx-pops"),this.root.appendChild(this.popLayer),e.appendChild(this.root),this.combo=0,this.bestCombo=0,this._last=null,this._hue=0,this._mood="idle",this._moodSince=0,this.setString(2),this.applyTreasures()}_buildBalloon(){const e=z("svg",{viewBox:"0 0 100 130",class:"fx-balloon-svg"}),t=z("radialGradient",{id:`fx-glow${++li}`},z("defs",{},e));z("stop",{offset:"55%","stop-color":"#ffd24a","stop-opacity":.75},t),z("stop",{offset:"100%","stop-color":"#ffd24a","stop-opacity":0},t),this.balloonG=z("g",{class:"fx-bal"},e);const s=z("g",{class:"fx-bal-in"},this.balloonG);z("path",{class:"fx-bal-string",d:di,fill:"none",stroke:De,"stroke-width":1.6,"stroke-linecap":"round"},s),this.balloonScale=z("g",{class:"fx-bal-grow"},s);const i=z("g",{class:"fx-bal-body"},this.balloonScale);z("circle",{class:"fx-bal-glow",cx:50,cy:50,r:56,fill:`url(#${t.id})`},z("g",{class:"fx-bal-halo"},i)),this.balloonSkin=z("g",{class:"fx-bal-skin"},i),this.balloonKnot=z("path",{d:"M50 88 L45.5 95.5 Q50 97.5 54.5 95.5 Z",stroke:De,"stroke-width":2.4,"stroke-linejoin":"round"},this.balloonSkin),this.balloonShape=z("path",{stroke:De,"stroke-width":3,"stroke-linejoin":"round"},this.balloonSkin),this.balloonShine=z("ellipse",{cx:38,cy:38,rx:6,ry:10,fill:"#fff",opacity:.55,transform:"rotate(25 38 38)"},this.balloonSkin),this.exitG=z("g",{class:"fx-exits"},e),this.balloonBox.appendChild(e),this.setGrowth(0,!1)}_balloonPath(e){return so(e)}_paintBalloon(e,t){this.balloonShape.setAttribute("fill",e),this.balloonKnot.setAttribute("fill",e),t!==void 0&&(this.balloonShape.setAttribute("d",this._balloonPath(t)),this.balloonKnot.style.display=t==="star"?"none":"")}setString(e){const t=e==null||e<0||e>3?2:e;if(t===this._animal)return;this._animal=t;const s=pi[t];this._showCritter(!0),this.nameEl.textContent=s.short,this.nameEl.style.color=qi[t],et("balloon")||this._paintBalloon(ui[t]),this._met??(this._met=new Set),this._met.has(t)||(this._met.add(t),this.say(s.intro,2800),this.critter.react("hello"))}_showCritter(e=!1){const t=performance.now()<this._playUntil,s=this._animal??2,i=t?`violin${s}`:`${s}`,o=t?"play":this._mood;let a=this._critters[i];if(a||(a=this._critters[i]=Pt(pi[s].kind,{size:Ac,mood:o,hat:this._hat,instrument:t?"violin":null})),a!==this.critter){const r=this.critter;r==null||r.remove(),this.critterSlot.appendChild(a),this.critter=a,this._enter(r,e)}a.setHat(this._hat),a.setMood(o)}_enter(e,t){const s=performance.now();if(t&&e&&!ci()&&this.root.offsetWidth&&s-this._shownAt>400){const i=oe("div","fx-critter-out");i.setAttribute("aria-hidden","true"),i.appendChild(e.cloneNode(!0)),this.critterBox.insertBefore(i,this.critterSlot),this._transient(i,700)}this._shownAt=s,Fs(this.critterBox,t?"hop":"swap","hop","swap")}playAlong(e){this._playUntil=performance.now()+e,this._showCritter(),clearTimeout(this._playT),this._playT=setTimeout(()=>{this._playUntil=0,this._showCritter()},e)}_stopPlayAlong(){this._playUntil&&(clearTimeout(this._playT),this._playUntil=0,this._showCritter())}_react(e){performance.now()>=this._playUntil&&this.critter.react(e)}applyTreasures(){var t,s,i;const e=et("balloon");this._paintBalloon((e==null?void 0:e.color)??ui[this._animal??2],(e==null?void 0:e.shape)??null),this._ribbon=((t=et("ribbon"))==null?void 0:t.id)??null,this._hat=((s=et("hat"))==null?void 0:s.id)??null,(i=this.critter)==null||i.setHat(this._hat)}setGolden(e,t=!1){var a;const s=to(e),i=((a=s.next)==null?void 0:a.kind)??"full";i!==this._bandKey&&(this._bandKey=i,this.bandPic.innerHTML="",s.next?this.bandPic.appendChild(fn(s.next,{size:46,hidden:!0,crop:"face"})):this.bandPic.textContent="🎺");const o=this.bandNow.textContent;if(s.next?(this.bandNow.textContent=`${s.have} / ${s.need}`,this.bandL.textContent="golden notes to the next band friend",this.bandFill.style.transform=`scaleX(${(s.have/s.need).toFixed(4)})`):(this.bandNow.textContent=String(e),this.bandL.textContent="golden notes · full band!",this.bandFill.style.transform="scaleX(1)"),this.bandEl.classList.remove("bump","collect"),t){const r=this._collect();r&&(this.bandN.dataset.was=o),this.bandEl.offsetWidth,this.bandEl.classList.add("bump"),r&&this.bandEl.classList.add("collect")}}_collect(){const e=this._geo();if(!e||ci()||typeof this.root.animate!="function")return!1;const t=oe("div","fx-fly");t.setAttribute("aria-hidden","true");const s=z("svg",{class:"fx-fly-note",viewBox:"-10 -23 28 31",width:28,height:31},t);z("path",{d:mc,fill:"#ffc83d",stroke:De,"stroke-width":2.2,"stroke-linejoin":"round"},s),z("ellipse",{cx:-1.2,cy:-1,rx:1.6,ry:1,fill:"#fff",opacity:.85},s);const i=e.bx+e.bh*.1,o=e.by-e.bh*.2;t.style.left=`${i.toFixed(1)}px`,t.style.top=`${o.toFixed(1)}px`,this.popLayer.appendChild(t);const a=e.px-i,r=e.py-o,l={duration:620,delay:180,fill:"both"};return t.animate([{transform:"translateX(0)"},{transform:`translateX(${a.toFixed(1)}px)`}],{...l,easing:"cubic-bezier(0.55, 0, 0.85, 0.6)"}),s.animate([{transform:"translateY(14px) scale(0.2) rotate(-30deg)",opacity:0,easing:"cubic-bezier(0.2, 0.8, 0.3, 1)"},{transform:"translateY(-4px) scale(1.25) rotate(10deg)",opacity:1,offset:.3,easing:"cubic-bezier(0.5, 0, 0.8, 0.5)"},{transform:`translateY(${r.toFixed(1)}px) scale(0.6) rotate(-14deg)`,opacity:1,offset:.93},{transform:`translateY(${r.toFixed(1)}px) scale(0.2) rotate(-14deg)`,opacity:0}],l),this._transient(t),!0}setGrowth(e,t){const s=Math.max(0,Math.min(1,e));s<this._grow-.2&&(this._was=this._grow,this._wasT=performance.now()),this._grow=s;const i=(.35+s*.65).toFixed(3);i!==this._sc&&(this._sc=i,this.balloonScale.style.transform=`scale(${i})`),this.balloonBox.classList.toggle("good",!!t&&s>0)}frame({freq:e,cents:t,inTune:s,tone:i}){const o=performance.now(),a=e?s?"happy":"curious":"idle";a!==this._mood&&o-this._moodSince>180&&(this._mood=a,this._moodSince=o,o>=this._playUntil&&this.critter.setMood(a)),this._drawRibbon(e,t,s,i)}_drawRibbon(e,t,s,i){const o=this.canvas,a=window.devicePixelRatio||1,r=Math.round(o.clientWidth*a),l=Math.round(o.clientHeight*a);if(!r||!l)return;(o.width!==r||o.height!==l)&&(o.width=r,o.height=l,this._last=null);const d=o.getContext("2d"),c=Math.max(1,Math.round(2*a));d.globalCompositeOperation="copy",d.drawImage(o,-c,0),d.globalCompositeOperation="source-over";const h=r-6*a;if(!e||t==null){this._last=null;return}const u=l/2,p=Math.max(-50,Math.min(50,t));let f=u+p/50*(l/2-8*a);const m=i==null?void 0:i.quality;(m==="scratchy"||m==="airy")&&(f+=(Math.random()-.5)*10*a);const g=(i==null?void 0:i.db)??-30,C=(i==null?void 0:i.steadiness)??.6,w=Math.max(3,Math.min(16,(g+55)*.35))*(.6+.4*C)*a;let x;this._hue=(this._hue+2)%360,this._ribbon==="ribbon-rainbow"?x=`hsl(${this._hue},85%,58%)`:this._ribbon==="ribbon-candy"?x=Math.floor(this._hue/20)%2?"#ff6a8e":"#ffd1dc":this._ribbon==="ribbon-ocean"?x=`hsl(${180+20*Math.sin(this._hue/20)},70%,50%)`:x=s?m==="clean"?"#2ec4b6":"#7bc96f":"#ff8a3d",m==="scratchy"&&(x="#e05a47");const F=this._last??{x:h-c,y:f};d.strokeStyle=x,d.lineWidth=w,d.lineCap="round",d.beginPath(),d.moveTo(F.x-c,F.y),d.lineTo(h,f),d.stroke(),s&&m==="clean"&&Math.random()<.25&&(d.fillStyle="#fff",d.beginPath(),d.arc(h-Math.random()*8*a,f+(Math.random()-.5)*w,1.6*a,0,Math.PI*2),d.fill()),this._last={x:h,y:f}}clearRibbon(){var t;const e=this.canvas;(t=e.getContext("2d"))==null||t.clearRect(0,0,e.width,e.height),this._last=null}noteDone(e,{silent:t=!1}={}){var a,r;let s=0;const i=!t&&this.deps.soundsOn()?this.deps.getSynth():null,o=.06+.12*(((r=(a=this.deps).getVolume)==null?void 0:r.call(a))??.5);if(e==="golden"||e==="great"||e==="good"){this.combo++,this.bestCombo=Math.max(this.bestCombo,this.combo),this._pop(e==="golden"?"Golden!":e==="great"?"Great!":"Good!",e),this._balloon(e==="golden"?"pop":"float"),this._react(e),e!=="good"&&this.say(Dc(bc[e])),e==="golden"?s=Lt(i,[96,100,103,108],{vol:o}):e==="great"&&(s=Lt(i,[96,103],{vol:o*.8}));const l=this.combo>=5&&this.combo%5===0;l&&(this._pop(`${this.combo} in a row!`,"combo"),this.say(this.combo>=10?"You’re on fire!":"Wow, a combo!"),s=Math.max(s,Lt(i,[96,98,100,103,105,108],{gap:.05,vol:o}))),this.combo>=2&&Fs(this.comboEl,l?"milestone":this.combo===2?"enter":"bump","milestone","enter","bump"),this.comboN.textContent=String(this.combo)}else this.combo=0,this._balloon("shrink"),e==="late"&&(this.say("Almost!"),this._react("almost")),this.comboEl.classList.contains("hidden")&&(this.comboN.textContent="0");return this.comboEl.classList.toggle("hidden",this.combo<2),s}resetRun(){this.combo=0,this.bestCombo=0,this.comboEl.classList.add("hidden"),this.comboEl.classList.remove("milestone","enter","bump"),this.comboN.textContent="0";for(const e of this._temp)e.remove();this._temp.clear(),this.balloonBox.classList.remove("renew"),this.setGrowth(0,!1),this.clearRibbon(),clearTimeout(this._sayT),this.bubble.classList.remove("show","again","out"),this.bubble.classList.add("hidden"),this._stopPlayAlong()}say(e,t=1400){const s=this.bubble,i=!s.classList.contains("hidden")&&!s.classList.contains("out");s.textContent=e,s.classList.remove("hidden"),Fs(s,i?"again":"show","show","again","out"),clearTimeout(this._sayT),this._sayT=setTimeout(()=>{s.classList.add("out"),this._sayT=setTimeout(()=>s.classList.add("hidden"),280)},t)}_transient(e,t=gc){this._temp.add(e),setTimeout(()=>{e.remove(),this._temp.delete(e)},t)}_geo(){const e=this.root.getBoundingClientRect();if(!e.width)return null;const t=a=>{const r=a.getBoundingClientRect();return{x:r.left-e.left-this.root.clientLeft,y:r.top-e.top-this.root.clientTop,w:r.width,h:r.height}},s=t(this.balloonBox),i=t(this.critterBox),o=t(this.bandPic);return{w:this.root.clientWidth,bx:s.x+s.w/2,by:s.y+s.h*(50/130),bh:s.h,left:i.x+i.w,px:o.x+o.w/2,py:o.y+o.h/2}}_pop(e,t){const s=oe("div",`fx-pop ${t}`),i=z("svg",{class:"fx-pop-svg",width:1,height:1},s),o=t==="golden"?z("g",{class:"fx-pop-rays"},i):null,a=z("g",{class:"fx-pop-w"},i),r=`fx-word${++li}`;z("use",{class:"fx-pop-sh",href:`#${r}`,y:3},a);const l=z("text",{id:r,class:"fx-pop-t"},z("g",{class:"fx-pop-fill"},a),e);this.popLayer.appendChild(s);const d=this._geo();if(d){const c=l.getComputedTextLength()/2+5,h=Math.max(d.left+c,Math.min(d.w-6-c,d.bx));if(s.style.left=`${h.toFixed(1)}px`,s.style.top=`${(d.by+d.bh*(t==="combo"?.39:.03)).toFixed(1)}px`,o)for(let p=0;p<12;p++){const f=(p+.5)/12*Math.PI*2,m=Math.cos(f),g=Math.sin(f),C=m*(c+9),w=g*30,x=p%2?8:13,F=`M${C.toFixed(1)} ${w.toFixed(1)} L${(C+m*x).toFixed(1)} ${(w+g*x).toFixed(1)}`;z("path",{d:F,stroke:De,"stroke-width":7,"stroke-linecap":"round"},o),z("path",{d:F,stroke:"#ffd95a","stroke-width":3.6,"stroke-linecap":"round"},o)}const u=t==="golden"?[[-c-3,-18,9,.34],[c+6,-8,7,.46],[c-16,21,5,.58]]:t==="great"?[[c+4,-13,6,.2]]:[];for(const[p,f,m,g]of u){const C=z("path",{class:"fx-pop-s",d:ws(m),fill:"#ffe07a",stroke:De,"stroke-width":1.5,"stroke-linejoin":"round"},z("g",{transform:`translate(${p.toFixed(1)} ${f})`},i));C.style.animationDelay=`${g}s`}}this._transient(s)}_balloon(e){const s=performance.now()-this._wasT<150?Math.max(this._was,this._grow):this._grow;this._wasT=-1e9;const i=.35+s*.65,o=this.balloonBox;o.classList.remove("renew"),(e!=="shrink"||i>.45)&&this._exit(e,i),this._grow=0,this._sc="0.350",this.balloonScale.style.transition="none",this.balloonScale.style.transform="scale(0.350)",o.getBoundingClientRect(),this.balloonScale.style.transition="",e!=="shrink"&&(o.style.setProperty("--renew",e==="pop"?"0.4s":"0.24s"),o.classList.add("renew"))}_exit(e,t){const s=z("g",{class:`fx-exit ${e}`}),i=()=>z("path",{class:"fx-ex-string",d:di,fill:"none",stroke:De,"stroke-width":1.6,"stroke-linecap":"round"}),o=z("g",{class:"fx-ex-size",style:`transform:scale(${t.toFixed(3)})`}),a=z("g",{class:"fx-ex-body"},o);a.appendChild(this.balloonSkin.cloneNode(!0)),e==="pop"?(s.append(i(),o),this._burst(s,t)):e==="float"?z("g",{class:"fx-ex-tilt"},z("g",{class:"fx-ex-drift"},s)).append(i(),o):(a.style.setProperty("--to",(.35/t).toFixed(3)),z("g",{class:"fx-ex-tilt"},s).append(o)),this.exitG.appendChild(s),this._transient(s)}_burst(e,t){const s=.6+.4*((t-.35)/.65),i=z("g",{class:"fx-burst",transform:`translate(50 ${(90-40*t).toFixed(1)}) scale(${s.toFixed(2)})`},e),o=this.balloonShape.getAttribute("fill");z("circle",{class:"fx-ring",r:30,fill:"none",stroke:"#fff3c4","stroke-width":6},i);const a=(d,c,h,u,p)=>{d.style.cssText=`--dx:${(Math.cos(c)*h).toFixed(1)}px;--dy:${(Math.sin(c)*h*.9-5).toFixed(1)}px;--r:${Math.round(u)}deg;--d:${p.toFixed(3)}s`},r=Math.random()*Math.PI*2,l=(d,c)=>d+Math.random()*(c-d);for(let d=0;d<8;d++){const c=z("path",{class:"fx-scrap",d:fc[d%3],fill:o,stroke:De,"stroke-width":1.6,"stroke-linejoin":"round"},i);a(c,r+d/8*Math.PI*2+l(-.22,.22),l(34,52),l(140,320)*(d%2?1:-1),l(0,.07))}for(let d=0;d<6;d++){const c=z("circle",{class:"fx-dot",r:d%2?2.4:3.2,fill:hi[d%hi.length],stroke:De,"stroke-width":1.2},i);a(c,r+(d+.5)/6*Math.PI*2+l(-.2,.2),l(50,64),0,l(.03,.12))}[[-43,-24,9,.2],[45,-30,7,.3],[34,30,6,.4]].forEach(([d,c,h,u])=>{const p=z("path",{class:"fx-spark",d:ws(h),fill:"#ffe07a",stroke:De,"stroke-width":1.5,"stroke-linejoin":"round"},z("g",{transform:`translate(${d} ${c})`},i));p.style.cssText=`--d:${u}s`})}}function so(n){return n==="heart"?"M50,90 C20,68 10,48 18,32 C26,16 44,18 50,32 C56,18 74,16 82,32 C90,48 80,68 50,90 Z":n==="star"?"M50,8 L61,36 L91,37 L67,56 L76,86 L50,69 L24,86 L33,56 L9,37 L39,36 Z":"M50,90 C22,88 14,60 16,46 C18,22 34,10 50,10 C66,10 82,22 84,46 C86,60 78,88 50,90 Z"}function be(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Bc=["bear","dog","cat","bird"],_t=74,yc={bear:"#fde3cc",dog:"#dcebff",cat:"#fff3c2",bird:"#ffe0e6"};function Cc(n){return n?n.reading?"👀":{bowzones:"🚂",tone:"🛣️",steady:"🎻",vibrato:"〰️",double:"♫",harmonic:"✧"}[n.check]??"♪":"♪"}let Gc=0;function zt(n,{kind:e="cat",badge:t="♪",size:s=48,label:i=""}={}){const o=z("svg",{viewBox:"0 0 100 100",width:s,height:s,class:`stk stk-${n}`,role:"img","aria-label":i||ot[n]});if(n==="none")return z("circle",{cx:50,cy:50,r:44,fill:"rgba(255,255,255,0.5)",stroke:"#b9ae9c","stroke-width":3,"stroke-dasharray":"7 6"},o),z("text",{x:50,y:60,"text-anchor":"middle","font-size":28,fill:"#b9ae9c","font-weight":700},o,t),o;const a=`stk${++Gc}`,r=z("defs",{},o);z("circle",{cx:51,cy:53,r:47,fill:"rgba(43,33,64,0.25)"},o);let l="#ffffff";if(n==="shiny"&&(l="#ffc23d"),n==="sparkly"){const p=z("linearGradient",{id:`${a}r`,x1:0,y1:0,x2:1,y2:1},r);["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93","#ff595e"].forEach((m,g)=>z("stop",{offset:`${g*20}%`,"stop-color":m},p));const f=z("linearGradient",{id:`${a}b`,x1:0,y1:0,x2:1,y2:1},r);["#ffe3f1","#fff6c8","#dcfce4","#dcecff","#efe0ff"].forEach((m,g)=>z("stop",{offset:`${g*25}%`,"stop-color":m},f)),l=`url(#${a}r)`}z("circle",{cx:50,cy:50,r:46,fill:l,stroke:De,"stroke-width":2.5},o);const d=n==="plain"?"#ffffff":n==="sparkly"?`url(#${a}b)`:yc[e]??"#fff3c2";z("circle",{cx:50,cy:50,r:n==="plain"||n==="colour"?41:39,fill:d,stroke:n==="plain"||n==="colour"?"none":De,"stroke-width":1.5},o);const c=z("clipPath",{id:`${a}c`},r);z("circle",{cx:50,cy:50,r:41},c);const h=z("g",{"clip-path":`url(#${a}c)`},o),u=Pt(e,{size:_t,crop:"face",mono:n==="plain",animated:!1,mood:n==="sparkly"?"proud":"idle"});u.style.width="",u.style.height="";for(const[p,f]of Object.entries({x:50-_t/2,y:50-_t/2,width:_t,height:_t}))u.setAttribute(p,f);if(h.appendChild(u),(n==="shiny"||n==="sparkly")&&z("path",{d:"M22,34 C26,20 40,12 54,12",fill:"none",stroke:"#fff","stroke-width":5,"stroke-linecap":"round",opacity:.8},o),n==="sparkly"){const p=z("g",{class:"stk-sparks"},o);for(const[f,m,g]of[[80,18,7],[16,72,5],[86,66,4]])z("path",{d:`M${f},${m-g} L${f+g*.3},${m-g*.3} L${f+g},${m} L${f+g*.3},${m+g*.3} L${f},${m+g} L${f-g*.3},${m+g*.3} L${f-g},${m} L${f-g*.3},${m-g*.3} Z`,fill:"#fff",stroke:De,"stroke-width":1},p)}return z("circle",{cx:80,cy:80,r:14,fill:"#fff",stroke:De,"stroke-width":2.5},o),z("text",{x:80,y:86,"text-anchor":"middle","font-size":16,"font-weight":700,fill:De},o,t),o}function vc(n){const e=be("div","tr-overlay"),t=be("div","stk-book");e.appendChild(t);let s=0,i=0;for(const h of n.levels)for(const u of h.lessons)u.exercises.forEach((p,f)=>{s++,n.stickerOf(u,f).level!=="none"&&i++});const o=be("div","stk-book-head");o.append(be("div","stk-book-title","📒 My Sticker Book"),be("div","stk-book-count",`${i} of ${s} stickers`));const a=be("button","ls-btn","Close");a.addEventListener("click",()=>e.remove()),o.appendChild(a),t.appendChild(o);const r=be("div","stk-legend");for(const h of["plain","colour","shiny","sparkly"]){const u=be("span");u.append(zt(h,{kind:"cat",size:30}),be("span",null,`${ot[h]}${h==="plain"?" (1★)":h==="colour"?" (2★)":h==="shiny"?" (3★)":" (3★ + golden notes)"}`)),r.appendChild(u)}t.appendChild(r);const l=be("div","stk-tabs"),d=be("div","stk-page");t.append(l,d);const c=h=>{[...l.children].forEach((u,p)=>u.classList.toggle("active",p===h)),d.innerHTML="";for(const u of n.levels[h].lessons){const p=be("div","stk-row");p.appendChild(be("div","stk-row-t",u.title));const f=be("div","stk-row-s");u.exercises.forEach((m,g)=>{const C=n.stickerOf(u,g),w=be("div","stk-slot");w.title=`${m.title}: ${ot[C.level]}`,w.appendChild(zt(C.level,{kind:C.kind,badge:C.badge,size:52})),f.appendChild(w)}),p.appendChild(f),d.appendChild(p)}};n.levels.forEach((h,u)=>{const p=be("button","stk-tab",`${u+1}. ${h.title}`);p.addEventListener("click",()=>c(u)),l.appendChild(p)}),c(n.startLevel??0),e.addEventListener("click",h=>{h.target===e&&e.remove()}),document.body.appendChild(e)}const Fc="http://www.w3.org/2000/svg",tt="#2B2140";function ue(n,e={},t=null,s=null){const i=document.createElementNS(Fc,n);for(const[o,a]of Object.entries(e))i.setAttribute(o,a);return s!=null&&(i.textContent=s),t&&t.appendChild(i),i}function K(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function Js(n,e=56){if((n==null?void 0:n.kind)==="hat"){const s=Pt("cat",{size:e,crop:"face",hat:n.id,animated:!1,mood:"happy"});return s.classList.add("tr-icon"),s}const t=ue("svg",{viewBox:"0 0 100 100",width:e,height:e,class:"tr-icon"});if(!n)return ue("circle",{cx:50,cy:50,r:34,fill:"#e2dace",stroke:"#c8bfb0","stroke-width":3,"stroke-dasharray":"6 5"},t),ue("text",{x:50,y:62,"text-anchor":"middle","font-size":34,"font-weight":700,fill:"#a99f90"},t,"?"),t;if(n.kind==="balloon"){const s=ue("g",{transform:"translate(10 0) scale(0.8)"},t);ue("path",{d:so(n.shape),fill:n.color,stroke:tt,"stroke-width":3.5,"stroke-linejoin":"round"},s),ue("path",{d:"M50,92 Q46,104 52,112 Q56,120 50,124",fill:"none",stroke:tt,"stroke-width":2},s)}else if(n.kind==="ribbon"){const s={"ribbon-rainbow":["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93"],"ribbon-candy":["#ff6a8e","#ffd1dc","#ff6a8e","#ffd1dc","#ff6a8e"],"ribbon-ocean":["#1982c4","#2ec4b6","#5cc8f0","#2ec4b6","#1982c4"]}[n.id],i=`rg${Math.random().toString(36).slice(2,7)}`,o=ue("linearGradient",{id:i},ue("defs",{},t));s.forEach((a,r)=>ue("stop",{offset:`${r/(s.length-1)*100}%`,"stop-color":a},o)),ue("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:tt,"stroke-width":18,"stroke-linecap":"round"},t),ue("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:`url(#${i})`,"stroke-width":12,"stroke-linecap":"round"},t)}return t}function Zs(n){try{const e=window.speechSynthesis;if(!e)return!1;e.cancel();const t=new SpeechSynthesisUtterance(n.replace(/⊓/g,"down-bow sign").replace(/♯/g,"sharp").replace(/♭/g,"flat"));return t.rate=.92,t.pitch=1.1,e.speak(t),!0}catch{return!1}}const no=()=>typeof window<"u"&&"speechSynthesis"in window;function wc(n){const e=n.slice();for(let t=e.length-1;t>0;t--){const s=Math.floor(Math.random()*(t+1));[e[t],e[s]]=[e[s],e[t]]}return e}function io(n,{isNew:e=!1}={}){const t=Ws[n.cat],s=K("div",`mc-card${e?" new":""}`);s.style.setProperty("--mc",t.color);const i=K("div","mc-band");if(i.append(K("span",null,t.name),K("span","mc-num",`#${gt.indexOf(n)+1}`)),s.append(i,K("div","mc-title",n.title),K("p","mc-text",n.text)),no()){const o=K("button","ls-btn mc-read","🔊 Read to me");o.addEventListener("click",()=>Zs(`${n.title}. ${n.text}`)),s.appendChild(o)}return s}function _c(n){const e=K("div","tr-overlay"),t=K("div","tr-box mc-box");t.appendChild(io(n));const s=K("button","ls-btn primary","Close");s.addEventListener("click",()=>{var o;(o=window.speechSynthesis)==null||o.cancel(),e.remove()});const i=K("div","tr-btns");i.appendChild(s),t.appendChild(i),e.appendChild(t),e.addEventListener("click",o=>{o.target===e&&s.click()}),document.body.appendChild(e)}function xc(n){return new Promise(e=>{const t=K("div","tr-overlay"),s=K("div","tr-box");t.appendChild(s),document.body.appendChild(t);const i=()=>{var h;(h=window.speechSynthesis)==null||h.cancel(),t.remove(),e()},o=zr(),a=_r(o);s.append(K("div","tr-title",n.title),K("div","tr-sub","Answer the treasure riddle to open the chest!"));const r=K("div","tr-riddle"),l=K("div","tr-q",o.q);if(r.appendChild(l),no()){const h=K("button","tr-say","🔊");h.title="Read it to me",h.addEventListener("click",()=>Zs(`${o.q} ${o.options.join("? ")}?`)),r.appendChild(h)}const d=K("div","tr-opts");for(const h of wc(o.options)){const u=K("button","tr-opt",h);u.addEventListener("click",()=>{const p=h===a;Ir(o.id,p);for(const m of d.children)m.disabled=!0,m.textContent===a&&m.classList.add("right");p||u.classList.add("tried");const f=K("div",`tr-fb ${p?"right":""}`,p?"Yes! ✨ +3 golden notes for remembering!":`Good try! The answer is: ${a}.`);r.appendChild(f),p&&Lt(n.synth,[96,100,103],{vol:.12}),Zs(p?"Yes! Well remembered!":`Good try! The answer is ${a}.`),setTimeout(()=>c(),p?1100:2200)}),d.appendChild(u)}r.appendChild(d),s.appendChild(r);function c(){s.innerHTML="",s.append(K("div","tr-title",n.title),K("div","tr-sub","Tap the chest to open it!"));const h=K("button","tr-chest");h.setAttribute("aria-label","Open the treasure chest");const u=ue("svg",{viewBox:"0 0 120 100"});ue("circle",{cx:60,cy:50,r:46,class:"tr-glow"},u).setAttribute("fill","#ffe58a"),ue("rect",{x:18,y:46,width:84,height:44,rx:6,fill:"#c98b5a",stroke:tt,"stroke-width":3.5},u),ue("rect",{x:18,y:60,width:84,height:8,fill:"#ffc23d",stroke:tt,"stroke-width":2.5},u);const f=ue("g",{class:"tr-lid"},u);ue("path",{d:"M18,48 L18,34 C18,18 102,18 102,34 L102,48 Z",fill:"#d99a68",stroke:tt,"stroke-width":3.5,"stroke-linejoin":"round"},f),ue("rect",{x:54,y:40,width:12,height:14,rx:2,fill:"#ffc23d",stroke:tt,"stroke-width":2.5},u),h.appendChild(u),s.appendChild(h);const m=K("div","tr-reveal hidden");s.appendChild(m);const g=K("div","tr-btns");s.appendChild(g);let C=!1;h.addEventListener("click",()=>{if(C)return;C=!0,h.classList.add("open"),Lt(n.synth,[84,88,91,96,100,103],{gap:.06,vol:.12});const w=$r(n.golden??0),x=Or();setTimeout(()=>{var D;m.classList.remove("hidden"),h.classList.add("small");const F=K("div","tr-reveal-row");if(w.item){const G=w.item,E=K("div","tr-got");E.append(Js(G,72),K("div","tr-name",G.name),K("div","tr-kind",G.rare?"✨ Rare treasure!":`A new ${G.kind}!`)),F.appendChild(E)}else{const G=K("div","tr-got");G.append(K("div","tr-name",`+${w.bonus} golden notes!`),K("div","tr-kind","You have every treasure!")),F.appendChild(G)}if(m.appendChild(F),x&&m.append(K("div","tr-kind","📖 And a new Music Card!"),io(x,{isNew:!0})),w.item&&((D=et(w.item.kind))==null?void 0:D.id)!==w.item.id){const G=K("button","ls-btn primary",`Use the ${w.item.kind}!`);G.addEventListener("click",()=>{var E;Yi(w.item.id),(E=n.onEquip)==null||E.call(n),i()}),g.appendChild(G)}const b=K("button","ls-btn","Yay!");b.addEventListener("click",()=>{var G;(G=n.onEquip)==null||G.call(n),i()}),g.appendChild(b)},550)})}})}function kc(n){var p;const e=n.onChange,t=K("section","tr-shelf"),s=K("div","tr-shelf-head"),i=K("div","tr-shelf-stk");for(const f of["sparkly","shiny","colour","plain"]){const m=K("span","tr-shelf-gem");m.append(zt(f,{kind:"cat",size:30}),K("b",null,String(n.stickerCounts[f]||0))),m.title=ot[f],i.appendChild(m)}const o=K("button","ls-btn tr-book","📒 My sticker book");o.addEventListener("click",()=>{var f;return(f=n.onOpenBook)==null?void 0:f.call(n)}),s.append(K("div","ls-eyebrow","My treasures"),i,o),t.appendChild(s),t.appendChild(uc({onPlay:f=>{var m;return(m=n.onPlayBand)==null?void 0:m.call(n,f)}})),t.appendChild(K("div","ls-eyebrow tr-sub-h","Things for your animals"));const a=K("div","tr-grid"),r=Tr();for(const f of r){const m=((p=et(f.kind))==null?void 0:p.id)===f.id,g=K("button",`tr-item${m?" on":""}`);g.title=m?`${f.name} (tap to take off)`:`${f.name} (tap to use)`,g.append(Js(f,48),K("span",null,f.name)),g.addEventListener("click",()=>{Yi(f.id),e==null||e()}),a.appendChild(g)}const l=Kt.length-r.length;for(let f=0;f<Math.min(l,4);f++){const m=K("div","tr-item locked");m.append(Js(null,48),K("span",null,"???")),a.appendChild(m)}t.appendChild(a);const d=Ji(),c=K("div","tr-album-head");c.append(K("div","ls-eyebrow",`Music Cards · ${d.length} of ${gt.length}`)),t.appendChild(c);const h=K("div","mc-album");let u=0;for(const f of gt){const m=d.includes(f);if(!m&&++u>4)continue;const g=K(m?"button":"div",`mc-mini${m?"":" locked"}`);m?(g.style.setProperty("--mc",Ws[f.cat].color),g.append(K("span","mc-mini-cat",Ws[f.cat].name),K("span","mc-mini-t",f.title)),g.addEventListener("click",()=>_c(f))):g.append(K("span","mc-mini-t","?")),h.appendChild(g)}return t.appendChild(h),u>4&&t.appendChild(K("div","tr-more",`…and ${u-4} more cards to discover!`)),t.appendChild(K("p","tr-hint",r.length?"Tap a treasure to use it, or a card to read it again. Win chests by finishing a lesson, finishing today’s practice, or when a new friend joins your band. Every chest has a riddle and a new Music Card!":"Win a treasure chest by finishing a lesson, finishing today’s practice, or when a new friend joins your band. Every chest has a riddle and a new Music Card to collect!")),t}const Mc="vaw-recordings",en="takes";let ut=null;function Sc(){return ut||(ut=new Promise((n,e)=>{if(typeof indexedDB>"u"){e(new Error("no indexedDB"));return}const t=indexedDB.open(Mc,1);t.onupgradeneeded=()=>t.result.createObjectStore(en),t.onsuccess=()=>n(t.result),t.onerror=()=>e(t.error)}),ut.catch(()=>{ut=null}),ut)}function oo(n,e){return Sc().then(t=>new Promise((s,i)=>{const o=t.transaction(en,n),a=e(o.objectStore(en));o.oncomplete=()=>s(a instanceof IDBRequest?a.result:a),o.onerror=()=>i(o.error)}))}const tn=(n,e,t)=>`${n}#${e}#${t}`;async function Lc(n,e,t,s={}){if(!t||!t.size)return;const i={blob:t,type:t.type,at:Date.now(),...s};try{const o=await ao(n,e,"then");await oo("readwrite",a=>{o||a.put(i,tn(n,e,"then")),a.put(i,tn(n,e,"now"))})}catch{}}async function ao(n,e,t){try{return await oo("readonly",s=>s.get(tn(n,e,t)))||null}catch{return null}}class gn{constructor(){this.rec=null}static supported(){return typeof MediaRecorder<"u"}start(e){if(this.cancel(),!e||!gn.supported()||!e.active)return!1;try{const s=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(o=>{var a;return(a=MediaRecorder.isTypeSupported)==null?void 0:a.call(MediaRecorder,o)});this.rec=new MediaRecorder(e,s?{mimeType:s,audioBitsPerSecond:48e3}:void 0);const i=[];return this.rec._chunks=i,this.rec.ondataavailable=o=>{var a;(a=o.data)!=null&&a.size&&i.push(o.data)},this.rec.start(1e3),!0}catch{return this.rec=null,!1}}stop(){const e=this.rec;return this.rec=null,!e||e.state==="inactive"?Promise.resolve(null):new Promise(t=>{const s=e._chunks;e.onstop=()=>t(s.length?new Blob(s,{type:e.mimeType||"audio/webm"}):null);try{e.stop()}catch{t(null)}})}cancel(){if(this.rec&&this.rec.state!=="inactive"){this.rec.onstop=null;try{this.rec.stop()}catch{}}this.rec=null}}function B(n,e,t){const s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const _s={golden:"Golden note! In tune, clean and even.",great:"Great! Nice and in tune.",good:"Good! Now make it shine: centre the pitch, smooth bow.",late:"Almost: hold it in tune for longer.",miss:"Missed. Keep going!"},xs=n=>n.length?n.reduce((e,t)=>e+t,0)/n.length:0,Tc=["open","1st","2nd","3rd","4th"],$c=n=>`${n}${n===1?"st":n===2?"nd":n===3?"rd":"th"} position`,Nc=[.6,.8,.95];function Oc(n){return Nc.filter(e=>n>=e-1e-9).length}function ks(n,e=3){return"★".repeat(n)+"☆".repeat(Math.max(0,e-n))}function Ms(n){return n.rest?"Rest":n.midis.map(e=>Va(e,n.flat)).join(" + ")}function mi(n,e){if(n.rest)return"Rest";const t=nt[n.string].name;return e==="harmonic"&&n.offset===12?`Harmonic on the ${t} string: touch lightly at the midpoint`:n.finger===0?`Open ${t} string`:`${t} string · ${Tc[n.finger]} finger · ${$c(n.position)}`}const zc=150,He=36,ro=330,Wt=300,pt=n=>30+n*30,Ut=n=>He+ro*(1-Math.pow(2,-n/12));class Ic{constructor(e){const t="http://www.w3.org/2000/svg";this.ns=t,this.svg=document.createElementNS(t,"svg"),this.svg.setAttribute("viewBox",`0 0 ${zc} ${Wt+4}`),this.svg.classList.add("ls-fb"),this._add("path",{d:`M18 ${He} L132 ${He} L138 ${Wt} L12 ${Wt} Z`,class:"ls-fb-board"});for(const[s,i]of[[2,"I"],[5,"III"],[8,"V"],[12,"VII"]]){const o=Ut(s);this._add("line",{x1:16,x2:134,y1:o,y2:o,class:"ls-fb-pos"});const a=this._add("text",{x:4,y:o+3,class:"ls-fb-posname"});a.textContent=i}this._add("line",{x1:16,x2:134,y1:He,y2:He,class:"ls-fb-nut"}),nt.forEach((s,i)=>{this._add("line",{x1:pt(i),x2:pt(i),y1:He,y2:Wt,class:"ls-fb-string","stroke-width":2.4-i*.45});const o=this._add("text",{x:pt(i),y:12,class:"ls-fb-strname"});o.textContent=s.name}),this.targetG=this._add("g",{}),this.ghost=this._add("circle",{r:7,class:"ls-fb-ghost",cx:-50,cy:-50}),e.appendChild(this.svg)}_add(e,t){const s=document.createElementNS(this.ns,e);for(const[i,o]of Object.entries(t))s.setAttribute(i,o);return this.svg.appendChild(s),s}_dotY(e){return e===0?He-11:(Ut(e-1)+Ut(e))/2}setTarget(e,t){if(this.targetG.innerHTML="",this._target=e&&!e.rest?e:null,!this._target)return;const s=pt(e.string),i=t==="harmonic"&&e.offset===12,o=i?Ut(12):this._dotY(e.offset),a=document.createElementNS(this.ns,"circle");a.setAttribute("cx",s),a.setAttribute("cy",o),a.setAttribute("r",10),a.setAttribute("class",e.finger===0?"ls-fb-target open":i?"ls-fb-target harmonic":"ls-fb-target");const r=document.createElementNS(this.ns,"text");if(r.setAttribute("x",s),r.setAttribute("y",o+4),r.setAttribute("class","ls-fb-finger"),r.textContent=i?"◦":String(e.finger),this.targetG.append(a,r),e.midis.length>1){const l=Math.max(...e.midis);for(let d=e.string+1;d<4;d++){const c=l-nt[d].midi;if(c>=0&&c<=24){const h=a.cloneNode();h.setAttribute("cx",pt(d)),h.setAttribute("cy",this._dotY(c)),h.setAttribute("class",c===0?"ls-fb-target open":"ls-fb-target"),this.targetG.appendChild(h);break}}}}setDetected(e,t){const s=this._target;if(!s||!e){this.ghost.setAttribute("cx",-50);return}const i=12*Math.log2(e/$e(nt[s.string].midi));if(i<-.6||i>25){this.ghost.setAttribute("cx",-50);return}const o=i<=.5?He-11:He+ro*(1-Math.pow(2,-(i-.5)/12));this.ghost.setAttribute("cx",pt(s.string)),this.ghost.setAttribute("cy",o),this.ghost.setAttribute("class",t?"ls-fb-ghost good":"ls-fb-ghost")}}class Rc{constructor(e,t){this.container=e,this.deps=t,this.settings=mn(),this.onPlayingChange=null,this.root=B("div","ls-root"),this.browserEl=B("div","ls-browser"),this.playerEl=B("div","ls-player hidden"),this.coachEl=B("div","ls-coachview hidden"),this.root.append(this.browserEl,this.playerEl,this.coachEl),this.tone=new Er,this._practiceMs=0,this._lastFrame=performance.now(),e.appendChild(this.root),this._run=null,this._synth=null,this._drone=null,this._demoUntil=0,this._assist={},this._sessionGolden=0,this.recorder=new gn,this._renderBrowser()}get active(){return!!this._run&&this._run.state!=="done"}get coaching(){return!this.coachEl.classList.contains("hidden")}get listening(){return!this.playerEl.classList.contains("hidden")||!this.coachEl.classList.contains("hidden")}_renderBrowser(){const e=this.browserEl;e.innerHTML="";const t=B("div","ls-top"),s=B("div","ls-top-title");s.append(B("div","ls-eyebrow","Violin Lessons"),B("h2","ls-h2","From open strings to mastery"));const i=ir(),o=B("div","ls-stats");o.append(this._stat(`${i.done}/${i.total}`,"lessons"),this._stat(`${i.stars}/${i.maxStars}`,"stars"));const a=B("div","ls-top-actions"),r=js(),l=B("button","ls-btn primary",i.done===0?"Start first lesson":"Continue");l.disabled=!r,l.addEventListener("click",()=>r&&this.openLesson(r.lesson.id));const d=B("label","ls-check"),c=B("input");c.type="checkbox",c.checked=this.settings.unlockAll,c.addEventListener("change",()=>{this.settings.unlockAll=c.checked,Qn(this.settings),this._renderBrowser()}),d.append(c,document.createTextNode(" Unlock all lessons")),a.append(l,d),t.append(s,o,a),e.appendChild(t),e.appendChild(this._renderToday()),e.appendChild(kc({stickerCounts:this._stickerCounts(),onOpenBook:()=>{var p;return vc({levels:mt,stickerOf:(f,m)=>this._stickerOf(f,m),startLevel:Math.max(0,mt.indexOf((p=js())==null?void 0:p.level))})},onPlayBand:p=>ri(this._getSynth(),p,this.settings.volume),onChange:()=>this._renderBrowser()})),mt.forEach((p,f)=>{const m=B("section","ls-level"),g=B("div","ls-level-head"),C=nr(p),w=B("div","ls-level-title");w.append(B("span","ls-level-num",`Level ${f+1}`),B("span","ls-level-name",p.title));const x=B("div","ls-level-sub",`${p.subtitle} · intonation target ±${p.tolerance}¢`),F=B("div","ls-bar"),b=B("div","ls-bar-fill");b.style.width=`${C.done/C.total*100}%`,F.appendChild(b);const D=B("div","ls-level-count",`${C.done}/${C.total}`);g.append(w,x,F,D),m.appendChild(g);const G=B("div","ls-grid");p.lessons.forEach(E=>{const L=Ee.findIndex($=>$.lesson.id===E.id),k=as(E.id),_=Ve(E),M=B("button",`ls-card${_?" done":""}${k?"":" locked"}${(r==null?void 0:r.lesson.id)===E.id?" current":""}`);M.disabled=!k;const S=Xi(E),y=B("div","ls-card-top");y.append(B("span","ls-card-num",String(L+1)),B("span","ls-card-stars",k?ks(Math.round(S.got/S.max*3)):"🔒")),M.append(y,B("div","ls-card-title",E.title),B("div","ls-card-sum",E.summary),B("div","ls-card-meta",`${E.exercises.length} exercises · ${S.got}/${S.max} ★`)),M.addEventListener("click",()=>this.openLesson(E.id)),G.appendChild(M)}),m.appendChild(G),e.appendChild(m)});const h=B("div","ls-foot"),u=B("button","ls-btn ghost","Reset lesson progress");u.addEventListener("click",()=>{confirm("Erase all lesson stars, stickers, band friends, treasures and progress?")&&(or(),Nr(),this._renderBrowser())}),h.append(B("p","ls-foot-text","Tip: tune your violin in the Workstation tab before each session. Pitch detection works best in a quiet room with the microphone close to the violin."),u),e.appendChild(h)}_stickerOf(e,t){this._kindCache??(this._kindCache=new Map);const s=`${e.id}#${t}`;let i=this._kindCache.get(s);const o=e.exercises[t];if(!i){i="cat";try{const a=Hn(Rn(o.notes,o.beats??1),o).filter(l=>!l.rest),r=[0,0,0,0];for(const l of a)l.string>=0&&l.string<=3&&r[l.string]++;i=Bc[r.indexOf(Math.max(...r))]}catch{}this._kindCache.set(s,i)}return{level:Gt(ve(e.id,t).stars,Vt(e.id,t)),kind:i,badge:Cc(o)}}_stickerCounts(){const e={};for(const{lesson:t}of Ee)t.exercises.forEach((s,i)=>{const o=Gt(ve(t.id,i).stars,Vt(t.id,i));e[o]=(e[o]||0)+1});return e}_stat(e,t){const s=B("div","ls-stat");return s.append(B("div","ls-stat-v",e),B("div","ls-stat-n",t)),s}_renderToday(){const e=B("section","ls-today"),t=Xn(),s=B("div","ls-today-left");s.append(B("div","ls-eyebrow","Today’s practice"));const i=B("div","ls-goal"),o=Math.min(1,t.todayMin/t.goalMin);i.style.setProperty("--pct",`${o*360}deg`),i.append(B("span","ls-goal-v",`${Math.floor(t.todayMin)}`),B("span","ls-goal-n",`of ${t.goalMin} min`));const a=B("div","ls-streak",t.streak>0?`🔥 ${t.streak}-day streak`:"Start a streak today!"),r=B("button","ls-btn","🎻 Bow Coach");r.addEventListener("click",()=>this.openCoach()),s.append(i,a,r);const l=B("ol","ls-plan"),d={warmup:"Warm-up · bow",review:"Review",new:"New"};for(const h of qn()){const u=Ee.find(g=>g.lesson.id===h.lessonId);if(!u)continue;const p=u.lesson.exercises[h.ex],f=B("li",`ls-plan-item${h.done?" done":""}`),m=B("button","ls-plan-btn");m.append(B("span","ls-plan-check",h.done?"✓":""),B("span","ls-plan-kind",d[h.kind]),B("span","ls-plan-title",`${u.lesson.title}: ${(p==null?void 0:p.title)??""}`)),m.addEventListener("click",()=>this.openLesson(h.lessonId,h.ex)),f.appendChild(m),l.appendChild(f)}const c=B("div","ls-today-right");return c.append(B("div","ls-today-hint","A good session: warm up your bow, review something you know, then learn something new."),l),e.append(s,c),e}openCoach(){var r;this.browserEl.classList.add("hidden"),this.playerEl.classList.add("hidden"),this.coachEl.classList.remove("hidden"),this.coachEl.innerHTML="";const e=B("div","ls-phead"),t=B("button","ls-btn ghost","‹ Back");t.addEventListener("click",()=>this.closeCoach());const s=B("div","ls-ptitles");s.append(B("div","ls-eyebrow","Free practice"),B("h2","ls-h2","Bow Coach"),B("p","ls-psum","Play long notes on any string. The coach listens to your tone and shows which lane of the bow highway your sound comes from: bridge, sweet spot or fingerboard. It also checks for scratchy or airy sounds and an even bow.")),e.append(t,s);const i=B("details","ls-tips");i.open=!0,i.appendChild(B("summary",null,"How to get a beautiful tone"));const o=B("ul");for(const l of["Contact point: keep the bow in the middle lane, halfway between bridge and fingerboard.","Weight: let your arm’s weight sink into the string through the index finger. Don’t squeeze.","Speed: the more bow speed, the further from the bridge; the more weight, the closer to it.","Straight bow: the bow should stay parallel to the bridge. Watch it in a mirror!","Calibrate first: play your best sound, then near the fingerboard, then near the bridge."])o.appendChild(B("li",null,l));i.appendChild(o);const a=B("div","ls-coach-stage");this.bigCoach=new Wn(a,this.tone),this.coachEl.append(e,i,a),this.tone.reset(),(r=this.onPlayingChange)==null||r.call(this,!0),window.scrollTo({top:0})}closeCoach(){var e;this._flushPractice(),this.coachEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),(e=this.onPlayingChange)==null||e.call(this,!1),this._renderBrowser()}_flushPractice(){this._practiceMs>0&&ar(this._practiceMs),this._practiceMs=0}_confetti(){const e=B("div","ls-confetti"),t=["#c46a2a","#3f7cc4","#b08a1e","#c24848","#228b22","#9b7fcf"];for(let s=0;s<80;s++){const i=B("i");i.style.left=`${Math.random()*100}%`,i.style.background=t[s%t.length],i.style.animationDelay=`${Math.random()*.6}s`,i.style.animationDuration=`${1.6+Math.random()*1.4}s`,i.style.setProperty("--drift",`${(Math.random()-.5)*200}px`),e.appendChild(i)}document.body.appendChild(e),setTimeout(()=>e.remove(),3600)}openLesson(e,t=null){const s=Ee.find(i=>i.lesson.id===e);s&&(this._stopRun(),this.level=s.level,this.lesson=s.lesson,this.lessonIndex=Ee.indexOf(s),t==null&&(t=s.lesson.exercises.findIndex((i,o)=>ve(e,o).stars<1),t<0&&(t=0)),this.browserEl.classList.add("hidden"),this.coachEl.classList.add("hidden"),this.playerEl.classList.remove("hidden"),this._buildPlayer(),this.selectExercise(t),window.scrollTo({top:0}))}closeLesson(){var e;this._stopAudio(),this._flushPractice(),this._stopRun(),this._stopDrone(),(e=this._synth)==null||e.stopAll(),this.playerEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),this._renderBrowser()}_buildPlayer(){var D;const e=this.playerEl;e.innerHTML="";const t=this.lesson,s=B("div","ls-phead"),i=B("button","ls-btn ghost","‹ All lessons");i.addEventListener("click",()=>this.closeLesson());const o=B("div","ls-ptitles");if(o.append(B("div","ls-eyebrow",`Level ${mt.indexOf(this.level)+1} · ${this.level.title} · Lesson ${this.lessonIndex+1}`),B("h2","ls-h2",t.title),B("p","ls-psum",t.summary)),s.append(i,o),e.appendChild(s),(D=t.tips)!=null&&D.length){const G=B("details","ls-tips");G.open=!0,G.appendChild(B("summary",null,"Teacher’s tips"));const E=B("ul");for(const L of t.tips)E.appendChild(B("li",null,L));G.appendChild(E),e.appendChild(G)}this.exTabs=B("div","ls-extabs"),e.appendChild(this.exTabs);const a=B("div","ls-staff-box"),r=B("div","ls-staff-head");r.append(B("span","ls-eyebrow","Music")),this.namesCb=this._checkbox(r,"Letter names",this.settings.showNames,G=>{var E;this.settings.showNames=G,this._persist(),this.staff.setShowNames(G&&!((E=this.exercise)!=null&&E.reading))}),a.appendChild(r),this.staff=new gr(a),e.appendChild(a);const l=B("div","ls-main"),d=B("div","ls-stage");this.exTitle=B("div","ls-extitle"),this.exInfo=B("div","ls-exinfo");const c=B("div","ls-target");this.repEl=B("div","ls-rep"),this.noteEl=B("div","ls-note","–"),this.descEl=B("div","ls-desc",""),this.msgEl=B("div","ls-msg","Press Start, then play the note shown."),this.holdBar=B("div","ls-hold"),this.holdFill=B("div","ls-hold-fill"),this.holdBar.appendChild(this.holdFill),c.append(this.repEl,this.noteEl,this.descEl,this.holdBar,this.msgEl);const h=B("div","ls-meter");this.meterZone=B("div","ls-meter-zone"),this.meterNeedle=B("div","ls-meter-needle");const u=B("div","ls-meter-ticks");u.append(B("span",null,"♭ flat"),B("span",null,"in tune"),B("span",null,"sharp ♯")),h.append(this.meterZone,B("div","ls-meter-center"),this.meterNeedle),this.detEl=B("div","ls-detected","Listening…"),d.append(this.exTitle,this.exInfo,c),this.fx=new Ec(d,{getSynth:()=>this._getSynth(),getVolume:()=>this.settings.volume,soundsOn:()=>this.settings.rewardSounds!==!1}),this.fx.setGolden(Zt()),this.zones=new vr(d),d.append(h,u,this.detEl),this.coach=new Wn(d,this.tone,{compact:!0});const p=B("div","ls-side"),f=B("div","ls-fb-box");this.fb=new Ic(f),p.appendChild(f);const m=B("div","ls-controls");this.btnStart=B("button","ls-btn primary big","Start"),this.btnStart.addEventListener("click",()=>this._toggleRun()),this.btnListen=B("button","ls-btn","▶ Listen"),this.btnListen.addEventListener("click",()=>this._listen()),this.btnTone=B("button","ls-btn","♪ Play note"),this.btnTone.addEventListener("click",()=>this._playCurrentNote()),this.btnSkip=B("button","ls-btn","Skip note"),this.btnSkip.addEventListener("click",()=>this._skipNote());const g=B("div","ls-ctl-row");g.append(this.btnListen,this.btnTone,this.btnSkip);const C=B("div","ls-opts");this.waitCb=this._checkbox(C,"Wait for me (no tempo)",this.settings.waitMode,G=>{this.settings.waitMode=G,this._persist(),this._prepareExercise()}),this._checkbox(C,"Drone on the key note",this.settings.drone,G=>{this.settings.drone=G,this._persist(),G?this._startDrone():this._stopDrone()}),this._checkbox(C,"Metronome click",this.settings.click,G=>{this.settings.click=G,this._persist()}),this._checkbox(C,"Reward sounds",this.settings.rewardSounds!==!1,G=>{this.settings.rewardSounds=G,this._persist()});const w=B("label","ls-range");this.tempoVal=B("span","ls-range-v");const x=B("input");x.type="range",x.min=50,x.max=150,x.step=5,x.value=this.settings.tempoPct,x.addEventListener("input",()=>{this.settings.tempoPct=Number(x.value),this._persist(),this._updateTempoLabel()}),w.append(B("span",null,"Tempo"),x,this.tempoVal),C.appendChild(w);const F=B("label","ls-range"),b=B("input");b.type="range",b.min=0,b.max=1,b.step=.05,b.value=this.settings.volume,b.addEventListener("input",()=>{this.settings.volume=Number(b.value),this._persist(),this._applyVolume()}),F.append(B("span",null,"Volume"),b,B("span","ls-range-v","")),C.appendChild(F),m.append(this.btnStart,g,C),p.appendChild(m),l.append(d,p),e.appendChild(l),this.resultEl=B("div","ls-result hidden"),e.appendChild(this.resultEl)}_checkbox(e,t,s,i){const o=B("label","ls-check"),a=B("input");return a.type="checkbox",a.checked=s,a.addEventListener("change",()=>i(a.checked)),o.append(a,document.createTextNode(` ${t}`)),e.appendChild(o),a}_persist(){Qn(this.settings)}_renderExTabs(){this.exTabs.innerHTML="",this.lesson.exercises.forEach((e,t)=>{const s=ve(this.lesson.id,t),i=B("button",`ls-extab${t===this.exIndex?" active":""}${s.stars?" done":""}`),o=this._stickerOf(this.lesson,t),a=B("span","ls-extab-s");a.append(zt(o.level,{kind:o.kind,badge:o.badge,size:22}),document.createTextNode(` ${ks(s.stars)}`)),a.title=ot[o.level],i.append(B("span","ls-extab-n",`${t+1}. ${e.title}`),a),i.addEventListener("click",()=>this.selectExercise(t)),this.exTabs.appendChild(i)})}selectExercise(e){this._stopAudio(),this._stopRun(),this.exIndex=e,this.exercise=this.lesson.exercises[e],this._renderExTabs(),this._prepareExercise()}_assistFor(){const e=`${this.lesson.id}#${this.exIndex}`;return this._assist[e]||(this._assist[e]={tempo:1,tolAdd:0,fails:0}),this._assist[e]}_tolerance(){return(this.exercise.tol??this.level.tolerance)+this._assistFor().tolAdd}_mode(){return this.exercise.check==="bowzones"||this.exercise.mode==="tempo"&&!this.settings.waitMode?"tempo":"hold"}_bpm(){return(this.exercise.bpm||60)*this.settings.tempoPct/100*this._assistFor().tempo}_updateTempoLabel(){if(!this.tempoVal)return;const e=Math.round(this._bpm());this.tempoVal.textContent=`${this.settings.tempoPct}% · ♩=${e}`}_prepareExercise(){this._stopRun();const e=this.exercise;this.notes=Hn(Rn(e.notes,e.beats??1),e),this.exTitle.textContent=e.title;const t=this._mode();this._renderExInfo(),this._updateTempoLabel(),this.btnSkip.classList.toggle("hidden",t==="tempo"),this._prepareRest(e,t)}_renderExInfo(){const e=this.exercise,t=this._mode(),s=ve(this.lesson.id,this.exIndex),i=[t==="tempo"?`In tempo · ♩=${e.bpm}`:"Wait mode: hold each note in tune",`${e.reps} × through`,`±${this._tolerance()}¢`];e.check==="vibrato"&&i.push("vibrato required"),e.check==="double"&&i.push("double stops"),e.check==="bowzones"&&i.push("4 counts down-bow, 4 counts up-bow"),s.plays&&i.push(`best ${Math.round(s.best*100)}%`);const o=this._assistFor();o.tempo<1&&i.push(`helper: ${Math.round(o.tempo*100)}% speed`),o.tempo>1&&i.push(`challenge: ${Math.round(o.tempo*100)}% speed`),o.tolAdd>0&&i.push("helper: a little more room for tuning"),this.exInfo.textContent=i.join(" · ")}_prepareRest(e,t){var o;const s=e.check==="bowzones";this.zones.show(s),this.waitCb.disabled=s,this.waitCb.parentElement.classList.toggle("disabled",s),this.zones.setProgress(null),this.zones.setZoneResults(null),s&&this.zones.setMessage("Use the whole bow: one zone per count, the same amount of bow on every beat."),this.seq=[];for(let a=0;a<e.reps;a++)this.notes.forEach((r,l)=>{t==="hold"&&r.rest||this.seq.push({note:r,rep:a,ni:l,result:null})});this._renderStrip(0);const i=(o=this.seq[0])==null?void 0:o.note;this._showTarget(i,0),this.msgEl.textContent=t==="tempo"?"Press Start. You get a one-bar count-in, then play along with the click.":"Press Start, then play each note. Hold it in tune until the bar fills.",this.msgEl.className="ls-msg",this.holdFill.style.width="0%",this.btnStart.textContent="Start",this.resultEl.classList.add("hidden"),this.fx.resetRun(),this.fx.setGrowth(0,!1),this.settings.drone&&this._startDrone()}_renderStrip(e){var i;const t=this.exercise;this.staff.showNames=this.settings.showNames&&!t.reading,this.staff.render(this.notes,{meter:t.meter||4,pickup:t.pickup||0,check:t.check,bowMarks:t.check==="bowzones"}),this._chipRep=((i=this.seq[e])==null?void 0:i.rep)??0;const s=this.seq[e];s&&this.staff.setCurrent(s.ni)}_setCurrentChip(e){const t=this.seq[e];t&&(t.rep!==this._chipRep&&(this._chipRep=t.rep,this.staff.clearResults(),this.staff.setShowNames(this.settings.showNames&&!this.exercise.reading)),this.staff.setCurrent(t.ni))}_colorChip(e){const t=this.seq[e];!(t!=null&&t.result)||t.rep!==this._chipRep||(this.staff.setResult(t.ni,t.result),this.exercise.reading&&this.staff.revealName(t.ni))}_showTarget(e,t){var a,r;const s=this.seq[t];this.repEl.textContent=s?`Rep ${s.rep+1} of ${this.exercise.reps} · note ${s.ni+1} of ${this.notes.length}`:"",this._hintShown=!1,this._targetShownAt=performance.now();const i=this.exercise.reading&&this._run&&this._run.state==="playing";this.noteEl.textContent=e?i?"?":Ms(e):"–",this.noteEl.classList.toggle("reading",!!i),this.descEl.textContent=e?i?"Read the highlighted note on the staff and play it":mi(e,this.exercise.check):"",this.fb.setTarget(i?null:e,this.exercise.check),(a=this.coach)==null||a.setTarget(this.exercise.check==="tone"?this.exercise.lane:this.exercise.check==="steady"?"sweet":null),e&&!e.rest&&((r=this.fx)==null||r.setString(e.string));const o=this._tolerance();this.meterZone.style.left=`${50-o}%`,this.meterZone.style.width=`${o*2}%`}_getSynth(){var t;const e=this.deps.getCtx();return e?(e.state!=="running"&&e.resume().catch(()=>{}),(!this._synth||this._synth.ctx!==e)&&((t=this._synth)==null||t.dispose(),this._synth=new Hs(e)),this._applyVolume(),this._synth):null}_applyVolume(){var t;const e=this.settings.volume;(t=this._synth)==null||t.setVolumes({guide:e,click:e,backing:e}),this._drone&&this._drone.gain.gain.setTargetAtTime(.09*e,this._drone.ctx.currentTime,.1)}_listen(){var i;const e=this._getSynth();if(!e)return;this.active&&this._stopRun(),e.stopAll();const t=60/this._bpm();let s=e.ctx.currentTime+.15;for(const o of this.notes){const a=o.beats*t;if(!o.rest)for(const r of o.midis)e.note(r,s,a*.95,.22);s+=a}this._demoUntil=performance.now()+(s-e.ctx.currentTime)*1e3+300,(i=this.fx)==null||i.playAlong((s-e.ctx.currentTime)*1e3),this.msgEl.textContent="Listen to how it should sound…",this.msgEl.className="ls-msg"}_playCurrentNote(){var o,a;const e=this._getSynth();if(!e)return;const t=this.seq[((o=this._run)==null?void 0:o.idx)??0],s=t==null?void 0:t.note;if(!s||s.rest)return;const i=e.ctx.currentTime+.05;for(const r of s.midis)e.note(r,i,1.2,.25);this._demoUntil=performance.now()+1500,(a=this.fx)==null||a.playAlong(1300)}_startDrone(){var r;this._stopDrone();const e=this.deps.getCtx(),t=(r=this.notes)==null?void 0:r.find(l=>!l.rest);if(!e||!t)return;const i=43+(t.midi%12-7+12)%12,o=e.createGain();o.gain.value=1e-4,o.connect(e.destination);const a=[i,i-12].map(l=>{const d=e.createOscillator();return d.type="triangle",d.frequency.value=$e(l),d.connect(o),d.start(),d});o.gain.setTargetAtTime(.09*this.settings.volume,e.currentTime,.3),this._drone={ctx:e,gain:o,oscs:a}}_stopDrone(){const e=this._drone;e&&(this._drone=null,e.gain.gain.setTargetAtTime(1e-4,e.ctx.currentTime,.1),setTimeout(()=>{for(const t of e.oscs)try{t.stop()}catch{}e.gain.disconnect()},500))}_toggleRun(){if(this._run&&this._run.state!=="done"){this._stopRun(),this._prepareExercise();return}this._startRun()}_startRun(){var s,i,o,a,r;this.resultEl.classList.add("hidden"),(s=this._synth)==null||s.stopAll(),this._demoUntil=0;for(const l of this.seq)l.result=null,l.tier=null,l.tone=[];this.fx.resetRun(),this.recorder.start((o=(i=this.deps).getInputStream)==null?void 0:o.call(i));const e=this._mode();this._renderStrip(0);const t={mode:e,idx:0,state:"playing",lastFrame:performance.now(),centsAll:[]};if(e==="tempo"){this._getSynth();const l=60/this._bpm();t.spb=l,t.countIn=4,t.t0=performance.now()/1e3+.3+t.countIn*l;let d=0;for(const h of this.seq)h.start=d*l,d+=h.note.beats,h.end=d*l,h.inTune=0,h.heard=0,h.frames=0,h.cents=[],h.zoneDb=[[],[],[],[]];let c=0;for(const h of this.seq)h.note.rest||(h.bowDir=c++%2===0?"down":"up");t.zoneStats=[[],[],[],[]],t.totalBeats=d,t.clickBeat=-t.countIn}else this._resetHold(t);this._run=t,this.btnStart.textContent="Stop",this._showTarget((a=this.seq[0])==null?void 0:a.note,0),this.msgEl.textContent=e==="tempo"?"Count-in…":"Play the note shown.",this.msgEl.className="ls-msg",(r=this.onPlayingChange)==null||r.call(this,!0)}_resetHold(e){e.inTuneMs=0,e.wrongMs=0,e.silentMs=0,e.missed=!1,e.noteStart=performance.now(),e.window=[]}_stopRun(){var t,s;if(!this._run)return;const e=this._run.state!=="done";this._run=null,(t=this._synth)==null||t.stopAll(),this.btnStart&&(this.btnStart.textContent="Start"),this.recorder.cancel(),e&&((s=this.onPlayingChange)==null||s.call(this,!1))}_skipNote(){const e=this._run;!e||e.mode!=="hold"||e.state!=="playing"||(this.seq[e.idx].result="miss",this.seq[e.idx].tier="miss",this.fx.noteDone("miss"),this._colorChip(e.idx),this._advanceHold())}_centsFrom(e,t){let s=null;for(const i of t.midis){const o=1200*Math.log2(e/$e(i));(s==null||Math.abs(o)<Math.abs(s))&&(s=o)}return s}_showMeter(e,t,s){var r;if((r=this.fx)==null||r.frame({freq:e,cents:t,inTune:s,tone:this._lastTone}),e==null||t==null){this.meterNeedle.classList.add("idle"),this.detEl.textContent="Listening…",this.fb.setDetected(null);return}const i=Math.max(-50,Math.min(50,t));this.meterNeedle.classList.remove("idle"),this.meterNeedle.style.left=`${50+i}%`,this.meterNeedle.classList.toggle("good",s);const o=$s(e),a=Math.round(t);this.detEl.textContent=o?`You: ${o.name}${o.octave} · ${Math.abs(a)>99?"wrong note":`${a>0?"+":""}${a}¢`}`:"Listening…",this.fb.setDetected(e,s)}update(e,t=null,s=48e3){var d,c,h,u;const i=this._run,o=performance.now(),a=Math.min(100,o-this._lastFrame);this._lastFrame=o;const r=t&&o>=this._demoUntil?this.tone.analyze(t,s,e):null;if(this._lastTone=r,this.coachEl.classList.contains("hidden")||(d=this.bigCoach)==null||d.update(r),this.playerEl.classList.contains("hidden")||(c=this.coach)==null||c.update(r),e&&(this.active||!this.coachEl.classList.contains("hidden"))&&(this._practiceMs+=a,this._practiceMs>5e3&&this._flushPractice()),this.playerEl.classList.contains("hidden"))return;if(o<this._demoUntil){this._showMeter(null,null,!1),i&&(i.lastFrame=o);return}if(!i||i.state!=="playing"){const p=(u=(h=this.seq)==null?void 0:h[(i==null?void 0:i.idx)??0])==null?void 0:u.note;if(p&&!p.rest&&e){const f=this._centsFrom(e,p);this._showMeter(e,f,Math.abs(f)<=this._tolerance())}else this._showMeter(null,null,!1);return}const l=Math.min(100,o-i.lastFrame);i.lastFrame=o,i.mode==="hold"?this._updateHold(e,l,o):this._updateTempo(e)}_updateHold(e,t,s){var f,m;const i=this._run,o=this.seq[i.idx],a=o.note,r=this.exercise,l=this._tolerance(),d=r.check==="vibrato",c=1e3*(r.holdSec??Math.max(.35,Math.min(1.2,a.beats*.5)));let h=null,u=!1;if(e&&(h=this._centsFrom(e,a),u=Math.abs(h)<=(d?l+30:l)),this._showMeter(e,h,u),r.reading&&!this._hintShown&&s-this._targetShownAt>6e3&&(this._hintShown=!0,this.noteEl.textContent=Ms(a),this.descEl.textContent=`Hint: ${mi(a,r.check)}`,this.fb.setTarget(a,r.check),i.missed=!0),u&&(r.check==="tone"||r.check==="steady")){const g=this._lastTone,C=g&&g.sounding&&(g.quality==="clean"||g.quality==="rough"),w=r.check==="tone"?(g==null?void 0:g.lane)===r.lane:(g==null?void 0:g.lane)==="sweet"||(g==null?void 0:g.lane)==null;if(!(C&&w)){i.inTuneMs=Math.max(0,i.inTuneMs-t),this.holdFill.style.width=`${Math.min(100,i.inTuneMs/c*100)}%`,this.msgEl.className="ls-msg warn",this.msgEl.textContent=`In tune! ${r.check==="tone"&&C?`Now move your bow ${{sweet:"to the sweet spot (lane 3)",tasto:"towards the fingerboard (lane 4–5)",bridge:"towards the bridge (lane 2)"}[r.lane]}.`:Xs(g).text}`;return}}if(!e)i.silentMs+=t,i.silentMs>250&&(i.inTuneMs=0,i.window=[]),i.wrongMs=Math.max(0,i.wrongMs-t);else if(u){for(i.silentMs=0,i.inTuneMs+=t,i.wrongMs=Math.max(0,i.wrongMs-t),i.window.push({t:s,cents:h});i.window.length&&s-i.window[0].t>c;)i.window.shift();this._sampleTone(o)}else if(i.silentMs=0,i.wrongMs+=t,i.inTuneMs=Math.max(0,i.inTuneMs-t*2),i.wrongMs>350&&!i.missed&&(i.missed=!0),i.wrongMs>200){const g=Math.round(h);this.msgEl.className="ls-msg warn";let C;Math.abs(g)>=100?C=`That’s ${((f=$s(e))==null?void 0:f.name)??"?"}. Aim for ${Ms(a)}.`:a.finger===0?C=`Open string is ${g>0?"sharp":"flat"} (${g>0?"+":""}${g}¢): retune it in the Workstation tab.`:g>0?C=`Sharp (+${g}¢): move the finger back towards the scroll.`:C=`Flat (${g}¢): move the finger forward towards the bridge.`,this.msgEl.textContent=C}const p=Math.min(1,i.inTuneMs/c);if(this.holdFill.style.width=`${p*100}%`,this.fx.setGrowth(p,u),this.holdFill.classList.toggle("good",p>0),i.inTuneMs>=c){if(r.check==="steady"&&(((m=this._lastTone)==null?void 0:m.steadiness)??0)<.55){this.msgEl.className="ls-msg warn",this.msgEl.textContent="Nice tone! Keep the bow speed even so the volume stays steady.";return}if(d){const w=i.window.map(b=>b.cents),x=w.reduce((b,D)=>b+D,0)/(w.length||1),F=w.length?Math.max(...w)-Math.min(...w):0;if(F<20){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Good pitch. Now add vibrato (wobble ${Math.round(F)}¢, aim for 20¢+)`;return}if(Math.abs(x)>l){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Vibrato is off-centre (${Math.round(x)}¢). Rock back from the note, not past it.`;return}}const C=s-i.noteStart>c+5e3;for(const w of i.window)i.centsAll.push(w.cents);o.result=i.missed||C?"late":"clean",o.tier=this._tierFor(o,i.window.map(w=>w.cents),{longNote:c>=800}),this.msgEl.className="ls-msg good",this.msgEl.textContent=o.result!=="clean"?"Got it. Try to find it faster next time.":o.tier==="golden"?_s.golden:`${o.tier==="great"?"Great!":"Good!"} ${this._goldenTip(o)??""}`,this._onNoteTier(o,!0),this._colorChip(i.idx),this._advanceHold()}}_sampleTone(e){const t=this._lastTone;e.tone||(e.tone=[]),t&&t.sounding&&!t.tooHigh&&t.quality&&e.tone.push({q:t.quality,lane:t.lane,st:t.steadiness??0})}_tierFor(e,t,{longNote:s=!1,inTuneShare:i=1}={}){if(e.checks=null,e.result==="miss")return"miss";if(e.result!=="clean")return"late";const o=this.exercise,a=this._tolerance()-this._assistFor().tolAdd;if(!t.length)return"good";const r=xs(t),l=o.check==="vibrato"?Math.abs(r):xs(t.map(Math.abs)),d=e.tone||[];let c=null,h=null,u=null;if(!["double","harmonic"].includes(o.check)&&d.length>=3){c=d.filter(g=>g.q==="clean").length/d.length;const m=o.check==="tone"?o.lane:"sweet";if(h=d.filter(g=>g.lane===m).length/d.length,s){const g=d.slice(-Math.max(2,Math.floor(d.length/3))).map(C=>C.st).sort((C,w)=>C-w);u=g[Math.floor(g.length/2)]}}return e.checks={pitch:l<=a*.45&&i>=.75,clean:c==null?null:c>=.75,lane:h==null?null:h>=.6,steady:u==null?null:u>=.55,even:e.stroke?e.stroke.even&&e.stroke.spread<=5:null},e.sharp=r>0,l<=a*.6&&(c??1)>=.6&&i>=.6?Object.values(e.checks).every(m=>m!==!1)?"golden":"great":"good"}_goldenTip(e){const t=e.checks;if(!t)return null;const s=this.exercise;return t.pitch===!1?e.note.finger===0?`For Golden: the open string is a little ${e.sharp?"high":"low"}. Ask a grown-up to check the tuning.`:`For Golden: centre the note. It was a tiny bit ${e.sharp?"high, so slide your finger back a hair":"low, so slide your finger up a hair"}.`:t.clean===!1?"For Golden: make the sound cleaner. Let the arm’s weight sink in and keep the bow moving.":t.lane===!1?s.check==="tone"&&s.lane!=="sweet"?`For Golden: keep the bow ${{tasto:"over the fingerboard",bridge:"close to the bridge"}[s.lane]} the whole time.`:"For Golden: keep the bow in the sweet spot, halfway between the bridge and the fingerboard.":t.steady===!1?"For Golden: keep the bow speed the same, so the sound doesn’t get louder or softer.":t.even===!1?"For Golden: use the same amount of bow in every zone.":null}_onNoteTier(e,t){const s=e.tier,i=this.fx.noteDone(s,{silent:!t});if(s==="golden"){Mr(1),this._sessionGolden++;const o=St(Zt()-1);this.fx.setGolden(Zt(),!0),St()>o&&o<Ne.length&&this.fx.say("Someone’s coming to hear you play!",2200)}t&&i>0&&(this._demoUntil=performance.now()+i*1e3+80)}_advanceHold(){const e=this._run;if(e.idx++,this.holdFill.style.width="0%",e.idx>=this.seq.length){this._finish();return}this._resetHold(e),this._setCurrentChip(e.idx),this._showTarget(this.seq[e.idx].note,e.idx)}_updateTempo(e){var g,C,w;const t=this._run,s=(((C=(g=this.deps).getLatencyMs)==null?void 0:C.call(g))??80)/1e3,i=performance.now()/1e3,o=this._synth,a=o&&o.ctx.state==="running";for(;t.t0+t.clickBeat*t.spb<=i+.15&&t.clickBeat<=t.totalBeats;){const x=t.t0+t.clickBeat*t.spb,F=t.clickBeat<0;if(a&&x>=i-.02&&(this.settings.click||F)){const b=o.ctx.currentTime+(x-i);o.click(b,(t.clickBeat%4+4)%4===0,F?this.settings.volume:null)}t.clickBeat++}const r=i-t.t0;if(r<0){const x=Math.ceil(-r/t.spb);this.msgEl.textContent=`Count-in… ${x}`,this.msgEl.className="ls-msg";const F=(w=this.seq[0])==null?void 0:w.note;if(e&&F&&!F.rest){const b=this._centsFrom(e,F);this._showMeter(e,b,Math.abs(b)<=this._tolerance())}else this._showMeter(null,null,!1);return}let l=t.idx;for(;l<this.seq.length&&this.seq[l].end<=r;)l++;l!==t.idx&&l<this.seq.length&&(t.idx=l,this._showTarget(this.seq[l].note,l),this._setCurrentChip(l));const d=this.exercise.check==="bowzones",c=this.seq[t.idx];if(d&&c&&!c.note.rest&&r>=c.start){const x=Math.min(.999,(r-c.start)/(c.end-c.start)),F=c.bowDir==="down";this.zones.setProgress(F?x:1-x,(F?1:5)+Math.floor(x*4),c.bowDir)}const h=r-s,u=this._tolerance();let p=null,f=!1;const m=this.seq.find(x=>h>=x.start&&h<x.end);if(m&&!m.note.rest){const x=m.end-m.start,F=Math.min(.08,x*.25);if(e&&(p=this._centsFrom(e,m.note),f=Math.abs(p)<=u),h-m.start>=F){m.frames++,e&&m.heard++,f&&(m.inTune++,m.cents.push(p),this._sampleTone(m));const b=this._lastTone;if(d&&e&&b&&b.db!=null){const D=(h-m.start)/x,G=Math.min(3,Math.floor(D*4)),E=m.bowDir==="up"?3-G:G;m.zoneDb[E].push(b.db)}}}if(this._showMeter(e,p,f),m&&!m.note.rest){const x=Math.min(1,(h-m.start)/(m.end-m.start));this.holdFill.style.width=`${x*100}%`,this.holdFill.classList.toggle("good",f),this.fx.setGrowth(x*(m.frames?m.inTune/m.frames:0),f)}for(;t.scored==null||t.scored<this.seq.length;){const x=t.scored??0,F=this.seq[x];if(!F||h<F.end)break;if(F.note.rest)F.result="clean";else{const b=F.frames?F.inTune/F.frames:0,D=F.end-F.start<.2?.25:.4;if(F.result=b>=D?"clean":b>=D/2?"late":"miss",t.centsAll.push(...F.cents),this.msgEl.className=`ls-msg ${F.result==="clean"?"good":F.result==="miss"?"warn":""}`,this.msgEl.textContent=F.result==="clean"?"On it!":F.result==="late"?"Almost: hold it in tune for longer.":"Missed. Keep going!",d){const G=Fr(F.zoneDb);this.zones.setZoneResults(G.results),G.results.forEach((L,k)=>t.zoneStats[k].push(L)),F.result==="clean"&&!G.even&&(F.result="late"),F.stroke=G;const E=F.result==="miss"?"Pitch missed. ":"";this.zones.setMessage(E+wr(G),G.even&&F.result==="clean"?"good":"warn"),this.msgEl.textContent=F.result==="clean"?"In tune and even. Great stroke!":`${E}${G.even?"Hold the note in tune for all four counts.":"Even out the bow (see the zones)."}`}}if(!F.note.rest){const b=F.frames?F.inTune/F.frames:0;F.tier=this._tierFor(F,F.cents,{longNote:F.end-F.start>=1,inTuneShare:b}),F.result==="clean"&&!d&&(this.msgEl.textContent=F.tier==="golden"?_s.golden:this._goldenTip(F)??_s[F.tier]),this._onNoteTier(F,!1)}t.scored=x+1,this._colorChip(x)}(t.scored??0)>=this.seq.length&&this._finish()}_finish(){var fe,we;const e=this._run;if(!e)return;e.state="done",(fe=this.onPlayingChange)==null||fe.call(this,!1),this.btnStart.textContent="Start";const t=this.lesson.id,s=this.exIndex,i=this.seq.filter(P=>!P.note.rest),o=i.reduce((P,le)=>P+(le.result==="clean"?1:le.result==="late"?.5:0),0),a=i.length?o/i.length:0,r=Oc(a),l=ve(t,s),d=Vt(t,s),c=Gt(l.stars,d),h=Ve(this.lesson),{improved:u}=sr(t,s,a,r),p=Ve(this.lesson),f=P=>i.filter(le=>le.tier===P).length,m=f("golden"),g=i.length?m/i.length:0;r>=1&&Sr(t,s,g);const C=Gt(r,g),w=Gt(ve(t,s).stars,Vt(t,s)),x=Un[w]>Un[c],F=this._stickerOf(this.lesson,s);this._renderExTabs(),this._flushPractice();const b=r>=1&&rr(t,s);(r===3||x||!h&&p)&&this._confetti();const D=this._assistFor();let G=null;r===0?(D.fails++,D.fails>=2&&(D.fails=0,e.mode==="tempo"&&D.tempo>.6?(D.tempo=Math.max(.6,+(Math.min(1,D.tempo)-.15).toFixed(2)),G=`Let’s slow it down a little, to ${Math.round(D.tempo*100)}% speed. You’ve got this!`):D.tolAdd<16&&(D.tolAdd+=8,G="I’ll give you a little more room for tuning. Try again!"))):(D.fails=0,r===3&&(D.tempo<1||D.tolAdd>0)&&(D.tempo<1&&(D.tempo=Math.min(1,+(D.tempo+.15).toFixed(2))),D.tolAdd=Math.max(0,D.tolAdd-8),G="Super! Next time a little less help.")),G&&(this._renderExInfo(),this._updateTempoLabel());const E=e.centsAll,L=xs(E),k=i.filter(P=>P.result==="clean").length,_=this.resultEl;_.innerHTML="";const M=B("div","ls-result-box"),S=B("div",`ls-result-gem stk-row-${C}${x?" peel":""}`);S.appendChild(zt(C,{kind:F.kind,badge:F.badge,size:84}));const y=B("div","ls-result-gem-t");y.append(B("div","ls-result-gem-name",C==="none"?"Keep going!":`${ot[C]}${C==="sparkly"?"!!":"!"}`),B("div","ls-result-stars",ks(r))),x&&w!=="none"&&y.appendChild(B("div","ls-result-new",`New ${ot[w].toLowerCase()} for your sticker book!`)),S.appendChild(y);const $=Pt(F.kind,{size:104,mood:r>0?"proud":"happy",hat:((we=et("hat"))==null?void 0:we.id)??null});$.classList.add("ls-result-pal"),S.appendChild($),setTimeout(()=>$.react(C==="sparkly"?"golden":r>=3?"great":r>0?"good":"almost"),450),M.append(S,B("div","ls-result-acc",`${Math.round(a*100)}%`),B("div","ls-result-line",`${k} of ${i.length} notes in tune${u?" · new best!":""}`));const N=B("div","ls-tiers");for(const[P,le]of[["golden","Golden"],["great","Great"],["good","Good"]]){const Et=B("span",`ls-tier ${P}`);Et.append(B("b",null,String(f(P))),B("span",null,le)),N.appendChild(Et)}M.appendChild(N);const X=this._goldenChecklist(i);X&&M.appendChild(X),this.fx.bestCombo>=3&&M.appendChild(B("div","ls-result-line",`Best streak: ${this.fx.bestCombo} notes in a row`));const ee=Math.ceil(Ui*i.length),V=Math.round(d*i.length);let re;if(C==="sparkly"?re="A sparkly sticker! Beautiful tuning and a beautiful bow.":m>V&&V>0?re=`New record: ${m} golden notes (was ${V})! ${ee-m>0?`${ee-m} more for the sparkly sticker.`:""}`:r>=3?re=`Sparkly sticker challenge: ${ee} golden notes (you got ${m}). Centre each note and keep the bow smooth in the sweet spot.`:re=m>0?`You made ${m} golden note${m>1?"s":""}! Can you make ${m+1}?`:"Golden notes: in tune, a clean sound and a smooth bow. Can you make one?",M.appendChild(B("p","ls-result-goal",re)),E.length>4){const P=Math.round(L);M.appendChild(B("div","ls-result-line",Math.abs(P)<=3?"Tuning: right in the middle. Excellent.":`Tuning: you lean a little ${P>0?"sharp (high)":"flat (low)"}, about ${Math.abs(P)}¢.`))}let ce;if(G?ce=G:r===0?ce=this.exercise.check==="bowzones"?"Good try! Keep the sound the same in every zone. Try again, you’re learning!":"Good try! Listen once more, then play it slowly. 60% earns a star.":r<3?ce="Good work! Play it again for 3 stars.":ce=C==="sparkly"?"Perfect! Ready for a challenge?":"Perfect! Try a challenge below, or go for the sparkly sticker.",M.appendChild(B("p","ls-result-advice",ce)),!h&&p){const P=Ee[this.lessonIndex+1];M.appendChild(B("p","ls-result-unlock",P?`Lesson complete! Unlocked: ${P.lesson.title}`:"You have completed the entire course. Bravo, maestro!"))}if(this.exercise.check==="bowzones"&&e.zoneStats){const P=e.zoneStats.map(Et=>Et.reduce((Do,Gn)=>Do+(Gn==="good"?1:Gn==="ok"?.5:0),0)/(Et.length||1)),le=P.indexOf(Math.min(...P));M.appendChild(B("div","ls-result-line",Math.min(...P)>=.8?"Bow: even through all four zones. Beautiful whole bows!":`Bow: the ${Vs[le]} zone needs the most work (${Math.round(P[le]*100)}% even).`))}b&&M.appendChild(B("p","ls-result-unlock","✓ Ticked off today’s practice plan"));const ie=Xn();M.appendChild(B("p","ls-result-line",`Today: ${Math.floor(ie.todayMin)} of ${ie.goalMin} minutes${ie.streak>1?` · 🔥 ${ie.streak}-day streak`:""}`));const Ae=[];!h&&p&&Cs(`lesson:${t}`)&&Ae.push("You finished a whole lesson!"),b&&qn().every(P=>P.done)&&Cs("plan")&&Ae.push("You finished today’s practice!");const U=Lr(Ne.length),Y=[];for(const P of U){const le=pc(Ne[P]);Y.push(le.critter),M.appendChild(le),Cs(`band:${P}`)&&Ae.push(`${Ne[P].name.split(" ")[0]} brought you a present!`)}if(U.length){const P=()=>eo(Y,ri(this._getSynth(),St(),this.settings.volume));setTimeout(P,1700);const le=B("button","ls-btn orc-play","▶ Hear your band");le.addEventListener("click",P),M.appendChild(le),this._confetti()}if(Ae.length){const P=B("button","ls-btn chest",Ae.length>1?`🎁 Open your ${Ae.length} treasure chests!`:"🎁 Open your treasure chest!");P.addEventListener("click",async()=>{P.remove();for(const le of Ae)await xc({title:le,golden:this._sessionGolden,synth:this._getSynth(),onEquip:()=>this.fx.applyTreasures()});this.fx.applyTreasures()}),M.appendChild(P)}const R=B("div","ls-tvn hidden");M.appendChild(R),this._renderThenNow(R,t,s,a,r);const q=B("div","ls-result-btns"),T=B("button","ls-btn","Play again");if(T.addEventListener("click",()=>{this._stopAudio(),this._prepareExercise(),this._startRun()}),q.appendChild(T),r===3&&D.tempo<=1&&D.tolAdd===0){if(e.mode==="tempo"&&D.tempo<1.3){const P=B("button","ls-btn challenge","⚡ Challenge: faster!");P.addEventListener("click",()=>{D.tempo=+(Math.max(1,D.tempo)+.1).toFixed(2),this._stopAudio(),this._prepareExercise(),this._startRun()}),q.appendChild(P)}if(this.settings.showNames&&!this.exercise.reading){const P=B("button","ls-btn challenge","👀 Challenge: no letter names");P.addEventListener("click",()=>{this.settings.showNames=!1,this._persist(),this.namesCb&&(this.namesCb.checked=!1),this._stopAudio(),this._prepareExercise(),this._startRun()}),q.appendChild(P)}}if(this.exIndex+1<this.lesson.exercises.length){const P=B("button","ls-btn primary","Next exercise ›");P.addEventListener("click",()=>{this._stopAudio(),this.selectExercise(this.exIndex+1)}),q.appendChild(P)}else{const P=Ee[this.lessonIndex+1];if(P&&as(P.lesson.id)){const le=B("button","ls-btn primary","Next lesson ›");le.addEventListener("click",()=>{this._stopAudio(),this.openLesson(P.lesson.id,0)}),q.appendChild(le)}}const te=B("button","ls-btn ghost","Close");te.addEventListener("click",()=>{this._stopAudio(),_.classList.add("hidden")}),q.appendChild(te),M.appendChild(q),_.appendChild(M),_.classList.remove("hidden"),this.msgEl.className="ls-msg",this.msgEl.textContent="Finished. Press Start to go again."}_goldenChecklist(e){const t=e.filter(l=>l.checks);if(t.length<3)return null;const s=this.exercise,i=s.check==="tone"&&s.lane!=="sweet"?{tasto:"Bow over the fingerboard",bridge:"Bow near the bridge"}[s.lane]:"Bow in the sweet spot",o=[["pitch","🎯","Note right in the middle"],["clean","✨","Clean, ringing sound"],["lane","🛣️",i],["steady","〰️","Steady bow speed"],["even","🚂","Same sound in every bow zone"]],a=B("div","ls-gold");a.appendChild(B("div","ls-gold-title","What makes a Golden note?"));let r=null;for(const[l,d,c]of o){const h=t.map(g=>g.checks[l]).filter(g=>g!=null);if(!h.length)continue;const u=h.filter(Boolean).length/h.length;(!r||u<r.pct)&&(r={k:l,pct:u});const p=B("div",`ls-gold-row ${u>=.7?"ok":""}`),f=B("div","ls-gold-bar"),m=B("div","ls-gold-fill");m.style.width=`${Math.round(u*100)}%`,f.appendChild(m),p.append(B("span","ls-gold-i",d),B("span","ls-gold-n",c),f,B("span","ls-gold-v",u>=.7?"✓":`${Math.round(u*100)}%`)),a.appendChild(p)}if(r&&r.pct<.7){const l={pitch:"Next time: listen closely and slide your finger until the note rings right in the middle.",clean:"Next time: let your arm’s weight sink into the string, and never stop the bow.",lane:s.check==="tone"&&s.lane!=="sweet"?`Next time: keep watching the bow; try to stay ${{tasto:"over the fingerboard",bridge:"near the bridge"}[s.lane]}.`:"Next time: keep the bow halfway between the bridge and the fingerboard, like driving in the middle of the road.",steady:"Next time: move the bow at the same speed from start to end, like a slow train.",even:"Next time: count out loud and move one zone per count."};a.appendChild(B("div","ls-gold-tip",l[r.k]))}else r&&a.appendChild(B("div","ls-gold-tip good","Every part of Golden is looking great!"));return a}async _renderThenNow(e,t,s,i,o){const a=await this.recorder.stop();if(!a)return;const r=await ao(t,s,"then");await Lc(t,s,a,{acc:i,stars:o});const l=new Date;l.setHours(0,0,0,0),e.innerHTML="";const d=B("div","ls-tvn-row");if(r&&r.at<l.getTime()){e.appendChild(B("div","ls-tvn-title","🎧 Then vs Now: hear how much you’ve grown!"));const c=new Date(r.at).toLocaleDateString(void 0,{month:"short",day:"numeric"});d.append(this._playBtn(`▶ Then (${c})`,r.blob),this._playBtn("▶ Now",a))}else{e.appendChild(B("div","ls-tvn-title","🎧 I saved your playing!")),d.appendChild(this._playBtn("▶ Hear yourself",a)),e.appendChild(d),e.appendChild(B("div","ls-tvn-sub","Come back another day to compare Then vs Now.")),e.classList.remove("hidden");return}e.appendChild(d),e.classList.remove("hidden")}_playBtn(e,t){const s=B("button","ls-btn tvn",e);return s.addEventListener("click",()=>{const i=s.classList.contains("playing");if(this._stopAudio(),i)return;const o=URL.createObjectURL(t),a=new Audio(o);a.volume=Math.min(1,.4+this.settings.volume),this._audio={a,url:o,b:s},s.classList.add("playing"),a.addEventListener("ended",()=>this._stopAudio()),a.play().catch(()=>this._stopAudio())}),s}_stopAudio(){if(!this._audio)return;const{a:e,url:t,b:s}=this._audio;this._audio=null,e.pause(),URL.revokeObjectURL(t),s.classList.remove("playing")}pause(){this._flushPractice(),this.active&&(this._stopRun(),this._prepareExercise()),this._stopDrone()}resume(){this.listening&&this.settings.drone&&this._startDrone()}}function rs(n){const e=((n==null?void 0:n.label)||"").toLowerCase();return/bluetooth|airpods|buds|hands-?free|\bbt\b|hfp|sco/.test(e)?"bluetooth":/usb|interface|scarlett|focusrite|irig|behringer|presonus|audient|motu|zoom|tascam|roland|boss|steinberg|line in|line-in|instrument|guitar|xlr|ux1|um2|evo|ssl/.test(e)?"usb":/headset|wired|headphone|earphone|earpiece|jack|3\.5|trrs|external/.test(e)?"wired":"builtin"}const Kc={usb:"USB audio",wired:"Wired headset",bluetooth:"Bluetooth (adds latency)",builtin:"Built-in mic"};function Pc(n,e){let t=n.label||`Input ${e+1}`;return t=t.replace(/^Default\s*[-–]\s*/i,"").replace(/^Communications\s*[-–]\s*/i,""),t}class Hc{constructor(e){this.onDeviceChange=null,this.onChannelMode=null,this.onGainChange=null,this.el=document.createElement("div"),this.el.className="ip-root";const t=document.createElement("span");t.className="sb-label",t.textContent="Input",this.el.appendChild(t);const s=document.createElement("div");s.className="sb-dd ip-dd",this.dd=new de(s,{placeholder:"Microphone…",title:"Audio input"}),this.dd.onChange=l=>{var d;return(d=this.onDeviceChange)==null?void 0:d.call(this,l)},this.el.appendChild(s);const i=document.createElement("div");i.className="sb-dd ip-ch",this.ch=new de(i,{placeholder:"Channel",title:"Input channel"}),this.ch.setItems([{value:"mix",label:"Mix (L+R)"},{value:"left",label:"Left / In 1"},{value:"right",label:"Right / In 2"}]),this.ch.value="mix",this.ch.onChange=l=>{var d;return(d=this.onChannelMode)==null?void 0:d.call(this,l)},this.chWrap=i,this.el.appendChild(i);const o=document.createElement("label");o.className="ip-gain",o.title="Input boost (useful for quiet line/USB inputs)";const a=document.createElement("input");a.type="range",a.min="0.25",a.max="4",a.step="0.05",a.value="1",this.gainInput=a;const r=document.createElement("span");r.textContent="×1.0",a.addEventListener("input",()=>{var l;r.textContent=`×${Number(a.value).toFixed(1)}`,(l=this.onGainChange)==null||l.call(this,Number(a.value))}),o.append(a,r),this.el.appendChild(o),this.meter=document.createElement("div"),this.meter.className="ip-meter",this.meterFill=document.createElement("div"),this.meterFill.className="ip-meter-fill",this.meter.appendChild(this.meterFill),this.el.appendChild(this.meter),this.hint=document.createElement("div"),this.hint.className="ip-hint",this.el.appendChild(this.hint),e.appendChild(this.el)}setDevices(e,t){this._inputs=e;const s=e.map((i,o)=>({value:i.deviceId,label:`${Pc(i,o)}  ·  ${Kc[rs(i)]}`}));this.dd.setItems(s),t&&s.some(i=>i.value===t)&&(this.dd.value=t),this._updateHint(t)}setCurrent(e){this.dd.value=e,this._updateHint(e)}setChannelCount(e){this.chWrap.classList.toggle("hidden",e<2)}setGain(e){this.gainInput.value=String(e),this.gainInput.dispatchEvent(new Event("input"))}_updateHint(e){var i;const t=(i=this._inputs)==null?void 0:i.find(o=>o.deviceId===e),s=t?rs(t):null;this.hint.textContent=s==="bluetooth"?"Bluetooth mics add a lot of delay. Use a wired or USB input for play-along.":s==="usb"?"USB input: pick the channel your instrument is plugged into.":""}updateLevel(e){const t=Math.max(0,Math.min(1,(e+60)/60));this.meterFill.style.width=`${t*100}%`,this.meterFill.classList.toggle("hot",e>-6)}}/*! Capacitor: https://capacitorjs.com/ - MIT License */var At;(function(n){n.Unimplemented="UNIMPLEMENTED",n.Unavailable="UNAVAILABLE"})(At||(At={}));class Ss extends Error{constructor(e,t,s){super(e),this.message=e,this.code=t,this.data=s}}const jc=n=>{var e,t;return n!=null&&n.androidBridge?"android":!((t=(e=n==null?void 0:n.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||t===void 0)&&t.bridge?"ios":"web"},Qc=n=>{const e=n.CapacitorCustomPlatform||null,t=n.Capacitor||{},s=t.Plugins=t.Plugins||{},i=()=>e!==null?e.name:jc(n),o=()=>i()!=="web",a=h=>{const u=d.get(h);return!!(u!=null&&u.platforms.has(i())||r(h))},r=h=>{var u;return(u=t.PluginHeaders)===null||u===void 0?void 0:u.find(p=>p.name===h)},l=h=>n.console.error(h),d=new Map,c=(h,u={})=>{const p=d.get(h);if(p)return console.warn(`Capacitor plugin "${h}" already registered. Cannot register plugins twice.`),p.proxy;const f=i(),m=r(h);let g;const C=async()=>(!g&&f in u?g=typeof u[f]=="function"?g=await u[f]():g=u[f]:e!==null&&!g&&"web"in u&&(g=typeof u.web=="function"?g=await u.web():g=u.web),g),w=(E,L)=>{var k,_;if(m){const M=m==null?void 0:m.methods.find(S=>L===S.name);if(M)return M.rtype==="promise"?S=>t.nativePromise(h,L.toString(),S):(S,y)=>t.nativeCallback(h,L.toString(),S,y);if(E)return(k=E[L])===null||k===void 0?void 0:k.bind(E)}else{if(E)return(_=E[L])===null||_===void 0?void 0:_.bind(E);throw new Ss(`"${h}" plugin is not implemented on ${f}`,At.Unimplemented)}},x=E=>{let L;const k=(..._)=>{const M=C().then(S=>{const y=w(S,E);if(y){const $=y(..._);return L=$==null?void 0:$.remove,$}else throw new Ss(`"${h}.${E}()" is not implemented on ${f}`,At.Unimplemented)});return E==="addListener"&&(M.remove=async()=>L()),M};return k.toString=()=>`${E.toString()}() { [capacitor code] }`,Object.defineProperty(k,"name",{value:E,writable:!1,configurable:!1}),k},F=x("addListener"),b=x("removeListener"),D=(E,L)=>{const k=F({eventName:E},L),_=async()=>{const S=await k;b({eventName:E,callbackId:S},L)},M=new Promise(S=>k.then(()=>S({remove:_})));return M.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await _()},M},G=new Proxy({},{get(E,L){switch(L){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return m?D:F;case"removeListener":return b;default:return x(L)}}});return s[h]=G,d.set(h,{name:h,proxy:G,platforms:new Set([...Object.keys(u),...m?[f]:[]])}),G};return t.convertFileSrc||(t.convertFileSrc=h=>h),t.getPlatform=i,t.handleError=l,t.isNativePlatform=o,t.isPluginAvailable=a,t.registerPlugin=c,t.Exception=Ss,t.DEBUG=!!t.DEBUG,t.isLoggingEnabled=!!t.isLoggingEnabled,t},Xc=n=>n.Capacitor=Qc(n),bt=Xc(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),ps=bt.registerPlugin;class An{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,t){let s=!1;this.listeners[e]||(this.listeners[e]=[],s=!0),this.listeners[e].push(t);const o=this.windowListeners[e];o&&!o.registered&&this.addWindowListener(o),s&&this.sendRetainedArgumentsForEvent(e);const a=async()=>this.removeListener(e,t);return Promise.resolve({remove:a})}async removeAllListeners(){this.listeners={};for(const e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,t,s){const i=this.listeners[e];if(!i){if(s){let o=this.retainedEventArguments[e];o||(o=[]),o.push(t),this.retainedEventArguments[e]=o}return}i.forEach(o=>o(t))}hasListeners(e){var t;return!!(!((t=this.listeners[e])===null||t===void 0)&&t.length)}registerWindowListener(e,t){this.windowListeners[t]={registered:!1,windowEventName:e,pluginEventName:t,handler:s=>{this.notifyListeners(t,s)}}}unimplemented(e="not implemented"){return new bt.Exception(e,At.Unimplemented)}unavailable(e="not available"){return new bt.Exception(e,At.Unavailable)}async removeListener(e,t){const s=this.listeners[e];if(!s)return;const i=s.indexOf(t);i!==-1&&this.listeners[e].splice(i,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){const t=this.retainedEventArguments[e];t&&(delete this.retainedEventArguments[e],t.forEach(s=>{this.notifyListeners(e,s)}))}}const fi=n=>encodeURIComponent(n).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),gi=n=>n.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class qc extends An{async getCookies(){const e=document.cookie,t={};return e.split(";").forEach(s=>{if(s.length<=0)return;let[i,o]=s.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");i=gi(i).trim(),o=gi(o).trim(),t[i]=o}),t}async setCookie(e){try{const t=fi(e.key),s=fi(e.value),i=e.expires?`; expires=${e.expires.replace("expires=","")}`:"",o=(e.path||"/").replace("path=",""),a=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${t}=${s||""}${i}; path=${o}; ${a};`}catch(t){return Promise.reject(t)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(t){return Promise.reject(t)}}async clearCookies(){try{const e=document.cookie.split(";")||[];for(const t of e)document.cookie=t.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}}ps("CapacitorCookies",{web:()=>new qc});const Vc=async n=>new Promise((e,t)=>{const s=new FileReader;s.onload=()=>{const i=s.result;e(i.indexOf(",")>=0?i.split(",")[1]:i)},s.onerror=i=>t(i),s.readAsDataURL(n)}),Wc=(n={})=>{const e=Object.keys(n);return Object.keys(n).map(i=>i.toLocaleLowerCase()).reduce((i,o,a)=>(i[o]=n[e[a]],i),{})},Uc=(n,e=!0)=>n?Object.entries(n).reduce((s,i)=>{const[o,a]=i;let r,l;return Array.isArray(a)?(l="",a.forEach(d=>{r=e?encodeURIComponent(d):d,l+=`${o}=${r}&`}),l.slice(0,-1)):(r=e?encodeURIComponent(a):a,l=`${o}=${r}`),`${s}&${l}`},"").substr(1):null,Yc=(n,e={})=>{const t=Object.assign({method:n.method||"GET",headers:n.headers},e),i=Wc(n.headers)["content-type"]||"";if(typeof n.data=="string")t.body=n.data;else if(i.includes("application/x-www-form-urlencoded")){const o=new URLSearchParams;for(const[a,r]of Object.entries(n.data||{}))o.set(a,r);t.body=o.toString()}else if(i.includes("multipart/form-data")||n.data instanceof FormData){const o=new FormData;if(n.data instanceof FormData)n.data.forEach((r,l)=>{o.append(l,r)});else for(const r of Object.keys(n.data))o.append(r,n.data[r]);t.body=o;const a=new Headers(t.headers);a.delete("content-type"),t.headers=a}else(i.includes("application/json")||typeof n.data=="object")&&(t.body=JSON.stringify(n.data));return t};class Jc extends An{async request(e){const t=Yc(e,e.webFetchExtra),s=Uc(e.params,e.shouldEncodeUrlParams),i=s?`${e.url}?${s}`:e.url,o=await fetch(i,t),a=o.headers.get("content-type")||"";let{responseType:r="text"}=o.ok?e:{};a.includes("application/json")&&(r="json");let l,d;switch(r){case"arraybuffer":case"blob":d=await o.blob(),l=await Vc(d);break;case"json":l=await o.json();break;case"document":case"text":default:l=await o.text()}const c={};return o.headers.forEach((h,u)=>{c[u]=h}),{data:l,headers:c,status:o.status,url:o.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}}const Zc=ps("CapacitorHttp",{web:()=>new Jc});var Ai;(function(n){n.Dark="DARK",n.Light="LIGHT",n.Default="DEFAULT"})(Ai||(Ai={}));var bi;(function(n){n.StatusBar="StatusBar",n.NavigationBar="NavigationBar"})(bi||(bi={}));class el extends An{async setStyle(){this.unavailable("not available for web")}async setAnimation(){this.unavailable("not available for web")}async show(){this.unavailable("not available for web")}async hide(){this.unavailable("not available for web")}}ps("SystemBars",{web:()=>new el});const tl="modulepreload",sl=function(n,e){return new URL(n,e).href},Di={},nl=function(e,t,s){let i=Promise.resolve();if(t&&t.length>0){let a=function(c){return Promise.all(c.map(h=>Promise.resolve(h).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const r=document.getElementsByTagName("link"),l=document.querySelector("meta[property=csp-nonce]"),d=(l==null?void 0:l.nonce)||(l==null?void 0:l.getAttribute("nonce"));i=a(t.map(c=>{if(c=sl(c,s),c in Di)return;Di[c]=!0;const h=c.endsWith(".css"),u=h?'[rel="stylesheet"]':"";if(!!s)for(let m=r.length-1;m>=0;m--){const g=r[m];if(g.href===c&&(!h||g.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${c}"]${u}`))return;const f=document.createElement("link");if(f.rel=h?"stylesheet":tl,h||(f.as="script"),f.crossOrigin="",f.href=c,d&&f.setAttribute("nonce",d),document.head.appendChild(f),h)return new Promise((m,g)=>{f.addEventListener("load",m),f.addEventListener("error",()=>g(new Error(`Unable to preload CSS for ${c}`)))})}))}function o(a){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=a,window.dispatchEvent(r),!r.defaultPrevented)throw a}return i.then(a=>{for(const r of a||[])r.status==="rejected"&&o(r.reason);return e().catch(o)})},il="__capgo_keep_url_path_after_reload",Ls="__capgo_history_stack__",Ei=100,ol=typeof window<"u"&&typeof document<"u"&&typeof history<"u";if(ol){const n=window;if(!n.__capgoHistoryPatched){n.__capgoHistoryPatched=!0;const e=()=>{try{if(n.__capgoKeepUrlPathAfterReload)return!0}catch{}try{return window.localStorage.getItem(il)==="1"}catch{return!1}},t=()=>{try{const b=window.sessionStorage.getItem(Ls);if(!b)return{stack:[],index:-1};const D=JSON.parse(b);return!D||!Array.isArray(D.stack)||typeof D.index!="number"?{stack:[],index:-1}:D}catch{return{stack:[],index:-1}}},s=(b,D)=>{try{window.sessionStorage.setItem(Ls,JSON.stringify({stack:b,index:D}))}catch{}},i=()=>{try{window.sessionStorage.removeItem(Ls)}catch{}},o=b=>{try{const D=b??window.location.href,G=new URL(D instanceof URL?D.toString():D,window.location.href);return`${G.pathname}${G.search}${G.hash}`}catch{return null}},a=(b,D)=>{if(b.length<=Ei)return{stack:b,index:D};const G=b.length-Ei,E=b.slice(G),L=Math.max(0,D-G);return{stack:E,index:L}},r=b=>{document.readyState==="complete"||document.readyState==="interactive"?b():window.addEventListener("DOMContentLoaded",b,{once:!0})};let l=!1,d=!1,c=!1;const h=()=>{if(!l)return;const b=t(),D=o();if(D){if(b.stack.length===0){b.stack.push(D),b.index=0,s(b.stack,b.index);return}(b.index<0||b.index>=b.stack.length)&&(b.index=b.stack.length-1),b.stack[b.index]!==D&&(b.stack[b.index]=D,s(b.stack,b.index))}},u=(b,D)=>{if(!l||d)return;const G=o(b);if(!G)return;let{stack:E,index:L}=t();E.length===0?(E.push(G),L=E.length-1):D?((L<0||L>=E.length)&&(L=E.length-1),E[L]=G):L>=E.length-1?(E.push(G),L=E.length-1):(E=E.slice(0,L+1),E.push(G),L=E.length-1),{stack:E,index:L}=a(E,L),s(E,L)},p=()=>{if(!l||d)return;const b=t();if(b.stack.length===0){h();return}const D=b.index>=0&&b.index<b.stack.length?b.index:b.stack.length-1,G=o();if(b.stack.length===1&&G===b.stack[0])return;const E=b.stack[0];if(!E)return;d=!0;try{history.replaceState(history.state,document.title,E);for(let _=1;_<b.stack.length;_+=1)history.pushState(history.state,document.title,b.stack[_])}catch{d=!1;return}d=!1;const L=b.stack.length-1,k=D-L;k!==0?history.go(k):(history.replaceState(history.state,document.title,b.stack[D]),window.dispatchEvent(new PopStateEvent("popstate")))},f=()=>{!l||c||(c=!0,r(()=>{c=!1,p()}))};let m=null,g=null;const C=()=>{if(!l||d)return;const b=o();if(!b)return;const D=t(),G=D.stack.lastIndexOf(b);G>=0?D.index=G:(D.stack.push(b),D.index=D.stack.length-1);const E=a(D.stack,D.index);s(E.stack,E.index)},w=()=>{m&&g||(m=history.pushState,g=history.replaceState,history.pushState=function(D,G,E){const L=m==null?void 0:m.call(history,D,G,E);return u(E,!1),L},history.replaceState=function(D,G,E){const L=g==null?void 0:g.call(history,D,G,E);return u(E,!0),L},window.addEventListener("popstate",C))},x=()=>{m&&(history.pushState=m,m=null),g&&(history.replaceState=g,g=null),window.removeEventListener("popstate",C)},F=b=>{if(l===b){l&&(h(),f());return}l=b,l?(w(),h(),f()):(x(),i())};window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload",b=>{var D;const G=b,E=(D=G==null?void 0:G.detail)===null||D===void 0?void 0:D.enabled;typeof E=="boolean"?(n.__capgoKeepUrlPathAfterReload=E,F(E)):(n.__capgoKeepUrlPathAfterReload=!0,F(!0))}),F(e())}}var Bi;(function(n){n[n.UNKNOWN=0]="UNKNOWN",n[n.UPDATE_NOT_AVAILABLE=1]="UPDATE_NOT_AVAILABLE",n[n.UPDATE_AVAILABLE=2]="UPDATE_AVAILABLE",n[n.UPDATE_IN_PROGRESS=3]="UPDATE_IN_PROGRESS"})(Bi||(Bi={}));var yi;(function(n){n[n.UNKNOWN=0]="UNKNOWN",n[n.PENDING=1]="PENDING",n[n.DOWNLOADING=2]="DOWNLOADING",n[n.INSTALLING=3]="INSTALLING",n[n.INSTALLED=4]="INSTALLED",n[n.FAILED=5]="FAILED",n[n.CANCELED=6]="CANCELED",n[n.DOWNLOADED=11]="DOWNLOADED"})(yi||(yi={}));var Ci;(function(n){n[n.OK=0]="OK",n[n.CANCELED=1]="CANCELED",n[n.FAILED=2]="FAILED",n[n.NOT_AVAILABLE=3]="NOT_AVAILABLE",n[n.NOT_ALLOWED=4]="NOT_ALLOWED",n[n.INFO_MISSING=5]="INFO_MISSING"})(Ci||(Ci={}));const Je=ps("CapacitorUpdater",{web:()=>nl(()=>import("./web-r1A1YEE5.js"),[],import.meta.url).then(n=>new n.CapacitorUpdaterWeb)}),al="https://github.com/lgkeroack/violin/releases/download/web-latest/update.json",rl=1800*1e3,es="1.2.0";let Ts=!1,co=0,Gi=null;function vi(n,e){const t=String(n).split(/[.-]/).map(i=>parseInt(i,10)||0),s=String(e).split(/[.-]/).map(i=>parseInt(i,10)||0);for(let i=0;i<Math.max(t.length,s.length);i++){const o=(t[i]||0)-(s[i]||0);if(o)return o}return 0}async function cl(){const n=await Zc.get({url:`${al}?t=${Date.now()}`,headers:{Accept:"application/json","Cache-Control":"no-cache"},responseType:"json"});if(n.status<200||n.status>=300)throw new Error(`manifest HTTP ${n.status}`);return typeof n.data=="string"?JSON.parse(n.data):n.data}async function Fi(n){var e,t;if(!(Ts||Gi)){Ts=!0,co=Date.now();try{const s=await cl();if(!(s!=null&&s.version)||!(s!=null&&s.url))return;const i=await Je.current(),o=((e=i.bundle)==null?void 0:e.version)==="builtin"?es:(t=i.bundle)==null?void 0:t.version;if(vi(s.version,o)<=0)return;if(s.minNative&&vi(i.native,s.minNative)<0){n==null||n({needsApk:!0,version:s.version});return}const{bundles:a}=await Je.list();let r=a.find(l=>l.version===s.version&&l.status!=="error");r||(r=await Je.download({url:s.url,version:s.version,checksum:s.checksum||void 0})),await Je.next({id:r.id}),Gi=r,n==null||n({version:s.version,notes:s.notes||"",apply:()=>Je.set({id:r.id})})}catch(s){console.warn("Live update check failed:",(s==null?void 0:s.message)||s)}finally{Ts=!1}}}async function ll({onReady:n}={}){if(bt.isNativePlatform()){try{await Je.notifyAppReady()}catch(e){console.warn("notifyAppReady failed:",(e==null?void 0:e.message)||e)}Fi(n),document.addEventListener("visibilitychange",()=>{!document.hidden&&Date.now()-co>rl&&Fi(n)})}}async function dl(){var n,e;if(!bt.isNativePlatform())return{bundle:es,native:"web"};try{const t=await Je.current();return{bundle:((n=t.bundle)==null?void 0:n.version)==="builtin"?es:(e=t.bundle)==null?void 0:e.version,native:t.native}}catch{return{bundle:es,native:"?"}}}function hl({notify:n}={}){if(bt.isNativePlatform())return;const e=document.getElementById("install-btn");let t=null;if(window.addEventListener("beforeinstallprompt",a=>{a.preventDefault(),t=a,e==null||e.classList.remove("hidden")}),e==null||e.addEventListener("click",async()=>{t&&(t.prompt(),await t.userChoice.catch(()=>{}),t=null,e.classList.add("hidden"))}),window.addEventListener("appinstalled",()=>e==null?void 0:e.classList.add("hidden")),!("serviceWorker"in navigator))return;const s=!!navigator.serviceWorker.controller;let i=!1;navigator.serviceWorker.addEventListener("controllerchange",()=>{i||!s||(i=!0,window.location.reload())});const o=a=>{n==null||n({text:"A new version is ready.",action:"Reload",onAction:()=>a.postMessage("SKIP_WAITING")})};navigator.serviceWorker.register("./sw.js").then(a=>{a.waiting&&navigator.serviceWorker.controller&&o(a.waiting),a.addEventListener("updatefound",()=>{const r=a.installing;r==null||r.addEventListener("statechange",()=>{r.state==="installed"&&navigator.serviceWorker.controller&&o(r)})}),document.addEventListener("visibilitychange",()=>{document.hidden||a.update().catch(()=>{})})}).catch(a=>console.warn("Service worker registration failed:",a))}function lo(n){var i;(i=document.querySelector(".app-update"))==null||i.remove();const e=document.createElement("div");e.className="app-update";const t=document.createElement("span");if(n.needsApk)t.textContent=`Version ${n.version} needs a newer app install. Download the latest APK from GitHub.`,e.appendChild(t);else{t.textContent=n.customText||`Update ${n.version} downloaded.`;const o=document.createElement("button");o.textContent=n.actionLabel||"Restart now",o.addEventListener("click",()=>{var a;return(a=n.apply)==null?void 0:a.call(n)}),e.append(t,o)}const s=document.createElement("button");s.className="secondary",s.textContent=n.needsApk?"OK":"Later",s.addEventListener("click",()=>e.remove()),e.appendChild(s),document.body.appendChild(e)}ll({onReady:lo});hl({notify:({text:n,action:e,onAction:t})=>lo({version:"",customText:n,actionLabel:e,apply:t})});dl().then(({bundle:n,native:e})=>{const t=document.getElementById("app-version");t&&(t.textContent=e==="web"?`v${n}`:`v${n} · app ${e}`)});const Q=new Eo,Te=new Bo,ul=new Co,pl=document.getElementById("pitch-section"),ml=document.getElementById("tuning-section"),fl=document.getElementById("scale-section"),gl=document.getElementById("trainer-section"),Al=document.getElementById("metronome-section"),bl=document.getElementById("fingerboard-section"),Dl=document.getElementById("mixer-section"),El=new xo(pl),bn=new ko(ml),sn=new Ro(fl),je=new Ko(gl),xe=new Ho(Al),lt=new Lo(bl),ae=new Fo(Dl);bn.onTuningChange=n=>{lt.setTuning(n),Ht.setTuning(n)};const ho=document.getElementById("song-browser-section"),uo=document.getElementById("song-player-section"),Ht=new Na(ho),rt=new Ha(uo,{getCtx:()=>Q.ctx});let qe="workstation";const st=new Rc(document.getElementById("lessons-section"),{getCtx:()=>Q.ctx,getLatencyMs:()=>Rs().latencyMs,getInputStream:()=>{var n;return((n=Q.inputs.get(We()))==null?void 0:n.stream)??null}});st.onPlayingChange=n=>{n?(jt(),po()):mo()};let Se=null;async function po(){try{"wakeLock"in navigator&&!Se&&(Se=await navigator.wakeLock.request("screen"),Se.addEventListener("release",()=>{Se=null}))}catch{}}function mo(){var n;(n=Se==null?void 0:Se.release)==null||n.call(Se),Se=null}function fo(n){ho.classList.toggle("hidden",n),uo.classList.toggle("hidden",!n),document.body.classList.toggle("playing-song",n)}const Fe=new Hc(Ht.inputSlot);let Ce=null,ft=new Set;function We(){return Q.inputs.keys().next().value}function nn(n){const e=document.createElement("div");e.className="app-toast",e.textContent=n,document.body.appendChild(e),setTimeout(()=>e.classList.add("show"),10),setTimeout(()=>{e.classList.remove("show"),setTimeout(()=>e.remove(),400)},3200)}function Dn(n){var e,t,s;return((s=(t=(e=n==null?void 0:n.getAudioTracks)==null?void 0:e.call(n)[0])==null?void 0:t.getSettings)==null?void 0:s.call(t).deviceId)||null}async function cs(n){const e=We();if(e==null)return!1;try{const t=await Te.getInputStream(n);return Q.connectInputStream(e,t),ct=!0,Ce=n||Dn(t),ae.setInputDevice(e,Ce),Fe.setCurrent(Ce),Fe.setChannelCount(Q.getInputChannelCount(e)),It(),!0}catch(t){return console.warn("Failed to open input:",t.message),nn("Could not open that input"),!1}}Fe.onDeviceChange=n=>{jt(),cs(n)};Fe.onChannelMode=n=>{const e=We();e!=null&&Q.setInputChannelMode(e,n)};Fe.onGainChange=n=>{const e=We();e!=null&&Q.setInputGain(e,n)};async function Bl(n){ae.updateDevices(n);const e=n.inputs.filter(o=>o.deviceId),t=e.filter(o=>!ft.has(o.deviceId)&&o.deviceId!=="default"),s=ft.size>0;ft=new Set(e.map(o=>o.deviceId)),Fe.setDevices(e,Ce);const i=t.find(o=>["usb","wired"].includes(rs(o)));if(s&&i){await cs(i.deviceId)&&nn(`Switched input to ${i.label||"external device"}`);return}Ce&&!ft.has(Ce)&&await cs(void 0)&&nn("Input unplugged, using the default microphone")}Ht.onPlay=(n,e,t)=>{jt(),fo(!0),po(),requestAnimationFrame(()=>rt.start(n,e,t))};rt.onExit=()=>{fo(!1),mo(),Ht.updateProgress()};rt.onRiffRequest=(n,e,t)=>{Ht.openRiff(n,e,t)};function go(n){if(n!==qe){qe==="songplay"&&rt.active&&rt.pause(),qe==="lessons"&&st.pause(),n==="lessons"&&st.resume(),qe=n;for(const e of document.querySelectorAll(".app-tab")){const t=e.dataset.tab===n;e.classList.toggle("active",t),e.setAttribute("aria-selected",String(t))}for(const e of document.querySelectorAll("[data-tab-panel]"))e.classList.toggle("hidden",e.dataset.tabPanel!==n);document.body.classList.toggle("tab-songplay",n==="songplay");try{localStorage.setItem("vaw.activeTab",n)}catch{}}}for(const n of document.querySelectorAll(".app-tab"))n.addEventListener("click",()=>go(n.dataset.tab));try{const n=localStorage.getItem("vaw.activeTab");(n==="songplay"||n==="lessons")&&go(n)}catch{}sn.onScaleChange=n=>lt.setScale(n);je.onStart=()=>{const n=sn.scaleKey,e=sn.rootPitchClass,t=bn.currentTuning;if(!n)return;const s=Po(t,e,n,{octaves:je.octaves,direction:je.direction});s.length!==0&&(lt.clearTrainerState(),je.beginSession(s))};je.onTargetChange=n=>{lt.setTrainerTarget(n.stringIndex,n.positionIndex)};je.onHit=n=>{lt.markTrainerHit(n.stringIndex,n.positionIndex)};je.onStop=()=>{lt.clearTrainerState()};let se=null;xe.onStart=()=>{!se&&Q.ctx&&(se=new ki(Q.ctx),se.onBeat=n=>{xe.flashBeat(n)}),se&&(se.bpm=xe.bpm,se.beatsPerMeasure=xe.beats,se.start())};xe.onStop=()=>{se==null||se.stop()};xe.onBpmChange=n=>{se&&(se.bpm=n)};xe.onTimeSigChange=n=>{se&&(se.beatsPerMeasure=n)};xe.onVolumeChange=n=>{se&&se.setVolume(n)};const En=new Map,Bn=new Map;let wi=null,_i=!1;async function yn(){_i||(await Q.init(),_i=!0,Fl())}async function Cn(n){await yn();const e=Q.createInput(),t=ae.addInputStrip(e,n);if(En.set(e,new Mi(t.meterCanvas)),n)try{const s=await Te.getInputStream(n);Q.connectInputStream(e,s)}catch(s){console.warn("Input stream unavailable:",s.message)}return e}function yl(n){Q.inputs.size<=1||(Q.removeInput(n),ae.removeInputStrip(n),En.delete(n))}async function Cl(n,e){try{const t=await Te.getInputStream(e);Q.switchInputDevice(n,t),n===We()&&(Ce=e,Fe.setCurrent(e),Fe.setChannelCount(Q.getInputChannelCount(n)))}catch(t){console.error("Failed to switch input device:",t)}}async function Ao(n){try{await yn();const e=await Q.addOutput(n);if(e===-1)return;const t=ae.addOutputStrip(e,n);return Bn.set(e,new Mi(t.meterCanvas)),e}catch(e){console.error("Failed to add output:",e)}}function Gl(n){Q.outputs.size<=1||(Q.removeOutput(n),ae.removeOutputStrip(n),Bn.delete(n))}async function vl(n,e){try{await Q.switchOutputDevice(n,e)}catch(t){console.error("Failed to switch output device:",t)}}function Fl(){if(wi)return;let n=0;function e(){const t=qe==="workstation",s=qe==="songplay"&&rt.active,i=qe==="lessons"&&st.listening,o=i&&(st.active||st.coaching);if(t){for(const[a,r]of En){const l=Q.getInputLevel(a);r.draw(l.rmsDb,l.peakDb)}for(const[a,r]of Bn){const l=Q.getOutputLevel(a);r.draw(l.rmsDb,l.peakDb)}}if(qe==="songplay"&&!s&&n%3===0){const a=We();a!=null&&Fe.updateLevel(Q.getInputLevel(a).rmsDb)}if(n++,s||o||(t||i)&&n%2===0){const{data:a,sampleRate:r}=Q.getPitchData(),l=ul.detect(a,r);t&&(El.update(l),bn.update(l),lt.update(l),je.active&&je.update(l)),s&&rt.update(l),i&&st.update(l,a,r)}t&&ae.updateLatency(Q.getLatency(),Q.getBridgeLatency(),Q.getLatencyBreakdown()),wi=requestAnimationFrame(e)}e()}ae.onAddInput=()=>Cn();ae.onRemoveInput=n=>yl(n);ae.onAddOutput=()=>Ao();ae.onRemoveOutput=n=>Gl(n);ae.onInputDeviceChange=(n,e)=>Cl(n,e);ae.onOutputDeviceChange=(n,e)=>vl(n,e);ae.onInputGainChange=(n,e)=>Q.setInputGain(n,e);ae.onOutputGainChange=(n,e)=>Q.setOutputGain(n,e);ae.onInputMuteToggle=n=>{const e=Q.toggleInputMute(n);ae.setInputMuted(n,e)};ae.onOutputMuteToggle=n=>{const e=Q.toggleOutputMute(n);ae.setOutputMuted(n,e)};ae.onBufferSizeChange=async n=>{const e=se==null?void 0:se._playing;se&&(se.stop(),se=null);const t=await Q.reinitWithBufferSize(n);t&&(se=new ki(t),se.onBeat=s=>{xe.flashBeat(s)},e&&(se.bpm=xe.bpm,se.beatsPerMeasure=xe.beats,se.start()))};var xi;const wl=((xi=window.matchMedia)==null?void 0:xi.call(window,"(pointer: coarse)").matches)??!1;function _l(n){if(wl)return!1;const e=((n==null?void 0:n.label)||"").toLowerCase();return/headphone|headset|earphone|earbud|airpods|buds|beats|bose qc|wh-1000|in-ear/.test(e)}const ls=document.getElementById("mic-btn");let ct=!1;function jt(){Q.ctx&&Q.ctx.state!=="running"&&Q.ctx.resume().catch(()=>{}),It()}for(const n of["pointerdown","touchend","keydown"])window.addEventListener(n,jt,{passive:!0});function It(){const n=Q.ctx&&Q.ctx.state!=="running",e=!ct||n;ls.classList.toggle("hidden",!e),ls.textContent=ct?"Tap to start audio":"Enable microphone"}ls.addEventListener("click",async()=>{jt(),ct||await bo(),It()});async function bo(){try{const n=await Te.getInputStream();let e=Q.inputs.keys().next().value;e==null&&(e=await Cn()),Q.connectInputStream(e,n),ct=!0,Ce=Dn(n);try{const t=await Te.enumerate();ae.updateDevices(t),ft=new Set(t.inputs.map(s=>s.deviceId).filter(Boolean)),Fe.setDevices(t.inputs.filter(s=>s.deviceId),Ce),ae.setInputDevice(e,Ce)}catch{}}catch(n){console.warn("Microphone unavailable:",n.message),ls.textContent="Microphone blocked: check permissions"}}async function xl(){var r,l;await yn();let n={inputs:[],outputs:[]};try{await Te.requestPermission(),n=await Te.enumerate()}catch(d){console.warn("Mic permission denied or unavailable:",d.message);try{n=await Te.enumerate()}catch{}}ae.updateDevices(n),Te.listenForChanges(),Te.onDevicesChanged=d=>Bl(d),ft=new Set(n.inputs.map(d=>d.deviceId).filter(Boolean));const e=n.inputs.length>0?n.inputs[0].deviceId:void 0,t=n.outputs.length>0?n.outputs[0].deviceId:void 0;await Cn(e),ct=[...Q.inputs.values()].some(d=>d.stream),!ct&&n.inputs.length>0&&await bo();const s=Q.inputs.get(We());Ce=Dn(s==null?void 0:s.stream)||e||null;const i=n.inputs.find(d=>["usb","wired"].includes(rs(d)));i&&i.deviceId!==Ce&&await cs(i.deviceId),Fe.setDevices(n.inputs.filter(d=>d.deviceId),Ce),Fe.setChannelCount(Q.getInputChannelCount(We()));const o=await Ao(t),a=n.outputs.find(d=>d.deviceId===t)??n.outputs[0];if(!_l(a)&&o!=null&&o!==-1){const d=Q.toggleOutputMute(o);ae.setOutputMuted(o,d)}It(),(l=(r=Q.ctx)==null?void 0:r.addEventListener)==null||l.call(r,"statechange",It)}xl();export{Bi as A,An as W};
