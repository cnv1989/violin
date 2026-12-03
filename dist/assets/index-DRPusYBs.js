(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const o of n)if(o.type==="childList")for(const a of o.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function t(n){const o={};return n.integrity&&(o.integrity=n.integrity),n.referrerPolicy&&(o.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?o.credentials="include":n.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(n){if(n.ep)return;n.ep=!0;const o=t(n);fetch(n.href,o)}})();let An=1;class Yi{constructor(){this.ctx=null,this.mixBus=null,this.pitchAnalyser=null,this.bridgeNode=null,this.inputs=new Map,this.outputs=new Map}async init(){return this.ctx=new AudioContext({latencyHint:"interactive"}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode),this.ctx}createInput(){const e=An++,t=this.ctx.createGain(),s=this.ctx.createAnalyser();return s.fftSize=2048,s.smoothingTimeConstant=.8,t.connect(s),t.connect(this.mixBus),this.inputs.set(e,{id:e,stream:null,source:null,gain:t,analyser:s,muted:!1,gainValue:1}),e}connectInputStream(e,t){const s=this.inputs.get(e);if(!s)return;s.source&&s.source.disconnect(),s.stream&&s.stream.getTracks().forEach(o=>o.stop());const n=this.ctx.createMediaStreamSource(t);s.source=n,s.stream=t,this._routeSource(s,s.gain)}_routeSource(e,t){if(!e.source)return;try{e.source.disconnect()}catch{}if(e.splitter)try{e.splitter.disconnect()}catch{}e.splitter=null;const s=e.channelMode||"mix";if(s==="left"||s==="right"){const n=this.ctx.createChannelSplitter(2);e.source.connect(n),n.connect(t,s==="left"?0:1),e.splitter=n}else e.source.connect(t)}setInputChannelMode(e,t){const s=this.inputs.get(e);s&&(s.channelMode=t,this._routeSource(s,s.gain))}getInputChannelCount(e){var s,n,o,a;const t=(o=(n=(s=this.inputs.get(e))==null?void 0:s.stream)==null?void 0:n.getAudioTracks)==null?void 0:o.call(n)[0];return((a=t==null?void 0:t.getSettings)==null?void 0:a.call(t).channelCount)||1}removeInput(e){var s,n,o;const t=this.inputs.get(e);t&&((s=t.source)==null||s.disconnect(),(n=t.splitter)==null||n.disconnect(),t.gain.disconnect(),(o=t.stream)==null||o.getTracks().forEach(a=>a.stop()),this.inputs.delete(e))}switchInputDevice(e,t){this.connectInputStream(e,t)}setInputGain(e,t){const s=this.inputs.get(e);s&&(s.gainValue=t,s.muted||s.gain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleInputMute(e){const t=this.inputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.gain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getInputLevel(e){const t=this.inputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}async addOutput(e){const t=An++;if(this.outputs.size===0){this.mixBus.connect(this.ctx.destination),this.ctx.setSinkId&&e&&await this.ctx.setSinkId(e);const n=this.ctx.createAnalyser();n.fftSize=2048,n.smoothingTimeConstant=.8,this.mixBus.connect(n),this.outputs.set(t,{id:t,deviceId:e,primary:!0,ctx:this.ctx,gain:null,analyser:n,outputGain:this.ctx.createGain(),muted:!1,gainValue:1}),this.mixBus.disconnect(this.ctx.destination);const o=this.outputs.get(t).outputGain;this.mixBus.connect(o),o.connect(this.ctx.destination),o.connect(n),this.mixBus.disconnect(n)}else{if(this.outputs.size>=4)return-1;const n=new AudioContext({latencyHint:"interactive"});n.setSinkId&&e&&await n.setSinkId(e);const o=n.createMediaStreamSource(this.bridgeNode.stream),a=n.createGain(),r=n.createAnalyser();r.fftSize=2048,r.smoothingTimeConstant=.8,o.connect(a),a.connect(r),a.connect(n.destination),this.outputs.set(t,{id:t,deviceId:e,primary:!1,ctx:n,bridgeSource:o,gain:a,analyser:r,outputGain:a,muted:!1,gainValue:1})}return t}removeOutput(e){const t=this.outputs.get(e);t&&(t.primary?(t.outputGain.disconnect(),this.mixBus.disconnect(t.outputGain),this.mixBus.disconnect(t.analyser)):(t.bridgeSource.disconnect(),t.outputGain.disconnect(),t.ctx.close()),this.outputs.delete(e))}async switchOutputDevice(e,t){const s=this.outputs.get(e);s&&(s.deviceId=t,s.ctx.setSinkId&&await s.ctx.setSinkId(t))}setOutputGain(e,t){const s=this.outputs.get(e);s&&(s.gainValue=t,s.muted||s.outputGain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleOutputMute(e){const t=this.outputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.outputGain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getOutputLevel(e){const t=this.outputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}_getLevel(e){const t=new Float32Array(e.fftSize);e.getFloatTimeDomainData(t);let s=0,n=0;for(let l=0;l<t.length;l++){const h=Math.abs(t[l]);s+=t[l]*t[l],h>n&&(n=h)}const o=Math.sqrt(s/t.length),a=o>0?20*Math.log10(o):-100,r=n>0?20*Math.log10(n):-100;return{rms:o,peak:n,rmsDb:a,peakDb:r}}getPitchData(){const e=this.pitchAnalyser.fftSize,t=new Float32Array(e);return this.pitchAnalyser.getFloatTimeDomainData(t),{data:t,sampleRate:this.ctx.sampleRate}}getLatency(){const e=this.ctx.baseLatency||0,t=this.ctx.outputLatency||0;return(e+t)*1e3}getLatencyBreakdown(){const e=(this.ctx.baseLatency||0)*1e3,t=(this.ctx.outputLatency||0)*1e3;return{baseMs:e,outputMs:t}}getBridgeLatency(){var e;return 128/(((e=this.ctx)==null?void 0:e.sampleRate)||48e3)*1e3}async reinitWithBufferSize(e){if(this._reinitInProgress)return this.ctx;this._reinitInProgress=!0;try{return await this._doReinit(e)}finally{this._reinitInProgress=!1}}async _doReinit(e){var o,a,r,l,h;const t=e!=null?e/(((o=this.ctx)==null?void 0:o.sampleRate)||48e3):"interactive",s=[];for(const[d,c]of this.inputs)s.push({id:d,stream:c.stream,gainValue:c.gainValue,muted:c.muted}),c.source&&c.source.disconnect(),c.gain.disconnect(),c.analyser.disconnect();const n=[];for(const[d,c]of this.outputs)n.push({id:d,deviceId:c.deviceId,primary:c.primary,gainValue:c.gainValue,muted:c.muted}),!c.primary&&c.ctx?((a=c.bridgeSource)==null||a.disconnect(),(r=c.outputGain)==null||r.disconnect(),c.ctx.close()):c.primary&&((l=c.outputGain)==null||l.disconnect(),(h=this.mixBus)==null||h.disconnect(c.outputGain));this.outputs.clear(),this.mixBus&&this.mixBus.disconnect(),this.ctx&&await this.ctx.close(),this.ctx=new AudioContext({latencyHint:t}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode);for(const d of s){const c=this.inputs.get(d.id);if(!c)continue;const u=this.ctx.createGain(),p=this.ctx.createAnalyser();if(p.fftSize=2048,p.smoothingTimeConstant=.8,u.connect(p),u.connect(this.mixBus),c.gain=u,c.analyser=p,c.gainValue=d.gainValue,c.muted=d.muted,d.muted?u.gain.value=0:u.gain.value=d.gainValue,c.stream=d.stream,d.stream&&d.stream.active)try{const f=this.ctx.createMediaStreamSource(d.stream);c.source=f,c.splitter=null,this._routeSource(c,u)}catch(f){console.warn("Failed to reconnect stream after reinit:",f),c.source=null}else c.source=null}for(const d of n)if(d.primary){const c=this.ctx.createGain(),u=this.ctx.createAnalyser();if(u.fftSize=2048,u.smoothingTimeConstant=.8,this.mixBus.connect(c),c.connect(this.ctx.destination),c.connect(u),d.muted?c.gain.value=0:c.gain.value=d.gainValue,this.ctx.setSinkId&&d.deviceId)try{await this.ctx.setSinkId(d.deviceId)}catch{}this.outputs.set(d.id,{id:d.id,deviceId:d.deviceId,primary:!0,ctx:this.ctx,gain:null,analyser:u,outputGain:c,muted:d.muted,gainValue:d.gainValue})}else{const c=new AudioContext({latencyHint:"interactive"});if(c.setSinkId&&d.deviceId)try{await c.setSinkId(d.deviceId)}catch{}const u=c.createMediaStreamSource(this.bridgeNode.stream),p=c.createGain(),f=c.createAnalyser();f.fftSize=2048,f.smoothingTimeConstant=.8,u.connect(p),p.connect(f),p.connect(c.destination),d.muted?p.gain.value=0:p.gain.value=d.gainValue,this.outputs.set(d.id,{id:d.id,deviceId:d.deviceId,primary:!1,ctx:c,bridgeSource:u,gain:p,analyser:f,outputGain:p,muted:d.muted,gainValue:d.gainValue})}return this.ctx}destroy(){for(const[e]of this.inputs)this.removeInput(e);for(const[e,t]of this.outputs)t.primary||t.ctx.close();this.outputs.clear(),this.ctx&&this.ctx.close()}}class Zi{constructor(){this.devices={inputs:[],outputs:[]},this.onDevicesChanged=null}async enumerate(){const e=await navigator.mediaDevices.enumerateDevices();return this.devices.inputs=e.filter(t=>t.kind==="audioinput"),this.devices.outputs=e.filter(t=>t.kind==="audiooutput"),this.devices}listenForChanges(){navigator.mediaDevices.addEventListener("devicechange",async()=>{var e;await this.enumerate(),(e=this.onDevicesChanged)==null||e.call(this,this.devices)})}async requestPermission(){(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(t=>t.stop())}async getInputStream(e){const t={echoCancellation:{ideal:!1},noiseSuppression:{ideal:!1},autoGainControl:{ideal:!1},channelCount:{ideal:2},latency:{ideal:0}};return e&&(t.deviceId={exact:e}),navigator.mediaDevices.getUserMedia({audio:t})}}const eo=.15;class to{constructor(){this._yinBuffer=null}detect(e,t){const s=Math.min(Math.floor(e.length/2),Math.ceil(t/50)),n=Math.min(e.length-s,Math.max(1024,s)),o=e.length-n-s,a=s;(!this._yinBuffer||this._yinBuffer.length!==a)&&(this._yinBuffer=new Float32Array(a));const r=this._yinBuffer;let l=0;for(let f=o;f<o+n+s;f++)l+=e[f]*e[f];if(l/(n+s)<1e-7)return null;r[0]=0;for(let f=1;f<a;f++){let m=0;for(let g=0;g<n;g++){const v=e[o+g]-e[o+g+f];m+=v*v}r[f]=m}r[0]=1;let h=0;for(let f=1;f<a;f++)h+=r[f],r[f]*=f/h;let d=-1;for(let f=2;f<a;f++)if(r[f]<eo){for(;f+1<a&&r[f+1]<r[f];)f++;d=f;break}if(d===-1)return null;const c=d;let u;if(c>0&&c<a-1){const f=r[c-1],m=r[c],g=r[c+1],v=(g-f)/(2*(2*m-g-f));u=c+(isFinite(v)?v:0)}else u=c;const p=t/u;return p<50||p>5e3?null:p}}class di{constructor(e){this.ctx=e,this.bpm=120,this.beatsPerMeasure=4,this.volume=.5,this._playing=!1,this._currentBeat=0,this._nextNoteTime=0,this._timerId=null,this._scheduleAheadTime=.1,this._lookaheadMs=25,this._gainNode=this.ctx.createGain(),this._gainNode.gain.value=this.volume,this._gainNode.connect(this.ctx.destination),this.onBeat=null}get playing(){return this._playing}start(){this._playing||(this._playing=!0,this._currentBeat=0,this._nextNoteTime=this.ctx.currentTime,this._schedule(),this._timerId=setInterval(()=>this._schedule(),this._lookaheadMs))}stop(){this._playing&&(this._playing=!1,this._timerId!==null&&(clearInterval(this._timerId),this._timerId=null))}setVolume(e){this.volume=e,this._gainNode.gain.setTargetAtTime(e,this.ctx.currentTime,.01)}_schedule(){for(;this._nextNoteTime<this.ctx.currentTime+this._scheduleAheadTime;)this._scheduleBeat(this._currentBeat,this._nextNoteTime),this._advanceBeat()}_scheduleBeat(e,t){var l;const s=e===0,n=s?1e3:800,o=.06,a=this.ctx.createOscillator();a.type="sine",a.frequency.value=n;const r=this.ctx.createGain();r.gain.setValueAtTime(s?1:.7,t),r.gain.exponentialRampToValueAtTime(.001,t+o),a.connect(r),r.connect(this._gainNode),a.start(t),a.stop(t+o),(l=this.onBeat)==null||l.call(this,e,t)}_advanceBeat(){const e=60/this.bpm;this._nextNoteTime+=e,this._currentBeat=(this._currentBeat+1)%this.beatsPerMeasure}destroy(){this.stop(),this._gainNode.disconnect()}}class ce{constructor(e,t={}){this.onChange=null,this._value="",this._items=[],this._groups=[],this._isGrouped=!1,this._open=!1,this.el=document.createElement("div"),this.el.className="dropdown",t.title&&(this.el.title=t.title),this._trigger=document.createElement("button"),this._trigger.type="button",this._trigger.className="dropdown-trigger",this._trigger.setAttribute("aria-haspopup","listbox"),this._trigger.setAttribute("aria-expanded","false"),this._triggerText=document.createElement("span"),this._triggerText.className="dropdown-trigger-text",this._triggerText.textContent=t.placeholder||"Select...",this._trigger.appendChild(this._triggerText);const s=document.createElement("span");s.className="dropdown-arrow",this._trigger.appendChild(s),this.el.appendChild(this._trigger),this._listbox=document.createElement("div"),this._listbox.className="dropdown-listbox",this._listbox.setAttribute("role","listbox"),this.el.appendChild(this._listbox),this._trigger.addEventListener("click",n=>{n.stopPropagation(),this._toggle()}),this._trigger.addEventListener("keydown",n=>this._onKeydown(n)),this._listbox.addEventListener("keydown",n=>this._onKeydown(n)),this._outsideClickHandler=n=>{this.el.contains(n.target)||this.close()},e.appendChild(this.el)}get value(){return this._value}set value(e){this._value=e,this._updateDisplay(),this._updateSelection()}setItems(e){this._items=e,this._groups=[],this._isGrouped=!1,this._renderItems(),this._updateDisplay()}setGroupedItems(e){this._groups=e,this._items=[],this._isGrouped=!0,this._renderGrouped(),this._updateDisplay()}_hasOptions(){return this._isGrouped?this._groups.some(e=>e.items.length>0):this._items.length>0}_renderEmpty(){const e=document.createElement("div");e.className="dropdown-empty",e.textContent="No options available",this._listbox.appendChild(e)}_renderItems(){if(this._listbox.replaceChildren(),!this._items.length){this._renderEmpty();return}for(const e of this._items)this._listbox.appendChild(this._createOption(e))}_renderGrouped(){if(this._listbox.replaceChildren(),!this._groups.some(e=>e.items.length>0)){this._renderEmpty();return}for(const e of this._groups){const t=document.createElement("div");t.className="dropdown-group";const s=document.createElement("div");s.className="dropdown-group-label",s.textContent=e.label,t.appendChild(s);for(const n of e.items)t.appendChild(this._createOption(n));this._listbox.appendChild(t)}}_createOption(e){const t=document.createElement("div");t.className="dropdown-option",t.setAttribute("role","option"),t.dataset.value=e.value,e.value===this._value&&t.classList.add("selected");const s=document.createElement("span");s.className="dropdown-check",s.textContent="✓",t.appendChild(s);const n=document.createElement("span");return n.className="dropdown-option-text",n.textContent=e.label,t.appendChild(n),t.addEventListener("click",o=>{o.stopPropagation(),this._select(e.value),this.close()}),t}_select(e){var t;e!==this._value&&(this._value=e,this._updateDisplay(),this._updateSelection(),(t=this.onChange)==null||t.call(this,e))}_updateDisplay(){const t=(this._isGrouped?this._groups.flatMap(s=>s.items):this._items).find(s=>s.value===this._value);this._triggerText.textContent=t?t.label:this._value||"Select..."}_updateSelection(){const e=this._listbox.querySelectorAll(".dropdown-option");for(const t of e)t.classList.toggle("selected",t.dataset.value===this._value)}_toggle(){this._open?this.close():this.open()}open(){if(this._open)return;this._open=!0,this.el.classList.add("open"),this._trigger.setAttribute("aria-expanded","true"),this._positionListbox(),document.addEventListener("click",this._outsideClickHandler,!0);const e=this._listbox.querySelector(".dropdown-option.selected");e&&e.scrollIntoView({block:"nearest"})}close(){this._open&&(this._open=!1,this.el.classList.remove("open"),this._trigger.setAttribute("aria-expanded","false"),document.removeEventListener("click",this._outsideClickHandler,!0))}_positionListbox(){this._listbox.classList.remove("dropdown-listbox--above");const e=this._trigger.getBoundingClientRect();window.innerHeight-e.bottom<200&&this._listbox.classList.add("dropdown-listbox--above")}_onKeydown(e){switch(e.key){case"Escape":this.close(),this._trigger.focus(),e.preventDefault();break;case"Enter":case" ":this._open||(this.open(),e.preventDefault());break;case"ArrowDown":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(1);break;case"ArrowUp":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(-1);break}}_moveFocus(e){const t=[...this._listbox.querySelectorAll(".dropdown-option")];if(!t.length)return;const s=this._listbox.querySelector(".dropdown-option.focused");let n=s?t.indexOf(s)+e:e>0?0:t.length-1;n=Math.max(0,Math.min(t.length-1,n)),s&&s.classList.remove("focused"),t[n].classList.add("focused"),t[n].scrollIntoView({block:"nearest"});const o=t[n].dataset.value;this._select(o)}destroy(){this.close(),this.el.remove()}}class so{constructor(e,t,s){this.kind=s,this.onChange=null,this.el=document.createElement("div"),this.el.className="strip-device",this.dropdown=new ce(this.el,{title:`Select ${s} device`,placeholder:s==="input"?"Mic...":"Speaker..."}),this.dropdown.onChange=n=>{var o;(o=this.onChange)==null||o.call(this,n)},e.appendChild(this.el)}update(e){const t=this.kind==="input"?e.inputs:e.outputs,s=this.dropdown.value,n=t.map(o=>({value:o.deviceId,label:no(o.label,this.kind,o.deviceId)}));this.dropdown.setItems(n),n.some(o=>o.value===s)&&(this.dropdown.value=s)}get value(){return this.dropdown.value}set value(e){this.dropdown.value=e}}function no(i,e,t){if(!i)return`${e==="input"?"Mic":"Speaker"} ${t.slice(0,6)}`;let s=i;s=s.replace(/^Default\s*[-\u2013]\s*/i,""),s=s.replace(/^Communications\s*[-\u2013]\s*/i,"");const n=s.match(/^(.{6,}?)\s*\([^)]{15,}\)$/);return n&&(s=n[1].trim()),s||i}class io{constructor(e){this.container=e,this.onAddInput=null,this.onRemoveInput=null,this.onAddOutput=null,this.onRemoveOutput=null,this.onInputDeviceChange=null,this.onOutputDeviceChange=null,this.onInputGainChange=null,this.onOutputGainChange=null,this.onInputMuteToggle=null,this.onOutputMuteToggle=null,this.onBufferSizeChange=null,this.inputStrips=new Map,this.outputStrips=new Map,this.devices={inputs:[],outputs:[]},this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="mixer-panel";const t=document.createElement("div");t.className="mixer-section";const s=document.createElement("div");s.className="section-header";const n=document.createElement("span");n.className="section-title section-title--input",n.textContent="Inputs",s.appendChild(n),this.addInputBtn=document.createElement("button"),this.addInputBtn.className="add-strip-btn",this.addInputBtn.textContent="+ Add Input",this.addInputBtn.addEventListener("click",()=>{var f;return(f=this.onAddInput)==null?void 0:f.call(this)}),s.appendChild(this.addInputBtn),this.inputStripContainer=document.createElement("div"),this.inputStripContainer.className="strip-group",t.appendChild(s),t.appendChild(this.inputStripContainer);const o=document.createElement("div");o.className="routing-visual";const a=document.createElement("div");a.className="routing-line",o.appendChild(a);const r=document.createElement("div");r.className="routing-info";const l=document.createElement("span");l.className="routing-arrow",l.textContent="→",r.appendChild(l),this._latencyWrap=document.createElement("div"),this._latencyWrap.className="latency-wrap",this.latencyEl=document.createElement("span"),this.latencyEl.className="routing-latency",this._latencyWrap.appendChild(this.latencyEl),this._latencyTooltip=document.createElement("div"),this._latencyTooltip.className="latency-tooltip",this._latencyWrap.appendChild(this._latencyTooltip),r.appendChild(this._latencyWrap);const h=document.createElement("span");h.className="routing-arrow",h.textContent="→",r.appendChild(h),o.appendChild(r);const d=document.createElement("div");d.className="routing-line",o.appendChild(d);const c=document.createElement("div");c.className="mixer-section";const u=document.createElement("div");u.className="section-header";const p=document.createElement("span");p.className="section-title section-title--output",p.textContent="Outputs",u.appendChild(p),this.addOutputBtn=document.createElement("button"),this.addOutputBtn.className="add-strip-btn",this.addOutputBtn.textContent="+ Add Output",this.addOutputBtn.addEventListener("click",()=>{var f;return(f=this.onAddOutput)==null?void 0:f.call(this)}),u.appendChild(this.addOutputBtn),this.outputStripContainer=document.createElement("div"),this.outputStripContainer.className="strip-group",c.appendChild(u),c.appendChild(this.outputStripContainer),e.appendChild(t),e.appendChild(o),e.appendChild(c),this.container.appendChild(e),this.container.appendChild(this._buildBufferSizeRow())}_buildBufferSizeRow(){const e=document.createElement("div");e.className="buffer-size-row";const t=document.createElement("span");t.className="buffer-size-label",t.textContent="Buffer Size",e.appendChild(t);const s=document.createElement("div");return s.className="buffer-size-dropdown-wrap",this._bufferDropdown=new ce(s,{placeholder:"Auto"}),this._bufferDropdown.setItems([{value:"",label:"Auto (default)"},{value:"64",label:"64 samples"},{value:"128",label:"128 samples"},{value:"256",label:"256 samples"},{value:"512",label:"512 samples"},{value:"1024",label:"1024 samples"}]),this._bufferDropdown.value="",this._bufferDropdown.onChange=n=>{var a;const o=n?parseInt(n,10):null;this._updateBufferEstimate(o),(a=this.onBufferSizeChange)==null||a.call(this,o)},e.appendChild(s),this._bufferEstimate=document.createElement("span"),this._bufferEstimate.className="buffer-size-estimate",e.appendChild(this._bufferEstimate),e}_updateBufferEstimate(e){if(!e){this._bufferEstimate.textContent="";return}const t=e/48e3*1e3;this._bufferEstimate.textContent=`~${t.toFixed(1)} ms at 48kHz`}addInputStrip(e,t){const s=this._createStrip("IN","input",e);return s.deviceSelector.onChange=n=>{var o;return(o=this.onInputDeviceChange)==null?void 0:o.call(this,e,n)},s.slider.addEventListener("input",()=>{var o;const n=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(n*100)}%`,(o=this.onInputGainChange)==null||o.call(this,e,n)}),s.muteBtn.addEventListener("click",()=>{var n;return(n=this.onInputMuteToggle)==null?void 0:n.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var n;return(n=this.onRemoveInput)==null?void 0:n.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.inputStripContainer.appendChild(s.el),this.inputStrips.set(e,s),this._updateRemoveButtons(),s}removeInputStrip(e){const t=this.inputStrips.get(e);t&&(t.el.remove(),this.inputStrips.delete(e),this._updateRemoveButtons())}addOutputStrip(e,t){const s=this._createStrip("OUT","output",e);return s.deviceSelector.onChange=n=>{var o;return(o=this.onOutputDeviceChange)==null?void 0:o.call(this,e,n)},s.slider.addEventListener("input",()=>{var o;const n=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(n*100)}%`,(o=this.onOutputGainChange)==null||o.call(this,e,n)}),s.muteBtn.addEventListener("click",()=>{var n;return(n=this.onOutputMuteToggle)==null?void 0:n.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var n;return(n=this.onRemoveOutput)==null?void 0:n.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.outputStripContainer.appendChild(s.el),this.outputStrips.set(e,s),this._updateRemoveButtons(),s}removeOutputStrip(e){const t=this.outputStrips.get(e);t&&(t.el.remove(),this.outputStrips.delete(e),this._updateRemoveButtons())}_createStrip(e,t,s){const n=document.createElement("div");n.className="mixer-strip",n.dataset.channelId=s,n.dataset.kind=t;const o=document.createElement("div");o.className="strip-label",o.textContent=e,n.appendChild(o);const a=new so(n,e,t),r=document.createElement("canvas");r.className="meter-canvas",r.width=12,r.height=40,n.appendChild(r);const l=document.createElement("input");l.type="range",l.className="gain-slider",l.min="0",l.max="2",l.step="0.01",l.value="1",n.appendChild(l);const h=document.createElement("div");h.className="gain-value",h.textContent="100%",n.appendChild(h);const d=document.createElement("button");d.className="mute-btn",d.textContent="M",n.appendChild(d);const c=document.createElement("button");return c.className="remove-btn",c.textContent="×",c.title="Remove",n.appendChild(c),{el:n,deviceSelector:a,meterCanvas:r,slider:l,gainLabel:h,muteBtn:d,removeBtn:c}}_updateRemoveButtons(){const e=this.inputStrips.size<=1;for(const s of this.inputStrips.values())s.removeBtn.style.display=e?"none":"";const t=this.outputStrips.size<=1;for(const s of this.outputStrips.values())s.removeBtn.style.display=t?"none":""}setInputMuted(e,t){const s=this.inputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}setInputDevice(e,t){const s=this.inputStrips.get(e);s&&t&&(s.deviceSelector.value=t)}setOutputMuted(e,t){const s=this.outputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}updateDevices(e){this.devices=e;for(const t of this.inputStrips.values())t.deviceSelector.update(e);for(const t of this.outputStrips.values())t.deviceSelector.update(e)}updateLatency(e,t,s){let n=`${e.toFixed(1)} ms`;const o=t!==void 0&&this.outputStrips.size>1;if(o&&(n+=` (+${t.toFixed(1)} ms bridge)`),this.latencyEl.textContent=n,s){let a=`Base latency: ${s.baseMs.toFixed(1)} ms
`;a+=`Output latency: ${s.outputMs.toFixed(1)} ms
`,o&&(a+=`Bridge latency: ${t.toFixed(1)} ms
`);const r=s.baseMs+s.outputMs+(o?t:0);a+=`Total: ${r.toFixed(1)} ms`,this._latencyTooltip.textContent=a}}}const Et=-60,bn=0,Dn=1500,oo=20;class hi{constructor(e){this.canvas=e,this.canvasCtx=e.getContext("2d"),this.peakHoldDb=Et,this.peakHoldTime=0,this.lastPeakDb=Et}draw(e,t){const s=performance.now(),n=this.canvasCtx,o=this.canvas.width,a=this.canvas.height;if(t>=this.peakHoldDb)this.peakHoldDb=t,this.peakHoldTime=s;else if(s-this.peakHoldTime>Dn){const p=(s-this.peakHoldTime-Dn)/1e3;this.peakHoldDb=Math.max(t,this.peakHoldDb-oo*p)}n.fillStyle="#0f0f1a",n.fillRect(0,0,o,a);const l=this._dbToNorm(e)*a,h=a-l,d=n.createLinearGradient(0,a,0,0);d.addColorStop(0,"#00e676"),d.addColorStop(.6,"#00e676"),d.addColorStop(.8,"#ffea00"),d.addColorStop(.95,"#ff1744"),d.addColorStop(1,"#ff1744"),n.fillStyle=d,n.fillRect(2,h,o-4,l);const c=this._dbToNorm(this.peakHoldDb),u=a-c*a;n.fillStyle="#ffffff",n.fillRect(1,u-1,o-2,2),n.fillStyle="rgba(255,255,255,0.15)";for(const p of[-6,-12,-24,-48]){const f=this._dbToNorm(p),m=a-f*a;n.fillRect(0,m,o,1)}}_dbToNorm(e){return(Math.max(Et,Math.min(bn,e))-Et)/(bn-Et)}}const ao=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Us=440,Js=69;function rs(i){return Math.round(12*Math.log2(i/Us)+Js)}function Se(i){return Us*Math.pow(2,(i-Js)/12)}function Yt(i){const e=ao[i%12],t=Math.floor(i/12)-1;return{name:e,octave:t}}function ui(i){const e=12*Math.log2(i/Us)+Js,t=Math.round(e);return(e-t)*100}function _s(i){if(!i||i<20||i>1e4)return null;const e=rs(i),{name:t,octave:s}=Yt(e),n=ui(i),o=Se(e);return{name:t,octave:s,midi:e,cents:n,frequency:i,expectedFreq:o}}class ro{constructor(e){this.container=e,this._build(),this._lastNote=null}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="pitch-display";const t=document.createElement("div");t.className="pitch-left",this.noteEl=document.createElement("div"),this.noteEl.className="pitch-note inactive",this.noteEl.innerHTML="&mdash;",t.appendChild(this.noteEl),this.freqEl=document.createElement("div"),this.freqEl.className="pitch-frequency",this.freqEl.textContent="--- Hz",t.appendChild(this.freqEl),e.appendChild(t);const s=document.createElement("div");s.className="cents-gauge";const n=document.createElement("div");n.className="cents-bar-bg";const o=document.createElement("div");o.className="cents-center-line",n.appendChild(o),this.indicator=document.createElement("div"),this.indicator.className="cents-indicator",n.appendChild(this.indicator),s.appendChild(n);const a=document.createElement("div");a.className="cents-labels",a.innerHTML="<span>-50</span><span>0</span><span>+50</span>",s.appendChild(a),this.centsValueEl=document.createElement("div"),this.centsValueEl.className="cents-value",this.centsValueEl.textContent="",s.appendChild(this.centsValueEl),e.appendChild(s),this.container.appendChild(e)}update(e){if(!e){this.noteEl.classList.add("inactive");return}const t=_s(e);if(!t){this.noteEl.classList.add("inactive");return}this.noteEl.classList.remove("inactive"),this.noteEl.innerHTML=`${t.name}<span class="octave">${t.octave}</span>`,this.freqEl.textContent=`${t.frequency.toFixed(1)} Hz`;const s=t.cents,o=50+Math.max(-50,Math.min(50,s))/50*50;this.indicator.style.left=`${o}%`;const a=Math.abs(s);let r;a<5?r="var(--green)":a<15?r="var(--yellow)":r="var(--red)",this.indicator.style.background=r;const l=s>=0?"+":"";this.centsValueEl.textContent=`${l}${s.toFixed(1)} cents`,this.centsValueEl.style.color=r}}const je=440,P=i=>je*Math.pow(2,i/12),Te={"violin-standard":{label:"Violin (GDAE)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:je},{name:"E",note:"E",octave:5,frequency:P(7)}]},"violin-drop-g":{label:"Violin Drop G (GDGD)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"G",note:"G",octave:4,frequency:P(-2)},{name:"D",note:"D",octave:5,frequency:P(5)}]},"violin-cross":{label:"Violin Cross (AEAE)",family:"Violin",strings:[{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"E",note:"E",octave:4,frequency:P(-5)},{name:"A",note:"A",octave:4,frequency:je},{name:"E",note:"E",octave:5,frequency:P(7)}]},"5string-violin":{label:"5-String Violin (CGDAE)",family:"Violin",strings:[{name:"C",note:"C",octave:3,frequency:P(-21)},{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:je},{name:"E",note:"E",octave:5,frequency:P(7)}]},"viola-standard":{label:"Viola (CGDA)",family:"Viola",strings:[{name:"C",note:"C",octave:3,frequency:P(-21)},{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:je}]},"cello-standard":{label:"Cello (CGDA)",family:"Cello",strings:[{name:"C",note:"C",octave:2,frequency:P(-33)},{name:"G",note:"G",octave:2,frequency:P(-26)},{name:"D",note:"D",octave:3,frequency:P(-19)},{name:"A",note:"A",octave:3,frequency:P(-12)}]},"bass-standard":{label:"Double Bass (EADG)",family:"Double Bass",strings:[{name:"E",note:"E",octave:1,frequency:P(-41)},{name:"A",note:"A",octave:1,frequency:P(-36)},{name:"D",note:"D",octave:2,frequency:P(-31)},{name:"G",note:"G",octave:2,frequency:P(-26)}]},"bass-5string":{label:"5-String Bass (BEADG)",family:"Double Bass",strings:[{name:"B",note:"B",octave:0,frequency:P(-46)},{name:"E",note:"E",octave:1,frequency:P(-41)},{name:"A",note:"A",octave:1,frequency:P(-36)},{name:"D",note:"D",octave:2,frequency:P(-31)},{name:"G",note:"G",octave:2,frequency:P(-26)}]},"fiddle-open-g":{label:"Fiddle Open G (GDGB)",family:"Fiddle",strings:[{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"G",note:"G",octave:4,frequency:P(-2)},{name:"B",note:"B",octave:4,frequency:P(2)}]},"fiddle-open-d":{label:"Fiddle Open D (DADF#)",family:"Fiddle",strings:[{name:"D",note:"D",octave:3,frequency:P(-19)},{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"F#",note:"F#",octave:4,frequency:P(-3)}]},"fiddle-calico":{label:"Fiddle Calico (AEAC#)",family:"Fiddle",strings:[{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"E",note:"E",octave:4,frequency:P(-5)},{name:"A",note:"A",octave:4,frequency:je},{name:"C#",note:"C#",octave:5,frequency:P(4)}]},hardingfele:{label:"Hardingfele (ADAE)",family:"Hardanger",strings:[{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:je},{name:"E",note:"E",octave:5,frequency:P(7)}]},erhu:{label:"Erhu (DA)",family:"Erhu",strings:[{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:je}]}},Mt="violin-standard";class lo{constructor(e){this.container=e,this.currentTuning=Mt,this.currentFrequency=null,this.onTuningChange=null,this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="tuning-panel";const t=document.createElement("div");t.className="tuning-header";const s=document.createElement("span");s.className="tuning-label",s.textContent="Tuning",t.appendChild(s);const n=document.createElement("div");n.className="tuning-select-wrap",this.presetDropdown=new ce(n,{placeholder:"Select tuning..."});const o={};for(const[r,l]of Object.entries(Te))o[l.family]||(o[l.family]=[]),o[l.family].push({key:r,preset:l});const a=[];for(const[r,l]of Object.entries(o))a.push({label:r,items:l.map(({key:h,preset:d})=>({value:h,label:d.label}))});this.presetDropdown.setGroupedItems(a),this.presetDropdown.value=Mt,this.presetDropdown.onChange=r=>{this.currentTuning=r,this._renderStrings(),this.onTuningChange&&this.onTuningChange(this.currentTuning)},t.appendChild(n),e.appendChild(t),this.stringsContainer=document.createElement("div"),this.stringsContainer.className="tuning-strings",e.appendChild(this.stringsContainer),this.container.appendChild(e),this._renderStrings()}_renderStrings(){const e=Te[this.currentTuning];if(e){this.stringsContainer.innerHTML="",this.stringEls=[];for(const t of e.strings){const s=document.createElement("div");s.className="tuning-string";const n=document.createElement("div");n.className="tuning-string-note",n.textContent=t.name,s.appendChild(n);const o=document.createElement("div");o.className="tuning-string-octave",o.textContent=t.octave,s.appendChild(o);const a=document.createElement("div");a.className="tuning-string-freq",a.textContent=`${t.frequency.toFixed(1)} Hz`,s.appendChild(a);const r=document.createElement("div");r.className="tuning-string-indicator",s.appendChild(r),this.stringsContainer.appendChild(s),this.stringEls.push({el:s,indicator:r,frequency:t.frequency,note:t.name})}}}update(e){if(this.currentFrequency=e,!Te[this.currentTuning]||!this.stringEls)return;for(const a of this.stringEls)a.el.classList.remove("active","in-tune","close","off"),a.indicator.textContent="";if(!e)return;let s=null,n=1/0;for(const a of this.stringEls){const r=1200*Math.log2(e/a.frequency);Math.abs(r)<Math.abs(n)&&(n=r,s=a)}if(!s||Math.abs(n)>100)return;s.el.classList.add("active");const o=Math.abs(n);o<5?(s.el.classList.add("in-tune"),s.indicator.textContent="✓"):o<15?(s.el.classList.add("close"),s.indicator.textContent=n>0?"↑":"↓"):(s.el.classList.add("off"),s.indicator.textContent=n>0?"↑↑":"↓↓")}}const co=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],En=13;function pi(i){const e=12*Math.log2(i/440);return(Math.round(e)%12+12+9)%12}function ho(i){return co[pi(i)]}class uo{constructor(e){this.container=e,this.currentTuning=Mt,this.rows=[],this._scaleData=null,this._build(),this.setTuning(Mt)}_build(){this.el=document.createElement("div"),this.el.className="fingerboard",this.container.appendChild(this.el)}setTuning(e){this.currentTuning=e;const t=Te[e];if(t){this.el.innerHTML="",this.rows=[];for(const s of t.strings){const n=document.createElement("div");n.className="fb-string-row";const o=document.createElement("span");o.className="fb-string-label",o.textContent=s.name,n.appendChild(o);const a=[];for(let r=0;r<En;r++){const l=document.createElement("span");l.className="fb-position",r===0&&l.classList.add("open");const h=s.frequency*Math.pow(2,r/12),d=ho(h),c=pi(h);l.title=r===0?`${s.name} (open)`:d,l.setAttribute("data-note",r===0?s.name:d),l.dataset.pitchClass=c,n.appendChild(l),a.push(l)}this.el.appendChild(n),this.rows.push({el:n,positions:a,frequency:s.frequency})}this._applyScaleHighlights()}}setScale(e){this._scaleData=e,this._applyScaleHighlights()}_applyScaleHighlights(){for(const e of this.rows)for(const t of e.positions){if(t.classList.remove("scale-tone","scale-root"),!this._scaleData)continue;const s=parseInt(t.dataset.pitchClass,10);this._scaleData.pitchClasses.has(s)&&(t.classList.add("scale-tone"),s===this._scaleData.root&&t.classList.add("scale-root"))}}update(e){for(const o of this.rows){o.el.classList.remove("bowed");for(const a of o.positions)a.classList.remove("active")}if(!e)return;let t=null,s=-1,n=1/0;for(const o of this.rows){const a=12*Math.log2(e/o.frequency);if(a<-.5||a>12.5)continue;const r=Math.round(a);if(r<0||r>=En)continue;const l=Math.abs(a-r);l<n&&(n=l,t=o,s=r)}t&&s>=0&&(t.el.classList.add("bowed"),t.positions[s].classList.add("active"))}setTrainerTarget(e,t){for(const s of this.rows)for(const n of s.positions)n.classList.remove("trainer-target");if(e>=0&&e<this.rows.length){const s=this.rows[e].positions[t];s&&s.classList.add("trainer-target")}}markTrainerHit(e,t){if(e<0||e>=this.rows.length)return;const s=this.rows[e].positions[t];s&&(s.classList.remove("trainer-target"),s.classList.add("trainer-hit"),setTimeout(()=>{s.classList.remove("trainer-hit"),s.classList.add("trainer-done")},300))}clearTrainerState(){for(const e of this.rows)for(const t of e.positions)t.classList.remove("trainer-target","trainer-hit","trainer-done")}}const po=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],fo=["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"],ks={major:{label:"Major (Ionian)",intervals:[0,2,4,5,7,9,11],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"natural-minor":{label:"Natural Minor (Aeolian)",intervals:[0,2,3,5,7,8,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"major-pentatonic":{label:"Major Pentatonic",intervals:[0,2,4,7,9],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"minor-pentatonic":{label:"Minor Pentatonic",intervals:[0,3,5,7,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"harmonic-minor":{label:"Harmonic Minor",intervals:[0,2,3,5,7,8,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"melodic-minor":{label:"Melodic Minor",intervals:[0,2,3,5,7,9,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass"]},dorian:{label:"Dorian",intervals:[0,2,3,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},mixolydian:{label:"Mixolydian",intervals:[0,2,4,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Fiddle"]},blues:{label:"Blues",intervals:[0,3,5,6,7,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},phrygian:{label:"Phrygian",intervals:[0,1,3,5,7,8,10],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},lydian:{label:"Lydian",intervals:[0,2,4,6,7,9,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass"]},locrian:{label:"Locrian",intervals:[0,1,3,5,6,8,10],difficulty:4,instruments:["Violin","Viola","Cello","Double Bass"]},"whole-tone":{label:"Whole Tone",intervals:[0,2,4,6,8,10],difficulty:3,instruments:["Violin","Viola","Cello"]},"diminished-hw":{label:"Diminished (H-W)",intervals:[0,1,3,4,6,7,9,10],difficulty:4,instruments:["Violin","Viola","Cello"]},"diminished-wh":{label:"Diminished (W-H)",intervals:[0,2,3,5,6,8,9,11],difficulty:4,instruments:["Violin","Viola","Cello"]},chromatic:{label:"Chromatic",intervals:[0,1,2,3,4,5,6,7,8,9,10,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]}},mo=po.map((i,e)=>({value:String(e),label:i}));function fi(i,e){const t=ks[e];return t?{pitchClasses:new Set(t.intervals.map(n=>(i+n)%12)),root:i}:null}const go=["","Beginner","Easy","Intermediate","Advanced","Expert"];function Ao(i){return go[i]||""}const bo=["","●","●●","●●●","●●●●","●●●●●"];class Do{constructor(e){this.container=e,this.onScaleChange=null,this._rootPitchClass=0,this._scaleKey="",this._instrumentFilter="",this._build()}get scaleKey(){return this._scaleKey}get rootPitchClass(){return this._rootPitchClass}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="scale-panel";const t=document.createElement("div");t.className="scale-header";const s=document.createElement("span");s.className="scale-label",s.textContent="Scale",t.appendChild(s);const n=document.createElement("div");n.className="scale-root-wrap",this._rootDropdown=new ce(n,{placeholder:"Root"}),this._rootDropdown.setItems(mo),this._rootDropdown.value="0",this._rootDropdown.onChange=l=>{this._rootPitchClass=parseInt(l,10),this._emitChange()},t.appendChild(n);const o=document.createElement("div");o.className="scale-inst-wrap",this._instDropdown=new ce(o,{placeholder:"All instruments"}),this._instDropdown.setItems([{value:"",label:"All instruments"},...fo.map(l=>({value:l,label:l}))]),this._instDropdown.value="",this._instDropdown.onChange=l=>{this._instrumentFilter=l,this._rebuildScaleDropdown()},t.appendChild(o),e.appendChild(t);const a=document.createElement("div");a.className="scale-row";const r=document.createElement("div");r.className="scale-type-wrap",this._scaleDropdown=new ce(r,{placeholder:"Off"}),a.appendChild(r),this._diffBadge=document.createElement("span"),this._diffBadge.className="scale-difficulty",a.appendChild(this._diffBadge),this._scaleDropdown.onChange=l=>{this._scaleKey=l,this._updateDiffBadge(),this._emitChange()},e.appendChild(a),this.container.appendChild(e),this._rebuildScaleDropdown()}_rebuildScaleDropdown(){const e=this._scaleKey,t=[{value:"",label:"Off"}];for(const[s,n]of Object.entries(ks)){if(this._instrumentFilter&&!n.instruments.includes(this._instrumentFilter))continue;const o=bo[n.difficulty]||"";t.push({value:s,label:`${n.label}  ${o}`})}this._scaleDropdown.setItems(t),t.some(s=>s.value===e)?(this._scaleDropdown.value=e,this._scaleKey=e):(this._scaleDropdown.value="",this._scaleKey=""),this._updateDiffBadge(),this._emitChange()}_updateDiffBadge(){const e=ks[this._scaleKey];if(!e){this._diffBadge.textContent="",this._diffBadge.className="scale-difficulty";return}const t=Ao(e.difficulty);this._diffBadge.textContent=t,this._diffBadge.className="scale-difficulty",this._diffBadge.classList.add(`diff-${e.difficulty}`)}_emitChange(){var t,s;if(!this._scaleKey){(t=this.onScaleChange)==null||t.call(this,null);return}const e=fi(this._rootPitchClass,this._scaleKey);(s=this.onScaleChange)==null||s.call(this,e)}}class Eo{constructor(e){this.container=e,this.onStart=null,this.onTargetChange=null,this.onHit=null,this.onComplete=null,this.onStop=null,this._octaves=1,this._direction="asc",this._tolerance=20,this._state="idle",this._sequence=[],this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=0,this._build()}get active(){return this._state==="playing"}get octaves(){return this._octaves}get direction(){return this._direction}get tolerance(){return this._tolerance}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="trainer-panel";const t=document.createElement("div");t.className="trainer-header";const s=document.createElement("span");s.className="trainer-label",s.textContent="Scale Trainer",t.appendChild(s),e.appendChild(t);const n=document.createElement("div");n.className="trainer-config";const o=document.createElement("div");o.className="trainer-config-item";const a=document.createElement("span");a.className="trainer-config-label",a.textContent="Octaves",o.appendChild(a);const r=document.createElement("div");r.className="trainer-config-wrap trainer-config-wrap--small",this._octavesDropdown=new ce(r,{placeholder:"1"}),this._octavesDropdown.setItems([{value:"1",label:"1"},{value:"2",label:"2"},{value:"3",label:"3"}]),this._octavesDropdown.value="1",this._octavesDropdown.onChange=g=>{this._octaves=parseInt(g,10)},o.appendChild(r),n.appendChild(o);const l=document.createElement("div");l.className="trainer-config-item";const h=document.createElement("span");h.className="trainer-config-label",h.textContent="Direction",l.appendChild(h);const d=document.createElement("div");d.className="trainer-config-wrap",this._directionDropdown=new ce(d,{placeholder:"Ascending"}),this._directionDropdown.setItems([{value:"asc",label:"Ascending"},{value:"desc",label:"Descending"},{value:"both",label:"Both"}]),this._directionDropdown.value="asc",this._directionDropdown.onChange=g=>{this._direction=g},l.appendChild(d),n.appendChild(l);const c=document.createElement("div");c.className="trainer-config-item";const u=document.createElement("span");u.className="trainer-config-label",u.textContent="Tolerance",c.appendChild(u);const p=document.createElement("div");p.className="trainer-config-wrap",this._toleranceDropdown=new ce(p,{placeholder:"20 cents"}),this._toleranceDropdown.setItems([{value:"10",label:"10 cents"},{value:"20",label:"20 cents"},{value:"30",label:"30 cents"},{value:"50",label:"50 cents"}]),this._toleranceDropdown.value="20",this._toleranceDropdown.onChange=g=>{this._tolerance=parseInt(g,10)},c.appendChild(p),n.appendChild(c),e.appendChild(n);const f=document.createElement("div");f.className="trainer-btn-row",this._startBtn=document.createElement("button"),this._startBtn.className="trainer-start-btn",this._startBtn.textContent="Start Practice",this._startBtn.addEventListener("click",()=>this._handleStart()),f.appendChild(this._startBtn),this._stopBtn=document.createElement("button"),this._stopBtn.className="trainer-stop-btn trainer-hidden",this._stopBtn.textContent="Stop",this._stopBtn.addEventListener("click",()=>this._handleStop()),f.appendChild(this._stopBtn),e.appendChild(f),this._progressRow=document.createElement("div"),this._progressRow.className="trainer-progress trainer-hidden";const m=document.createElement("div");m.className="trainer-progress-bar",this._progressFill=document.createElement("div"),this._progressFill.className="trainer-progress-fill",m.appendChild(this._progressFill),this._progressRow.appendChild(m),this._progressText=document.createElement("span"),this._progressText.className="trainer-progress-text",this._progressRow.appendChild(this._progressText),e.appendChild(this._progressRow),this._targetDisplay=document.createElement("div"),this._targetDisplay.className="trainer-target-display trainer-hidden",this._targetNote=document.createElement("div"),this._targetNote.className="trainer-target-note",this._targetDisplay.appendChild(this._targetNote),this._targetInstruction=document.createElement("div"),this._targetInstruction.className="trainer-target-instruction",this._targetInstruction.textContent="Play this note",this._targetDisplay.appendChild(this._targetInstruction),e.appendChild(this._targetDisplay),this._statsRow=document.createElement("div"),this._statsRow.className="trainer-stats trainer-hidden",this._hitsStat=this._createStat("0","Hits","hits"),this._missesStat=this._createStat("0","Misses","misses"),this._accuracyStat=this._createStat("-","Accuracy",""),this._centsStat=this._createStat("-","Avg Cents",""),this._statsRow.appendChild(this._hitsStat.el),this._statsRow.appendChild(this._missesStat.el),this._statsRow.appendChild(this._accuracyStat.el),this._statsRow.appendChild(this._centsStat.el),e.appendChild(this._statsRow),this._summaryEl=document.createElement("div"),this._summaryEl.className="trainer-summary trainer-hidden",e.appendChild(this._summaryEl),this.container.appendChild(e)}_createStat(e,t,s){const n=document.createElement("div");n.className="trainer-stat";const o=document.createElement("div");o.className="trainer-stat-value"+(s?` ${s}`:""),o.textContent=e,n.appendChild(o);const a=document.createElement("div");return a.className="trainer-stat-label",a.textContent=t,n.appendChild(a),{el:n,valEl:o}}_handleStart(){var e;this._state==="complete"&&this._summaryEl.classList.add("trainer-hidden"),(e=this.onStart)==null||e.call(this)}_handleStop(){var e;this._state="idle",this._updateUI(),(e=this.onStop)==null||e.call(this)}beginSession(e){!e||e.length===0||(this._sequence=e,this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=performance.now(),this._state="playing",this._updateUI(),this._emitTarget())}update(e){var o;if(this._state!=="playing")return;const t=this._sequence[this._currentIndex];if(!t)return;if(!e||e<20){this._consecutiveHits=0;return}const s=rs(e),n=ui(e);s===t.midi&&Math.abs(n)<=this._tolerance?(this._consecutiveHits++,this._consecutiveHits>=3&&(this._hits++,this._centsSum+=Math.abs(n),this._centsCount++,(o=this.onHit)==null||o.call(this,t),this._advance())):(this._consecutiveHits=0,s!==t.midi&&e>20&&(s===this._lastWrongMidi?(this._wrongNoteFrames++,this._wrongNoteFrames>=5&&(this._misses++,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._updateStats())):(this._lastWrongMidi=s,this._wrongNoteFrames=1)))}_advance(){var e,t;this._currentIndex++,this._consecutiveHits=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._currentIndex>=this._sequence.length?(this._state="complete",this._updateUI(),this._showSummary(),(e=this.onComplete)==null||e.call(this,{hits:this._hits,misses:this._misses,accuracy:this._getAccuracy(),avgCents:this._getAvgCents(),elapsed:performance.now()-this._startTime}),(t=this.onStop)==null||t.call(this)):(this._updateStats(),this._updateProgress(),this._emitTarget())}_emitTarget(){var t;if(this._currentIndex>=this._sequence.length)return;const e=this._sequence[this._currentIndex];if(e){this._targetNote.textContent="",this._targetNote.appendChild(document.createTextNode(e.noteName));const s=document.createElement("span");s.className="octave",s.textContent=e.octave,this._targetNote.appendChild(s),(t=this.onTargetChange)==null||t.call(this,e)}}_getAccuracy(){const e=this._hits+this._misses;return e===0?0:Math.round(this._hits/e*100)}_getAvgCents(){return this._centsCount===0?0:(this._centsSum/this._centsCount).toFixed(1)}_updateStats(){this._hitsStat.valEl.textContent=this._hits,this._missesStat.valEl.textContent=this._misses;const e=this._hits+this._misses;this._accuracyStat.valEl.textContent=e>0?`${this._getAccuracy()}%`:"-",this._centsStat.valEl.textContent=this._centsCount>0?`${this._getAvgCents()}c`:"-"}_updateProgress(){const e=this._sequence.length,t=this._currentIndex,s=e>0?t/e*100:0;this._progressFill.style.width=`${s}%`,this._progressText.textContent=`${t} / ${e}`}_updateUI(){const e=this._state==="idle",t=this._state==="playing",s=this._state==="complete";this._startBtn.textContent=s?"Restart":"Start Practice",this._startBtn.classList.toggle("trainer-hidden",t),this._stopBtn.classList.toggle("trainer-hidden",!t),this._progressRow.classList.toggle("trainer-hidden",e),t&&this._updateProgress(),s&&(this._progressFill.style.width="100%",this._progressText.textContent=`${this._sequence.length} / ${this._sequence.length}`),this._targetDisplay.classList.toggle("trainer-hidden",!t),this._statsRow.classList.toggle("trainer-hidden",e),(t||s)&&this._updateStats(),s||this._summaryEl.classList.add("trainer-hidden")}_showSummary(){const e=performance.now()-this._startTime,t=Math.round(e/1e3),s=Math.floor(t/60),n=t%60,o=s>0?`${s}m ${n}s`:`${n}s`;this._summaryEl.replaceChildren(),this._summaryEl.classList.remove("trainer-hidden");const a=document.createElement("div");a.className="trainer-summary-title",a.textContent="Practice Complete!",this._summaryEl.appendChild(a);const r=document.createElement("div");r.className="trainer-summary-stats";const l=[{value:`${this._getAccuracy()}%`,label:"Accuracy"},{value:`${this._getAvgCents()}c`,label:"Avg Deviation"},{value:`${this._hits}`,label:"Hits"},{value:`${this._misses}`,label:"Misses"},{value:o,label:"Time"}];for(const h of l){const d=document.createElement("div");d.className="trainer-summary-stat";const c=document.createElement("div");c.className="trainer-summary-stat-value",c.textContent=h.value,d.appendChild(c);const u=document.createElement("div");u.className="trainer-summary-stat-label",u.textContent=h.label,d.appendChild(u),r.appendChild(d)}this._summaryEl.appendChild(r)}}function Bo(i,e,t,s={}){const{octaves:n=1,direction:o="asc"}=s,a=Te[i];if(!a)return[];const r=fi(e,t);if(!r)return[];const{pitchClasses:l}=r,h=[];for(let g=0;g<a.strings.length;g++){const v=a.strings[g];for(let k=0;k<=12;k++){const F=v.frequency*Math.pow(2,k/12),w=rs(F),A=w%12;if(l.has(A)){const{name:D,octave:G}=Yt(w);h.push({midi:w,freq:Se(w),noteName:D,octave:G,pitchClass:A,stringIndex:g,positionIndex:k})}}}if(h.length===0)return[];h.sort((g,v)=>g.midi-v.midi);const d=[];let c=-1;for(const g of h)g.midi!==c&&(d.push(g),c=g.midi);const u=d.filter(g=>g.pitchClass===e);if(u.length===0)return d;const p=u[0].midi,f=p+n*12,m=d.filter(g=>g.midi>=p&&g.midi<=f);if(m.length===0)return[];if(o==="desc")return m.slice().reverse();if(o==="both"){const g=m.slice(),v=m.slice().reverse().slice(1);return g.concat(v)}return m.slice()}const Bn=[{value:"2/4",label:"2/4",beats:2},{value:"3/4",label:"3/4",beats:3},{value:"4/4",label:"4/4",beats:4},{value:"5/4",label:"5/4",beats:5},{value:"6/8",label:"6/8",beats:6},{value:"7/8",label:"7/8",beats:7},{value:"9/8",label:"9/8",beats:9},{value:"12/8",label:"12/8",beats:12}];class yo{constructor(e){this.container=e,this.onStart=null,this.onStop=null,this.onBpmChange=null,this.onTimeSigChange=null,this.onVolumeChange=null,this._bpm=120,this._beats=4,this._playing=!1,this._beatDots=[],this._build()}get bpm(){return this._bpm}get beats(){return this._beats}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="metronome-panel";const t=document.createElement("div");t.className="metronome-header";const s=document.createElement("span");s.className="metronome-label",s.textContent="Metronome",t.appendChild(s),this._playBtn=document.createElement("button"),this._playBtn.className="metronome-play-btn",this._playBtn.textContent="▶",this._playBtn.title="Start / Stop",this._playBtn.addEventListener("click",()=>{var u,p;this._playing?(this._playing=!1,this._playBtn.textContent="▶",this._playBtn.classList.remove("active"),this._clearBeatDots(),(u=this.onStop)==null||u.call(this)):(this._playing=!0,this._playBtn.textContent="■",this._playBtn.classList.add("active"),(p=this.onStart)==null||p.call(this))}),t.appendChild(this._playBtn),e.appendChild(t);const n=document.createElement("div");n.className="metronome-controls";const o=document.createElement("div");o.className="metronome-bpm-group";const a=document.createElement("button");a.className="metronome-bpm-btn",a.textContent="−",a.addEventListener("click",()=>this._setBpm(this._bpm-1)),o.appendChild(a),this._bpmSlider=document.createElement("input"),this._bpmSlider.type="range",this._bpmSlider.className="metronome-bpm-slider",this._bpmSlider.min="40",this._bpmSlider.max="220",this._bpmSlider.value=String(this._bpm),this._bpmSlider.addEventListener("input",()=>{this._setBpm(parseInt(this._bpmSlider.value,10))}),o.appendChild(this._bpmSlider),this._bpmDisplay=document.createElement("input"),this._bpmDisplay.type="text",this._bpmDisplay.className="metronome-bpm-display",this._bpmDisplay.value=String(this._bpm),this._bpmDisplay.addEventListener("change",()=>{const u=parseInt(this._bpmDisplay.value,10);isNaN(u)?this._bpmDisplay.value=String(this._bpm):this._setBpm(u)}),this._bpmDisplay.addEventListener("keydown",u=>{u.key==="Enter"&&this._bpmDisplay.blur()}),o.appendChild(this._bpmDisplay);const r=document.createElement("span");r.className="metronome-bpm-unit",r.textContent="BPM",o.appendChild(r);const l=document.createElement("button");l.className="metronome-bpm-btn",l.textContent="+",l.addEventListener("click",()=>this._setBpm(this._bpm+1)),o.appendChild(l),n.appendChild(o);const h=document.createElement("div");h.className="metronome-timesig-wrap",this._timeSigDropdown=new ce(h,{placeholder:"4/4"}),this._timeSigDropdown.setItems(Bn.map(u=>({value:u.value,label:u.label}))),this._timeSigDropdown.value="4/4",this._timeSigDropdown.onChange=u=>{var f;const p=Bn.find(m=>m.value===u);p&&(this._beats=p.beats,this._buildBeatDots(),(f=this.onTimeSigChange)==null||f.call(this,p.beats))},n.appendChild(h);const d=document.createElement("div");d.className="metronome-vol-group";const c=document.createElement("span");c.className="metronome-vol-icon",c.textContent="🔊",d.appendChild(c),this._volSlider=document.createElement("input"),this._volSlider.type="range",this._volSlider.className="metronome-vol-slider",this._volSlider.min="0",this._volSlider.max="1",this._volSlider.step="0.01",this._volSlider.value="0.5",this._volSlider.addEventListener("input",()=>{var u;(u=this.onVolumeChange)==null||u.call(this,parseFloat(this._volSlider.value))}),d.appendChild(this._volSlider),n.appendChild(d),e.appendChild(n),this._beatContainer=document.createElement("div"),this._beatContainer.className="metronome-beats",e.appendChild(this._beatContainer),this.container.appendChild(e),this._buildBeatDots()}_setBpm(e){var t;this._bpm=Math.max(40,Math.min(220,e)),this._bpmSlider.value=String(this._bpm),this._bpmDisplay.value=String(this._bpm),(t=this.onBpmChange)==null||t.call(this,this._bpm)}_buildBeatDots(){this._beatContainer.replaceChildren(),this._beatDots=[];for(let e=0;e<this._beats;e++){const t=document.createElement("span");t.className="metronome-beat-dot",e===0&&t.classList.add("accent"),this._beatContainer.appendChild(t),this._beatDots.push(t)}}_clearBeatDots(){for(const e of this._beatDots)e.classList.remove("lit")}flashBeat(e){this._clearBeatDots(),e>=0&&e<this._beatDots.length&&this._beatDots[e].classList.add("lit")}}const Go=[{id:"twinkle",genre:"Beginner",abc:`X:1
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
"D"A2A E2G|F A F D3|"G"B3 "A"E2G|"D"F3 D3|]`}],vo=[{id:"greensleeves",genre:"Folk",abc:`X:1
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
"D"D3 E F2 A2|"G"B2 d2 "D"A4|F2 D2 "A"E2 E2|"D"D6|]`}],Co=[{id:"soldiers-joy",genre:"Old-Time",abc:`X:1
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
"D"d4 d4|"A"c4 c4|"G"B2 B2 "A"A2 G2|"D"F2 E2 D2|]`}],wo=[{id:"ode-to-joy",genre:"Classical",abc:`X:1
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
"Gm"E3 E G2 F2|E4 D4|"A"^C2 D2 E2 F2|"D"D8|]`}],Fo=[{id:"jingle-bells",genre:"Holiday",abc:`X:1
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
"D"F6 F3 A3|A2 G2 B2 G6|F3 A3 "A"E3 F2 E|"D"D12|]`}],_o=[{id:"riff-power-e",genre:"Rock & Metal",abc:`X:1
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
"C7"z2 C2 E2 G2|B4 G4|"C7"z2 G2 F2 G2|"F"A8|]`}],ko=[{id:"tech-open-strings",genre:"Technique",abc:`X:1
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
AAAA BBBB cccc dddd|eeee dddd cccc BBBB|AcBd ceBd cAeA a4|]`}],xo=[...Go,...vo,...Co,...wo,...Fo,..._o,...ko].map(i=>({...i,source:"builtin"})),Mo=["Beginner","Folk","World","Celtic","Old-Time","Bluegrass","Classical","Rock & Metal","Blues & Jazz","Hymns","Holiday","Technique"],mi={C:0,D:2,E:4,F:5,G:7,A:9,B:11},yn=["F","C","G","D","A","E","B"],Gn=["B","E","A","D","G","C","F"],So={C:0,G:1,D:2,A:3,E:4,B:5,"F#":6,"C#":7,F:-1,Bb:-2,Eb:-3,Ab:-4,Db:-5,Gb:-6,Cb:-7,"G#":8,"D#":9,"A#":10,"E#":11,"B#":12,Fb:-8},vn={maj:0,ion:0,mix:-1,dor:-2,min:-3,aeo:-3,m:-3,phr:-4,loc:-5,lyd:1};function xs(i){const e=(i||"").trim(),t={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(/^(HP|Hp)\b/.test(e))return t.tonic="A",t.mode="mix",t.tonicPc=9,t.accidentals={F:1,C:1},t.label="A Mix",t;if(/^none\b/i.test(e)||e==="")return t;const s=e.match(/^([A-Ga-g])([#b]?)\s*([A-Za-z]*)\s*(.*)$/);if(!s)return t;const n=s[1].toUpperCase()+s[2],o=s[3].toLowerCase();let a="maj";if(o==="m")a="min";else if(o.length>=3){const m=o.slice(0,3);m in vn&&(a=m==="aeo"?"min":m==="ion"?"maj":m)}const l=(So[n]??0)+vn[a],h={};if(l>0){for(let m=0;m<Math.min(l,7);m++)h[yn[m]]=1;for(let m=7;m<l;m++)h[yn[m-7]]=2}else if(l<0){for(let m=0;m<Math.min(-l,7);m++)h[Gn[m]]=-1;for(let m=7;m<-l;m++)h[Gn[m-7]]=-2}const d=s[4]||"",c=/(\^\^|\^|__|_|=)([A-Ga-g])/g;let u;for(;u=c.exec(d);){const m={"^^":2,"^":1,__:-2,_:-1,"=":0}[u[1]];h[u[2].toUpperCase()]=m}const p=(mi[n[0]]+(n[1]==="#"?1:n[1]==="b"?-1:0)+12)%12,f={maj:"",min:"m",mix:" Mix",dor:" Dor",phr:" Phr",lyd:" Lyd",loc:" Loc"}[a];return t.tonic=n,t.mode=a,t.accidentals=h,t.tonicPc=p,t.label=n+f,t}function gi(i){const e=(i||"").trim();if(e==="C")return{num:4,den:4,text:"4/4"};if(e==="C|")return{num:2,den:2,text:"2/2"};const t=e.match(/^(\d+)(?:\+\d+)*\s*\/\s*(\d+)/);if(t){const n=e.split("/")[0].split("+").map(Number).reduce((o,a)=>o+a,0);return{num:n,den:Number(t[2]),text:`${n}/${t[2]}`}}return null}function Ys(i){const e=(i||"").trim().match(/^(\d+)\s*\/\s*(\d+)/);if(e)return Number(e[1])/Number(e[2]);const t=parseFloat(i);return isFinite(t)?t:null}function Lo(i){const e=(i||"").replace(/"[^"]*"/g,"").trim(),t=e.match(/((?:\d+\/\d+\s*)+)=\s*(\d+)/);if(t){const n=t[1].trim().split(/\s+/).reduce((o,a)=>o+(Ys(a)||0),0);return Number(t[2])*n*4}const s=e.match(/^(\d+)/);return s?Number(s[1]):null}const To={reel:150,jig:165,"slip jig":165,hornpipe:130,polka:140,waltz:120,march:110,strathspey:100,slide:180,mazurka:120,barndance:130,"three-two":120,air:80,hymn:90};function $o(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t=[];let s=null;for(const n of e)/^X:/.test(n)?(s&&t.push(s.join(`
`)),s=[n]):s?s.push(n):/^[TKM]:/.test(n)&&(s=["X:1",n]);return s&&t.push(s.join(`
`)),t}function Ms(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t={title:"",titles:[],composer:"",origin:"",rhythm:""};let s={num:4,den:4,text:"4/4"},n=!1,o=null,a=null,r=xs("C"),l=!1;const h=[];for(const p of e){const f=p.replace(/(^|[^\\])%.*$/,"$1");if(l)h.push(f);else{const m=f.match(/^([A-Za-z]):\s?(.*)$/);if(!m){if(f.trim()==="")continue;l=!0,h.push(f);continue}const[,g,v]=m;switch(g){case"T":t.titles.push(v.trim());break;case"C":t.composer=t.composer||v.trim();break;case"O":t.origin=t.origin||v.trim();break;case"R":t.rhythm=v.trim().toLowerCase();break;case"M":{const k=gi(v);k&&(s=k,n=!0);break}case"L":o=Ys(v);break;case"Q":a=Lo(v);break;case"K":r=xs(v),l=!0;break}}}if(t.title=t.titles[0]||"Untitled",!o){const p=s.num/s.den;o=n&&p<.75?1/16:1/8}a||(a=To[t.rhythm]||120);const d={meter:s,unitLen:o,tempo:a,key:r},{bars:c}=No(h,d),u=zo(c);return Oo(t,d,u)}function No(i,e){let{unitLen:t,key:s}=e,n=e.meter;const o=[];let a=g(),r={},l=null,h=null,d="",c=null,u=!1,p=0,f=1,m=1;function g(){return{events:[],startRepeat:!1,endRepeat:!1,ending:null,part:"",doubleBar:!1,meter:null}}function v(A={}){(a.events.length>0||A.force)&&(a.ending=l,a.part=d,a.meter=n,o.push(a)),a=g(),r={}}function k(){for(let A=a.events.length-1;A>=0;A--)if(a.events[A].type!=="marker")return a.events[A];for(let A=o.length-1;A>=0;A--){const D=o[A].events;for(let G=D.length-1;G>=0;G--)if(D[G].type!=="marker")return D[G]}return null}function F(A,D){switch(A){case"K":s=xs(D);break;case"L":{const G=Ys(D);G&&(t=G);break}case"M":{const G=gi(D);G&&(n=G);break}case"P":d=D.trim();break}}for(const A of i){let D=A;const G=D.match(/^([A-Za-z]):\s?(.*)$/);if(G){const[,x,_]=G;if(x==="V"){const M=_.trim().split(/\s+/)[0];c===null&&(c=M),u=M!==c}else x==="w"||x==="W"||u||F(x,_);continue}if(u)continue;D=D.replace(/\\\s*$/,"");let B=0;const T=D.length;for(;B<T;){const x=D[B];if(x===" "||x==="	"||x==="y"||x==="`"){B++;continue}if(x==="["&&/[A-Za-z]/.test(D[B+1]||"")&&D[B+2]===":"){const y=D.indexOf("]",B);if(y>B){const $=D[B+1],N=D.slice(B+3,y);if($==="V"){const j=N.trim().split(/\s+/)[0];c===null&&(c=j),u=j!==c}else F($,N);if(B=y+1,u)break;continue}}if(x==='"'){const y=D.indexOf('"',B+1),$=y>B?D.slice(B+1,y):"";/^[A-G]/.test($)&&(h=$.split(/[\s(/]/)[0]),B=y>B?y+1:T;continue}if(x==="!"||x==="+"){const y=D.indexOf(x,B+1);B=y>B?y+1:B+1;continue}if(x==="{"){const y=D.indexOf("}",B);B=y>B?y+1:T;continue}if(".~HLMOPSTuvJR".includes(x)){B++;continue}if(x===")"){B++;continue}if(x==="("){const y=D.slice(B).match(/^\((\d)(?::(\d)?)?(?::(\d)?)?/);if(y){const $=Number(y[1]);let N=y[2]?Number(y[2]):null;const j=y[3]?Number(y[3]):$;if(!N){const te=n.num%3===0&&n.num>3;N={2:3,3:2,4:3,6:2,8:3}[$]??(te?3:2)}f=N/$,p=j,B+=y[0].length;continue}B++;continue}if(x==="|"||x===":"||x==="["&&(D[B+1]==="|"||/\d/.test(D[B+1]||""))){const y=D.slice(B).match(/^(:*)(\|\]|\[\||\|\||\||\[(?=\d))?(:*)(\[?\d+(?:[-,]\d+)*)?/);if(y&&y[0].length>0){const $=y[1],N=y[2]||"";let j=y[3],te=y[4]||"";const J=$.length>0;!N&&$.length>=2&&(j=":");const oe=j.length>0,pe=N==="||"||N==="|]"||N==="[|";if(N||J||oe){if(a.events.length===0){const ae=o[o.length-1];ae&&(J&&(ae.endRepeat=!0),pe&&(ae.doubleBar=!0))}else J&&(a.endRepeat=!0),pe&&(a.doubleBar=!0),v();(J||pe)&&(l=null)}if(oe&&(a.startRepeat=!0,l=null),te){te=te.replace("[","");const ae=[];for(const Be of te.split(",")){const[X,W]=Be.split("-").map(Number);if(W)for(let fe=X;fe<=W;fe++)ae.push(fe);else ae.push(X)}l=ae}B+=y[0].length;continue}B++;continue}if(x===">"||x==="<"){let y=0;const $=x;for(;D[B]===$;)y++,B++;const N=1-Math.pow(.5,y),j=k();j&&($===">"?(j.dur*=1+N,m=1-N):(j.dur*=1-N,m=1+N));continue}if(x==="-"){const y=k();y&&y.type==="note"&&(y.tie=!0),B++;continue}if(x==="["){const y=D.indexOf("]",B);if(y>B){const $=D.slice(B+1,y);let N=null,j=null;const te=/(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/g;let J;for(;J=te.exec($);){const ae=Cn(J[1],J[2],J[3],s,r);j===null&&(j=Kt(J[4])),(N===null||ae>N)&&(N=ae)}B=y+1;const oe=D.slice(B).match(/^(\d*\/*\d*)/);let pe=j??1;oe&&oe[1]&&(pe=Kt(oe[1]),B+=oe[1].length),N!==null&&w({type:"note",midi:N},pe);continue}B++;continue}const _=D.slice(B).match(/^(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/);if(_){const y=Cn(_[1],_[2],_[3],s,r);w({type:"note",midi:y},Kt(_[4])),B+=_[0].length;continue}const M=D.slice(B).match(/^([zx])(\d*\/*\d*)/);if(M){w({type:"rest"},Kt(M[2])),B+=M[0].length;continue}const S=D.slice(B).match(/^Z(\d*)/);if(S){const y=S[1]?Number(S[1]):1,$=n.num*(4/n.den);for(let N=0;N<y;N++)a.events.push({type:"rest",dur:$}),N<y-1&&v();B+=S[0].length;continue}B++}}v();function w(A,D){let G=D*t*4;p>0&&(G*=f,p--),m!==1&&(G*=m,m=1),A.dur=G,h&&(A.chord=h,h=null),a.events.push(A)}return{bars:o}}function Kt(i){if(!i)return 1;const e=i.match(/^(\d*)(\/*)(\d*)$/);if(!e)return 1;const t=e[1]?Number(e[1]):1;let s=1;return e[2].length>0&&(s=e[3]?Number(e[3]):Math.pow(2,e[2].length),e[3]&&e[2].length>1&&(s=Number(e[3])*Math.pow(2,e[2].length-1))),t/s}function Cn(i,e,t,s,n){const o=e.toUpperCase();let a=e===o?4:5;for(const h of t||"")h==="'"?a++:h===","&&a--;const r=o+a;let l;return i?(l={"^^":2,"^":1,__:-2,_:-1,"=":0}[i],n[r]=l):r in n?l=n[r]:l=s.accidentals[o]||0,(a+1)*12+mi[o]+l}function zo(i){const e=[];let t=0,s=1,n=-1,o=0,a=0,r=0;for(;a<i.length&&o++<1e4;){const d=i[a];if(d.startRepeat&&n!==a&&(t=a,s=1),n=-1,d.ending&&!d.ending.includes(s)){a++;continue}if(e.push({...d,pass:s,blockStart:t}),d.endRepeat){if(s<2){s++,a=t,n=t;continue}s=1,t=a+1}else d.doubleBar&&(t=a+1,s=1);a++}const l="ABCDEFGHIJKLMNOPQRSTUVWXYZ",h=new Map;for(const d of e){const c=d.part||d.blockStart;h.has(c)||h.set(c,d.part||l[r++%26]);const u=h.get(c),p=`${c}|${d.pass}`;d.section=d.pass>1?`${u} (repeat)`:u,d.sectionKey=p}return e}function Oo(i,e,t){const s=[],n=[],o=[];let a=0;for(const l of t){const h=a;for(const c of l.events){if(c.chord&&n.push({start:a,symbol:c.chord}),c.type==="note"){const u=s[s.length-1];u&&u.tie&&u.midi===c.midi&&Math.abs(u.start+u.dur-a)<1e-6?(u.dur+=c.dur,u.tie=!!c.tie):s.push({midi:c.midi,start:a,dur:c.dur,tie:!!c.tie,bar:o.length})}a+=c.dur}const d=l.meter||e.meter;o.push({start:h,dur:a-h,section:l.section,sectionKey:l.sectionKey,meter:d})}for(const l of s)delete l.tie;const r=[];for(let l=0;l<o.length;l++){const h=o[l],d=r[r.length-1];d&&d.key===h.sectionKey?(d.end=h.start+h.dur,d.barEnd=l+1):r.push({key:h.sectionKey,name:h.section,start:h.start,end:h.start+h.dur,barStart:l,barEnd:l+1})}return{title:i.title,composer:i.composer,origin:i.origin,rhythm:i.rhythm,meter:e.meter,key:e.key,tempo:e.tempo,notes:s,bars:o,sections:r,chords:n,totalBeats:a}}const be=5,Io=[.3,.45,.6,.75,.88,1],Ro=17,Po=12,Ko={1:1,2:1,3:2,4:2,5:3,6:3,7:4,8:4},Ht=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];function Ho(i){const e=["th","st","nd","rd"],t=i%100;return i+(e[(t-20)%10]||e[t]||e[0])}function jo(i){return Te[i].strings.map(t=>rs(t.frequency))}function Xo(i,e){if(i.length===0)return 0;const t=Math.min(...i.map(l=>l.midi)),s=Math.max(...i.map(l=>l.midi)),n=e[0],o=e[e.length-1]+12;let a=0,r=1/0;for(let l=-36;l<=36;l+=12){const h=t+l,d=s+l;let c=0;h<n&&(c+=(n-h)*10),d>o&&(c+=d-o),c+=Math.abs(l)*.01,c<r&&(r=c,a=l)}return a}function qo(i,e){var r;const t=e.length,s=i.map(l=>{const h=[];for(let d=0;d<t;d++){const c=l.midi-e[d],u=d===t-1?Ro:Po;if(c>=0&&c<=u){let p=c<=6?0:c===7?1:4+c;p+=c*.01,h.push({s:d,off:c,cost:p})}}if(h.length===0){const d=l.midi<e[0]?0:t-1;h.push({s:d,off:Math.max(0,l.midi-e[d]),cost:50})}return h}),n=s.map(l=>l.map(()=>({cost:1/0,prev:-1})));(r=s[0])==null||r.forEach((l,h)=>{n[0][h].cost=l.cost});for(let l=1;l<s.length;l++)for(let h=0;h<s[l].length;h++){const d=s[l][h];for(let c=0;c<s[l-1].length;c++){const u=s[l-1][c];let p=Math.abs(d.s-u.s)*.25;u.off>7&&d.off>7?p+=Math.abs(d.off-u.off)*.1:u.off>7!=d.off>7&&d.off!==0&&(p+=.5);const f=n[l-1][c].cost+d.cost+p;f<n[l][h].cost&&(n[l][h]={cost:f,prev:c})}}const o=n.length-1;if(o<0)return;let a=n[o].reduce((l,h,d,c)=>h.cost<c[l].cost?d:l,0);for(let l=o;l>=0;l--){const h=s[l][a];i[l].string=h.s,i[l].offset=h.off,a=n[l][a].prev}}function Qo(i){let e=0;for(let t=0;t<i.length;t++){const s=i[t],n=s.offset;if(n===0){s.finger=0,s.base=e,s.position=Ht[Math.min(e,Ht.length-1)];continue}const o=n-e;if(o<1||o>8){let a=Math.max(0,n-7),r=-1;for(let l=Math.max(0,n-8);l<=n-1;l++){let h=0;for(let d=t;d<Math.min(i.length,t+8);d++){const c=i[d].offset;if(c===0)continue;const u=c-l;if(u>=1&&u<=8)h++;else break}h+=[0,2,4,5,7,9,10,12].includes(l)?.3:0,h-=l*.01,h>r&&(r=h,a=l)}e=a}s.base=e,s.finger=Ko[n-e]??4,s.position=Ht[Math.min(e,Ht.length-1)]}}function Wo(i){return i.num%3===0&&i.num>3?4/i.den*3:4/i.den}function Vo(i,e){return Math.abs(i-e)<.001}function hs(i,e){const t=i/e;return Math.abs(t-Math.round(t))<.001}function Uo(i){const e=[];for(const t of i.sections){const s=t.barEnd-t.barStart,n=s>8?Math.ceil(s/4):s>4?2:1,o=Math.ceil(s/n);for(let a=0;a<n;a++){const r=t.barStart+a*o,l=Math.min(t.barEnd,r+o);if(r>=l)continue;const h=i.bars[r],d=i.bars[l-1];e.push({name:n>1?`${t.name} · ${a+1}`:t.name,section:t.name,start:h.start,end:d.start+d.dur,barStart:r,barEnd:l})}}return e.length===0&&e.push({name:"A",section:"A",start:0,end:i.totalBeats,barStart:0,barEnd:i.bars.length}),e}function Jo(i,e,t){for(let s=0;s<e.length;s++){const n=e[s],o=[];if(i.forEach((r,l)=>{r.phrase===s&&o.push(l)}),o.length===0)continue;const a=o.map((r,l)=>{const h=i[r],d=t.bars[h.bar]||{start:0,meter:t.meter},c=d.meter||t.meter,u=Wo(c),p=h.start-d.start;let f=0;return Vo(p,0)?f=4:hs(p,u*2)?f=3:hs(p,u)?f=2:hs(p,u/2)&&(f=1),h.dur>=u-.001&&(f+=1.5),l===0&&(f+=10),f-=l*1e-4,{i:r,w:f}});a.sort((r,l)=>l.w-r.w),a.forEach((r,l)=>{let h=be;for(let d=0;d<=be;d++)if(l<Math.ceil(o.length*Io[d])){h=d;break}i[r.i].minLevel=h}),n.noteCount=o.length}}function Yo(i){const e=i.notes;if(e.length===0)return{score:1,label:"Beginner"};const t=i.totalBeats*60/i.tempo,s=e.length/Math.max(1,t),n=Math.max(...e.map(p=>p.position||1)),o=Math.max(...e.map(p=>p.midi))-Math.min(...e.map(p=>p.midi));new Set([0,2,4,5,7,9,11].map(p=>(p+i.key.tonicPc)%12));const a=new Set,r={C:0,D:2,E:4,F:5,G:7,A:9,B:11};for(const[p,f]of Object.entries(r))a.add((f+(i.key.accidentals[p]||0)+12)%12);const l=e.filter(p=>!a.has(p.midi%12)).length/e.length,h=e.reduce((p,f,m)=>p+(m>0&&f.offset!==0&&e[m-1].offset!==0&&f.base!==e[m-1].base?1:0),0),d=Math.min(...e.map(p=>p.dur))*60/i.tempo;let c=1+Math.min(4,s*.75)+(n-1)*.7+l*5+Math.min(1.5,h/Math.max(1,e.length)*15)+(o>19?.8:o>12?.4:0)+(d<.15?1:d<.25?.5:0)+(Object.keys(i.key.accidentals).length>=4?.5:0);c=Math.max(1,Math.min(10,c));const u=c<=2.5?"Beginner":c<=4.5?"Easy":c<=6.5?"Intermediate":c<=8?"Advanced":"Expert";return{score:Math.round(c*10)/10,label:u}}function Zo(i,e){const t=jo(e),s=Xo(i.notes,t),n=i.notes.map(l=>({...l,midi:l.midi+s}));qo(n,t),Qo(n);const o=Uo(i);let a=0;for(const l of n){for(;a<o.length-1&&l.start>=o[a].end-1e-6;)a++;l.phrase=a}Jo(n,o,i);const r={title:i.title,tempo:i.tempo,meter:i.meter,key:i.key,totalBeats:i.totalBeats,bars:i.bars,chords:i.chords.map(l=>({...l})),transpose:s,tuningKey:e,openMidis:t,notes:n,phrases:o};return r.difficulty=Yo(r),r.maxPosition=Math.max(1,...n.map(l=>l.position||1)),r.range=n.length?{lo:Math.min(...n.map(l=>l.midi)),hi:Math.max(...n.map(l=>l.midi))}:{lo:0,hi:0},r}const Zs="vaw.songplay.progress.v1",Ai="vaw.songplay.usersongs.v1",bi="vaw.songplay.settings.v1";function en(i,e){try{const t=localStorage.getItem(i);return t?JSON.parse(t):e}catch{return e}}function ls(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}let St=en(Zs,{});function Ss(i){return St[i]||{plays:0,lastPlayed:0,phraseLevels:{},phraseMastered:{},mastery:0,bestScore:{},bestAccuracy:0,bestStreak:0,medal:{}}}function wn(i,e){St[i]=e,ls(Zs,St)}function ea(i){delete St[i],ls(Zs,St)}function tn(){return en(Ai,[])}function Di(i){ls(Ai,i)}function Ls(){const i={tolerance:35,latencyMs:80,guideVolume:.35,clickVolume:.5,backingVolume:.4,guide:!0,click:!0,backing:!0,showNoteNames:!0,tuningCheck:!0,masterMode:!0,...en(bi,{})};return i.guide=!0,i.click=!0,i.backing=!0,i.showNoteNames=!0,i}function us(i){ls(bi,i)}const Ts=new Map;let ta=0;const Zt=new Map;function Fn(){return[...xo,...tn().map(i=>({...i,source:"user"}))]}function sn(i){if(i.parsed)return i.parsed;let e=Ts.get(i.id);return e||(e=Ms(i.abc),Ts.set(i.id,e)),e}function Wt(i,e){const t=`${i.id}|${e}`;let s=Zt.get(t);return s||(s=Zo(sn(i),e),Zt.set(t,s)),s}function sa(i,e){const t=sn(i),s=Wt(i,e);return{title:t.title,composer:t.composer||t.origin||"",key:t.key.label,meter:t.meter.text,tempo:Math.round(t.tempo),notes:s.notes.length,duration:t.totalBeats*60/t.tempo,difficulty:s.difficulty,maxPosition:s.maxPosition,phrases:s.phrases.length,rhythm:t.rhythm}}function na(i){return i.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)}function ps({title:i,abc:e,parsed:t,genre:s="My Songs",origin:n=""}){const o=tn(),r={id:`user-${na(i||"song")}-${Date.now().toString(36)}${(ta++).toString(36)}`,title:i,genre:s,origin:n};return e&&(r.abc=e),t&&(r.parsed=t),o.push(r),Di(o),{...r,source:"user"}}function ia(i){Di(tn().filter(e=>e.id!==i)),Ts.delete(i);for(const e of[...Zt.keys()])e.startsWith(i+"|")&&Zt.delete(e)}const $s="https://thesession.org",Ei={reel:"4/4",jig:"6/8","slip jig":"9/8",hornpipe:"4/4",polka:"2/4",slide:"12/8",waltz:"3/4",barndance:"4/4",strathspey:"4/4","three-two":"3/2",mazurka:"3/4",march:"4/4"},oa={reel:"1/4=140",jig:"3/8=110","slip jig":"3/8=110",hornpipe:"1/4=120",polka:"1/4=140",slide:"3/8=120",waltz:"1/4=120",barndance:"1/4=130",strathspey:"1/4=100","three-two":"1/2=80",mazurka:"1/4=120",march:"1/4=110"},aa=Object.keys(Ei);async function Bi(i){const e=await fetch(i,{headers:{Accept:"application/json"}});if(!e.ok)throw new Error(`The Session returned ${e.status}`);return e.json()}async function ra(i,{type:e="",page:t=1}={}){const s=new URLSearchParams({format:"json",perpage:"50",page:String(t)});let n="/tunes/popular";i&&(n="/tunes/search",s.set("q",i)),e&&s.set("type",e);const o=await Bi(`${$s}${n}?${s}`);return{tunes:(o.tunes||[]).map(a=>({id:a.id,name:a.name,type:a.type,url:a.url})),page:o.page||1,pages:o.pages||1,total:o.total||0}}function la(i){const e=(i||"").match(/^([A-G][b#]?)(major|minor|dorian|mixolydian|lydian|phrygian|locrian)?/i);if(!e)return"C";const t=(e[2]||"major").toLowerCase(),s={major:"",minor:"m",dorian:"dor",mixolydian:"mix",lydian:"lyd",phrygian:"phr",locrian:"loc"}[t];return e[1]+s}async function ca(i){const e=await Bi(`${$s}/tunes/${encodeURIComponent(i)}?format=json`),t=(e.type||"").toLowerCase(),s=Ei[t]||"4/4",n=oa[t]||"1/4=110",o=(e.settings||[]).map((a,r)=>{const l=String(a.abc||"").replace(/\\r\\n|\\n/g,`
`),h=[`X:${r+1}`,`T:${e.name}`,`R:${t}`,`M:${s}`,"L:1/8",`Q:${n}`,`O:The Session #${e.id} (setting ${r+1})`,`K:${la(a.key)}`,l].join(`
`);return{settingId:a.id,key:a.key,abc:h}});return{id:e.id,name:e.name,type:t,url:e.url||`${$s}/tunes/${e.id}`,settings:o}}function fs(i,e){let t=0,s;do s=i.getUint8(e.i++),t=t<<7|s&127;while(s&128);return t}function ms(i,e,t){let s="";for(let n=0;n<t;n++)s+=String.fromCharCode(i.getUint8(e+n));return s}function da(i){const e=new DataView(i);if(ms(e,0,4)!=="MThd")throw new Error("Not a MIDI file");const t=e.getUint32(4),s=e.getUint16(10),n=e.getUint16(12);if(n&32768)throw new Error("SMPTE-timed MIDI files are not supported");let o=8+t;const a=[],r={tempo:null,timeSig:null,keySig:null,title:""};for(let l=0;l<s&&o<e.byteLength;l++){const h=ms(e,o,4),d=e.getUint32(o+4),c=o+8,u=c+d;if(o=u,h!=="MTrk")continue;const p={i:c};let f=0,m=0;const g=new Map,v=[];let k="",F=null;const w=new Set;for(;p.i<u;){f+=fs(e,p);let A=e.getUint8(p.i);if(A&128)m=A,p.i++;else if(!m)break;const D=m&240,G=m&15;if(m===255){const B=e.getUint8(p.i++),T=fs(e,p);if(B===81&&r.tempo==null){const x=e.getUint8(p.i)<<16|e.getUint8(p.i+1)<<8|e.getUint8(p.i+2);r.tempo=6e7/x}else B===88&&!r.timeSig?r.timeSig={num:e.getUint8(p.i),den:Math.pow(2,e.getUint8(p.i+1))}:B===89&&!r.keySig?r.keySig={sf:e.getInt8(p.i),minor:e.getUint8(p.i+1)===1}:B===3&&(k=ms(e,p.i,T),l===0&&!r.title&&(r.title=k));p.i+=T,m=0;continue}if(m===240||m===247){const B=fs(e,p);p.i+=B,m=0;continue}if(D===144||D===128){const B=e.getUint8(p.i++),T=e.getUint8(p.i++),x=G*128+B;if(D===144&&T>0)g.has(x)||g.set(x,{start:f,vel:T});else{const _=g.get(x);_&&(v.push({midi:B,start:_.start,end:f,ch:G,vel:_.vel}),g.delete(x))}w.add(G)}else if(D===160||D===176||D===224)p.i+=2;else if(D===192)F=e.getUint8(p.i++);else if(D===208)p.i+=1;else break}if(v.length>0){v.sort((D,G)=>D.start-G.start||G.midi-D.midi);const A=w.has(9)&&w.size===1;a.push({index:l,name:k||`Track ${l+1}`,notes:v,program:F,isDrums:A})}}return{division:n,tracks:a,meta:r}}const ha=["Piano","Chromatic Perc.","Organ","Guitar","Bass","Strings","Ensemble","Brass","Reed","Pipe","Synth Lead","Synth Pad","Synth FX","Ethnic","Percussive","SFX"];function ua(i){const e=i.tracks.filter(n=>!n.isDrums).map(n=>{const o=n.notes.reduce((r,l)=>r+l.midi,0)/n.notes.length,a=n.program!=null?ha[Math.floor(n.program/8)]:"";return{index:n.index,name:n.name,family:a,count:n.notes.length,avgPitch:o}});let t=null,s=-1/0;for(const n of e){let o=Math.log(n.count+1)*2-Math.abs(n.avgPitch-72)*.15;/lead|melody|vocal|voice|violin|fiddle|solo/i.test(n.name)&&(o+=4),["Synth Lead","Strings","Reed","Pipe","Brass"].includes(n.family)&&(o+=1.5),n.family==="Bass"&&(o-=4),o>s&&(s=o,t=n.index)}return{tracks:e,suggested:t}}function pa(i,e,t){const s=i.tracks.find(_=>_.index===e);if(!s)throw new Error("Track not found");const n=i.division,o=n/8,a=[];for(const _ of s.notes){if(_.end-_.start<o)continue;const M=a[a.length-1];if(M&&Math.abs(M.start-_.start)<n/16){_.midi>M.midi&&Object.assign(M,_);continue}a.push({..._})}for(let _=0;_<a.length-1;_++)a[_].end>a[_+1].start&&(a[_].end=a[_+1].start);const r=n/4,l=_=>Math.round(_/r)*r,h=[];for(const _ of a){const M=l(_.start),S=Math.max(M+r,l(_.end)),y=h[h.length-1];y&&y.startTick===M||(y&&y.endTick>M&&(y.endTick=M),h.push({midi:_.midi,startTick:M,endTick:S}))}const d=i.meta.timeSig||{num:4,den:4},c=n*d.num*(4/d.den),p=(h.length?Math.floor(h[0].startTick/c):0)*c,f=h.map((_,M)=>({midi:_.midi,start:(_.startTick-p)/n,dur:Math.max(.0625,(_.endTick-_.startTick)/n),i:M})),m=f.length?Math.ceil((f[f.length-1].start+f[f.length-1].dur)/(c/n))*(c/n):c/n,g=c/n,v={num:d.num,den:d.den,text:`${d.num}/${d.den}`},k=[],F=[],w=Math.round(m/g);for(let _=0;_<w;_++){const S=`Part ${Math.floor(_/8)+1}`;k.push({start:_*g,dur:g,section:S,sectionKey:S,meter:v})}for(let _=0;_*8<w;_++){const M=_*8,S=Math.min(w,M+8);F.push({key:`Part ${_+1}`,name:`Part ${_+1}`,start:M*g,end:S*g,barStart:M,barEnd:S})}for(const _ of f)_.bar=Math.min(w-1,Math.floor(_.start/g+1e-6));const A=i.meta.keySig,D=["Cb","Gb","Db","Ab","Eb","Bb","F","C","G","D","A","E","B","F#","C#"],G={C:0,"C#":1,Db:1,D:2,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,Ab:8,A:9,Bb:10,B:11,Cb:11},B=["F","C","G","D","A","E","B"],T=["B","E","A","D","G","C","F"];let x={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(A){const _=D[A.sf+7]||"C",M={};A.sf>0&&B.slice(0,A.sf).forEach($=>{M[$]=1}),A.sf<0&&T.slice(0,-A.sf).forEach($=>{M[$]=-1});const S=A.minor?(G[_]+9)%12:G[_],y=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];x={tonic:y[S],mode:A.minor?"min":"maj",accidentals:M,tonicPc:S,label:y[S]+(A.minor?"m":"")}}return{title:t||i.meta.title||s.name||"Imported MIDI",composer:"",origin:"Imported MIDI",rhythm:"",meter:v,key:x,tempo:Math.round(i.meta.tempo||120),notes:f,bars:k,sections:F,chords:[],totalBeats:m}}function C(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function _n(i){const e=Math.floor(i/60),t=Math.round(i%60);return`${e}:${String(t).padStart(2,"0")}`}const fa=["Beginner","Easy","Intermediate","Advanced","Expert"];class ma{constructor(e){this.container=e,this.onPlay=null,this.tuningKey=Mt,this._view="library",this._query="",this._genre="All",this._difficulty="All",this._sort="recommended",this._selected=null,this._metaCache=new Map,this._build(),this.refresh()}setTuning(e){!Te[e]||e===this.tuningKey||(this.tuningKey=e,this._metaCache.clear(),this.tuningDropdown&&(this.tuningDropdown.value=e),this.refresh())}_meta(e){const t=`${e.id}|${this.tuningKey}`;let s=this._metaCache.get(t);if(!s){try{s=sa(e,this.tuningKey)}catch(n){console.warn("Bad song",e.id,n),s=null}this._metaCache.set(t,s)}return s}_build(){const e=C("div","sb-root");this.root=e;const t=C("div","sb-top"),s=C("div","sb-brand");s.append(C("div","sb-brand-title","Song Play")),t.appendChild(s);const n=C("div","sb-tabs");this._tabBtns={};for(const[h,d]of[["library","Library"],["mine","My Songs"],["online","Find Online"],["import","Import"]]){const c=C("button","sb-tab",d);c.addEventListener("click",()=>this.showView(h)),n.appendChild(c),this._tabBtns[h]=c}t.appendChild(n);const o=C("div","sb-tuning");o.append(C("span","sb-label","Instrument"));const a=C("div","sb-dd");this.tuningDropdown=new ce(a,{placeholder:"Tuning"});const r={};for(const[h,d]of Object.entries(Te))(r[d.family]=r[d.family]||[]).push({value:h,label:d.label});this.tuningDropdown.setGroupedItems(Object.entries(r).map(([h,d])=>({label:h,items:d}))),this.tuningDropdown.value=this.tuningKey,this.tuningDropdown.onChange=h=>this.setTuning(h),o.appendChild(a),t.appendChild(o),e.appendChild(t),this.inputSlot=C("div","sb-input-slot"),e.appendChild(this.inputSlot);const l=C("div","sb-body");this.listPane=C("div","sb-list-pane"),this.detailPane=C("div","sb-detail-pane"),l.append(this.listPane,this.detailPane),e.appendChild(l),this.container.appendChild(e)}showView(e){var t,s;this._view=e,this._query="",this._selected=null,this._onlineAutoRun=!0,this._onlineQuery="",this._onlineType="",this.root.classList.remove("detail-open"),this.refresh(),(s=(t=this.root).scrollIntoView)==null||s.call(t,{block:"start"})}refresh(){for(const[e,t]of Object.entries(this._tabBtns))t.classList.toggle("active",e===this._view);this.listPane.replaceChildren(),this._view==="library"||this._view==="mine"?this._renderList():this._view==="online"?this._renderOnline():this._renderImport(),this._renderDetail()}_renderList(){const e=this.listPane,t=this._view==="mine",s=C("div","sb-filters"),n=C("input","sb-search");n.type="search",n.placeholder=t?"Search my songs…":"Search songs, composers, origins…",n.value=this._query,n.addEventListener("input",()=>{this._query=n.value,this._renderCards(d,t)}),s.appendChild(n);const o=C("div","sb-filter-row"),a=C("div","sb-dd sb-dd--small"),r=new ce(a,{placeholder:"Difficulty"});r.setItems([{value:"All",label:"All levels"},...fa.map(c=>({value:c,label:c}))]),r.value=this._difficulty,r.onChange=c=>{this._difficulty=c,this._renderCards(d,t)};const l=C("div","sb-dd sb-dd--small"),h=new ce(l,{placeholder:"Sort"});if(h.setItems([{value:"recommended",label:"Recommended"},{value:"title",label:"Title A–Z"},{value:"easy",label:"Easiest first"},{value:"hard",label:"Hardest first"},{value:"mastery",label:"Mastery"},{value:"recent",label:"Recently played"},{value:"short",label:"Shortest"}]),h.value=this._sort,h.onChange=c=>{this._sort=c,this._renderCards(d,t)},o.append(a,l),s.appendChild(o),!t){const c=C("div","sb-chips");for(const u of["All",...Mo]){const p=C("button","sb-chip",u);p.classList.toggle("active",this._genre===u),p.addEventListener("click",()=>{this._genre=u,c.querySelectorAll(".sb-chip").forEach(f=>f.classList.toggle("active",f===p)),this._renderCards(d,t)}),c.appendChild(p)}s.appendChild(c)}e.appendChild(s),this._countEl=C("div","sb-count"),e.appendChild(this._countEl);const d=C("div","sb-cards");e.appendChild(d),this._renderCards(d,t)}_filteredSongs(e){const t=this._query.trim().toLowerCase();let s=Fn().filter(a=>e?a.source==="user":a.source==="builtin");const n=[];for(const a of s){const r=this._meta(a);if(r&&!(!e&&this._genre!=="All"&&a.genre!==this._genre)&&!(this._difficulty!=="All"&&r.difficulty.label!==this._difficulty)){if(t){const l=`${r.title} ${r.composer} ${a.genre} ${r.key} ${r.rhythm}`.toLowerCase();if(!t.split(/\s+/).every(h=>l.includes(h)))continue}n.push({song:a,meta:r,progress:Ss(a.id)})}}const o={recommended:(a,r)=>(r.progress.lastPlayed?1:0)-(a.progress.lastPlayed?1:0)||a.meta.difficulty.score-r.meta.difficulty.score,title:(a,r)=>a.meta.title.localeCompare(r.meta.title),easy:(a,r)=>a.meta.difficulty.score-r.meta.difficulty.score,hard:(a,r)=>r.meta.difficulty.score-a.meta.difficulty.score,mastery:(a,r)=>(r.progress.mastery||0)-(a.progress.mastery||0),recent:(a,r)=>(r.progress.lastPlayed||0)-(a.progress.lastPlayed||0),short:(a,r)=>a.meta.duration-r.meta.duration}[this._sort];return n.sort(o),n}_renderCards(e,t){var o;e.replaceChildren();const s=this._filteredSongs(t);if(this._countEl.textContent=`${s.length} song${s.length===1?"":"s"}`,s.length===0){e.appendChild(C("div","sb-empty",t?'No songs yet. Use "Find Online" or "Import" to add tunes, or load a MIDI file of any song you own.':"No songs match these filters."));return}const n=document.createDocumentFragment();for(const{song:a,meta:r,progress:l}of s){const h=C("button","sb-card");((o=this._selected)==null?void 0:o.id)===a.id&&h.classList.add("selected"),h.addEventListener("click",()=>{this._selected=a,e.querySelectorAll(".sb-card").forEach(k=>k.classList.toggle("selected",k===h)),this._renderDetail(),this.root.classList.add("detail-open")});const d=C("div","sb-ring"),c=Math.min(110,l.mastery||0);d.style.setProperty("--pct",String(Math.min(100,c))),d.appendChild(C("span",null,`${c}%`)),c>=100&&d.classList.add("mastered");const u=C("div","sb-card-info");u.append(C("div","sb-card-title",r.title)),u.append(C("div","sb-card-sub",r.composer||a.genre));const p=C("div","sb-card-tags");p.append(C("span","sb-pill sb-pill--genre",a.genre)),p.append(C("span","sb-pill",`${r.key} · ${r.meter}`)),p.append(C("span","sb-pill",_n(r.duration))),u.appendChild(p);const f=C("div","sb-diff"),m=C("div","sb-diff-bars"),g=Math.ceil(r.difficulty.score/2);for(let k=1;k<=5;k++)m.appendChild(C("span",k<=g?"on":""));f.append(m,C("div","sb-diff-label",r.difficulty.label));const v=Object.values(l.medal||{});if(v.length){const k=["platinum","gold","silver","bronze"].find(F=>v.includes(F));f.appendChild(C("div",`sb-medal-dot sb-medal-dot--${k}`,"●"))}h.append(d,u,f),n.appendChild(h)}e.appendChild(n)}_renderDetail(){var X,W,fe,ne;const e=this.detailPane;e.replaceChildren();const t=this._selected;if(!t){const R=C("div","sb-detail-empty");R.append(C("div","sb-detail-empty-title","Choose a song")),e.appendChild(R);return}let s,n;try{s=Wt(t,this.tuningKey),n=this._meta(t)}catch(R){e.appendChild(C("div","sb-error",`This song could not be loaded: ${R.message}`));return}const o=Ss(t.id),a=C("button","sb-detail-close","←  Songs");a.addEventListener("click",()=>this.root.classList.remove("detail-open")),e.appendChild(a),e.append(C("h2","sb-detail-title",n.title)),e.append(C("div","sb-detail-sub",[n.composer,t.genre].filter(Boolean).join(" · ")));const r=C("div","sb-stats"),l=(R,U)=>{const ie=C("div","sb-stat");ie.append(C("div","sb-stat-v",U),C("div","sb-stat-l",R)),r.appendChild(ie)};l("Difficulty",`${n.difficulty.score}/10`),l("Notes",String(n.notes)),l("Length",_n(n.duration)),l("Tempo (bpm)",String(n.tempo)),l("Key",n.key),l("Positions",n.maxPosition>1?`1st–${n.maxPosition}${["","st","nd","rd"][n.maxPosition]||"th"}`:"1st"),e.appendChild(r),s.transpose&&e.appendChild(C("div","sb-note",`Transposed ${s.transpose>0?"up":"down"} ${Math.abs(s.transpose/12)} octave${Math.abs(s.transpose)>12?"s":""} to fit ${Te[this.tuningKey].label}.`));const h=C("div","sb-progress"),d=C("div","sb-mastery");d.append(C("div","sb-mastery-label","Mastery"));const c=C("div","sb-mastery-bar"),u=C("div","sb-mastery-fill");u.style.width=`${Math.min(100,o.mastery||0)/1.1}%`,(o.mastery||0)>100&&u.classList.add("over"),c.appendChild(u),d.append(c,C("div","sb-mastery-val",`${o.mastery||0}%`)),h.appendChild(d);const p=C("div","sb-levels");for(const R of s.phrases){const U=R.name.replace(" (repeat)",""),ie=((X=o.phraseLevels)==null?void 0:X[U])??0,De=(W=o.phraseMastered)==null?void 0:W[U],Ke=C("div","sb-level");Ke.title=`${R.name}: level ${ie}/${be}${De?" (mastered)":""}`;const I=C("div","sb-level-fill");I.style.height=`${20+ie/be*80}%`,De&&I.classList.add("mastered"),Ke.appendChild(I),p.appendChild(Ke)}h.appendChild(p);const f=C("div","sb-best"),m=o.bestScore||{},g=["easy","medium","hard","master"].filter(R=>m[R]).map(R=>{var U;return`${R[0].toUpperCase()+R.slice(1)} ${m[R].toLocaleString()}${(U=o.medal)!=null&&U[R]?` (${o.medal[R]})`:""}`}).join(" · ");f.textContent=`Plays: ${o.plays||0} · Best accuracy: ${o.bestAccuracy||0}% · Best streak: ${o.bestStreak||0}${g?` · ${g}`:""}`,h.appendChild(f),e.appendChild(h);const v=C("div","sb-modes"),k=C("div","sb-mode");k.append(C("div","sb-mode-title","Learn a Song"));const F=C("button","sb-btn sb-btn-primary","Play");F.addEventListener("click",()=>{var R;return(R=this.onPlay)==null?void 0:R.call(this,t,s,{mode:"learn"})}),k.appendChild(F),v.appendChild(k);const w=C("div","sb-mode");w.append(C("div","sb-mode-title","Score Attack"));const A=C("div","sb-btn-row");for(const[R,U]of[["easy","Easy"],["medium","Medium"],["hard","Hard"],["master","Master"]]){const ie=C("button","sb-btn",U);R==="master"&&!(((fe=o.medal)==null?void 0:fe.hard)==="gold"||((ne=o.medal)==null?void 0:ne.hard)==="platinum")&&(ie.title="Tip: earn Gold on Hard first. Master hides the notes as they approach."),ie.addEventListener("click",()=>{var De;return(De=this.onPlay)==null?void 0:De.call(this,t,s,{mode:"score",difficulty:R})}),A.appendChild(ie)}w.appendChild(A),v.appendChild(w);const D=C("div","sb-mode");D.append(C("div","sb-mode-title","Riff Repeater"));const G=C("div","sb-riff-grid"),B=s.phrases.map((R,U)=>({value:String(U),label:`${U+1}. ${R.name}`})),T=C("div","sb-dd sb-dd--small"),x=new ce(T,{placeholder:"From"});x.setItems(B),x.value="0";const _=C("div","sb-dd sb-dd--small"),M=new ce(_,{placeholder:"To"});M.setItems(B),M.value=String(Math.min(s.phrases.length-1,1));const S=C("div","sb-dd sb-dd--small"),y=new ce(S,{placeholder:"Level"});y.setItems([{value:"dynamic",label:"Dynamic"},...Array.from({length:be+1},(R,U)=>({value:String(U),label:U===be?`Level ${U} (all notes)`:`Level ${U}`}))]),y.value=String(be);const $=(R,U)=>{const ie=C("label","sb-field");return ie.append(C("span","sb-label",R),U),ie};G.append($("From",T),$("To",_),$("Level",S));const N=C("label","sb-field sb-field--wide");N.append(C("span","sb-label","Speed"));const j=C("input");j.type="range",j.min="25",j.max="125",j.step="5",j.value="70";const te=C("span","sb-speed-val","70%");j.addEventListener("input",()=>{te.textContent=`${j.value}%`}),N.append(j,te),G.appendChild(N);const J=C("label","sb-check"),oe=C("input");oe.type="checkbox",oe.checked=!0,J.append(oe,C("span",null,"Speed Trainer")),G.appendChild(J),D.appendChild(G);const pe=C("button","sb-btn sb-btn-primary","Start loop");pe.addEventListener("click",()=>{var De;let R=Number(x.value||0),U=Number(M.value||0);U<R&&([R,U]=[U,R]);const ie=y.value==="dynamic"?"dynamic":Number(y.value);(De=this.onPlay)==null||De.call(this,t,s,{mode:"riff",riff:{from:R,to:U,level:ie,speed:Number(j.value),trainer:oe.checked}})}),D.appendChild(pe),v.appendChild(D),e.appendChild(v);const ae=C("div","sb-detail-foot"),Be=C("button","sb-link","Reset progress");if(Be.addEventListener("click",()=>{confirm(`Reset all progress for "${n.title}"?`)&&(ea(t.id),this.refresh())}),ae.appendChild(Be),t.source==="user"){const R=C("button","sb-link sb-link--danger","Remove from My Songs");R.addEventListener("click",()=>{confirm(`Remove "${n.title}"?`)&&(ia(t.id),this._selected=null,this.refresh())}),ae.appendChild(R)}if(t.abc){const R=C("button","sb-link","View ABC");R.addEventListener("click",()=>{const U=C("pre","sb-abc",t.abc);R.replaceWith(U)}),ae.appendChild(R)}e.appendChild(ae)}openRiff(e,t,s){var o;const n=Wt(e,this.tuningKey);(o=this.onPlay)==null||o.call(this,e,n,{mode:"riff",riff:{from:t,to:s,level:be,speed:70,trainer:!0}})}_renderOnline(){const e=this.listPane,t=C("div","sb-online");t.append(C("div","sb-online-title","Search The Session")),t.append(C("p","sb-muted","Tens of thousands of traditional Irish, Scottish and other folk tunes, transcribed by the community at thesession.org. Search by name, or leave the box empty to browse the most popular tunes."));const s=C("div","sb-online-row"),n=C("input","sb-search");n.type="search",n.placeholder="e.g. Drowsy Maggie, Kesh, Butterfly…",n.value=this._onlineQuery||"";const o=C("div","sb-dd sb-dd--small"),a=new ce(o,{placeholder:"Any type"});a.setItems([{value:"",label:"Any type"},...aa.map(c=>({value:c,label:c[0].toUpperCase()+c.slice(1)}))]),a.value=this._onlineType||"";const r=C("button","sb-btn sb-btn-primary","Search");s.append(n,o,r),t.appendChild(s);const l=C("div","sb-online-results");t.appendChild(l);const h=C("div","sb-credit");h.innerHTML='Contains information from <a href="https://thesession.org" target="_blank" rel="noopener">The Session</a>, made available under the <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">Open Database License (ODbL)</a>.',t.appendChild(h),e.appendChild(t);const d=async(c=1)=>{this._onlineQuery=n.value.trim(),this._onlineType=a.value,l.replaceChildren(C("div","sb-muted","Searching…"));try{const u=await ra(this._onlineQuery,{type:this._onlineType,page:c});l.replaceChildren(),l.appendChild(C("div","sb-count",`${u.total.toLocaleString()} tunes · page ${u.page} of ${u.pages}`));for(const f of u.tunes){const m=C("div","sb-online-item");m.append(C("div","sb-online-name",f.name),C("span","sb-pill",f.type));const g=C("button","sb-btn","Open");g.addEventListener("click",()=>this._openSessionTune(f.id,m)),m.appendChild(g),l.appendChild(m)}const p=C("div","sb-btn-row");if(u.page>1){const f=C("button","sb-btn","← Prev");f.addEventListener("click",()=>d(u.page-1)),p.appendChild(f)}if(u.page<u.pages){const f=C("button","sb-btn","Next →");f.addEventListener("click",()=>d(u.page+1)),p.appendChild(f)}l.appendChild(p)}catch(u){l.replaceChildren(C("div","sb-error",`Could not reach The Session (${u.message}). Check your internet connection.`))}};r.addEventListener("click",()=>d(1)),n.addEventListener("keydown",c=>{c.key==="Enter"&&d(1)}),this._onlineAutoRun!==!1&&(this._onlineAutoRun=!1,d(1))}async _openSessionTune(e,t){const s=C("div","sb-online-settings");s.textContent="Loading…",t.after(s);try{const n=await ca(e);s.replaceChildren(),s.appendChild(C("div","sb-muted",`${n.settings.length} setting${n.settings.length===1?"":"s"}. Each one is a different transcription:`)),n.settings.slice(0,12).forEach((a,r)=>{const l=C("div","sb-online-setting");let h="";try{const c=Ms(a.abc),u=Wt({id:`session-${e}-${a.settingId}`,abc:a.abc},this.tuningKey);h=`${c.key.label} · ${u.notes.length} notes · ${u.difficulty.label}`}catch{h="unparseable"}l.append(C("span",null,`Setting ${r+1}`),C("span","sb-muted",h));const d=C("button","sb-btn sb-btn-primary","Add to My Songs");d.addEventListener("click",()=>{const c=ps({title:n.name,abc:a.abc,origin:`The Session #${n.id}`});this._selected=c,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),l.appendChild(d),s.appendChild(l)});const o=C("a","sb-link","View on thesession.org ↗");o.href=n.url,o.target="_blank",o.rel="noopener",s.appendChild(o)}catch(n){s.textContent=`Failed to load tune: ${n.message}`}}_renderImport(){const e=this.listPane,t=C("div","sb-import");t.append(C("div","sb-online-title","Import songs")),t.append(C("p","sb-muted","Bring your own music. Load a MIDI file (any song you own: rock, pop, film, games…) and pick the melody track. Or paste or load ABC notation from sites like abcnotation.com. Imported songs stay in this browser under My Songs."));const s=C("div","sb-file-row"),n=C("input");n.type="file",n.accept=".mid,.midi,.abc,.txt,audio/midi,audio/x-midi",n.id="sb-file-input";const o=C("label","sb-btn sb-btn-primary","Choose MIDI / ABC file…");o.htmlFor="sb-file-input",s.append(o,n),t.appendChild(s);const a=C("div","sb-import-out");t.appendChild(a),n.addEventListener("change",async()=>{var c;const d=(c=n.files)==null?void 0:c[0];if(d){a.replaceChildren();try{if(/\.(mid|midi)$/i.test(d.name)){const u=await d.arrayBuffer(),p=da(u),{tracks:f,suggested:m}=ua(p);if(f.length===0)throw new Error("No melodic tracks found");a.appendChild(C("div","sb-muted","Pick the track to play (the likely melody is highlighted):"));const g=d.name.replace(/\.(mid|midi)$/i,"");for(const v of f){const k=C("div","sb-online-setting");v.index===m&&k.classList.add("suggested"),k.append(C("span",null,v.name),C("span","sb-muted",`${v.family||"Instrument"} · ${v.count} notes`));const F=C("button","sb-btn sb-btn-primary","Add");F.addEventListener("click",()=>{const w=pa(p,v.index,`${g}${f.length>1?` (${v.name})`:""}`),A=ps({title:w.title,parsed:w,origin:"MIDI import"});this._selected=A,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),k.appendChild(F),a.appendChild(k)}}else{const u=await d.text();this._importAbcText(u,a)}}catch(u){a.appendChild(C("div","sb-error",`Import failed: ${u.message}`))}n.value=""}}),t.appendChild(C("div","sb-label sb-label--block","Paste ABC notation"));const r=C("textarea","sb-abc-input");r.placeholder=`X:1
T:My Tune
M:4/4
L:1/8
Q:1/4=100
K:D
|:DEFG A2 FA|...`,r.rows=9,t.appendChild(r);const l=C("div","sb-import-out"),h=C("button","sb-btn sb-btn-primary","Add tune(s)");h.addEventListener("click",()=>this._importAbcText(r.value,l)),t.append(h,l),e.appendChild(t)}_importAbcText(e,t){t.replaceChildren();const s=$o(e);if(s.length===0){t.appendChild(C("div","sb-error","No ABC tunes found. A tune needs at least a K: (key) line."));return}let n=0,o=null;for(const a of s)try{const r=Ms(a);if(r.notes.length<2)throw new Error("no notes");o=ps({title:r.title,abc:a,origin:"ABC import"}),n++}catch(r){t.appendChild(C("div","sb-error",`Skipped a tune: ${r.message}`))}n&&(t.appendChild(C("div","sb-ok",`Added ${n} tune${n===1?"":"s"} to My Songs.`)),this._selected=o,this._view="mine",this.refresh(),this.root.classList.add("detail-open"))}findSong(e){return Fn().find(t=>t.id===e)||null}updateProgress(){this._view==="library"||this._view==="mine"?this.refresh():this._renderDetail()}static parsedFor(e){return sn(e)}}const ga=[[/^(maj7|M7)/,[0,4,7,11]],[/^(m7|min7|-7)/,[0,3,7,10]],[/^(dim|°)/,[0,3,6]],[/^(aug|\+)/,[0,4,8]],[/^(sus4|sus)/,[0,5,7]],[/^sus2/,[0,2,7]],[/^(m|min|-)/,[0,3,7]],[/^7/,[0,4,7,10]],[/^6/,[0,4,7,9]],[/^/,[0,4,7]]],Aa={C:0,D:2,E:4,F:5,G:7,A:9,B:11};function ba(i){const e=(i||"").match(/^([A-G])([#b]?)(.*)$/);if(!e)return null;const t=(Aa[e[1]]+(e[2]==="#"?1:e[2]==="b"?-1:0)+12)%12,s=e[3];for(const[n,o]of ga)if(n.test(s))return{root:t,intervals:o};return{root:t,intervals:[0,4,7]}}class Ns{constructor(e){this.ctx=e,this.master=e.createGain(),this.master.gain.value=.8,this.master.connect(e.destination),this.guideBus=e.createGain(),this.backingBus=e.createGain(),this.clickBus=e.createGain();for(const t of[this.guideBus,this.backingBus,this.clickBus])t.connect(this.master);this._active=new Set}setVolumes({guide:e,backing:t,click:s}){const n=this.ctx.currentTime;e!=null&&this.guideBus.gain.setTargetAtTime(e,n,.02),t!=null&&this.backingBus.gain.setTargetAtTime(t,n,.02),s!=null&&this.clickBus.gain.setTargetAtTime(s,n,.02)}_track(e,t){this._active.add(e),e.onended=()=>this._active.delete(e),e.stop(t)}note(e,t,s,n=.25){const o=this.ctx,a=Se(e),r=o.createOscillator();r.type="sawtooth",r.frequency.value=a;const l=o.createOscillator(),h=o.createGain();l.frequency.value=5.5,h.gain.setValueAtTime(0,t),h.gain.linearRampToValueAtTime(a*.006,t+Math.min(.35,s)),l.connect(h).connect(r.frequency);const d=o.createBiquadFilter();d.type="lowpass",d.frequency.value=Math.min(5e3,a*5),d.Q.value=.8;const c=o.createGain(),u=Math.max(.06,s*.95);c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(n,t+.04),c.gain.setTargetAtTime(n*.75,t+.05,.1),c.gain.setTargetAtTime(1e-4,t+u,.04),r.connect(d).connect(c).connect(this.guideBus),r.start(t),l.start(t),this._track(r,t+u+.3),this._track(l,t+u+.3)}chord(e,t,s){const n=ba(e);if(!n)return;const o=this.ctx,a=Math.max(.2,s);for(const h of n.intervals){const d=55+(n.root+h-7+12)%12+0,c=o.createOscillator();c.type="triangle",c.frequency.value=Se(d);const u=o.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.linearRampToValueAtTime(.07,t+.08),u.gain.setTargetAtTime(1e-4,t+a-.05,.08),c.connect(u).connect(this.backingBus),c.start(t),this._track(c,t+a+.4)}const r=o.createOscillator();r.type="sine",r.frequency.value=Se(36+n.root);const l=o.createGain();l.gain.setValueAtTime(1e-4,t),l.gain.linearRampToValueAtTime(.35,t+.01),l.gain.setTargetAtTime(1e-4,t+.05,Math.min(.5,a/2)),r.connect(l).connect(this.backingBus),r.start(t),this._track(r,t+a+.4)}drone(e,t,s){const n=this.ctx;for(const o of[43+(e-7+12)%12,50+(e-2+12)%12]){const a=n.createOscillator();a.type="triangle",a.frequency.value=Se(o);const r=n.createGain();r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.06,t+.3),r.gain.setTargetAtTime(1e-4,t+s,.2),a.connect(r).connect(this.backingBus),a.start(t),this._track(a,t+s+1)}}click(e,t=!1,s=null){const n=this.ctx,o=n.createOscillator();o.type="square",o.frequency.value=t?1600:1100;const a=n.createGain();if(a.gain.setValueAtTime(t?.35:.2,e),a.gain.exponentialRampToValueAtTime(1e-4,e+.04),s!=null){const r=n.createGain();r.gain.value=s,o.connect(a).connect(r).connect(this.master)}else o.connect(a).connect(this.clickBus);o.start(e),this._track(o,e+.05)}stopAll(){for(const e of this._active)try{e.stop()}catch{}this._active.clear()}dispose(){this.stopAll(),this.master.disconnect()}}const Da={C:"#5fae6a",G:"#d9894a",D:"#5b93d6",A:"#d8b04a",E:"#cf5c5c",B:"#9b7fcf","F#":"#c97aa8","C#":"#5fb0a8",F:"#c97aa8"},kn=["#d9894a","#5b93d6","#d8b04a","#cf5c5c","#9b7fcf","#5fae6a"],Ge="Georgia, 'Palatino Linotype', Palatino, serif",gs=2.6,Ea=.16,xn=.14,Bt={easy:{label:"Easy",level:1,strikes:5},medium:{label:"Medium",level:3,strikes:4},hard:{label:"Hard",level:be,strikes:3},master:{label:"Master",level:be,strikes:3,fade:!0}};function Ba(i,e){return Da[i==null?void 0:i.name]||kn[e%kn.length]}function z(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function Mn(i){i=Math.max(0,i);const e=Math.floor(i/60),t=Math.floor(i%60);return`${e}:${String(t).padStart(2,"0")}`}function ct(i){return i.name.replace(" (repeat)","")}class ya{constructor(e,t){this.container=e,this.deps=t,this.onExit=null,this.onRiffRequest=null,this.settings=Ls(),this._state="idle",this._freq=null,this._freqTime=0,this._raf=null,this._particles=[],this._popups=[],this._synth=null,this._cam=0,this._build(),this._onKey=s=>this._handleKey(s),this._onVisibility=()=>{document.hidden&&this._state==="playing"&&this.pause()},document.addEventListener("visibilitychange",this._onVisibility)}get active(){return this._state==="playing"||this._state==="tuning"||this._state==="paused"}_build(){const e=z("div","sp-root");this.root=e;const t=z("div","sp-hud"),s=z("div","sp-hud-left");this.hudTitle=z("div","sp-title"),this.hudSub=z("div","sp-sub"),s.append(this.hudTitle,this.hudSub);const n=z("div","sp-hud-stats"),o=h=>{const d=z("div","sp-stat"),c=z("div","sp-stat-value","0");return d.append(c,z("div","sp-stat-label",h)),n.appendChild(d),{box:d,v:c}};this.stScore=o("Score"),this.stMult=o("Multiplier"),this.stStreak=o("Streak"),this.stAcc=o("Accuracy"),this.stStrikes=o("Strikes"),t.append(s,n),this.timeline=z("canvas","sp-timeline");const a=z("div","sp-stage");this.canvas=z("canvas","sp-canvas"),a.appendChild(this.canvas),this.stage=a,this.overlay=z("div","sp-overlay hidden"),a.appendChild(this.overlay);const r=z("div","sp-controls");this.btnPause=z("button","sp-btn sp-btn-primary","Pause"),this.btnPause.addEventListener("click",()=>this._state==="paused"?this.resume():this.pause()),this.btnRestart=z("button","sp-btn","Restart"),this.btnRestart.addEventListener("click",()=>this.restart()),this.btnExit=z("button","sp-btn sp-exit","Library"),this.btnExit.addEventListener("click",()=>this.exit());const l=z("label","sp-speed");l.append(z("span",null,"Speed")),this.speedInput=z("input"),this.speedInput.type="range",this.speedInput.min="25",this.speedInput.max="125",this.speedInput.step="5",this.speedInput.value="100",this.speedVal=z("span","sp-speed-val","100%"),this.speedInput.addEventListener("input",()=>this._setSpeed(Number(this.speedInput.value)/100)),l.append(this.speedInput,this.speedVal),r.append(this.btnPause,this.btnRestart,l,this.btnExit),e.append(t,this.timeline,a,r),this.container.appendChild(e),this._ro=new ResizeObserver(()=>this._resize()),this._ro.observe(a),this._ro.observe(this.timeline)}_resize(){const e=window.devicePixelRatio||1,t=this.stage.getBoundingClientRect();this._w=Math.max(200,t.width),this._h=Math.max(160,t.height),this.canvas.width=Math.round(this._w*e),this.canvas.height=Math.round(this._h*e),this.canvas.style.width=this._w+"px",this.canvas.style.height=this._h+"px",this._dpr=e;const s=this.timeline.getBoundingClientRect();this.timeline.width=Math.round(Math.max(100,s.width)*e),this.timeline.height=Math.round(Math.max(10,s.height)*e)}start(e,t,s){var l,h;this.song=e,this.chart=t,this.opts={mode:"learn",difficulty:"hard",...s},this.settings=Ls(),this.progress=Ss(e.id),this.preset=Te[t.tuningKey],this.beatSec=60/t.tempo,this.notes=t.notes.map((d,c)=>({...d,i:c,sec:d.start*this.beatSec,durSec:d.dur*this.beatSec})),this.phrases=t.phrases.map(d=>({...d,sec:d.start*this.beatSec,endSec:d.end*this.beatSec})),this.endSec=t.totalBeats*this.beatSec;{const d=t.meter,c=d.num%3===0&&d.num>3;this._clickSec=(c?3*(4/d.den):4/d.den)*this.beatSec;const u=d.num*(4/d.den)*this.beatSec,p=Math.round(u/this._clickSec);this._countInSec=p>=3?u:u*2}this._barStartSecs=new Set(t.bars.map(d=>Math.round(d.start*this.beatSec*1e3)));const n=this.opts.mode;let o=1;n==="riff"&&(o=(((l=this.opts.riff)==null?void 0:l.speed)??100)/100),this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this.speed=o,this.title=e.title||t.title,this.hudTitle.textContent=this.title;const a=n==="learn"?"Learn a Song":n==="score"?`Score Attack · ${Bt[this.opts.difficulty].label}`:"Riff Repeater";this.hudSub.textContent=`${a} · ${t.key.label} · ${t.meter.text} · ${Math.round(t.tempo)} bpm`,this.stMult.box.style.display=n==="score"?"":"none",this.stStrikes.box.style.display=n==="score"?"":"none",this.stScore.box.style.display=n==="learn"?"none":"",document.addEventListener("keydown",this._onKey),this._resize();const r=this.deps.getCtx();(h=r==null?void 0:r.resume)==null||h.call(r),this._resetRun(),this._pausedAt=null,this._anchorSong=0,this.settings.tuningCheck&&n!=="riff"?this._showTuningCheck():this._beginPlay(),this._loop()}_resetRun(){const e=this.opts.mode;this.score=0,this.streak=0,this.bestStreak=0,this.multiplier=1,this.hits=0,this.misses=0,this.perfects=0,this.strikes=0,this.consecMiss=0,this.failed=!1,this._particles=[],this._popups=[];for(const t of this.notes)t.state="pending",t.frames=0,t.firstMatch=null,t.cents=null,t.holdFrames=0;for(const t of this.phrases)t.level=null,t.evaluated=!1,t.hits=0,t.total=0,t.faded=!1;if(e==="riff"){const t=this.opts.riff;this.rangeStart=this.phrases[t.from].sec,this.rangeEnd=this.phrases[t.to].endSec,this.loopCount=0,this.loopStats=[]}else this.rangeStart=0,this.rangeEnd=this.endSec;this._levelByKey={};for(let t=0;t<this.phrases.length;t++){const s=ct(this.phrases[t]);s in this._levelByKey||(this._levelByKey[s]=this.progress.phraseLevels[s]??0)}}_levelFor(e){const t=this.opts.mode;if(t==="score")return Bt[this.opts.difficulty].level;if(t==="riff"){const s=this.opts.riff.level;return s==="dynamic"?this._levelByKey[ct(this.phrases[e])]:s}return this._levelByKey[ct(this.phrases[e])]}_isMasterFade(e){const t=this.opts.mode;return t==="score"?!!Bt[this.opts.difficulty].fade:t==="learn"&&this.settings.masterMode?!!this.progress.phraseMastered[ct(this.phrases[e])]:!1}_beginPlay(){this._hideOverlay(),this._resetRun();const e=this.deps.getCtx();e&&!this._synth?this._synth=new Ns(e):e&&this._synth&&this._synth.ctx!==e&&(this._synth.dispose(),this._synth=new Ns(e)),this._applyVolumes(),this._seek(this.rangeStart-this._countInSec),this._state="playing",this.btnPause.textContent="Pause",this.btnPause.disabled=!1}_applyVolumes(){if(!this._synth)return;const e=this.settings;this._synth.setVolumes({guide:e.guide?e.guideVolume:0,backing:e.backing?e.backingVolume:0,click:e.click?e.clickVolume:0})}_now(){const e=this.deps.getCtx();return e&&e.state==="running"?e.currentTime:performance.now()/1e3}_clockIsCtx(){const e=this.deps.getCtx();return!!(e&&e.state==="running")}_seek(e){var t;this._anchorSong=e,this._anchorClock=this._now(),this._anchorIsCtx=this._clockIsCtx(),this._scheduledUntil=e,(t=this._synth)==null||t.stopAll(),this._nextBeat=Math.ceil(e/this._clickSec-1e-6)}get songSec(){if(this._state==="paused"||this._state!=="playing")return this._pausedAt??this._anchorSong??0;if(this._anchorIsCtx!==this._clockIsCtx()){const e=this._anchorSong;this._seek(e)}return this._anchorSong+(this._now()-this._anchorClock)*this.speed}_setSpeed(e){const t=this.songSec;this.speed=e,this.speedVal.textContent=`${Math.round(e*100)}%`,this._state==="playing"&&this._seek(t)}pause(){var e;this._state==="playing"&&(this._pausedAt=this.songSec,this._state="paused",(e=this._synth)==null||e.stopAll(),this.btnPause.textContent="Resume",this._showPauseMenu())}resume(){if(this._state!=="paused")return;this._hideOverlay();const e=this._pausedAt-2*this.beatSec;this._state="playing",this._pausedAt=null,this._seek(Math.max(this.rangeStart-this._countInSec,e)),this.btnPause.textContent="Pause"}restart(){this.chart&&(this._pausedAt=null,this._beginPlay())}exit(){var e;this.stop(),(e=this.onExit)==null||e.call(this)}stop(){var e;this._state="idle",(e=this._synth)==null||e.stopAll(),this._hideOverlay(),document.removeEventListener("keydown",this._onKey),this._raf&&cancelAnimationFrame(this._raf),this._raf=null}_handleKey(e){e.target&&(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")||(e.code==="Space"?(e.preventDefault(),this._state==="playing"?this.pause():this._state==="paused"&&this.resume()):e.key==="Escape"?this._state==="playing"?this.pause():this.exit():(e.key==="r"||e.key==="R")&&this.restart())}update(e){this._freq=e,this._freqTime=performance.now(),this._state==="tuning"?this._updateTuning(e):this._state==="playing"&&this._judge(e)}_evalSec(){return this.songSec-this.settings.latencyMs/1e3*this.speed}_visible(e){const s=this.phrases[e.phrase].level??this._levelFor(e.phrase);return e.minLevel<=s}_judge(e){const t=this._evalSec(),s=Ea*this.speed,n=xn*this.speed,o=this.settings.tolerance;let a=null;e&&(a=69+12*Math.log2(e/440));for(const r of this.notes){if(r.state!=="pending"||r.sec<this.rangeStart-1e-6||r.sec>=this.rangeEnd-1e-6)continue;if(r.sec-s>t)break;if(!this._visible(r))continue;const l=r.sec+Math.max(Math.min(r.durSec,.6*this.speed),.12*this.speed)+n;if(t>l){this._registerMiss(r);continue}if(a==null)continue;const h=(a-r.midi)*100;if(Math.abs(h)<=o){r.firstMatch==null&&(r.firstMatch=t),r.frames++,r.cents=r.cents==null?h:r.cents*.6+h*.4;const d=r.durSec/this.speed<.18?1:2;r.frames>=d&&this._registerHit(r);break}}for(const r of this.notes)if(r.state==="hit"&&!(r.sec+r.durSec<t)){if(r.sec-s>t)break;r.holding=a!=null&&Math.abs((a-r.midi)*100)<=o}this._evaluatePhrases(t)}_registerHit(e){e.state="hit";const t=(e.firstMatch-e.sec)/this.speed,s=Math.abs(t)<.08&&Math.abs(e.cents??0)<20;e.grade=s?"perfect":"good",this.hits++,s&&this.perfects++,this.streak++,this.consecMiss=0,this.bestStreak=Math.max(this.bestStreak,this.streak),this.multiplier=Math.min(4,1+Math.floor(this.streak/10)),this.score+=(s?150:100)*this.multiplier;const n=this.phrases[e.phrase];n.hits++,n.total++;const o=this._notePos(e,0);this._burst(o.x,o.y,this._colorOf(e.string),s?22:12);let a=s?"Perfect":t<0?"Early":"Late";!s&&Math.abs(e.cents??0)>=20&&Math.abs(t)<.08&&(a=e.cents>0?"Sharp":"Flat"),this._popup(o.x,o.y-30,a,s?"#9fd8a4":"#f0d58a"),this.streak>0&&this.streak%25===0&&this._popup(this._w/2,this._h*.3,`${this.streak} note streak!`,"#f5f0e8",1.6)}_registerMiss(e){e.state="miss",this.misses++,this.streak=0,this.multiplier=1,this.consecMiss++;const t=this.phrases[e.phrase];t.total++;const s=this._notePos(e,0);this._popup(s.x,s.y-30,"Miss","#e48a8a"),this.opts.mode==="score"&&this.consecMiss>=3&&(this.consecMiss=0,this.strikes++,this._popup(this._w/2,this._h*.35,`STRIKE ${this.strikes}`,"#e06b6b",2),this.strikes>=Bt[this.opts.difficulty].strikes&&(this.failed=!0,this._finish()))}_evaluatePhrases(e){const t=this.opts.mode;for(let s=0;s<this.phrases.length;s++){const n=this.phrases[s];if(n.level==null&&n.sec-gs*this.speed<=this.songSec&&(n.level=this._levelFor(s),n.faded=this._isMasterFade(s)),n.evaluated||e<n.endSec+xn*this.speed+.05)continue;if(n.sec<this.rangeStart-1e-6||n.endSec>this.rangeEnd+1e-6){n.evaluated=!0;continue}if(n.evaluated=!0,n.total===0)continue;const o=n.hits/n.total;if(n.acc=o,t==="learn"||t==="riff"&&this.opts.riff.level==="dynamic"){const a=ct(n),r=this._levelByKey[a];o>=.85&&r<be?(this._levelByKey[a]=r+1,this._popup(this._w/2,this._h*.22,"LEVEL UP","#a9c8ee",1.8)):o>=.9&&r===be?this.progress.phraseMastered[a]?n.faded&&(this.progress.phraseMasterCleared=this.progress.phraseMasterCleared||{},this.progress.phraseMasterCleared[a]=!0):(this.progress.phraseMastered[a]=!0,this._popup(this._w/2,this._h*.22,"PHRASE MASTERED","#c9b6ec",2)):o<.4&&r>0&&(this._levelByKey[a]=r-1,this._popup(this._w/2,this._h*.22,"Level down","#e8b98a",1.4))}}}_schedule(){var l;if(!this._synth||!this._clockIsCtx()||this._state!=="playing")return;const e=.3*this.speed,t=this._scheduledUntil,s=this.songSec+e;if(s<=t)return;const n=h=>this._anchorClock+(h-this._anchorSong)/this.speed,o=this._now(),a=this._clickSec;for(;this._nextBeat*a<s;){const h=this._nextBeat*a;if(h>=t-1e-6&&h<=this.rangeEnd+1e-6){const d=h<this.rangeStart-1e-6;if(this.settings.click||d){const c=d?!1:this._barStartSecs.has(Math.round(h*1e3)),u=n(h);u>=o-.01&&this._synth.click(u,c,d&&!this.settings.click?this.settings.clickVolume:null)}}this._nextBeat++}for(const h of this.notes){if(h.sec<t||h.sec>=s||h.sec<this.rangeStart-1e-6||h.sec>=this.rangeEnd-1e-6||!this._visible(h))continue;const d=n(h.sec);d>=o-.01&&this._synth.note(h.midi,d,h.durSec/this.speed)}const r=this.chart.chords;if(r.length>0)for(let h=0;h<r.length;h++){const d=r[h],c=d.start*this.beatSec;if(c<t||c>=s||c<this.rangeStart-1e-6||c>=this.rangeEnd-1e-6)continue;const u=(((l=r[h+1])==null?void 0:l.start)??this.chart.totalBeats)*this.beatSec,p=n(c);p>=o-.01&&this._synth.chord(d.symbol,p,Math.min(u,this.rangeEnd)/this.speed-c/this.speed)}else for(const h of this.chart.bars){const d=h.start*this.beatSec;if(d<t||d>=s||d<this.rangeStart-1e-6||d>=this.rangeEnd-1e-6)continue;const c=n(d);c>=o-.01&&this._synth.drone(this.chart.key.tonicPc,c,h.dur*this.beatSec/this.speed)}this._scheduledUntil=s}_loop(){this._raf&&cancelAnimationFrame(this._raf);const e=()=>{this._raf=requestAnimationFrame(e),this._state==="playing"&&(performance.now()-this._freqTime>100&&this._judge(null),this._schedule(),this._checkEnd()),this._render(),this._renderTimeline(),this._updateHud()};e()}_checkEnd(){const e=this.songSec;if(this.opts.mode==="riff"){e>=this.rangeEnd+.4*this.speed&&this._riffLoop();return}e>=this.endSec+1.2*this.speed&&this._finish()}_riffLoop(){const e=this.opts.riff;let t=0,s=0;for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state==="hit"&&s++,(o.state==="hit"||o.state==="miss")&&t++);const n=t?s/t:0;if(this.loopCount++,this.loopStats.push({acc:n,speed:this.speed}),e.trainer&&n>=.9&&this.speed<1){const o=Math.min(1,Math.round((this.speed+.05)*100)/100);this.speed=o,this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this._popup(this._w/2,this._h*.25,`Speed up → ${Math.round(o*100)}%`,"#a9c8ee",1.8)}this._popup(this._w/2,this._h*.4,`Loop ${this.loopCount}: ${Math.round(n*100)}%`,"#f5f0e8",1.6);for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state="pending",o.frames=0,o.firstMatch=null,o.cents=null);for(const o of this.phrases)o.evaluated=!1,o.hits=0,o.total=0,o.level=null;this._saveDynamicLevels(),this._seek(this.rangeStart-2*this.beatSec)}_saveDynamicLevels(){(this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic")&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery(),wn(this.song.id,this.progress))}_recomputeMastery(){var s;const e=Object.keys(this._levelByKey);if(e.length===0)return;let t=0;for(const n of e){let a=(this._levelByKey[n]??0)/be*100;this.progress.phraseMastered[n]&&(a=100),(s=this.progress.phraseMasterCleared)!=null&&s[n]&&(a=110),t+=a}this.progress.mastery=Math.round(t/e.length)}_finish(){var a;if(this._state==="results")return;this._pausedAt=this.songSec,this._state="results",this.btnPause.disabled=!0,(a=this._synth)==null||a.stopAll();const e=this.hits+this.misses,t=e?this.hits/e:0,s=this.progress;s.plays=(s.plays||0)+1,s.lastPlayed=Date.now(),s.bestAccuracy=Math.max(s.bestAccuracy||0,Math.round(t*100)),s.bestStreak=Math.max(s.bestStreak||0,this.bestStreak);let n=null,o=!1;if(this.opts.mode==="score"){const r=this.opts.difficulty;this.failed||(n=t>=.98?"platinum":t>=.9?"gold":t>=.75?"silver":t>=.5?"bronze":null),(s.bestScore[r]||0)<this.score&&(s.bestScore[r]=this.score,o=!0);const l={bronze:1,silver:2,gold:3,platinum:4};n&&l[n]>(l[s.medal[r]]||0)&&(s.medal[r]=n)}this.opts.mode==="learn"&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery()),wn(this.song.id,s),this._showResults({acc:t,medal:n,newBest:o})}_colorOf(e){var t;return Ba((t=this.preset)==null?void 0:t.strings[e],e)}_geometry(){const e=this._w,t=this._h,s=this.preset?this.preset.strings.length:4,n=t<360,o=t*(n?.56:.6),a=t*.86,r=(a-o)/Math.max(1,s-1||1),l=a+r*.55,h={x:e/2,y:t*.04},d=e<520?7:9,c=Math.max(26,e*.08),u=(e-c-Math.max(12,e*.08))/d,p=(1/.1-1)/(gs*this.speed);return{W:e,H:t,nStr:s,nearTop:o,nearBottom:a,rowH:r,floorY:l,vp:h,span:d,left:c,colW:u,k:p}}_project(e,t,s,n){const o=1/(1+Math.max(-.4/n.k,s)*n.k);return{x:n.vp.x+(e-n.vp.x)*o,y:n.vp.y+(t-n.vp.y)*o,f:o}}_rowY(e,t){return t.nearTop+e*t.rowH}_colX(e,t){return t.left+(e-this._cam+.5)*t.colW}_notePos(e,t){const s=this._geometry();return this._project(this._colX(e.offset,s),this._rowY(e.string,s),t,s)}_render(){const e=this.canvas.getContext("2d");if(!e||!this._w)return;const t=this._dpr||1;e.setTransform(t,0,0,t,0,0);const s=this._geometry(),{W:n,H:o}=s,a=e.createLinearGradient(0,0,0,o);if(a.addColorStop(0,"#111a2e"),a.addColorStop(.6,"#1a2744"),a.addColorStop(1,"#1e3a6e"),e.fillStyle=a,e.fillRect(0,0,n,o),!this.chart)return;const r=this.songSec,l=this._state==="playing"?this._evalSec():r,h=gs*this.speed;let d=1/0,c=-1/0,u=null;for(const y of this.notes)if(!(y.sec+y.durSec<r-.2)){if(y.sec>r+h*.8)break;this._visible(y)&&(u===null&&y.offset>0&&(u=y.base),y.offset>0&&(d=Math.min(d,y.offset),c=Math.max(c,y.offset)))}let p=this._cam;d!==1/0&&(d-1<this._cam&&(p=Math.max(0,d-1)),c+1>this._cam+s.span&&(p=Math.max(0,c+1-s.span)),c<=s.span-1&&(p=0)),this._cam+=(p-this._cam)*.08,this._anchorBase=u??this._anchorBase??0;const f=y=>y-r,m=Math.floor(this._cam),g=Math.ceil(this._cam+s.span),v=this._project(this._colX(m-.5,s),s.floorY,0,s),k=this._project(this._colX(g+.5,s),s.floorY,0,s),F=this._project(this._colX(m-.5,s),s.floorY,h,s),w=this._project(this._colX(g+.5,s),s.floorY,h,s),A=e.createLinearGradient(0,F.y,0,v.y);A.addColorStop(0,"rgba(236,229,216,0)"),A.addColorStop(1,"rgba(236,229,216,0.07)"),e.fillStyle=A,e.beginPath(),e.moveTo(v.x,v.y),e.lineTo(k.x,k.y),e.lineTo(w.x,w.y),e.lineTo(F.x,F.y),e.closePath(),e.fill();const D=this._anchorBase;{const y=this._project(this._colX(D+.5,s),s.floorY,0,s),$=this._project(this._colX(D+8.5,s),s.floorY,0,s),N=this._project(this._colX(D+8.5,s),s.floorY,h*.6,s),j=this._project(this._colX(D+.5,s),s.floorY,h*.6,s),te=e.createLinearGradient(0,j.y,0,y.y);te.addColorStop(0,"rgba(196,154,42,0)"),te.addColorStop(1,"rgba(196,154,42,0.14)"),e.fillStyle=te,e.beginPath(),e.moveTo(y.x,y.y),e.lineTo($.x,$.y),e.lineTo(N.x,N.y),e.lineTo(j.x,j.y),e.closePath(),e.fill()}for(let y=m;y<=g+1;y++){const $=this._project(this._colX(y-.5,s),s.floorY,0,s),N=this._project(this._colX(y-.5,s),s.floorY,h,s),j=y-D===2||y-D===4||y-D===5||y-D===7;e.strokeStyle=j?"rgba(236,229,216,0.25)":"rgba(236,229,216,0.1)",e.lineWidth=1,e.beginPath(),e.moveTo($.x,$.y),e.lineTo(N.x,N.y),e.stroke()}const G=Math.floor(r/this.beatSec),B=Math.ceil((r+h)/this.beatSec),T=this.chart.bars,x=new Set(T.map(y=>Math.round(y.start*1e3)));for(let y=G;y<=B;y++){const $=y*this.beatSec,N=f($);if(N<-.05||N>h)continue;const j=x.has(Math.round(y*1e3)),te=this._project(this._colX(m-.5,s),s.floorY,N,s),J=this._project(this._colX(g+.5,s),s.floorY,N,s);e.strokeStyle=j?"rgba(236,229,216,0.38)":"rgba(236,229,216,0.12)",e.lineWidth=j?2*te.f+.5:1,e.beginPath(),e.moveTo(te.x,te.y),e.lineTo(J.x,J.y),e.stroke()}e.textAlign="left";for(const y of this.phrases){const $=f(y.sec);if($<0||$>h)continue;const N=this._project(this._colX(g+.6,s),s.floorY,$,s);e.fillStyle="rgba(236,229,216,0.65)",e.font=`600 ${Math.max(9,14*N.f)}px ${Ge}`,e.fillText(y.name,Math.min(n-60,N.x+4),N.y-4)}const _=s.nStr;for(let y=0;y<_;y++){const $=this._rowY(y,s),N=this._project(this._colX(m-.5,s),$,0,s),j=this._project(this._colX(g+.5,s),$,0,s);e.strokeStyle=this._colorOf(y),e.globalAlpha=.85,e.lineWidth=2.5+(_-y)*.5,e.beginPath(),e.moveTo(N.x,$),e.lineTo(j.x,$),e.stroke(),e.globalAlpha=1,e.fillStyle=this._colorOf(y),e.font=`700 13px ${Ge}`,e.textAlign="left",e.fillText(this.preset.strings[y].name,6,$+4)}e.textAlign="center",e.font=`600 11px ${Ge}`;for(let y=Math.max(0,m);y<=g;y++){const $=this._colX(y,s),N=y-D;e.fillStyle=N>=1&&N<=8?"rgba(232,206,140,0.9)":"rgba(236,229,216,0.4)",e.fillText(String(y),$,s.floorY+14)}e.fillStyle="rgba(232,206,140,0.9)",e.font=`600 11px ${Ge}`,e.textAlign="left",e.fillText(`${Ho(this._positionOfBase(D))} position`,10,38);const M=[];for(const y of this.notes)if(!(y.sec+y.durSec<r-.4*this.speed)){if(y.sec>r+h)break;y.sec<this.rangeStart-1e-6||y.sec>=this.rangeEnd-1e-6||this._visible(y)&&M.push(y)}for(let y=M.length-1;y>=0;y--)this._drawNote(e,M[y],r,s,h);if(this._drawPitchCursor(e,s,l),this._drawFx(e),this._state==="playing"&&r<this.rangeStart){const y=Math.ceil((this.rangeStart-r)/this._clickSec-1e-6);y>0&&(e.fillStyle="rgba(245,240,232,0.92)",e.font=`700 ${Math.min(96,o*.22)}px ${Ge}`,e.textAlign="center",e.fillText(String(y),n/2,o*.4))}const S=this.phrases.find(y=>r>=y.sec&&r<y.endSec);if(e.textAlign="left",e.fillStyle="rgba(236,229,216,0.85)",e.font=`600 13px ${Ge}`,S){const y=S.level??this._levelFor(this.phrases.indexOf(S)),$=this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic"?` · Level ${y}/${be}`:"";e.fillText(`${S.name}${$}${S.faded?" · MASTER MODE":""}`,10,20)}e.textAlign="right",e.fillText(`${Mn(Math.max(0,r)/this.speed)} / ${Mn(this.endSec/this.speed)}`,n-10,20)}_positionOfBase(e){const t=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];return t[Math.max(0,Math.min(t.length-1,Math.round(e)))]}_drawNote(e,t,s,n,o){const a=t.sec-s,r=t.sec+t.durSec-s,l=this._colorOf(t.string),h=this._rowY(t.string,n),d=t.offset===0,c=Math.floor(this._cam),u=Math.ceil(this._cam+n.span);let p=1;if(this.phrases[t.phrase].faded&&(p=Math.max(0,Math.min(1,(a/o-.35)/.25))),t.state==="miss"&&(p*=.35),p<=.01&&t.state!=="hit")return;if(e.save(),e.globalAlpha=p,t.durSec>.3*this.beatSec*2||t.durSec/this.speed>.35){const A=Math.max(0,a),D=Math.min(o,r);if(D>A){const G=d?null:this._colX(t.offset,n),B=d?null:n.colW*.22,T=d?null:this._project(G-B,h,A,n),x=d?null:this._project(G+B,h,A,n),_=d?null:this._project(G+B,h,D,n),M=d?null:this._project(G-B,h,D,n);if(e.fillStyle=l,e.globalAlpha=p*(t.state==="hit"?t.holding?.85:.45:.4),!d)e.beginPath(),e.moveTo(T.x,T.y),e.lineTo(x.x,x.y),e.lineTo(_.x,_.y),e.lineTo(M.x,M.y),e.closePath(),e.fill();else{const S=this._project(this._colX(c,n),h,A,n),y=this._project(this._colX(u,n),h,A,n),$=this._project(this._colX(c,n),h,D,n),N=this._project(this._colX(u,n),h,D,n);e.globalAlpha=p*.18,e.beginPath(),e.moveTo(S.x,S.y),e.lineTo(y.x,y.y),e.lineTo(N.x,N.y),e.lineTo($.x,$.y),e.closePath(),e.fill()}e.globalAlpha=p}}if(t.state==="hit"){e.restore();return}a<-.02&&t.state;const m=Math.max(0,a);if(d){const A=this._project(this._colX(c+.1,n),h,m,n),D=this._project(this._colX(u-.1,n),h,m,n),G=n.rowH*.32*A.f+3;if(e.fillStyle=l,e.globalAlpha=p*.85,this._roundRect(e,A.x,A.y-G/2,D.x-A.x,G,G/2),e.fill(),e.globalAlpha=p,e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,18*A.f)}px ${Ge}`,e.textAlign="center",e.fillText("0",(A.x+D.x)/2,A.y+6*A.f),this.settings.showNoteNames&&A.f>.35){const B=Yt(t.midi);e.fillStyle="rgba(255,255,255,0.85)",e.font=`600 ${Math.max(8,12*A.f)}px ${Ge}`,e.fillText(`${B.name}${B.octave}`,(A.x+D.x)/2+40*A.f,A.y-G)}e.restore();return}const g=this._project(this._colX(t.offset,n),h,m,n),v=this._project(this._colX(t.offset,n),n.floorY,m,n),k=n.colW*.78*g.f,F=Math.min(n.rowH*.8,n.colW*.6)*g.f+4;e.strokeStyle=l,e.globalAlpha=p*.35,e.lineWidth=Math.max(1,3*g.f),e.beginPath(),e.moveTo(g.x,g.y),e.lineTo(v.x,v.y),e.stroke(),e.fillStyle=l,e.globalAlpha=p*.25,e.beginPath(),e.ellipse(v.x,v.y,k*.45,3*g.f+1,0,0,Math.PI*2),e.fill(),e.globalAlpha=p;const w=e.createLinearGradient(0,g.y-F/2,0,g.y+F/2);if(w.addColorStop(0,"#f5f0e8"),w.addColorStop(.25,l),w.addColorStop(1,l),e.fillStyle=w,this._roundRect(e,g.x-k/2,g.y-F/2,k,F,Math.min(8,F/3)),e.fill(),e.strokeStyle=t.state==="miss"?"#e06b6b":"rgba(245,240,232,0.9)",e.lineWidth=Math.max(1,2*g.f),e.stroke(),e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,F*.62)}px ${Ge}`,e.textAlign="center",e.fillText(String(t.finger),g.x,g.y+F*.22),this.settings.showNoteNames&&g.f>.3){const A=Yt(t.midi);e.fillStyle="rgba(255,255,255,0.9)",e.font=`600 ${Math.max(8,12*g.f)}px ${Ge}`,e.fillText(`${A.name}${A.octave}`,g.x,g.y-F/2-4*g.f)}e.restore()}_drawPitchCursor(e,t,s){if(!(this._freq&&performance.now()-this._freqTime<150))return;const o=69+12*Math.log2(this._freq/440);let a=null;for(const p of this.notes)if(!(p.state!=="pending"||!this._visible(p))&&!(p.sec+p.durSec<s-.2)){a=p;break}let r;if(a&&Math.abs(a.sec-s)<1.2*this.speed)r=a.string;else{r=0;const p=this.chart.openMidis;for(let f=p.length-1;f>=0;f--)if(o>=p[f]-.5){r=f;break}}const l=o-this.chart.openMidis[r];if(l<-1||l>20)return;const h=this._colX(l,t),d=this._rowY(r,t);let c="#c9d3e6",u="";if(a&&a.string===r){const p=(o-a.midi)*100;Math.abs(p)<=this.settings.tolerance?c="#8fd19a":c="#e8b25f",Math.abs(p)<150&&(u=`${p>0?"+":""}${Math.round(p)}¢`)}e.save(),e.shadowColor=c,e.shadowBlur=16,e.strokeStyle=c,e.lineWidth=3,e.beginPath(),e.arc(h,d,11,0,Math.PI*2),e.stroke(),e.restore(),u&&(e.fillStyle=c,e.font=`700 11px ${Ge}`,e.textAlign="center",e.fillText(u,h,d+26))}_roundRect(e,t,s,n,o,a){e.beginPath(),e.moveTo(t+a,s),e.arcTo(t+n,s,t+n,s+o,a),e.arcTo(t+n,s+o,t,s+o,a),e.arcTo(t,s+o,t,s,a),e.arcTo(t,s,t+n,s,a),e.closePath()}_burst(e,t,s,n){for(let o=0;o<n;o++){const a=Math.random()*Math.PI*2,r=1.5+Math.random()*4;this._particles.push({x:e,y:t,vx:Math.cos(a)*r,vy:Math.sin(a)*r-2,life:1,color:s})}}_popup(e,t,s,n,o=1){this._popups.push({x:e,y:t,text:s,color:n,life:1,scale:o})}_drawFx(e){for(const t of this._particles)t.x+=t.vx,t.y+=t.vy,t.vy+=.15,t.life-=.03,e.globalAlpha=Math.max(0,t.life),e.fillStyle=t.color,e.fillRect(t.x-2,t.y-2,4,4);this._particles=this._particles.filter(t=>t.life>0),e.textAlign="center";for(const t of this._popups)t.y-=.6,t.life-=.018,e.globalAlpha=Math.max(0,Math.min(1,t.life*1.5)),e.fillStyle=t.color,e.font=`800 ${Math.round(15*t.scale)}px ${Ge}`,e.fillText(t.text,t.x,t.y);this._popups=this._popups.filter(t=>t.life>0).slice(-14),e.globalAlpha=1}_renderTimeline(){const e=this.timeline,t=e.getContext("2d");if(!t||!this.chart)return;const s=this._dpr||1,n=e.width/s,o=e.height/s;t.setTransform(s,0,0,s,0,0),t.clearRect(0,0,n,o),t.fillStyle="#e2dace",t.fillRect(0,0,n,o);const a=this.endSec||1;for(let l=0;l<this.phrases.length;l++){const h=this.phrases[l],d=h.sec/a*n,c=h.endSec/a*n,u=h.level??this._levelFor(l),p=ct(h),f=this.opts.mode==="learn"&&this.progress.phraseMastered[p],m=h.sec>=this.rangeStart-1e-6&&h.endSec<=this.rangeEnd+1e-6,g=.25+.75*(u/be);t.fillStyle=m?f?"#6b4c9a":h.evaluated&&h.acc!=null?h.acc>=.85?"#228b22":h.acc>=.5?"#c49a2a":"#b83a3a":"#5a6a88":"rgba(90,106,136,0.25)",t.fillRect(d+1,o-o*g,Math.max(1,c-d-2),o*g)}const r=Math.max(0,this.songSec)/a*n;t.fillStyle="#1a2744",t.fillRect(r-1,0,2,o)}_updateHud(){if(!this.chart||this._state==="idle")return;const e=(this.hits||0)+(this.misses||0);this.stScore.v.textContent=(this.score||0).toLocaleString(),this.stMult.v.textContent=`×${this.multiplier||1}`,this.stStreak.v.textContent=String(this.streak||0),this.stAcc.v.textContent=e?`${Math.round(this.hits/e*100)}%`:"—";const t=this.opts.mode==="score"?Bt[this.opts.difficulty].strikes:0;this.stStrikes.v.textContent=t?`${"✕".repeat(this.strikes||0)}${"·".repeat(Math.max(0,t-(this.strikes||0)))}`:""}_hideOverlay(){this.overlay.classList.add("hidden"),this.overlay.replaceChildren()}_showOverlay(...e){this.overlay.replaceChildren(...e),this.overlay.classList.remove("hidden")}_showTuningCheck(){this._state="tuning";const e=z("div","sp-card");e.append(z("h3",null,"Tune Up")),e.append(z("p","sp-muted",`Play each open string. This song is arranged for ${this.preset.label}.`));const t=z("div","sp-tune-list");this._tuneRows=this.preset.strings.map((a,r)=>{const l=z("div","sp-tune-row"),h=z("span","sp-tune-name",`${a.name}${a.octave}`);h.style.color=this._colorOf(r);const d=z("div","sp-tune-meter"),c=z("div","sp-tune-needle");d.appendChild(c);const u=z("span","sp-tune-val","—");return l.append(h,d,u),t.appendChild(l),{row:l,needle:c,val:u,freq:a.frequency,okFrames:0,done:!1}}),e.appendChild(t);const s=z("div","sp-card-btns"),n=z("button","sp-btn sp-btn-primary","Start song");n.addEventListener("click",()=>this._beginPlay());const o=z("button","sp-btn","Always skip tuning");o.addEventListener("click",()=>{this.settings.tuningCheck=!1,us(this.settings),this._beginPlay()}),s.append(n,o),e.appendChild(s),this._showOverlay(e)}_updateTuning(e){if(this._tuneRows){for(const t of this._tuneRows){if(!e)continue;const s=1200*Math.log2(e/t.freq);if(Math.abs(s)>80)continue;const n=Math.max(-50,Math.min(50,s));t.needle.style.left=`${50+n}%`,t.val.textContent=`${s>0?"+":""}${Math.round(s)}¢`,Math.abs(s)<8?t.okFrames++:t.okFrames=Math.max(0,t.okFrames-1),t.okFrames>12&&!t.done&&(t.done=!0,t.row.classList.add("ok"),t.val.textContent="✓ in tune")}this._tuneRows.every(t=>t.done)&&(this._tuneRows=null,setTimeout(()=>{this._state==="tuning"&&this._beginPlay()},600))}}_showPauseMenu(){const e=z("div","sp-card");e.append(z("h3",null,"Paused"));const t=z("div","sp-card-btns sp-card-btns--col"),s=z("button","sp-btn sp-btn-primary","Resume");s.addEventListener("click",()=>this.resume());const n=z("button","sp-btn","Restart");n.addEventListener("click",()=>this.restart());const o=z("button","sp-btn","Riff Repeater this phrase");o.addEventListener("click",()=>{var m;const p=this._pausedAt??0;let f=this.phrases.findIndex(g=>p>=g.sec&&p<g.endSec);f<0&&(f=0),this.stop(),(m=this.onRiffRequest)==null||m.call(this,this.song,f,f)});const a=z("button","sp-btn","Back to library");a.addEventListener("click",()=>this.exit()),t.append(s,n,o,a),e.appendChild(t);const r=z("label","sp-setting");r.append(z("span",null,"Latency offset"));const l=z("input");l.type="range",l.min="0",l.max="300",l.step="10",l.value=String(this.settings.latencyMs);const h=z("span",null,`${this.settings.latencyMs} ms`);l.addEventListener("input",()=>{this.settings.latencyMs=Number(l.value),h.textContent=`${l.value} ms`,us(this.settings)}),r.append(l,h);const d=z("label","sp-setting");d.append(z("span",null,"Pitch tolerance"));const c=z("input");c.type="range",c.min="10",c.max="60",c.step="5",c.value=String(this.settings.tolerance);const u=z("span",null,`±${this.settings.tolerance}¢`);c.addEventListener("input",()=>{this.settings.tolerance=Number(c.value),u.textContent=`±${c.value}¢`,us(this.settings)}),d.append(c,u),e.append(r,d),this._showOverlay(e)}_showResults({acc:e,medal:t,newBest:s}){const n=z("div","sp-card sp-results"),o=this.failed?"Song Failed":"Song Complete";n.append(z("h3",null,o)),n.append(z("div","sp-muted",this.title));const a=z("div","sp-res-grid"),r=(p,f)=>{const m=z("div","sp-res-item");m.append(z("div","sp-res-value",f),z("div","sp-res-label",p)),a.appendChild(m)};if(r("Accuracy",`${Math.round(e*100)}%`),r("Notes hit",`${this.hits}/${this.hits+this.misses}`),r("Best streak",String(this.bestStreak)),r("Perfect",String(this.perfects)),this.opts.mode==="score"&&r("Score",this.score.toLocaleString()),this.opts.mode==="learn"&&r("Mastery",`${this.progress.mastery}%`),n.appendChild(a),t){const p=z("div",`sp-medal sp-medal--${t}`,`${t.toUpperCase()} MEDAL`);n.appendChild(p)}s&&n.appendChild(z("div","sp-newbest","New high score!"));const l=z("div","sp-res-phrases");let h=null;this.phrases.forEach((p,f)=>{if(p.total===0)return;const m=p.hits/p.total;(!h||m<h.a)&&(h={i:f,a:m});const g=z("div","sp-res-phrase");g.title=`${p.name}: ${Math.round(m*100)}%`;const v=z("div","sp-res-phrase-fill");v.style.height=`${Math.max(6,m*100)}%`,v.style.background=m>=.85?"var(--green)":m>=.5?"var(--yellow)":"var(--red)",g.appendChild(v),l.appendChild(g)}),n.appendChild(l);const d=z("div","sp-card-btns"),c=z("button","sp-btn sp-btn-primary","Play again");if(c.addEventListener("click",()=>this.restart()),d.appendChild(c),h&&h.a<.9){const p=z("button","sp-btn",`Practice "${this.phrases[h.i].name}"`);p.addEventListener("click",()=>{var f;this.stop(),(f=this.onRiffRequest)==null||f.call(this,this.song,h.i,h.i)}),d.appendChild(p)}const u=z("button","sp-btn","Library");u.addEventListener("click",()=>this.exit()),d.appendChild(u),n.appendChild(d),this._showOverlay(n)}static noteFreq(e){return Se(e)}}const Ga={C:0,D:2,E:4,F:5,G:7,A:9,B:11},va=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"],Ca=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"],st=[{name:"G",midi:55},{name:"D",midi:62},{name:"A",midi:69},{name:"E",midi:76}],wa={G:0,D:1,A:2,E:3};function ot(i){const e=/^([A-Ga-g])([#b♯♭]?)(-?\d)$/.exec(i);if(!e)throw new Error(`Bad note "${i}"`);const t=e[2]==="#"||e[2]==="♯"?1:e[2]==="b"||e[2]==="♭"?-1:0;return(Number(e[3])+1)*12+Ga[e[1].toUpperCase()]+t}function Fa(i,e=!1){return`${(e?Ca:va)[(i%12+12)%12]}${Math.floor(i/12)-1}`}function Sn(i,e=1){const t=[];for(const s of i.trim().split(/\s+/)){if(!s||s==="|")continue;let n=s,o=e,a=null;const r=n.indexOf(":");r>=0&&(o=Number(n.slice(r+1)),n=n.slice(0,r));let l=null;const h=n.indexOf("^");h>=0&&(l=Number(n.slice(h+1)),n=n.slice(0,h));const d=n.indexOf("@");if(d>=0&&(a=wa[n.slice(d+1).toUpperCase()],n=n.slice(0,d)),n==="r"){t.push({midi:null,midis:[],beats:o,string:null,pos:null,flat:!1,rest:!0});continue}const c=n.split("+"),u=c.map(ot);t.push({midi:u[0],midis:u,beats:o,string:a,pos:l,flat:c.some(p=>/b|♭/.test(p.slice(1))),rest:!1})}return t}const Ln=19,Tn=[1,1,1,2,2,3,3,4,5,5,6,6,7,8,8,9,9,10,10,11];function _a(i){return i===-1||i===0?1:i===1||i===2?2:i===3||i===4?3:i===5||i===6?4:null}function As(i){return Tn[Math.max(0,Math.min(Tn.length-1,i))]}function $n(i,e={}){const t=e.minPos??1,s=e.maxPos??11,n=i.filter(h=>!h.rest);if(n.length===0)return i;const o=n.map(h=>{const d=[],c=h.midis.length>1?Math.min(...h.midis):h.midi;for(let u=0;u<4;u++){if(h.string!=null&&h.string!==u)continue;const p=c-st[u].midi;if(!(p<0)){if(p===0&&!e.noOpen){for(let f=1;f<=Ln;f++){const m=As(f);m<t||m>s||h.pos!=null&&m!==h.pos||d.push({s:u,h:f,finger:0,cost:f>=5?.8:0,open:!0})}continue}for(let f=1;f<=Ln;f++){const m=As(f);if(h.pos!=null?m!==h.pos:m<t||m>s)continue;const g=_a(p-f);if(g==null)continue;let v=.04*f+(m>1?.6:0);const k=p-f;k===6&&(v+=1.2),k===5&&f<=2&&u<3&&(v+=.8),k===-1&&(v+=.25),f===1&&(v+=.2),(f===6||f===9||f===11)&&(v+=.3),d.push({s:u,h:f,finger:g,cost:v,open:!1})}}}return d.length===0&&d.push({s:3,h:2,finger:4,cost:99,open:!1}),d}),a=o.map(h=>h.map(()=>({cost:1/0,prev:-1})));o[0].forEach((h,d)=>{a[0][d].cost=h.cost});for(let h=1;h<o.length;h++)for(let d=0;d<o[h].length;d++){const c=o[h][d];for(let u=0;u<o[h-1].length;u++){const p=a[h-1][u].cost;if(p===1/0)continue;const f=o[h-1][u];let m=Math.abs(c.s-f.s)*.3;if(c.h!==f.h){if(c.open)continue;m+=2+.08*Math.abs(c.h-f.h),c.s!==f.s&&(m+=1)}const g=p+c.cost+m;g<a[h][d].cost&&(a[h][d]={cost:g,prev:u})}}const r=o.length-1;let l=0;for(let h=1;h<a[r].length;h++)a[r][h].cost<a[r][l].cost&&(l=h);for(let h=r;h>=0;h--){const d=o[h][l],c=n[h];c.string=d.s,c.finger=d.finger,c.position=d.open?null:As(d.h),c.offset=(c.midis.length>1?Math.min(...c.midis):c.midi)-st[d.s].midi,l=a[h][l].prev}return i}const ka=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],xa=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"],es={major:[2,2,1,2,2,2,1],minor:[2,1,2,2,1,2,2],harmonic:[2,1,2,2,1,3,1],melodic:[2,1,2,2,2,2,1]},Ma={major:[4,3,5],minor:[3,4,5],dom7:[4,3,3,2],dim7:[3,3,3,3]};function zt(i,e=!1,t=null){const s=`${(e?xa:ka)[i%12]}${Math.floor(i/12)-1}`;return t==null?s:`${s}:${t}`}function Lt(i,e,t){const s=[i];let n=i;for(let o=0;o<t;o++)n+=e[o%e.length],s.push(n);return s}function K(i,e="major",t=1,{flat:s=!1,beats:n=null,up:o=!0,down:a=!0}={}){const r=ot(i),l=7*t,h=Lt(r,es[e],l);let d=h.slice().reverse();if(e==="melodic"){const u=h[h.length-1];d=Lt(u,es.minor.slice().reverse().map(p=>-p),l)}return[...o?h:[],...a?d.slice(o?1:0):[]].map(u=>zt(u,s,n)).join(" ")}function me(i,e="major",t=1,{flat:s=!1,beats:n=null}={}){const o=ot(i),a=Ma[e],r=Lt(o,a,a.length*t);return[...r,...r.slice(0,-1).reverse()].map(h=>zt(h,s,n)).join(" ")}function Vt(i,e="major",t=1,{flat:s=!1,beats:n=null}={}){const o=ot(i),a=7*t,r=Lt(o,es[e],a+2),l=[];for(let d=0;d<a-1;d++)l.push(r[d],r[d+2]);l.push(r[a]);const h=[];for(let d=a;d>=2;d--)h.push(r[d],r[d-2]);return[...l,...h.slice(1)].map(d=>zt(d,s,n)).join(" ")}function Nn(i,e="major",{flat:t=!1,beats:s=null}={}){const n=ot(i),o=Lt(n,es[e],7),a=[];for(const r of o)a.push(r,r+12);return a.map(r=>zt(r,t,s)).join(" ")}function ts(i,e,{beats:t=null}={}){const s=ot(i),n=ot(e),o=[];for(let r=s;r<=n;r++)o.push(r);return[...o,...o.slice(0,-1).reverse()].map(r=>zt(r,!1,t)).join(" ")}function ue(i,e){return Array.from({length:e},()=>i).join(" ")}function ss(i,e,t=null){return i.trim().split(/\s+/).map(s=>{const n=t==null?s:`${s.split(":")[0]}:${t}`;return ue(n,e)}).join(" ")}const b=(i,e,t={})=>({title:i,notes:e,reps:4,bpm:60,mode:"hold",...t}),yi={id:"beginner",title:"Beginner",subtitle:"Open strings, first fingers and first songs",tolerance:40,lessons:[{id:"b-hello",title:"Hello, Violin!",summary:"Meet your violin and bow, learn the names of the four strings, and make your very first sounds.",tips:["Stand or sit tall. The violin rests on your left shoulder, held by your jaw, not squeezed.",'String names from low to high: G – D – A – E. Remember them with "Good Dogs Always Eat".','Make a soft "bunny" bow hold: thumb bent under the stick, fingers draped over the top.',"It's fine to pluck (pizzicato) first. Use your right index finger over the fingerboard."],exercises:[b("Say hello to each string","G3:2 D4:2 A4:2 E5:2",{reps:3,holdSec:.6,tol:50}),b("Find the A string","A4:2",{reps:6,holdSec:.8,tol:50})]},{id:"b-a-string",title:"The A String",summary:"Your first sound. Bow the open A string with long, even strokes.",tips:["Hold the bow loosely, with a bent thumb opposite your middle finger.","Keep the bow halfway between the bridge and the fingerboard, parallel to the bridge.","Let the weight of your arm sink into the string. Don't press."],exercises:[b("Long open A","A4:4",{reps:8,holdSec:2}),b("A-string rhythm","A4 A4 A4 A4 A4:2 A4:2 A4:4",{mode:"tempo",reps:4,bpm:60})]},{id:"b-bow-highway",title:"The Bow Highway",summary:"Between the bridge and the fingerboard is a five-lane highway. Drive your bow in the middle lane: the sweet spot.",tips:["Lane 1 is right next to the bridge, lane 5 is over the fingerboard. Lane 3 is the sweet spot.","Keep the bow parallel to the bridge, like a train on its tracks.","The Bow Coach listens to your sound and shows where your bow seems to be. Calibrate it once first!"],exercises:[b("Sweet spot on A","A4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),b("Sweet spot on D","D4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),b("Smooth and even","A4:4 D4:4",{reps:4,holdSec:2.5,check:"steady"})]},{id:"b-e-string",title:"The E String",summary:"The highest, brightest string. Lower your bow arm slightly to reach it.",tips:["Your bow arm sits at a different height for each string: highest for E, lowest for G.","The E string is thin, so use a little less weight than on A."],exercises:[b("Long open E","E5:4",{reps:8,holdSec:2}),b("E-string rhythm","E5 E5 E5 E5 E5:2 E5:2 E5:4",{mode:"tempo",reps:4}),b("A and E","A4:2 E5:2",{reps:6})]},{id:"b-d-string",title:"The D String",summary:"Move your bow arm up a level to the warm D string.",tips:["Raise the elbow together with the hand when you move to a lower string."],exercises:[b("Long open D","D4:4",{reps:8,holdSec:2}),b("D-string rhythm","D4 D4 D4 D4 D4:2 D4:2 D4:4",{mode:"tempo",reps:4}),b("D and A","D4:2 A4:2",{reps:6})]},{id:"b-g-string",title:"The G String",summary:"The lowest, darkest string. It needs the most arm weight and the slowest bow.",tips:["Raise your arm the most for the G string. Avoid touching the D string by accident."],exercises:[b("Long open G","G3:4",{reps:8,holdSec:2}),b("G-string rhythm","G3 G3 G3 G3 G3:2 G3:2 G3:4",{mode:"tempo",reps:4}),b("G and D","G3:2 D4:2",{reps:6})]},{id:"b-crossings",title:"Open String Crossings",summary:"Move smoothly between neighbouring strings using only your arm level.",tips:["Prepare the new arm level just before the string change.","Keep the bow speed steady through the crossing."],exercises:[b("Open string ladder","G3 D4 A4 E5 E5 A4 D4 G3",{reps:6,beats:2}),b("Pairs in time","G3 G3 D4 D4 A4 A4 E5 E5 | E5 E5 A4 A4 D4 D4 G3 G3",{mode:"tempo",reps:4,bpm:66}),b("Skipping strings","G3 A4 D4 E5 | E5 D4 A4 G3",{reps:4,beats:2})]},{id:"b-reading-open",title:"Reading Music: Open Strings",summary:"Find each open string on the staff. The letter names are hidden. Read the note, then play it!",tips:["Open E sits in the top space of the staff. Open A is in the second space from the bottom.","Open D hangs just below the staff. Open G is way down, under two little ledger lines.","Stuck? After a few seconds the app shows you a hint."],exercises:[b("A or E?","A4:2 E5:2 E5:2 A4:2 E5:2 A4:2 A4:2 E5:2",{reps:2,reading:!0,holdSec:.6}),b("D or A?","D4:2 A4:2 A4:2 D4:2 D4:2 A4:2 D4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),b("All four strings","G3:2 E5:2 D4:2 A4:2 E5:2 G3:2 A4:2 D4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-long-tones",title:"Long Tones & Bow Control",summary:"A beautiful tone comes from a steady bow. Hold each open string for a full bow.",tips:["Divide the bow evenly: reach the middle exactly halfway through the note.","Listen for a clear sound with no scratch or whistle."],exercises:[b("Four slow bows","G3:4 D4:4 A4:4 E5:4",{reps:3,holdSec:4}),b("Whole-bow rhythm","G3:4 D4:4 A4:4 E5:4 E5:4 A4:4 D4:4 G3:4",{mode:"tempo",reps:2,bpm:60})]},{id:"b-bow-zones",title:"Whole Bows: 4 Bow Zones",summary:"Split the bow into four zones: frog, lower middle, upper middle, tip. Count 1-2-3-4 going down-bow, one zone per count, then 5-6-7-8 coming back up.",tips:["Before you start, find the four zones on your bow. Your teacher may mark them with little stickers or tape.","Down-bow (⊓) on 1-2-3-4: from the frog to the tip. Up-bow (V) on 5-6-7-8: from the tip back to the frog.","Move the same distance on every count. The orange dot shows where the string should be on the bow.","Keep the sound the same from frog to tip: use a little more weight near the tip, a little less at the frog."],exercises:[b("Open A, 8 counts","A4:4 A4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),b("Open D, 8 counts","D4:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),b("Open E and G","E5:4 E5:4 G3:4 G3:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),b("All four strings","G3:4 G3:4 D4:4 D4:4 A4:4 A4:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-first-finger",title:"First Finger",summary:"Place your first finger a whole step above each open string.",tips:["Keep your left wrist straight and your fingertips curved.","Press with the fingertip just enough to stop the string.","On the A string, first finger plays B. On E it plays F♯, on D it plays E, on G it plays A."],exercises:[b("A string: A–B","A4 B4 A4 B4",{reps:6,beats:2}),b("E string: E–F♯","E5 F#5 E5 F#5",{reps:6,beats:2}),b("D string: D–E","D4 E4@D D4 E4@D",{reps:6,beats:2}),b("G string: G–A","G3 A3 G3 A3",{reps:6,beats:2})]},{id:"b-second-finger",title:"Second Finger (High 2)",summary:"Second finger goes right next to third finger’s spot, a whole step above first finger.",tips:['In D and A major, second finger is "high": C♯ on A, F♯ on D, B on G, G♯ on E.',"Leave first finger down while you add second finger."],exercises:[b("A string: A B C♯","A4 B4 C#5 B4",{reps:6,beats:2}),b("D string: D E F♯","D4 E4@D F#4 E4@D",{reps:6,beats:2}),b("E string: E F♯ G♯","E5 F#5 G#5 F#5",{reps:4,beats:2}),b("G string: G A B","G3 A3 B3 A3",{reps:4,beats:2})]},{id:"b-hot-cross-buns",title:"First Song: Hot Cross Buns",summary:"Your first melody, on the A string with fingers 0–1–2.",tips:["Count steadily. Each short note gets half a beat."],exercises:[b("Slowly, note by note","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{reps:3}),b("In time","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{mode:"tempo",reps:3,bpm:72})]},{id:"b-reading-a",title:"Reading Music: A-String Notes",summary:"A, B and C♯ on the staff. Each finger moves the note up one line or space.",tips:["A is in a space, B is on the middle line, C♯ is in the next space up (with a sharp sign ♯).","Notes going up the staff = fingers going down onto the string."],exercises:[b("A, B, C♯","A4:2 B4:2 C#5:2 B4:2 A4:2 C#5:2 B4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),b("Add open E","E5:2 C#5:2 A4:2 B4:2 E5:2 B4:2 C#5:2 A4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-third-finger",title:"Third Finger",summary:"Third finger sits a half step above high second finger: D on A, G on D, C on G, A on E.",tips:["Third finger on A (D) should match the open D string an octave higher. Listen for that ring.","Keep fingers 1 and 2 down while you place 3."],exercises:[b("A string: up to D","A4 B4 C#5 D5 C#5 B4",{reps:4,beats:2}),b("D string: up to G","D4 E4@D F#4 G4 F#4 E4@D",{reps:4,beats:2}),b("Ringing D: open D, then 3rd finger D","D4:2 D5:2",{reps:6})]},{id:"b-octaves",title:"Octaves with Whole Bows",summary:"Play an open string for 8 counts, then the same note an octave higher with your finger for 8 counts, using all four bow zones each time.",tips:["An octave is the same note, higher. Open D and 3rd finger D on the A string are an octave apart.","When the octave is in tune, the open string underneath rings along with it. Listen for that ring!","1-2-3-4 down-bow, 5-6-7-8 up-bow, just like the bow-zone lesson."],exercises:[b("D octave: open D → 3rd finger on A","D4:4 D4:4 D5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),b("G octave: open G → 3rd finger on D","G3:4 G3:4 G4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),b("A octave: open A → 3rd finger on E","A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),b("E octave: 1st finger on D → open E","E4@D:4 E4@D:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),b("All four octaves","G3:4 G3:4 G4:4 G4:4 D4:4 D4:4 D5:4 D5:4 A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-mary-lamb",title:"Mary Had a Little Lamb",summary:"A classic tune for practising fingers 1, 2 and 3 on the A string.",tips:["Let each finger fall from above onto the string, like a hammer."],exercises:[b("Slowly","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{reps:2}),b("In time","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{mode:"tempo",reps:2,bpm:80})]},{id:"b-d-major",title:"D Major Scale",summary:"Your first scale: D string and A string, fingers 0-1-2-3.",tips:["The half steps are between 2 and 3 on each string: F♯–G and C♯–D. Keep those fingers touching.","Practise slowly with a drone in your ear. Play each note four times to settle the hand."],exercises:[b("Four on each note",ss(K("D4","major",1,{up:!0,down:!1}),4),{reps:1,bpm:80}),b("Up and down",K("D4"),{reps:4,beats:2}),b("In time",K("D4"),{mode:"tempo",reps:4,bpm:72})]},{id:"b-twinkle",title:"Twinkle, Twinkle, Little Star",summary:"A tune that uses the A and E strings with fingers up to 2.",tips:["Watch the string crossing between A and E: move the arm, not the wrist."],exercises:[b("Slowly","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{reps:2}),b("In time","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{mode:"tempo",reps:2,bpm:80})]},{id:"b-a-major",title:"A Major Scale",summary:"The same finger pattern, moved over to the A and E strings.",tips:["Half steps fall between 2 and 3 again: C♯–D and G♯–A."],exercises:[b("Up and down",K("A4"),{reps:4,beats:2}),b("In time",K("A4"),{mode:"tempo",reps:4,bpm:76})]},{id:"b-fourth-finger",title:"Fourth Finger",summary:"Your little finger plays the same note as the next open string.",tips:["Keep the 4th finger curved. Let the hand lean towards it rather than stretching.","Check it against the open string: the two should sound identical."],exercises:[b("A string 4 = open E","E5@A:2 E5:2",{reps:6}),b("D string 4 = open A","A4@D:2 A4:2",{reps:6}),b("G string 4 = open D","D4@G:2 D4:2",{reps:6}),b("Walk up with 4","A4 B4 C#5 D5 E5@A D5 C#5 B4",{reps:4,beats:2})]},{id:"b-ode-to-joy",title:"Ode to Joy",summary:"Beethoven’s famous theme in D major. The graduation piece for Level 1.",tips:["Notice the dotted rhythm at the end of each phrase: long–short–long."],exercises:[b("Slowly","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{reps:2}),b("In time","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{mode:"tempo",reps:3,bpm:84})]}]},Gi={id:"elementary",title:"Elementary",subtitle:"Finger patterns, all four strings, rhythm and new keys",tolerance:30,lessons:[{id:"e-g-major",title:"G Major Scale, Two Octaves",summary:"Use all four strings in one scale: from open G up to G on the E string.",tips:["On the E string, second finger is LOW (G natural), touching first finger."],exercises:[b("One octave",K("G3"),{reps:4,beats:2}),b("Two octaves",K("G3","major",2),{reps:3}),b("Two octaves in time",K("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-two",title:"Low Second Finger",summary:"Second finger slides back to touch first finger: C on A, F on D, B♭ on G, G on E.",tips:["Practise high and low 2 back to back. Feel the half-step difference.","Low 2 should touch the side of first finger."],exercises:[b("A string: C♯ vs C","B4 C#5 B4 C5",{reps:6,beats:2}),b("D string: F♯ vs F","E4@D F#4 E4@D F4",{reps:6,beats:2}),b("E string: G♯ vs G","F#5 G#5 F#5 G5",{reps:6,beats:2}),b("G string: B vs B♭","A3 B3 A3 Bb3",{reps:6,beats:2})]},{id:"e-c-major",title:"C Major Scale",summary:"Low 2 on the D and A strings, starting with third finger on the G string.",tips:["C major has no sharps: every 2nd finger is low except on the G string."],exercises:[b("Up and down",K("C4"),{reps:4,beats:2}),b("In time",K("C4"),{mode:"tempo",reps:4,bpm:84})]},{id:"e-lightly-row",title:"Lightly Row",summary:"A cheerful folk tune that crosses between the A and E strings.",tips:["Keep the bow close to the next string to make crossings easy."],exercises:[b("Slowly","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{reps:2}),b("In time","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{mode:"tempo",reps:3,bpm:92})]},{id:"e-bow-lanes",title:"Bow Lanes: Soft and Strong",summary:"Change lanes on purpose. Near the fingerboard sounds soft and gentle, nearer the bridge sounds strong and bright.",tips:["For a soft sound, move to lane 4 or 5 and use a lighter, faster bow.","For a strong sound, move to lane 2 and use more arm weight with a slower bow.","Too close to the bridge with too little weight makes a glassy whistle. Find the balance!"],exercises:[b("Soft lane (near the fingerboard)","A4:4",{reps:4,holdSec:2,check:"tone",lane:"tasto"}),b("Strong lane (near the bridge)","D4:4",{reps:4,holdSec:2,check:"tone",lane:"bridge"}),b("Back to the sweet spot","G3:4 D4:4 A4:4 E5:4",{reps:2,holdSec:2,check:"tone",lane:"sweet"})]},{id:"e-reading-dg",title:"Reading Music: D and G Strings",summary:"Notes below the staff and on the bottom lines: the D and G string notes.",tips:["E (D string, 1st finger) is on the bottom line. F♯ is in the first space, G on the second line.",'On the G string, A and B are below the staff. C sits on its own ledger line ("middle C").'],exercises:[b("D-string notes","D4:2 E4@D:2 F#4:2 G4:2 F#4:2 D4:2 G4:2 E4@D:2",{reps:2,reading:!0,holdSec:.6}),b("G-string notes","G3:2 A3:2 B3:2 C4:2 B3:2 G3:2 C4:2 A3:2",{reps:2,reading:!0,holdSec:.6})]},{id:"e-whole-bow-scales",title:"Whole-Bow Scales",summary:"A slow scale with a whole bow on every note: 4 counts each, alternating down-bow and up-bow, through all four zones.",tips:["Change notes exactly at the frog and the tip, without a bump in the sound.","Let each finger land just before the bow change."],exercises:[b("D major, whole bows","D4:4 E4:4 F#4:4 G4:4 A4:4 B4:4 C#5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),b("G major, whole bows","G3:4 A3:4 B3:4 C4:4 D4:4 E4:4 F#4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),b("Octave check: D4 / D5 / D4","D4:4 D5:4 D5:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2})]},{id:"e-eighths",title:"Rhythm: Eighth Notes",summary:"Two notes per beat. Use shorter bow strokes in the middle of the bow.",tips:['Count "1-and-2-and". Keep the bow strokes the same length.'],exercises:[b("Open strings in eighths",ue("A4:0.5",8)+" "+ue("E5:0.5",8)+" "+ue("D4:0.5",8)+" "+ue("G3:0.5",8),{mode:"tempo",reps:2,bpm:72}),b("D major in eighths",ss(K("D4"),2,.5),{mode:"tempo",reps:2,bpm:72})]},{id:"e-dotted",title:"Rhythm: Dotted & Long Notes",summary:"Dotted quarter + eighth, half notes and whole notes. Save bow on the short notes.",tips:["A dotted note lasts one and a half beats. Use more bow for it, less for the short note after it."],exercises:[b("Dotted A major","A4:1.5 B4:0.5 C#5:1.5 D5:0.5 E5:1.5 F#5:0.5 G#5:1.5 A5:0.5 | A5:2 E5:2 C#5:2 A4:2",{mode:"tempo",reps:3,bpm:72}),b("Long and short","G3:4 D4:2 D4 D4 A4:3 A4 E5:4",{mode:"tempo",reps:3,bpm:72})]},{id:"e-arpeggios",title:"First Arpeggios",summary:"Arpeggios outline a chord: root, third, fifth, octave.",tips:["Tune each note against the open strings: the root and fifth often match an open string."],exercises:[b("D major",me("D4"),{reps:4,beats:2}),b("A major",me("A4"),{reps:4,beats:2}),b("G major, two octaves",me("G3","major",2),{reps:3}),b("In time",me("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-one",title:"Low First Finger & F Major",summary:"First finger moves back a half step: B♭ on A, F on E, E♭ on D.",tips:["Low 1 sits close to the nut. Keep the rest of the hand in place."],exercises:[b("A string: B vs B♭","A4 B4 A4 Bb4",{reps:6,beats:2}),b("E string: F♯ vs F","E5 F#5 E5 F5",{reps:6,beats:2}),b("F major scale",K("F4","major",1,{flat:!0}),{reps:4,beats:2}),b("B♭ major scale",K("Bb3","major",1,{flat:!0}),{reps:4,beats:2})]},{id:"e-minor",title:"Minor Scales",summary:"Natural minor scales in A, E and D. They sound darker than major.",tips:["A minor uses the same notes as C major, but starts on A."],exercises:[b("A minor",K("A4","minor"),{reps:4,beats:2}),b("E minor",K("E4","minor"),{reps:4,beats:2}),b("D minor",K("D4","minor",1,{flat:!0}),{reps:4,beats:2}),b("A minor in time",K("A3","minor",2),{mode:"tempo",reps:2,bpm:84})]},{id:"e-crossing-patterns",title:"String Crossing Patterns",summary:"Alternate a fingered note with the neighbouring open string. Smooth, small arm motions.",tips:["Stay close to both strings. The motion comes from the arm, with a relaxed wrist."],exercises:[b("Rocking A–E","C#5 E5 B4 E5 A4 E5 B4 E5",{mode:"tempo",reps:4,bpm:76,beats:.5}),b("Rocking D–A","F#4 A4 E4@D A4 D4 A4 E4@D A4",{mode:"tempo",reps:4,bpm:76,beats:.5}),b("Across all four","G3 D4 A4 E5 A4 D4 | B3 D4 A4 E5 A4 D4",{mode:"tempo",reps:3,bpm:72,beats:.5})]},{id:"e-minuet",title:"Minuet in G",summary:"From the Notebook for Anna Magdalena Bach. Your first classical piece.",tips:["A minuet is a dance in 3: lean into beat one of every bar."],exercises:[b("Slowly","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{reps:2,meter:3}),b("In time","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{mode:"tempo",reps:3,bpm:96,meter:3})]},{id:"e-amazing-grace",title:"Amazing Grace",summary:"A slow hymn in 3/4 that sings on the D and G strings.",tips:["Connect the notes with a smooth bow change. Imagine singing it."],exercises:[b("In time","D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4@D | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | D5:3 | D5:2 B4 | D5:1.5 B4:0.5 D5:0.5 B4:0.5 | G4:2 D4 | E4@D:1.5 G4:0.5 G4:0.5 E4@D:0.5 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:3",{mode:"tempo",reps:2,bpm:80,meter:3,pickup:1})]},{id:"e-speed",title:"Speed Builder",summary:"Play the same scale faster in three steps. Accuracy first, speed second.",tips:["Only move to the next tempo when you get 3 stars at the current one."],exercises:[b("G major 2 oct · ♩=72",K("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72}),b("G major 2 oct · ♩=88",K("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:88}),b("G major 2 oct · ♩=104",K("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:104})]}]},Sa={id:"intermediate",title:"Intermediate",subtitle:"Third position, shifting, vibrato and double stops",tolerance:25,lessons:[{id:"i-third-position",title:"Third Position",summary:"Move the whole hand up so first finger plays where third finger used to be.",tips:["Your palm touches the edge of the violin body in third position: use it as a landmark.","The thumb moves with the hand. Keep it relaxed and opposite first/second finger."],exercises:[b("A string in 3rd","D5@A^3 E5@A^3 F#5@A^3 G5@A^3 F#5@A^3 E5@A^3",{reps:4,beats:2}),b("E string in 3rd","A5@E^3 B5@E^3 C#6@E^3 D6@E^3 C#6@E^3 B5@E^3",{reps:4,beats:2}),b("D string in 3rd","G4@D^3 A4@D^3 B4@D^3 C5@D^3 B4@D^3 A4@D^3",{reps:4,beats:2}),b("G string in 3rd","C4@G^3 D4@G^3 E4@G^3 F4@G^3 E4@G^3 D4@G^3",{reps:4,beats:2})]},{id:"i-shifting",title:"Shifting 1st ↔ 3rd",summary:"Slide the hand between positions on one finger, releasing pressure while you travel.",tips:["Lighten the finger during the shift, then press again on arrival.","Shift with the whole arm, thumb included. Don't stretch."],exercises:[b("Same-finger shift on A","B4@A^1:2 D5@A^3:2",{reps:8}),b("Same-finger shift on E","F#5@E^1:2 A5@E^3:2",{reps:8}),b("Shift on 2nd finger","C#5@A^1:2 E5@A^3:2",{reps:6}),b("Scale with a shift","A4 B4@A^1 C#5@A^1 D5@A^1 E5@A^3 F#5@A^3 G#5@A^3 A5@A^3 G#5@A^3 F#5@A^3 E5@A^3 D5@A^1 C#5@A^1 B4@A^1 A4",{reps:3})]},{id:"i-second-position",title:"Second Position",summary:"The in-between position: first finger plays C on the A string.",tips:["Second position has no landmark. Tune the first note carefully against an open string."],exercises:[b("C major in 2nd","C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2",{reps:4,beats:2}),b("Across strings in 2nd","F4@D^2 G4@D^2 A4@D^2 Bb4@D^2 C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2 C5@A^2 Bb4@D^2 A4@D^2 G4@D^2 F4@D^2",{reps:3})]},{id:"i-two-octave-scales",title:"Two-Octave Scales With Shifts",summary:"C, D and B♭ major across two octaves, shifting up for the top notes.",tips:["Plan the shift: it usually happens on the A or E string, from first to third position."],exercises:[b("C major, 2 octaves",K("C4","major",2),{reps:3}),b("D major, 2 octaves",K("D4","major",2),{reps:3}),b("B♭ major, 2 octaves",K("Bb3","major",2,{flat:!0}),{reps:3}),b("D major in time",K("D4","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:80})]},{id:"i-vibrato",title:"Vibrato Basics",summary:"A gentle rocking of the finger that warms the tone. The app checks the pitch wobble.",tips:["Start slowly: rock the finger back from the note (flat) and return to it.","Keep the thumb soft. The motion comes from the wrist or forearm, not from squeezing.","The app looks for a pitch wave of at least ±10 cents, centred on the note."],exercises:[b("Vibrato on 3rd finger","D5:4 G4:4 A5:4",{reps:2,holdSec:3,check:"vibrato"}),b("Vibrato on 2nd finger","C#5:4 F#4:4 G#5:4",{reps:2,holdSec:3,check:"vibrato"}),b("Vibrato in 3rd position","E5@A^3:4 F#5@A^3:4 G5@A^3:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"i-contact-point",title:"Contact Point & Dynamics",summary:"Great players change contact point, weight and speed together. Play soft near the fingerboard and loud near the bridge, always with a clean tone.",tips:["Higher notes (shorter strings) need the bow closer to the bridge.","Crescendo = slowly move towards the bridge while adding weight. Diminuendo = the reverse."],exercises:[b("Piano on fingered notes","B4:4 C#5:4 D5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),b("Forte on fingered notes","E4@D:4 F#4:4 G4:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),b("Even long tones in 3rd position","D5@A^3:4 E5@A^3:4 F#5@A^3:4",{reps:2,holdSec:3,check:"steady"})]},{id:"i-reading-high",title:"Reading High Notes",summary:"Ledger lines above the staff: the notes of the E string in 3rd position and higher.",tips:["Count ledger lines from the staff: A (1st ledger line above), B above it, C on the 2nd line, D above it."],exercises:[b("E-string high notes","G5:2 A5:2 B5:2 C#6:2 D6:2 B5:2 A5:2 G5:2",{reps:2,reading:!0,holdSec:.6}),b("Mixed jumps","A5:2 D6:2 B5:2 E6:2 C#6:2 A5:2 E6:2 D6:2",{reps:2,reading:!0,holdSec:.6})]},{id:"i-chromatic",title:"Chromatic Scale",summary:"Every half step from G to A on the E string. Trains fine finger placement.",tips:["Slide the same finger for sharps (1–1, 2–2…), keeping the fingers close to the string."],exercises:[b("G string",ts("G3","D4"),{reps:2}),b("Full first position",ts("G3","B5"),{reps:2})]},{id:"i-double-stops",title:"Double Stops",summary:"Play two strings at once. Balance the bow weight evenly between them.",tips:["Find the bow level where both strings sound equally.","Pitch detection can only follow one voice, so the app accepts either note. Listen for a ringing, beat-free sound."],exercises:[b("Open fifths","G3+D4:4 D4+A4:4 A4+E5:4",{reps:3,check:"double",holdSec:2}),b("Fingered + open","B4+E5:2 C#5+E5:2 D5+E5:2 E5+E5@A:2",{reps:3,check:"double",holdSec:1.5}),b("Sixths on D and A","F#4+D5:2 G4+E5:2 A4+F#5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"i-sixteenths",title:"Sixteenth Notes",summary:"Four notes per beat. Small, even strokes in the upper half of the bow.",tips:["Lock the left fingers to the bow. Both hands must change at exactly the same time."],exercises:[b("Each note four times",ss(K("D4","major",1),4,.25),{mode:"tempo",reps:2,bpm:66}),b("Running scale",K("G3","major",2,{beats:.25}),{mode:"tempo",reps:3,bpm:72})]},{id:"i-triplets",title:"Triplets & Syncopation",summary:"Three notes per beat, and accents off the beat.",tips:["For syncopation, place the long note between the clicks and feel the click underneath it."],exercises:[b("Triplet scale",ss(K("A4","major",1),3,1/3),{mode:"tempo",reps:2,bpm:72}),b("Syncopation","A4:0.5 B4 C#5 D5:0.5 | E5:0.5 F#5 G#5 A5:0.5 | A5:0.5 G#5 F#5 E5:0.5 | D5:0.5 C#5 B4 A4:0.5",{mode:"tempo",reps:3,bpm:72})]},{id:"i-arpeggios",title:"Two-Octave Arpeggios",summary:"Major and minor arpeggios across two octaves, with a shift at the top.",tips:["Each arpeggio note is a chord tone: listen for the open strings ringing in sympathy."],exercises:[b("G major",me("G3","major",2),{reps:3}),b("A major",me("A3","major",2),{reps:3}),b("D minor",me("D4","minor",2,{flat:!0}),{reps:3}),b("B♭ major",me("Bb3","major",2,{flat:!0}),{reps:3})]},{id:"i-minor-forms",title:"Harmonic & Melodic Minor",summary:"The raised 7th (harmonic) and raised 6th and 7th going up (melodic).",tips:["Harmonic minor has an augmented second: an extra-wide step between 6 and 7."],exercises:[b("A harmonic minor",K("A3","harmonic",2),{reps:2}),b("A melodic minor",K("A3","melodic",2),{reps:2}),b("G melodic minor",K("G3","melodic",2,{flat:!0}),{reps:2}),b("D harmonic minor",K("D4","harmonic",2,{flat:!0}),{reps:2})]},{id:"i-canon",title:"Canon Theme (Pachelbel)",summary:"Long, singing notes in D major. Ideal for tone, bow distribution and vibrato.",tips:["Use the whole bow on every half note. Add vibrato on the long notes once it feels natural."],exercises:[b("Bass-line melody","F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2",{mode:"tempo",reps:3,bpm:66}),b("Canon-style variation","D5 C#5 D5 D4 C#4 A4 E4@D F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4@D G4 F#4 E4@D",{mode:"tempo",reps:2,bpm:72})]},{id:"i-greensleeves",title:"Greensleeves",summary:"A haunting English tune in A minor. Shape each phrase like a sentence.",tips:["Use a little more bow on the high E and slightly less on the following notes."],exercises:[b("In time","A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4@D:2 A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3",{mode:"tempo",reps:2,bpm:96,meter:3,pickup:1})]},{id:"i-ode-third",title:"Ode to Joy in Third Position",summary:"A familiar tune in a new place: the whole melody stays in third position.",tips:["Avoid open strings so the tone stays even. Your hand never leaves third position."],exercises:[b("In 3rd position","C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | C#5^3:1.5 B4^3:0.5 B4^3:2 | C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | B4^3:1.5 A4^3:0.5 A4^3:2",{mode:"tempo",reps:3,bpm:84})]}]},La={id:"advanced",title:"Advanced",subtitle:"High positions, three octaves, thirds, harmonics and speed",tolerance:18,lessons:[{id:"a-fifth-position",title:"Fourth & Fifth Positions",summary:"Climb higher on the E and A strings. The fingers get closer together as you go up.",tips:["Bring the thumb under the neck and let the elbow swing to the right as you go higher."],exercises:[b("E string, 4th position","B5@E^4 C#6@E^4 D6@E^4 E6@E^4 D6@E^4 C#6@E^4",{reps:4,beats:2}),b("E string, 5th position","C6@E^5 D6@E^5 E6@E^5 F6@E^5 E6@E^5 D6@E^5",{reps:4,beats:2}),b("A string, 5th position","F5@A^5 G5@A^5 A5@A^5 Bb5@A^5 A5@A^5 G5@A^5",{reps:4,beats:2})]},{id:"a-shift-ladder",title:"Shifting Ladder",summary:"Shift 1 → 3 → 5 and back on one string, with the same finger.",tips:["Shifts get shorter as you go higher. Hear the target note before you move."],exercises:[b("First finger ladder (A string)","B4@A^1:2 D5@A^3:2 F#5@A^5:2 D5@A^3:2",{reps:6}),b("Second finger ladder (E string)","G#5@E^1:2 B5@E^3:2 D6@E^5:2 B5@E^3:2",{reps:6}),b("Third finger ladder (D string)","G4@D^1:2 B4@D^3:2 D5@D^5:2 B4@D^3:2",{reps:6})]},{id:"a-three-octave-g",title:"Three-Octave G Major",summary:"The essential three-octave scale, from the open G to the very top of the E string.",tips:["Standard fingering: shift to 3rd on A, then 5th and 7th position on E. Keep the hand frame steady."],exercises:[b("Slowly",K("G3","major",3),{reps:2}),b("In time",K("G3","major",3,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-arps",title:"Three-Octave Arpeggios",summary:"Major and minor arpeggios through three octaves.",tips:["Shift on the note before the string change so the arrival note is secure."],exercises:[b("G major",me("G3","major",3),{reps:2}),b("G minor",me("G3","minor",3,{flat:!0}),{reps:2}),b("A major",me("A3","major",3),{reps:2})]},{id:"a-thirds",title:"Broken Thirds",summary:"Scales in broken thirds develop the hand frame and the ear.",tips:["Think of finger pairs: 1–3, 2–4. Keep the lower finger down while you play the upper one."],exercises:[b("G major thirds",Vt("G3","major",2),{reps:2}),b("D major thirds",Vt("D4","major",2),{reps:2}),b("Thirds in time",Vt("A3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-harmonics",title:"Natural Harmonics",summary:"Touch the string lightly at its midpoint, without pressing, for a flute-like tone.",tips:["The octave harmonic is exactly halfway along the string, where 4th position 3rd finger would be.","Use a fast, light bow near the fingerboard."],exercises:[b("Octave harmonics","G4@G:4 D5@D:4 A5@A:4 E6@E:4",{reps:3,check:"harmonic",holdSec:1.5}),b("Open string, then harmonic","A4:2 A5@A:2 E5:2 E6@E:2",{reps:4,check:"harmonic",holdSec:1})]},{id:"a-double-thirds",title:"Double Stops: Thirds & Sixths",summary:"Two fingered notes at once. Tune the lower note first, then fit the upper note to it.",tips:["Thirds are fingered 1–3 or 2–4. Sixths are 1–2, 2–3 or 3–4 on neighbouring strings."],exercises:[b("D major thirds","D4+F#4:2 E4+G4:2 F#4+A4:2 G4+B4:2 A4+C#5:2 B4+D5:2",{reps:3,check:"double",holdSec:1.5}),b("G major sixths","B3+G4:2 C4+A4:2 D4+B4:2 E4+C5:2 F#4+D5:2 G4+E5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"a-tone-colours",title:"Tone Colours: Sul Tasto & Sul Ponticello",summary:"Composers sometimes ask for special colours: sul tasto (over the fingerboard, misty) and sul ponticello (at the bridge, glassy). Control them on purpose.",tips:["Sul tasto: light, fast bow over the fingerboard.","Sul ponticello: bow very close to the bridge with light weight, bringing out the high harmonics.","Then return to a rich, clean ordinario (normal) sound."],exercises:[b("Sul tasto","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),b("Sul ponticello","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),b("Ordinario, even bow","G4:4 D5:4 A5:4",{reps:2,holdSec:3,check:"steady"})]},{id:"a-detache-etude",title:"Détaché Étude",summary:"An original study in even sixteenths, mixing scale runs and string crossings.",tips:["Play at the balance point of the bow. Every note should be the same length and volume."],exercises:[b("Étude · ♩=72","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:72,beats:.25}),b("Étude · ♩=96","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:96,beats:.25})]},{id:"a-vibrato-scale",title:"Vibrato on Every Note",summary:"Continuous vibrato through a slow scale, without stopping between notes.",tips:["Keep the vibrato going through the finger change: the next finger starts vibrating as it lands."],exercises:[b("D major with vibrato",K("D4","major",2),{reps:1,holdSec:1.8,check:"vibrato"}),b("Wider, slower vibrato","A4@D^3:4 B4@D^3:4 C#5@A^3:4 D5@A^3:4",{reps:2,holdSec:2.5,check:"vibrato"})]},{id:"a-bariolage",title:"Bariolage",summary:"Rapid alternation between a stopped note and an open string, like a Baroque prelude.",tips:["A small circular arm motion drives the crossing. The left hand only changes every few notes."],exercises:[b("A against open E",ue("C#5 E5 A4 E5",2)+" "+ue("D5 E5 B4 E5",2)+" "+ue("C#5 E5 A4 E5",2)+" "+ue("B4 E5 G#4 E5",2),{mode:"tempo",reps:2,bpm:76,beats:.25}),b("D against open A",ue("F#4 A4 D4 A4",2)+" "+ue("G4 A4 E4@D A4",2)+" "+ue("F#4 A4 D4 A4",2)+" "+ue("E4@D A4 C#4 A4",2),{mode:"tempo",reps:2,bpm:84,beats:.25})]},{id:"a-chromatic-shifts",title:"Two-Octave Chromatic Scale",summary:"Chromatic scale from D to D two octaves up, with shifts on the E string.",tips:["Keep half steps narrow. Upper half steps are smaller than you think."],exercises:[b("D to D",ts("D4","D6"),{reps:2}),b("In time",ts("D4","D6",{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-minor",title:"Three-Octave Melodic Minor",summary:"A melodic minor over three octaves: the scale that tests everything.",tips:["Remember: raised 6 and 7 on the way up, natural on the way down."],exercises:[b("A melodic minor",K("A3","melodic",3),{reps:2}),b("G melodic minor",K("G3","melodic",3,{flat:!0}),{reps:2})]},{id:"a-caprice",title:"Arpeggio Caprice",summary:"An original étude of broken chords through a chord progression.",tips:["Prepare the chord shape in the left hand before the bow arrives."],exercises:[b("Chord progression","G3 D4 B4 G5 B4 D4 | A3 E4 C5 A5 C5 E4 | A3 D4 A4 D5 A4 D4 | G3 D4 B4 G5 D5 B4 | C4 E4 C5 G5 E5 C5 | D4 F#4 C5 A5 F#5 D5 | G3 G4 D5 B5 G5 D5 | G3:2",{mode:"tempo",reps:2,bpm:80,beats:.5})]}]},Ta={id:"master",title:"Master",subtitle:"The top of the fingerboard, precision intonation and virtuosity",tolerance:12,lessons:[{id:"m-seventh-position",title:"Seventh Position & Beyond",summary:"The highest register of the E string, up to two octaves above open E.",tips:["Notes are very close together up here: let the fingers overlap slightly.","Bow closer to the bridge so the short string speaks clearly."],exercises:[b("7th position","E6@E^7 F#6@E^7 G6@E^7 A6@E^7 G6@E^7 F#6@E^7",{reps:4}),b("Up to E7","E6@E G#6@E B6@E E7@E B6@E G#6@E E6@E",{reps:3,beats:2})]},{id:"m-three-octave-scales",title:"Three-Octave Scales in Every Key",summary:"Major scales from A, B♭, C and D through three octaves, with a single fingering system.",tips:["Use the same shifting pattern for every key: change position on the same scale degrees."],exercises:[b("A major",K("A3","major",3),{reps:1}),b("B♭ major",K("Bb3","major",3,{flat:!0}),{reps:1}),b("C major",K("C4","major",3),{reps:1}),b("D major",K("D4","major",3),{reps:1}),b("A major in time",K("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-precision",title:"Precision Intonation",summary:"Pure intervals at a ±8 cent tolerance: fifths, fourths and octaves.",tips:["Play with a drone or against the open strings. Pure intervals have no beating."],exercises:[b("Octaves against open strings","G3:2 G4@D:2 D4:2 D5@A:2 A4:2 A5@E:2",{reps:3,tol:8}),b("Fifths and fourths","D4:2 A4@D:2 A4:2 E5@A:2 E5:2 B5:2 B5:2 E6:2",{reps:3,tol:8}),b("Leading notes","C#5:2 D5:2 G#5:2 A5:2 F#4:2 G4:2 B3:2 C4:2",{reps:3,tol:8})]},{id:"m-octaves",title:"Broken Octaves",summary:"Octaves with 1st and 4th fingers, keeping the frame of the hand fixed as it shifts.",tips:["Don't release the hand shape while shifting: the 1–4 frame travels as one unit."],exercises:[b("G major octaves",Nn("G3","major"),{reps:2}),b("D major octaves",Nn("D4","major"),{reps:2}),b("Double-stop octaves","G3+G4:2 A3+A4:2 B3+B4:2 C4+C5:2 D4+D5:2",{reps:2,check:"double",holdSec:1.5})]},{id:"m-arps-advanced",title:"Dominant & Diminished Arpeggios",summary:"Four-note arpeggios: dominant 7th and diminished 7th through three octaves.",tips:["Diminished 7ths are all minor thirds: the same finger spacing repeats all the way up."],exercises:[b("D dominant 7th",me("D4","dom7",2),{reps:2}),b("G diminished 7th",me("G3","dim7",3,{flat:!0}),{reps:2}),b("G major in time",me("G3","major",3,{beats:1/3}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-vibrato-high",title:"Expressive Vibrato up High",summary:"Narrow, fast vibrato on long notes in high positions.",tips:["Up high, use a narrower vibrato: the string is shorter, so small motions move the pitch more."],exercises:[b("Long notes, 5th–7th position","D6@E^5:4 E6@E^5:4 F#6@E^7:4 G6@E^7:4 A6@E^7:4",{reps:2,holdSec:3,check:"vibrato"}),b("Singing on the G string","D4@G:4 G4@G:4 B4@G:4 D5@G:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"m-velocity",title:"Velocity Étude",summary:"Original moto-perpetuo study: continuous sixteenths across the full range.",tips:["Practise in rhythms (long–short, short–long) away from the app, then return for a clean run."],exercises:[b("♩=96",K("G3","major",3,{beats:.25})+" "+me("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:96}),b("♩=120",K("G3","major",3,{beats:.25})+" "+me("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:120}),b("♩=132",K("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:132})]},{id:"m-lullaby",title:"Brahms Lullaby up High",summary:"A simple melody played entirely in high positions on the E string. Pure, sweet tone.",tips:["Stay on the E string. Shift slowly, with an expressive slide where the phrase allows."],exercises:[b("On the E string","B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 D6@E:0.5 G6@E F#6@E:1.5 E6@E:0.5 E6@E D6@E | A5@E:0.5 B5@E:0.5 C6@E A5@E A5@E:0.5 B5@E:0.5 C6@E:2 | A5@E:0.5 C6@E:0.5 F#6@E:0.5 E6@E:0.5 D6@E F#6@E G6@E:2",{mode:"tempo",reps:2,bpm:72,meter:3})]},{id:"m-prelude",title:"Prelude in E (original)",summary:"A bariolage prelude in the Baroque style, crossing three strings at speed.",tips:["The open E rings throughout. Keep the bow arm relaxed and let the strings do the work."],exercises:[b("Prelude",ue("E5 B4 G#4 B4",2)+" "+ue("E5 C#5 A4 C#5",2)+" "+ue("E5 D5@A B4 D5@A",2)+" "+ue("E5 B4 G#4 B4",2)+" "+ue("F#5 D#5 B4 D#5",2)+" E5:4",{mode:"tempo",reps:2,bpm:100,beats:.25})]},{id:"m-recital",title:"Master’s Recital",summary:"The final exam: a three-octave scale, arpeggio, thirds and a high-position melody at ±12 cents.",tips:["Warm up first. Treat it like a performance: one clean run counts."],exercises:[b("Three-octave D major",K("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),b("Three-octave D arpeggio",me("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),b("Thirds in D",Vt("D4","major",2,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),b("Cantabile","F#6@E^7:2 E6@E:1 D6@E:1 C#6@E:2 B5@E:2 A5@E:2 B5@E:2 C#6@E:4",{mode:"tempo",reps:2,bpm:60})]}]},pt=[yi,Gi,Sa,La,Ta];for(const i of[yi,Gi])for(const e of i.lessons)for(const t of e.exercises)t.maxPos??(t.maxPos=1);const Ae=pt.flatMap(i=>i.lessons.map(e=>({level:i,lesson:e}))),nn="vaw.lessons.progress.v1",vi="vaw.lessons.settings.v1";function on(i,e){try{const t=localStorage.getItem(i);return t?JSON.parse(t):e}catch{return e}}function bt(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}let Tt=on(nn,{});const Ci=(i,e)=>`${i}#${e}`;function ve(i,e){return Tt[Ci(i,e)]||{stars:0,best:0,plays:0,last:0}}function $a(i,e,t,s){const n=ve(i,e),o={stars:Math.max(n.stars,s),best:Math.max(n.best,t),plays:n.plays+1,last:Date.now()};return Tt[Ci(i,e)]=o,bt(nn,Tt),{improved:s>n.stars||t>n.best,record:o}}function wi(i){let e=0;return i.exercises.forEach((t,s)=>{e+=ve(i.id,s).stars}),{got:e,max:i.exercises.length*3}}function Qe(i){return i.exercises.every((e,t)=>ve(i.id,t).stars>=1)}function ns(i){if(an().unlockAll)return!0;const e=Ae.findIndex(t=>t.lesson.id===i);return e<=0?!0:Qe(Ae[e-1].lesson)}function zs(){for(const i of Ae)if(!Qe(i.lesson))return ns(i.lesson.id)?i:null;return Ae[Ae.length-1]}function Na(i){return{done:i.lessons.filter(Qe).length,total:i.lessons.length}}function za(){let i=0,e=0,t=0;for(const s of pt)for(const n of s.lessons){Qe(n)&&i++;const o=wi(n);e+=o.got,t+=o.max}return{done:i,total:Ae.length,stars:e,maxStars:t}}function Oa(){Tt={},bt(nn,Tt)}function an(){return{unlockAll:!1,waitMode:!1,tempoPct:100,drone:!1,click:!0,volume:.5,showNames:!0,dailyGoal:10,rewardSounds:!0,...on(vi,{})}}function zn(i){bt(vi,i)}const cs="vaw.lessons.practice.v1";let _e=on(cs,{days:{},plans:{}});function nt(i=new Date){return`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`}function Ia(i){if(!(i>0))return;const e=nt();_e.days[e]=(_e.days[e]||0)+i,bt(cs,_e)}function On(){const i=an().dailyGoal||10,e=(_e.days[nt()]||0)/6e4;let t=0;const s=new Date;for((_e.days[nt(s)]||0)<6e4&&s.setDate(s.getDate()-1);(_e.days[nt(s)]||0)>=6e4;)t++,s.setDate(s.getDate()-1);return{todayMin:e,goalMin:i,streak:t}}function In(){const i=nt();let e=_e.plans[i];if(!e){const t=[],n=Ae.filter(u=>ns(u.lesson.id)).filter(u=>u.lesson.exercises.some(p=>p.check==="tone"||p.check==="steady")),o=n[n.length-1]||Ae[0],a=Math.max(0,o.lesson.exercises.findIndex(u=>u.check==="tone"||u.check==="steady"));t.push({kind:"warmup",lessonId:o.lesson.id,ex:a});const r=zs(),l=Ae.filter(u=>Qe(u.lesson)&&u!==r&&u!==o),h=[];for(const u of l)u.lesson.exercises.forEach((p,f)=>{const m=ve(u.lesson.id,f);h.push({lessonId:u.lesson.id,ex:f,score:m.stars*10+(Date.now()-m.last<864e5?15:0)-Math.min(10,(Date.now()-m.last)/864e5)})});h.sort((u,p)=>u.score-p.score);const d=new Set;for(const u of h)if(!d.has(u.lessonId)&&(d.add(u.lessonId),t.push({kind:"review",lessonId:u.lessonId,ex:u.ex}),d.size>=2))break;if(r){let u=r.lesson.exercises.findIndex((p,f)=>ve(r.lesson.id,f).stars<1);u<0&&(u=0),t.push({kind:"new",lessonId:r.lesson.id,ex:u})}e={items:t.filter((u,p)=>t.findIndex(f=>f.lessonId===u.lessonId&&f.ex===u.ex)===p).map(u=>({...u,done:!1}))},_e.plans={[i]:e},bt(cs,_e)}return e.items}function Ra(i,e){const t=_e.plans[nt()];if(!t)return!1;let s=!1;for(const n of t.items)!n.done&&n.lessonId===i&&n.ex===e&&(n.done=!0,s=!0);return s&&bt(cs,_e),s}const Pa="http://www.w3.org/2000/svg",Os=10,bs=Os/2,ke=30,Ka=93,Fi=["#c46a2a","#3f7cc4","#b08a1e","#c24848"],Ha=[[0,0],[0,1],[1,0],[1,1],[2,0],[3,0],[3,1],[4,0],[4,1],[5,0],[5,1],[6,0]],ja=[[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[4,-1],[4,0],[5,-1],[5,0],[6,-1],[6,0]],Xa=["C","D","E","F","G","A","B"],qa={1:"♯","-1":"♭",0:"♮"};function Rn(i,e){const t=(i%12+12)%12,[s,n]=(e?ja:Ha)[t];return{step:(Math.floor(i/12)-1)*7+s,acc:n,letter:Xa[s]}}function Qa(i){const e=[];for(const s of[4,2,1,.5,.25])e.push({base:s,dot:!1,len:s}),e.push({base:s,dot:!0,len:s*1.5});let t=e[0];for(const s of e)Math.abs(s.len-i)<Math.abs(t.len-i)&&(t=s);return{...t,triplet:Math.abs(i-1/3)<.01||Math.abs(i-2/3)<.01}}function q(i,e={},t=null,s=null){const n=document.createElementNS(Pa,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}const Wa="M17,33 C12,34 10,27 15,25.5 C21,24 25,30 23,35 C21,41 11,42 7.5,36 C3,29 8,20 15,14 C21,8.5 23,1 21,-7 C19.5,-12 15.5,-11 15,-4 L19,47 C19.8,53 15,56 11.5,53.5";class Va{constructor(e){this.wrap=document.createElement("div"),this.wrap.className="ls-staff-wrap",e.appendChild(this.wrap),this.showNames=!0,this._items=[]}render(e,t={}){this.notes=e,this.opts=t;const s=t.meter||4,n=t.pickup||0,o=n?s-n:0;this.wrap.innerHTML="",this._items=[];let a=ke,r=ke+8;const l=e.map(x=>{if(x.rest)return{rest:!0};const _=Math.min(...x.midis)>=Ka,M=[...new Set(x.midis)].sort((S,y)=>S-y).map(S=>Rn(_?S-12:S,x.flat));for(const S of M)a=Math.min(a,S.step),r=Math.max(r,S.step);return{heads:M,ottava:_}}),d=34+Math.max(0,r-(ke+8))*bs+14,c=x=>d+(ke+8-x)*bs,u=c(ke),p=Math.max(0,ke-a)*bs,f=u+p+34,m=f+26;let g=58,v=o;const k=[],F=[];e.forEach((x,_)=>{var S;const M=(S=l[_].heads)!=null&&S.some(y=>y.acc!==0)?10:0;g+=M,k.push(g),g+=30+Math.min(4,x.beats)*9,v+=x.beats,Math.abs(v/s-Math.round(v/s))<1e-6&&_<e.length-1&&(F.push(g-8),g+=6)});const w=g+20,A=q("svg",{class:"ls-staff",width:w,height:m,viewBox:`0 0 ${w} ${m}`});this.svg=A,this.highlight=q("rect",{class:"ls-staff-hl",x:-100,y:4,width:36,height:m-8,rx:8},A);for(let x=0;x<5;x++){const _=d+x*Os;q("line",{x1:8,x2:w-8,y1:_,y2:_,class:"ls-st-line"},A)}q("line",{x1:8,x2:8,y1:d,y2:u,class:"ls-st-line"},A),q("line",{x1:w-8,x2:w-8,y1:d,y2:u,class:"ls-st-bar end"},A);for(const x of F)q("line",{x1:x,x2:x,y1:d,y2:u,class:"ls-st-line"},A);q("path",{d:Wa,class:"ls-st-clef",transform:`translate(6 ${d}) scale(0.95)`},A),q("circle",{cx:6+11*.95,cy:d+52*.95,r:2.6,class:"ls-st-clefdot"},A),q("text",{x:40,y:d+18,class:"ls-st-time"},A,String(s)),q("text",{x:40,y:d+38,class:"ls-st-time"},A,"4"),q("text",{x:10,y:f,class:"ls-st-rowlabel"},A,"Note"),q("text",{x:10,y:18,class:"ls-st-rowlabel"},A,"Finger");let D=0,G=new Map,B=o,T=0;e.forEach((x,_)=>{const M=q("g",{class:"ls-st-note"},A),S=k[_],y=l[_],$=Qa(x.beats);if(y.rest)this._drawRest(M,S,c(ke+4),$);else{const N=y.heads,j=$.base<=1,J=(N[0].step+N[N.length-1].step)/2<ke+4;for(const X of N){const W=c(X.step);for(let ne=ke-2;ne>=X.step;ne-=2)q("line",{x1:S-10,x2:S+10,y1:c(ne),y2:c(ne),class:"ls-st-ledger"},M);for(let ne=ke+10;ne<=X.step;ne+=2)q("line",{x1:S-10,x2:S+10,y1:c(ne),y2:c(ne),class:"ls-st-ledger"},M);const fe=G.has(X.step)?G.get(X.step):0;X.acc!==fe&&(q("text",{x:S-12,y:W+5,class:"ls-st-acc"},M,qa[X.acc]),G.set(X.step,X.acc)),q("ellipse",{cx:S,cy:W,rx:6.2,ry:4.4,transform:`rotate(-20 ${S} ${W})`,class:`ls-st-head${j?"":" open"}`},M),$.dot&&q("circle",{cx:S+10,cy:X.step%2===0?W-3:W,r:1.6,class:"ls-st-dot"},M)}if($.base<4){const X=c(N[0].step),W=c(N[N.length-1].step),fe=J?S+5.6:S-5.6,ne=J?X:W,R=J?W-34:X+34;q("line",{x1:fe,x2:fe,y1:ne,y2:R,class:"ls-st-stem"},M);const U=$.base===.5?1:$.base===.25?2:0;for(let ie=0;ie<U;ie++){const De=R+(J?ie*7:-ie*7),Ke=J?`M${fe},${De} c1,6 10,8 8,18 c2,-8 -4,-12 -8,-13 z`:`M${fe},${De} c1,-6 10,-8 8,-18 c2,8 -4,12 -8,13 z`;q("path",{d:Ke,class:"ls-st-flag"},M)}$.triplet&&q("text",{x:S,y:J?R-4:R+12,class:"ls-st-trip"},M,"3")}if(y.ottava){const X=c(N[N.length-1].step);q("text",{x:S,y:Math.max(32,(J?X-38:X)-10),class:"ls-st-8va"},M,"8va")}if(this.opts.bowMarks){const X=c(N[N.length-1].step),W=Math.max(30,Math.min(d-8,X-12));T++%2===0?q("path",{d:`M${S-6},${W} L${S-6},${W-9} L${S+6},${W-9} L${S+6},${W}`,class:"ls-st-bowmark"},M):q("path",{d:`M${S-5},${W-10} L${S},${W} L${S+5},${W-10}`,class:"ls-st-bowmark"},M)}const oe=Fi[x.string]??"currentColor";if(x.finger!=null){const X=this.opts.check==="harmonic"&&x.offset===12;q("text",{x:S,y:18,class:"ls-st-finger",fill:oe},M,X?"◦":String(x.finger)).classList.toggle("hidden-name",!this.showNames)}const pe=x.midis.map(X=>{const W=Rn(X,x.flat);return W.letter+(W.acc===1?"♯":W.acc===-1?"♭":"")}).join("+");q("text",{x:S,y:f,class:"ls-st-name",fill:oe},M,pe).classList.toggle("hidden-name",!this.showNames),q("text",{x:S,y:f+15,class:"ls-st-str"},M,x.string!=null?st[x.string].name:"").classList.toggle("hidden-name",!this.showNames)}B+=x.beats,F[D]!=null&&Math.abs(B/s-Math.round(B/s))<1e-6&&(G=new Map,D++),this._items.push({g:M,x:S})}),this.wrap.appendChild(A),this.setCurrent(-1)}_drawRest(e,t,s,n){if(n.base>=2){const o=n.base===4?s-Os:s-4;q("rect",{x:t-6,y:o,width:12,height:5,class:"ls-st-rest"},e);return}if(n.base===1){q("path",{d:`M${t-2},${s-14} l6,7 l-5,6 l6,7 c-5,-2 -8,1 -4,6`,class:"ls-st-restq"},e);return}q("circle",{cx:t-2,cy:s-4,r:2.4,class:"ls-st-rest"},e),q("path",{d:`M${t-2},${s-3} l7,-2 l-5,14`,class:"ls-st-restq"},e)}setShowNames(e){this.showNames=e;for(const t of this.wrap.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))t.classList.toggle("hidden-name",!e)}revealName(e){const t=this._items[e];if(t)for(const s of t.g.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))s.classList.remove("hidden-name")}setCurrent(e){var n,o;const t=this._items[e];for(const a of this._items)a.g.classList.remove("current");if(!t){this.highlight.setAttribute("x",-100);return}t.g.classList.add("current"),this.highlight.setAttribute("x",t.x-18);const s=t.x-this.wrap.clientWidth/3;(o=(n=this.wrap).scrollTo)==null||o.call(n,{left:Math.max(0,s),behavior:"smooth"})}setResult(e,t){const s=this._items[e];s&&(s.g.classList.remove("good","ok","bad"),t&&s.g.classList.add(t==="clean"?"good":t==="late"?"ok":"bad"))}clearResults(){for(const e of this._items)e.g.classList.remove("good","ok","bad")}}const _i="vaw.bowcoach.calibration.v1",Ye={tasto:1.5,sweet:2.4,bridge:3.8,clean:.75,calibrated:!1};function Ua(){try{const i=localStorage.getItem(_i);return i?{...Ye,...JSON.parse(i)}:{...Ye}}catch{return{...Ye}}}function Ja(i){try{localStorage.setItem(_i,JSON.stringify(i))}catch{}}const Ne=2048;let wt=null;function Ya(i,e,t,s,n){const o=2*Math.PI*s/n,a=2*Math.cos(o);let r=0,l=0;for(let h=0;h<t;h++){const d=i[e+h]*wt[h]+a*r-l;l=r,r=d}return r*r+l*l-a*r*l}class Za{constructor(){this.cal=Ua(),this._levels=[],this._smooth=null,this.reset()}reset(){this._levels=[],this._smooth=null,this.last=null}setCalibration(e){this.cal={...e},Ja(this.cal)}analyze(e,t,s){const n=performance.now();if(!e||e.length<Ne)return this.last=null;if(!wt){wt=new Float32Array(Ne);for(let T=0;T<Ne;T++)wt[T]=.5-.5*Math.cos(2*Math.PI*T/(Ne-1))}const o=e.length-Ne;let a=0,r=0;for(let T=0;T<Ne;T++){const x=e[o+T];a+=x*x;const _=x*wt[T];r+=_*_}const l=Math.sqrt(a/Ne),h=20*Math.log10(l+1e-9);for(s&&h>-55?this._levels.push({t:n,rms:l}):s||(this._levels=[]);this._levels.length&&n-this._levels[0].t>1200;)this._levels.shift();if(!s||h<-55||s>1400)return this.last={sounding:!!s&&h>=-55,tooHigh:!!s&&s>1400,db:h,rms:l},this.last;const d=Math.max(3,Math.min(40,Math.floor(Math.min(7e3,.45*t)/s))),c=Math.min(8,d);let u=0,p=0,f=0;for(let T=1;T<=d;T++){const _=3*Ya(e,o,Ne,s*T,t)/Ne;u+=_,T<=c&&(p+=_,f+=T*_)}const m=Math.max(0,Math.min(1,u/(r+1e-12))),g=p>0?f/p:1;let v=null;if(this._levels.length>20&&n-this._levels[0].t>700){const T=this._levels.map(M=>M.rms),x=T.reduce((M,S)=>M+S,0)/T.length,_=Math.sqrt(T.reduce((M,S)=>M+(S-x)**2,0)/T.length);v=Math.max(0,Math.min(1,1-_/(x+1e-9)/.35))}const k=this._smooth,F=.25;this._smooth=k?{brightness:k.brightness+F*(g-k.brightness),harmonicity:k.harmonicity+F*(m-k.harmonicity)}:{brightness:g,harmonicity:m};const w=this.lanePosition(this._smooth.brightness),A=this._smooth.harmonicity;let D="clean";const G=Math.max(.5,Math.min(.95,this.cal.clean??.75));A<G*.55?D=h>-32?"scratchy":"airy":A<G*.8&&(D="rough");const B=w<.3?"bridge":w>.7?"tasto":"sweet";return this.last={sounding:!0,db:h,rms:l,f0:s,brightness:this._smooth.brightness,harmonicity:A,steadiness:v,lanePos:w,lane:B,quality:D},this.last}lanePosition(e){const{tasto:t,sweet:s,bridge:n}=this.cal;let o;return e>=s?o=.5-.35*(e-s)/Math.max(.2,n-s):o=.5+.35*(s-e)/Math.max(.2,s-t),Math.max(.04,Math.min(.96,o))}}function Is(i){return!i||!i.sounding?{text:"Play a long note so I can listen to your bow.",mood:""}:i.tooHigh?{text:"This note is too high for the Bow Coach to judge.",mood:""}:i.quality==="scratchy"?{text:"Scratchy! Use a little less weight, or a bit more bow speed.",mood:"bad"}:i.quality==="airy"?{text:"Airy and whispery. Sink more arm weight into the string.",mood:"bad"}:i.lane==="bridge"?{text:"Very bright and glassy: the bow is drifting towards the bridge.",mood:"warn"}:i.lane==="tasto"?{text:"Soft and flutey: the bow is drifting over the fingerboard.",mood:"warn"}:i.steadiness!=null&&i.steadiness<.45?{text:"Good spot! Now keep the bow speed even so the sound stays steady.",mood:"warn"}:i.quality==="rough"?{text:"Nearly there. Keep the bow straight, parallel to the bridge.",mood:"warn"}:{text:"Beautiful tone! Right in the sweet spot.",mood:"good"}}const er="http://www.w3.org/2000/svg";function Ee(i,e={},t=null,s=null){const n=document.createElementNS(er,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function ee(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const ze=260,jt=150,Ft=22,Rs=128,He=i=>Ft+6+i*(Rs-Ft-12),Ds={bridge:"near the bridge",sweet:"in the sweet spot",tasto:"near the fingerboard"};class Pn{constructor(e,t,{compact:s=!1}={}){this.analyzer=t,this.root=ee("div",`bc-root${s?" compact":""}`);const n=ee("div","bc-head");n.append(ee("span","bc-title","Bow Coach")),this.calBtn=ee("button","bc-cal-btn",t.cal.calibrated?"Re-calibrate":"Calibrate"),this.calBtn.addEventListener("click",()=>this.openCalibration()),n.appendChild(this.calBtn),this.root.appendChild(n);const o=Ee("svg",{viewBox:`0 0 ${ze} ${jt}`,class:"bc-svg"}),a=["#e9a3a3","#f1d39a","#a9d8a4","#a9d8a4","#a9c4ec"];for(let l=0;l<5;l++){const h=He(l/5),d=He((l+1)/5);Ee("rect",{x:20,y:h,width:ze-40,height:d-h,fill:a[l],opacity:.55},o)}this.targetRect=Ee("rect",{x:18,y:0,width:ze-36,height:0,class:"bc-target"},o);for(let l=0;l<4;l++){const h=70+l*40;Ee("line",{x1:h,x2:h,y1:Ft-4,y2:jt-4,class:"bc-string","stroke-width":2.4-l*.4},o)}Ee("rect",{x:40,y:Ft-10,width:ze-80,height:9,rx:3,class:"bc-bridge"},o),Ee("text",{x:ze/2,y:Ft-13,class:"bc-label"},o,"BRIDGE"),Ee("rect",{x:46,y:Rs,width:ze-92,height:jt-Rs,rx:3,class:"bc-board"},o),Ee("text",{x:ze/2,y:jt-6,class:"bc-label light"},o,"FINGERBOARD"),Ee("text",{x:4,y:He(.1)+4,class:"bc-side"},o,"1"),Ee("text",{x:4,y:He(.5)+4,class:"bc-side"},o,"3"),Ee("text",{x:4,y:He(.9)+4,class:"bc-side"},o,"5"),this.bow=Ee("g",{class:"bc-bow idle"},o),Ee("rect",{x:4,y:-4,width:ze-8,height:8,rx:4,class:"bc-bow-stick"},this.bow),Ee("rect",{x:8,y:-1.5,width:ze-16,height:3,class:"bc-bow-hair"},this.bow),this.root.appendChild(o),this.verdict=ee("div","bc-verdict","Play a long note so I can listen to your bow."),this.root.appendChild(this.verdict);const r=ee("div","bc-meters");this.cleanBar=this._meter(r,"Clean tone"),this.steadyBar=this._meter(r,"Even bow"),this.root.appendChild(r),s||this.root.appendChild(ee("p","bc-note","The coach listens to the sound: bright and glassy means the bow is near the bridge, soft and flutey means it is over the fingerboard, noise means too much weight or too slow a bow. Calibrate once on your own violin for the best results.")),e.appendChild(this.root),this._target=null}_meter(e,t){const s=ee("div","bc-meter");s.appendChild(ee("span","bc-meter-l",t));const n=ee("div","bc-meter-bar"),o=ee("div","bc-meter-fill");return n.appendChild(o),s.appendChild(n),e.appendChild(s),o}setTarget(e){this._target=e;const s={bridge:[0,.3],sweet:[.3,.7],tasto:[.7,1]}[e];if(!s){this.targetRect.setAttribute("height",0);return}const n=He(s[0]);this.targetRect.setAttribute("y",n-1),this.targetRect.setAttribute("height",He(s[1])-n+2)}update(e){var l;if((l=this._calFeed)==null||l.call(this,e),!e||!e.sounding||e.tooHigh||e.lanePos==null){this.bow.classList.add("idle");const h=Is(e);this.verdict.textContent=h.text,this.verdict.className="bc-verdict",this.cleanBar.style.width="0%",this.steadyBar.style.width="0%";return}this.bow.classList.remove("idle"),this.bow.setAttribute("transform",`translate(0 ${He(e.lanePos)})`);const t=Is(e);let s=t.text,n=t.mood;this._target&&this._target!=="sweet"&&e.quality!=="scratchy"&&e.quality!=="airy"&&(e.lane===this._target?(s=`Yes! That's the sound ${Ds[this._target]}.`,n="good"):s=`Aim for the lane ${Ds[this._target]}. You're ${Ds[e.lane]}.`),this.verdict.textContent=s,this.verdict.className=`bc-verdict ${n}`,this.bow.classList.toggle("good",n==="good");const o=this.analyzer.cal.clean??.75,a=Math.max(0,Math.min(1,e.harmonicity/o));this.cleanBar.style.width=`${a*100}%`,this.cleanBar.className=`bc-meter-fill ${a>.8?"good":a>.55?"ok":"bad"}`;const r=e.steadiness??0;this.steadyBar.style.width=`${r*100}%`,this.steadyBar.className=`bc-meter-fill ${r>.6?"good":r>.4?"ok":"bad"}`}openCalibration(){const e=[{key:"sweet",title:"Your best sound",text:"Play the open A string with your most beautiful sound, halfway between the bridge and the fingerboard. Keep it going."},{key:"tasto",title:"Near the fingerboard",text:"Now move the bow over the end of the fingerboard and play softly. It should sound gentle and flutey."},{key:"bridge",title:"Near the bridge",text:"Now play close to the bridge. It will sound bright and glassy. That is OK for this step!"}],t={};let s=0;const n=ee("div","bc-cal"),o=ee("div","bc-cal-box");n.appendChild(o),document.body.appendChild(n);const a=()=>{this._calFeed=null,n.remove()},r=()=>{const d=t.sweet;if(!d){a();return}const c={sweet:d.b,tasto:t.tasto?Math.min(t.tasto.b,d.b-.25):d.b-(Ye.sweet-Ye.tasto),bridge:t.bridge?Math.max(t.bridge.b,d.b+.35):d.b+(Ye.bridge-Ye.sweet),clean:Math.max(.5,Math.min(.95,d.h)),calibrated:!0};this.analyzer.setCalibration(c),this.calBtn.textContent="Re-calibrate",o.innerHTML="",o.append(ee("h3",null,"All set!"),ee("p",null,"The Bow Coach now knows what your violin sounds like."));const u=ee("button","ls-btn primary","Done");u.addEventListener("click",a),o.appendChild(u)},l=()=>{const d=e[s];o.innerHTML="",o.append(ee("div","ls-eyebrow",`Calibrate · step ${s+1} of ${e.length}`),ee("h3",null,d.title),ee("p",null,d.text));const c=ee("div","bc-meter-bar big"),u=ee("div","bc-meter-fill good");c.appendChild(u);const p=ee("div","bc-cal-status","Waiting for sound…");o.append(c,p);const f=ee("div","ls-result-btns");if(s>0){const A=ee("button","ls-btn","Skip this step");A.addEventListener("click",h),f.appendChild(A)}const m=ee("button","ls-btn ghost","Cancel");m.addEventListener("click",a),f.appendChild(m),o.appendChild(f);const g=[],v=[];let k=performance.now(),F=0;const w=2500;this._calFeed=A=>{const D=performance.now(),G=Math.min(100,D-k);if(k=D,A&&A.sounding&&!A.tooHigh&&A.brightness!=null?(F+=G,g.push(A.brightness),v.push(A.harmonicity),p.textContent="Listening… keep playing"):p.textContent="Waiting for sound…",u.style.width=`${Math.min(100,F/w*100)}%`,F>=w){const B=T=>T.slice().sort((x,_)=>x-_)[Math.floor(T.length/2)];t[d.key]={b:B(g),h:B(v)},h()}}};function h(){s++,s>=e.length?r():l()}l()}}const tr="http://www.w3.org/2000/svg",Ps=["frog","lower middle","upper middle","tip"];function we(i,e={},t=null,s=null){const n=document.createElementNS(tr,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function Oe(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const sr=360,Ie=42,Ue=336,nr=["FROG","LOWER MID","UPPER MID","TIP"],yt=(Ue-Ie)/4;class ir{constructor(e){this.root=Oe("div","bz-root hidden");const t=Oe("div","bz-head");t.append(Oe("span","bc-title","Bow zones")),this.countEl=Oe("span","bz-count","–"),this.dirEl=Oe("span","bz-dir","Get ready"),t.append(this.countEl,this.dirEl),this.root.appendChild(t);const s=we("svg",{viewBox:`0 0 ${sr} 96`,class:"bz-svg"});this.zoneRects=[];for(let o=0;o<4;o++){const a=we("rect",{x:Ie+o*yt+1,y:34,width:yt-2,height:24,rx:4,class:"bz-zone"},s);this.zoneRects.push(a),we("text",{x:Ie+(o+.5)*yt,y:14,class:"bz-zname"},s,nr[o]),we("text",{x:Ie+(o+.5)*yt-13,y:84,class:"bz-cnt down"},s,String(o+1)),we("text",{x:Ie+(o+.5)*yt+13,y:84,class:"bz-cnt up"},s,String(8-o))}we("rect",{x:Ie-4,y:22,width:Ue-Ie+10,height:7,rx:3,class:"bz-stick"},s),we("rect",{x:8,y:22,width:36,height:36,rx:6,class:"bz-frog"},s),we("path",{d:`M${Ue+4},22 L${Ue+16},22 L${Ue+10},58 L${Ue},58 Z`,class:"bz-tip"},s),this.marker=we("g",{class:"bz-marker idle"},s),we("line",{x1:0,x2:0,y1:18,y2:66,class:"bz-string"},this.marker),we("circle",{cx:0,cy:46,r:7,class:"bz-dot"},this.marker),this.root.appendChild(s);const n=Oe("div","bz-legend");n.append(Oe("span","down","⊓ Down-bow: 1 2 3 4 (frog → tip)"),Oe("span","up","V Up-bow: 5 6 7 8 (tip → frog)")),this.root.appendChild(n),this.msg=Oe("div","bz-msg","Use the whole bow: one zone per count, the same amount of bow on every beat."),this.root.appendChild(this.msg),e.appendChild(this.root)}show(e){this.root.classList.toggle("hidden",!e)}setProgress(e,t,s){if(e==null){this.marker.classList.add("idle"),this.countEl.textContent="–",this.dirEl.textContent="Get ready";for(const o of this.zoneRects)o.classList.remove("now");return}this.marker.classList.remove("idle"),this.marker.setAttribute("transform",`translate(${Ie+e*(Ue-Ie)} 0)`),this.countEl.textContent=String(t),this.dirEl.textContent=s==="down"?"Down-bow ⟶ towards the tip":"⟵ Up-bow towards the frog",this.dirEl.className=`bz-dir ${s}`;const n=Math.min(3,Math.floor(e*4+(s==="up"?1e-4:0)));this.zoneRects.forEach((o,a)=>o.classList.toggle("now",a===n))}setZoneResults(e){this.zoneRects.forEach((t,s)=>{t.classList.remove("good","ok","bad"),e!=null&&e[s]&&t.classList.add(e[s])})}setMessage(e,t=""){this.msg.textContent=e,this.msg.className=`bz-msg ${t}`}}function or(i){const e=i.map(d=>{if(!d||d.length<3)return null;const c=d.slice().sort((u,p)=>u-p);return c[Math.floor(c.length/2)]}),t=e.map((d,c)=>d==null?c:-1).filter(d=>d>=0),s=e.filter(d=>d!=null);if(s.length===0)return{even:!1,results:["bad","bad","bad","bad"],weakest:null,loudest:null,spread:99,missing:t};const n=Math.max(...s),o=Math.min(...s),a=e.map(d=>d==null?"bad":n-d<=4?"good":n-d<=8?"ok":"bad");let r=null,l=null;e.forEach((d,c)=>{d!=null&&((r==null||d<e[r])&&(r=c),(l==null||d>e[l])&&(l=c))}),t.length&&(r=t[0]);const h=n-o;return{even:t.length===0&&h<=8,results:a,weakest:r,loudest:l,spread:h,missing:t}}function ar(i){return i.even?"Even all the way. Lovely whole bow!":i.missing.length?`The sound stopped in the ${Ps[i.missing[0]]} zone. Keep the bow moving and on the string the whole time.`:i.weakest===3?"The sound faded at the tip. Lean a little more weight into the index finger there.":i.weakest===0?"The sound was weak at the frog. Don't rush the start: one zone per count.":i.loudest===0?"Too heavy at the frog. Let the bow’s own weight do the work there.":`The ${Ps[i.weakest]} zone was quieter. Keep the same bow speed through every zone.`}const Ks={violin:{name:"My violin",color:"#ff8a3d"},reading:{name:"Reading music",color:"#7b5cff"},bowing:{name:"Bowing",color:"#2ec4b6"},sound:{name:"Sound science",color:"#4d9de0"},people:{name:"Famous people",color:"#ff6a8e"}},mt=[{id:"strings",cat:"violin",title:"Four strings",text:"The violin has four strings: G, D, A and E, from the lowest to the highest. A trick to remember them: Good Dogs Always Eat!",q:"Which violin string is the lowest?",options:["G","E","A"]},{id:"bow-signs",cat:"bowing",title:"Bow signs",text:"This sign ⊓ means down-bow: pull the bow from the frog towards the tip. This sign V means up-bow: push it from the tip back to the frog.",q:"Which sign means down-bow?",options:["⊓","V"]},{id:"bow-hair",cat:"bowing",title:"The bow’s hair",text:"Bow hair is usually horse hair from a horse’s tail: about 150 to 200 hairs in one bow!",q:"What is bow hair usually made of?",options:["Horse hair","Spaghetti","Feathers"]},{id:"rosin",cat:"bowing",title:"Rosin",text:"Rosin is made from the sticky sap of pine trees. It helps the bow hair grip the string. Without rosin, the bow slides and makes almost no sound.",q:"What does rosin help the bow do?",options:["Grip the string","Shine in the dark","Stay cold"]},{id:"bridge",cat:"violin",title:"The bridge",text:"The bridge holds the strings up. It is not glued! The strings press it down onto the violin, and it passes their wiggles into the wooden body.",q:"What holds the bridge in place?",options:["The strings pressing down","Glue","Tiny nails"]},{id:"scroll",cat:"violin",title:"Scroll and pegs",text:"The curly top of the violin is called the scroll. Just below it are the pegs. Turning a peg makes its string tighter (higher) or looser (lower).",q:"What are the pegs for?",options:["Tuning the strings","Hanging up the bow","Holding the chin rest"]},{id:"f-holes",cat:"violin",title:"F-holes",text:"The two holes in the top of the violin are shaped like a curly letter f. They let the sound out of the hollow body.",q:"Which letter do the sound holes look like?",options:["f","o","x"]},{id:"sound-post",cat:"violin",title:"The sound post",text:"Inside the violin, under the bridge, stands a small wooden stick called the sound post. In French it is called “l’âme”: the soul!",q:"What is the sound post called in French?",options:["The soul","The nose","The tail"]},{id:"staff",cat:"reading",title:"The staff",text:"Music is written on five lines called the staff. Notes sit on the lines or in the spaces between them. The higher the note on the staff, the higher it sounds.",q:"How many lines does the staff have?",options:["5","4","10"]},{id:"clef",cat:"reading",title:"The treble clef",text:"Violin music uses the treble clef. It is also called the G clef, because its curl wraps around the line where G lives.",q:"Which note does the treble clef curl around?",options:["G","C","E"]},{id:"pizzicato",cat:"bowing",title:"Pizzicato",text:"Pizzicato means plucking the string with your finger instead of bowing. It is Italian for “pinched”.",q:"What do you do when the music says pizzicato?",options:["Pluck the string","Bow very fast","Sing"]},{id:"a440",cat:"sound",title:"A = 440",text:"Sound is wiggling air. When your A string is in tune, it wiggles 440 times every second! That is why tuners say “A = 440”.",q:"How many times a second does an in-tune A string vibrate?",options:["440","4","40,000"]},{id:"note-lengths",cat:"reading",title:"Long and short notes",text:"In 4/4 time, a whole note lasts 4 beats, a half note lasts 2 beats and a quarter note lasts 1 beat. The note’s shape tells you how long to play.",q:"How many beats is a half note in 4/4 time?",options:["2","1","4"]},{id:"rests",cat:"reading",title:"Rests",text:"A rest means: be silent. Rests are part of the music too, so you count them just like notes.",q:"What do you do at a rest?",options:["Stay silent and count","Play extra loud","Stop for good"]},{id:"sweet-spot",cat:"bowing",title:"The sweet spot",text:"The best sound usually comes from bowing about halfway between the bridge and the fingerboard. That is the sweet spot on the Bow Road!",q:"Where is the sweet spot?",options:["Between the bridge and the fingerboard","On the scroll","On the chin rest"]},{id:"fifths",cat:"sound",title:"Tuned in fifths",text:"Each violin string is five notes above the one before it: G, A, B, C, D. Count them on your fingers! Musicians call that a fifth.",q:"How far apart are the violin’s strings?",options:["A fifth","An octave","One note"]},{id:"octave",cat:"sound",title:"Octaves",text:"Two notes an octave apart have the same name, like low A and high A. The high one vibrates exactly twice as fast as the low one!",q:"How much faster does a note one octave higher vibrate?",options:["Twice as fast","The same speed","Ten times as fast"]},{id:"sharp-flat",cat:"reading",title:"Sharps and flats",text:"A sharp (♯) makes a note a little higher. A flat (♭) makes it a little lower. For a sharp, your finger moves a little closer to the bridge.",q:"Which sign makes a note higher?",options:["♯ sharp","♭ flat"]},{id:"ponticello",cat:"bowing",title:"Sul ponticello",text:"Italian for “on the little bridge”. Bowing very close to the bridge makes a bright, glassy, whistly sound. Composers sometimes ask for it on purpose!",q:"What does bowing near the bridge sound like?",options:["Bright and glassy","Soft and flutey","Like a drum"]},{id:"tasto",cat:"bowing",title:"Sul tasto",text:"Italian for “on the fingerboard”. Bowing over the end of the fingerboard makes a soft, flutey, dreamy sound.",q:"What does bowing over the fingerboard sound like?",options:["Soft and flutey","Bright and glassy","Like a drum"]},{id:"family",cat:"violin",title:"The violin family",text:"The violin has bigger cousins: the viola, the cello and the double bass. The bigger the instrument, the lower its sound.",q:"Which member of the violin family is the biggest?",options:["Double bass","Viola","Violin"]},{id:"slow-practice",cat:"bowing",title:"Slow is a superpower",text:"Great violinists practise slowly so they can play fast. Slow practice gives your fingers and bow time to learn exactly the right spot.",q:"Why do great violinists practise slowly?",options:["So their fingers learn the right spot","Because they are sleepy","To finish sooner"]},{id:"stradivari",cat:"people",title:"Antonio Stradivari",text:"Stradivari made violins in the town of Cremona, in Italy, about 300 years ago. Hundreds of his instruments are still played today!",q:"Where did Stradivari make his violins?",options:["Cremona, Italy","Paris, France","London, England"]},{id:"twinkle",cat:"people",title:"Mozart and Twinkle",text:"The tune of “Twinkle, Twinkle, Little Star” comes from an old French song. Mozart wrote twelve variations on it: twelve new ways to play the same tune!",q:"Who wrote twelve variations on the Twinkle tune?",options:["Mozart","Vivaldi","Stradivari"]},{id:"leopold",cat:"people",title:"Mozart’s dad",text:"Mozart’s father, Leopold, wrote a famous book about how to play the violin. It came out in 1756, the same year Wolfgang Mozart was born!",q:"Who wrote a violin book in the year Mozart was born?",options:["His father, Leopold","His sister","His teacher"]},{id:"vibrato",cat:"sound",title:"Vibrato",text:"Vibrato is a gentle rocking of the finger that makes the pitch wobble a tiny bit up and down. It makes the note shimmer, a bit like a singer’s voice.",q:"What makes vibrato?",options:["Rocking the finger","Shaking the violin","Bowing faster"]},{id:"vivaldi",cat:"people",title:"Antonio Vivaldi",text:"Vivaldi was a violinist and teacher in Venice, Italy. He wrote “The Four Seasons”, where the violins paint birdsong, thunderstorms and slippery ice.",q:"Which famous music did Vivaldi write?",options:["The Four Seasons","The Nutcracker","Twinkle, Twinkle"]},{id:"paganini",cat:"people",title:"Niccolò Paganini",text:"Paganini was a superstar violinist about 200 years ago. His 24 Caprices are still some of the hardest violin pieces ever written.",q:"How many Caprices did Paganini write?",options:["24","3","100"]}],rr=i=>i.options[0],lr=i=>mt.find(e=>e.id===i)||null,ki="vaw.lessons.rewards.v1",Hs=()=>({jar:0,golden:{},owned:[],equipped:{},chests:{},cards:[],quiz:{},bandSeen:0}),_t=50;function cr(){try{const i=localStorage.getItem(ki);if(i)return{...Hs(),...JSON.parse(i)}}catch{}return Hs()}let Q=cr();function $e(){try{localStorage.setItem(ki,JSON.stringify(Q))}catch{}}const xi=.7;function Ut(){return Q.jar}function dr(i){return Q.jar+=i,$e(),Q.jar}function Xt(i,e){return Q.golden[`${i}#${e}`]||0}function hr(i,e,t){const s=`${i}#${e}`;return t>(Q.golden[s]||0)?(Q.golden[s]=t,$e(),!0):!1}function Gt(i,e){return i>=3&&e>=xi?"sparkly":["none","plain","colour","shiny"][Math.max(0,Math.min(3,i))]}const it={none:"No sticker yet",plain:"Sticker",colour:"Colour sticker",shiny:"Shiny sticker",sparkly:"Sparkly sticker"},Kn={none:0,plain:1,colour:2,shiny:3,sparkly:4};function kt(i=Q.jar){return Math.floor(i/_t)}function ur(i){const e=Math.min(i,kt()),t=Math.min(Q.bandSeen||0,e);return e<=t?[]:(Q.bandSeen=e,$e(),Array.from({length:e-t},(s,n)=>t+n))}const Ot=[{id:"balloon-sun",kind:"balloon",name:"Sunny balloon",color:"#ffc23d"},{id:"balloon-teal",kind:"balloon",name:"Ocean balloon",color:"#2ec4b6"},{id:"balloon-pink",kind:"balloon",name:"Bubblegum balloon",color:"#ff6a8e"},{id:"balloon-violet",kind:"balloon",name:"Galaxy balloon",color:"#7b5cff"},{id:"balloon-heart",kind:"balloon",name:"Heart balloon",color:"#ff4d6d",shape:"heart",rare:!0},{id:"balloon-star",kind:"balloon",name:"Star balloon",color:"#ffb703",shape:"star",rare:!0},{id:"ribbon-rainbow",kind:"ribbon",name:"Rainbow ribbon",rare:!0},{id:"ribbon-candy",kind:"ribbon",name:"Candy ribbon"},{id:"ribbon-ocean",kind:"ribbon",name:"Ocean ribbon"},{id:"hat-party",kind:"hat",name:"Party hat"},{id:"hat-bow",kind:"hat",name:"Hair bow"},{id:"hat-flower",kind:"hat",name:"Flower"},{id:"hat-crown",kind:"hat",name:"Golden crown",rare:!0},{id:"hat-wizard",kind:"hat",name:"Wizard hat",rare:!0}];function pr(){return Ot.filter(i=>Q.owned.includes(i.id))}function Ze(i){const e=Q.equipped[i];return Ot.find(t=>t.id===e&&Q.owned.includes(e))||null}function Mi(i){const e=Ot.find(t=>t.id===i);!e||!Q.owned.includes(i)||(Q.equipped[e.kind]=Q.equipped[e.kind]===i?null:i,$e())}function fr(i=0){const e=Ot.filter(r=>!Q.owned.includes(r.id));if(!e.length)return Q.jar+=5,$e(),{bonus:5};const t=Math.min(.6,.15+i*.02),s=e.filter(r=>r.rare),n=e.filter(r=>!r.rare),o=s.length&&(Math.random()<t||!n.length)?s:n,a=o[Math.floor(Math.random()*o.length)];return Q.owned.push(a.id),Q.equipped[a.kind]||(Q.equipped[a.kind]=a.id),$e(),{item:a}}function Es(i){const e=i==="plan"?`plan:${nt()}`:i;return Q.chests[e]?!1:(Q.chests[e]=Date.now(),$e(),!0)}function mr(){Q=Hs(),$e()}function Si(){return Q.cards.map(lr).filter(Boolean)}function gr(){const i=mt.filter(s=>!Q.cards.includes(s.id));if(!i.length)return null;const e=i.slice(0,3),t=e[Math.floor(Math.random()*e.length)];return Q.cards.push(t.id),$e(),t}function Ar(){const i=Si();if(!i.length)return mt[0];const e=t=>{const s=Q.quiz[t.id];return s?(s.lastRight?0:-1e11)+s.at:-1e12};return i.slice().sort((t,s)=>e(t)-e(s))[0]}function br(i,e){const t=Q.quiz[i]||{asked:0,right:0};t.asked++,e&&t.right++,t.lastRight=e,t.at=Date.now(),Q.quiz[i]=t,e&&(Q.jar+=3),$e()}const Dr="http://www.w3.org/2000/svg",V="#2B2140";function L(i,e={},t=null,s=null){const n=document.createElementNS(Dr,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}const Hn={bear:{body:"#c98b5a",belly:"#f1d2b0"},dog:{body:"#8fb6e8",belly:"#e3eefc"},cat:{body:"#f2c84b",belly:"#fff1c4"},bird:{body:"#ff8a8a",belly:"#ffe0e0"},fox:{body:"#ff8a3d",belly:"#fff4ea"},owl:{body:"#a47551",belly:"#ecd6b8"},bunny:{body:"#e9e4f2",belly:"#ffffff"},hedgehog:{body:"#d9b48f",belly:"#f6e6d2"},squirrel:{body:"#c86b3c",belly:"#f3d3b5"},deer:{body:"#d4a373",belly:"#faedcd"},turtle:{body:"#7bc96f",belly:"#e9f5c9"},mouse:{body:"#b8b8c8",belly:"#ececf3"}};function jn(i,e){const t=parseInt(i.slice(1),16),s=r=>Math.max(0,Math.min(255,Math.round(r+(e<0?r*e:(255-r)*e)))),n=s(t>>16&255),o=s(t>>8&255),a=s(t&255);return`#${(n<<16|o<<8|a).toString(16).padStart(6,"0")}`}function Er(i,e,t,{body:s,belly:n}){const o=jn(s,-.25),a={stroke:V,"stroke-width":3,"stroke-linejoin":"round"},r={stroke:V,"stroke-width":1.5},l=(d=4,c=3)=>L("ellipse",{cx:50,cy:62,rx:d,ry:c,fill:V},e),h=()=>{for(const d of[-1,1])L("line",{x1:50+d*10,y1:64,x2:50+d*24,y2:61,...r},e),L("line",{x1:50+d*10,y1:66,x2:50+d*24,y2:68,...r},e)};switch(t){case"bear":for(const d of[26,74])L("circle",{cx:d,cy:34,r:11,fill:s,...a},i),L("circle",{cx:d,cy:34,r:5,fill:n},i);l();break;case"dog":L("path",{d:"M24,36 C10,40 12,66 22,70 C28,62 30,48 30,40 Z",fill:o,...a},i),L("path",{d:"M76,36 C90,40 88,66 78,70 C72,62 70,48 70,40 Z",fill:o,...a},i),l(4.5,3.2);break;case"cat":L("path",{d:"M24,44 L28,18 L44,34 Z",fill:s,...a},i),L("path",{d:"M76,44 L72,18 L56,34 Z",fill:s,...a},i),L("path",{d:"M47,61 L53,61 L50,64 Z",fill:"#ff8fa3",stroke:V,"stroke-width":1.5},e),h();break;case"bird":L("path",{d:"M44,32 C40,18 48,14 50,26 C52,12 62,16 56,32 Z",fill:o,...a},i),L("path",{d:"M44,62 L56,62 L50,70 Z",fill:"#ffb703",stroke:V,"stroke-width":2,"stroke-linejoin":"round"},e);break;case"fox":L("path",{d:"M22,46 L24,14 L46,34 Z",fill:s,...a},i),L("path",{d:"M78,46 L76,14 L54,34 Z",fill:s,...a},i),L("path",{d:"M24,18 L25,26 L31,24 Z M76,18 L75,26 L69,24 Z",fill:V},i),L("path",{d:"M30,62 C38,78 62,78 70,62 C62,66 38,66 30,62 Z",fill:n,stroke:V,"stroke-width":2},e),l();break;case"owl":L("path",{d:"M22,40 L24,22 L38,32 Z",fill:o,...a},i),L("path",{d:"M78,40 L76,22 L62,32 Z",fill:o,...a},i),L("path",{d:"M45,60 L55,60 L50,70 Z",fill:"#ffb703",stroke:V,"stroke-width":2,"stroke-linejoin":"round"},e);break;case"bunny":for(const[d,c]of[[36,-10],[64,10]])L("ellipse",{cx:d,cy:18,rx:8,ry:20,fill:s,...a,transform:`rotate(${c} ${d} 36)`},i),L("ellipse",{cx:d,cy:18,rx:3.5,ry:13,fill:"#ffb3c6",transform:`rotate(${c} ${d} 36)`},i);L("path",{d:"M47,61 L53,61 L50,64 Z",fill:"#ff8fa3",stroke:V,"stroke-width":1.5},e),L("rect",{x:46.5,y:70,width:7,height:6,rx:1,fill:"#fff",stroke:V,"stroke-width":1.5},e);break;case"hedgehog":L("path",{d:"M14,62 L12,46 L22,42 L20,28 L32,30 L34,18 L46,24 L52,12 L60,24 L70,18 L72,30 L84,30 L80,42 L90,46 L86,62 Z",fill:jn(s,-.45),...a},i),l(4,3.5);break;case"squirrel":L("path",{d:"M76,86 C100,84 104,50 92,34 C86,26 74,30 80,42 C88,56 84,72 70,78 Z",fill:o,...a},i),L("path",{d:"M26,42 L28,22 L32,16 L34,22 L42,34 Z",fill:s,...a},i),L("path",{d:"M74,42 L72,22 L68,16 L66,22 L58,34 Z",fill:s,...a},i),l(3.5,2.6);break;case"deer":L("path",{d:"M36,34 L30,14 M30,22 L22,16 M33,26 L38,18 M64,34 L70,14 M70,22 L78,16 M67,26 L62,18",fill:"none",stroke:"#8a5a2b","stroke-width":4,"stroke-linecap":"round"},i),L("ellipse",{cx:18,cy:44,rx:12,ry:6,fill:s,...a,transform:"rotate(-20 18 44)"},i),L("ellipse",{cx:82,cy:44,rx:12,ry:6,fill:s,...a,transform:"rotate(20 82 44)"},i),l(4.5,3.4);break;case"turtle":L("ellipse",{cx:50,cy:86,rx:40,ry:14,fill:"#6b8f3a",...a},i),L("path",{d:"M24,84 L36,76 L50,82 L64,76 L76,84",fill:"none",stroke:V,"stroke-width":2},i),L("circle",{cx:46,cy:61,r:1.4,fill:V},e),L("circle",{cx:54,cy:61,r:1.4,fill:V},e);break;case"mouse":for(const d of[22,78])L("circle",{cx:d,cy:34,r:15,fill:s,...a},i),L("circle",{cx:d,cy:34,r:8,fill:"#ffb3c6"},i);L("ellipse",{cx:50,cy:62,rx:4,ry:3,fill:"#ff8fa3",stroke:V,"stroke-width":1.5},e),h();break;default:l()}}function Br(i,e){const t={stroke:V,"stroke-width":2.5,"stroke-linejoin":"round"};switch(e){case"drum":L("ellipse",{cx:78,cy:92,rx:17,ry:6,fill:"#e05a47",...t},i),L("rect",{x:61,y:78,width:34,height:14,fill:"#e05a47",...t},i),L("ellipse",{cx:78,cy:78,rx:17,ry:6,fill:"#fff8ec",...t},i),L("line",{x1:64,y1:66,x2:74,y2:76,...t},i);break;case"flute":L("rect",{x:52,y:70,width:48,height:6,rx:3,fill:"#d9dde6",...t,transform:"rotate(-12 76 73)"},i);for(const s of[64,72,80,88])L("circle",{cx:s,cy:73-(s-76)*.21,r:1.3,fill:V},i);break;case"cello":L("path",{d:"M78,58 C70,58 70,66 74,70 C66,74 66,90 78,92 C90,90 90,74 82,70 C86,66 86,58 78,58 Z",fill:"#b5651d",...t},i),L("line",{x1:78,y1:40,x2:78,y2:86,stroke:V,"stroke-width":3},i);break;case"triangle":L("path",{d:"M78,62 L94,92 L62,92 Z",fill:"none",stroke:"#9aa5b8","stroke-width":4,"stroke-linejoin":"round"},i),L("path",{d:"M78,62 L94,92 L62,92 Z",fill:"none",stroke:V,"stroke-width":1.2},i);break;case"xylophone":["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93"].forEach((s,n)=>{L("rect",{x:58+n*8,y:76-n*2,width:7,height:18-n*2,rx:1.5,fill:s,...t,"stroke-width":1.5},i)});break;case"harp":L("path",{d:"M64,94 L64,60 C74,56 88,64 94,94 Z",fill:"none",stroke:"#d4a017","stroke-width":4,"stroke-linejoin":"round"},i);for(const s of[70,76,82,88])L("line",{x1:s,y1:62+(s-64)*.4,x2:s,y2:94,stroke:V,"stroke-width":1},i);break;case"tuba":L("path",{d:"M70,94 L70,72 C70,64 86,64 86,72 L86,84",fill:"none",stroke:"#e0a400","stroke-width":7,"stroke-linecap":"round"},i),L("ellipse",{cx:86,cy:62,rx:10,ry:4,fill:"#ffd85a",...t},i),L("path",{d:"M80,64 L84,84 L88,84 L92,64",fill:"#ffd85a",...t},i);break;case"bells":for(const[s,n,o]of[[68,84,"#ffc23d"],[86,80,"#ffd85a"]])L("path",{d:`M${s-7},${n} C${s-7},${n-12} ${s+7},${n-12} ${s+7},${n} L${s+9},${n+4} L${s-9},${n+4} Z`,fill:o,...t},i),L("line",{x1:s,y1:n-10,x2:s,y2:n-18,...t},i),L("circle",{cx:s,cy:n+6,r:2,fill:V},i);break}}const yr=["idle","happy","curious","proud","play"],Gr={body:"#f7f4ee",belly:"#ffffff"};function vr(i,e){const t={stroke:V,"stroke-width":2.5,"stroke-linejoin":"round"};if(e==="hat-party")L("path",{d:"M38,32 L50,4 L62,32 Z",fill:"#7b5cff",...t},i),L("path",{d:"M42,24 L58,24 M45,16 L55,16",stroke:"#ffc23d","stroke-width":3},i),L("circle",{cx:50,cy:4,r:4,fill:"#ff6a8e",...t},i);else if(e==="hat-bow")L("path",{d:"M50,28 L34,18 L34,38 Z M50,28 L66,18 L66,38 Z",fill:"#ff6a8e",...t},i),L("circle",{cx:50,cy:28,r:5,fill:"#ff4d6d",...t},i);else if(e==="hat-flower"){for(let s=0;s<5;s++){const n=s/5*Math.PI*2;L("circle",{cx:68+Math.cos(n)*7,cy:28+Math.sin(n)*7,r:6,fill:"#fff",...t},i)}L("circle",{cx:68,cy:28,r:5,fill:"#ffc23d",...t},i)}else e==="hat-crown"?(L("path",{d:"M32,32 L30,12 L41,22 L50,8 L59,22 L70,12 L68,32 Z",fill:"#ffc23d",...t},i),L("circle",{cx:50,cy:24,r:3,fill:"#ff6a8e"},i)):e==="hat-wizard"&&(L("path",{d:"M30,32 L70,32 L56,26 L48,0 L42,26 Z",fill:"#3d348b",...t},i),L("path",{d:"M48,16 l2,-4 l2,4 l-4,-2 h4 z",fill:"#ffc23d"},i))}function It(i,e={}){const{size:t=100,crop:s="full",mono:n=!1,mystery:o=!1,animated:a=!0,mood:r="idle",hat:l=null,instrument:h=null}=e,d=n||o?Gr:Hn[i]??Hn.bear,c=L("svg",{viewBox:s==="face"?"6 6 88 88":"0 0 104 104",width:t,height:t,class:`crit crit-${i}${a?"":" crit-static"}${o?" crit-mystery":""}`}),u=L("g",{class:"crit-all"},c),p=L("g",{},u);L("ellipse",{cx:50,cy:60,rx:32,ry:30,fill:d.body,stroke:V,"stroke-width":3},u),L("ellipse",{cx:50,cy:70,rx:18,ry:14,fill:d.belly},u);const f=L("g",{class:"crit-eyes"},u);for(const F of[38,62])L("ellipse",{cx:F,cy:52,rx:7,ry:8,fill:"#fff",stroke:V,"stroke-width":2},f),L("circle",{cx:F+1,cy:54,r:4,fill:V},f),L("circle",{cx:F+2.5,cy:52,r:1.4,fill:"#fff"},f),L("circle",{cx:F-.5,cy:56,r:.8,fill:"#fff"},f);const m=L("g",{class:"crit-eyes-happy"},u);for(const F of[38,62])L("path",{d:`M${F-6},55 Q${F},46 ${F+6},55`,fill:"none",stroke:V,"stroke-width":3,"stroke-linecap":"round"},m);!n&&!o&&(L("ellipse",{cx:30,cy:64,rx:5,ry:3,fill:"#FF7E9D",opacity:.7},u),L("ellipse",{cx:70,cy:64,rx:5,ry:3,fill:"#FF7E9D",opacity:.7},u));const g=L("g",{},u);Er(p,g,i,n||o?{body:"#ece6da",belly:"#fff"}:d),L("path",{d:"M43,68 Q50,74 57,68",fill:"none",stroke:V,"stroke-width":2.5,"stroke-linecap":"round",class:"crit-mouth crit-calm"},u),L("path",{d:"M41,67 Q50,82 59,67 Z",fill:"#c0394b",stroke:V,"stroke-width":2.5,"stroke-linejoin":"round",class:"crit-mouth crit-big"},u),L("ellipse",{cx:50,cy:71,rx:3.5,ry:4,fill:"#c0394b",stroke:V,"stroke-width":2,class:"crit-mouth crit-oh"},u);const v=L("g",{class:"crit-hat"},u);h&&s!=="face"&&Br(u,h);const k=L("g",{class:"crit-sparks"},c);for(const[F,w,A]of[[12,22,5],[88,18,6],[90,70,4],[8,74,4]])L("path",{d:`M${F},${w-A} L${F+A*.3},${w-A*.3} L${F+A},${w} L${F+A*.3},${w+A*.3} L${F},${w+A} L${F-A*.3},${w+A*.3} L${F-A},${w} L${F-A*.3},${w-A*.3} Z`,fill:"#ffc23d",stroke:V,"stroke-width":1},k);return o&&(L("circle",{cx:52,cy:56,r:50,fill:V,opacity:.55},c),L("text",{x:52,y:70,"text-anchor":"middle","font-size":40,"font-weight":800,fill:"#fff"},c,"?")),c.setMood=F=>{c.dataset.mood=yr.includes(F)?F:"idle"},c.react=()=>{},c.setHat=F=>{v.innerHTML="",F&&vr(v,F)},c.setMood(r),c.setHat(l),c}const Cr="http://www.w3.org/2000/svg",Xe="#2B2140";function Y(i,e={},t=null,s=null){const n=document.createElementNS(Cr,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function de(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Le=[{kind:"fox",name:"Fern the Fox",instrument:"drum",plays:"the drums"},{kind:"owl",name:"Oliver the Owl",instrument:"flute",plays:"the flute"},{kind:"bunny",name:"Bea the Bunny",instrument:"cello",plays:"the cello"},{kind:"hedgehog",name:"Hugo the Hedgehog",instrument:"triangle",plays:"the triangle"},{kind:"squirrel",name:"Suki the Squirrel",instrument:"xylophone",plays:"the xylophone"},{kind:"deer",name:"Daisy the Deer",instrument:"harp",plays:"the harp"},{kind:"turtle",name:"Toby the Turtle",instrument:"tuba",plays:"the tuba"},{kind:"mouse",name:"Mimi the Mouse",instrument:"bells",plays:"the bells"}];function rn(i,{size:e=64,hidden:t=!1,mood:s="idle"}={}){const n=It(i.kind,{size:e,instrument:i.instrument,mystery:t,animated:!t,mood:s});return n.classList.add("orc-mus"),t&&n.classList.add("mystery"),n}function Li(i,e){if(e)for(const t of i)t.setMood("play"),clearTimeout(t._restT),t._restT=setTimeout(()=>t.setMood("idle"),e*1e3)}function Ti(i=Ut()){const e=Math.min(Le.length,kt(i)),t=e<Le.length?Le[e]:null,s=i-e*_t;return{joined:e,next:t,have:t?s:0,need:_t,left:t?_t-s:0}}let vt=null;function Ve(i,e,{f:t,t:s,dur:n,vol:o=.1,type:a="sine",attack:r=.01,lp:l=null}){const h=i.createOscillator();h.type=a,h.frequency.value=t;const d=i.createGain();d.gain.setValueAtTime(1e-4,s),d.gain.linearRampToValueAtTime(o,s+r),d.gain.exponentialRampToValueAtTime(1e-4,s+n);let c=h;if(l){const u=i.createBiquadFilter();u.type="lowpass",u.frequency.value=l,h.connect(u),c=u}c.connect(d).connect(e),h.start(s),h.stop(s+n+.05)}const dt=i=>440*Math.pow(2,(i-69)/12);function Xn(i,e,t=.5){if(!i)return 0;const s=i.ctx;s.state!=="running"&&s.resume().catch(()=>{});const n=s.createGain();n.gain.value=.5+t,n.connect(i.master);const o=60/132,a=s.currentTime+.1,r=[[0,72,1],[1,76,1],[2,79,1],[3,76,1],[4,77,1],[5,74,1],[6,72,2]],l=[[0,[60,64,67],48],[2,[60,64,67],48],[4,[55,59,62],43],[6,[60,64,67],48]];for(const[c,u,p]of r)i.note(u,a+c*o,p*o*.95,.2);const h=Le.slice(0,e).map(c=>c.instrument),d=c=>h.includes(c);if(d("drum")){if(!vt||vt.sampleRate!==s.sampleRate){vt=s.createBuffer(1,s.sampleRate*.2,s.sampleRate);const c=vt.getChannelData(0);for(let u=0;u<c.length;u++)c[u]=Math.random()*2-1}for(let c=0;c<8;c++){const u=a+c*o;if(c%2===0){const p=s.createOscillator(),f=s.createGain();p.frequency.setValueAtTime(130,u),p.frequency.exponentialRampToValueAtTime(45,u+.15),f.gain.setValueAtTime(.35,u),f.gain.exponentialRampToValueAtTime(1e-4,u+.2),p.connect(f).connect(n),p.start(u),p.stop(u+.25)}else{const p=s.createBufferSource();p.buffer=vt;const f=s.createBiquadFilter();f.type="highpass",f.frequency.value=1500;const m=s.createGain();m.gain.setValueAtTime(.12,u),m.gain.exponentialRampToValueAtTime(1e-4,u+.12),p.connect(f).connect(m).connect(n),p.start(u)}}}if(d("flute"))for(const[c,u,p]of r)Ve(s,n,{f:dt(u+12),t:a+c*o,dur:p*o*.9,vol:.05,attack:.04});if(d("cello"))for(const[c,,u]of l)Ve(s,n,{f:dt(u),t:a+c*o,dur:o*1.9,vol:.12,type:"sawtooth",attack:.05,lp:700});if(d("triangle"))for(const c of[0,4,6])Ve(s,n,{f:2637,t:a+c*o,dur:.8,vol:.025});if(d("xylophone"))for(const[c,u]of l)[...u,u[0]+12].forEach((p,f)=>Ve(s,n,{f:dt(p+12),t:a+(c+f*.5)*o,dur:.18,vol:.06,type:"triangle"}));if(d("harp"))for(const c of[0,4,6]){const u=l.find(p=>p[0]===c)[1];[...u,u[0]+12,u[1]+12].forEach((p,f)=>Ve(s,n,{f:dt(p),t:a+c*o+f*.045,dur:1.2,vol:.05,type:"triangle"}))}if(d("tuba"))for(const[c,,u]of l)Ve(s,n,{f:dt(u-12),t:a+c*o,dur:o*.8,vol:.12,type:"square",lp:400});if(d("bells"))for(const c of[0,4,6])Ve(s,n,{f:dt(r.find(u=>u[0]===c)[1]+24),t:a+c*o,dur:1,vol:.04});return setTimeout(()=>n.disconnect(),(8*o+2)*1e3),8*o+.5}function wr({onPlay:i}){const e=Ti(),t=de("section","orc-stage"),s=de("div","orc-head"),n=de("div","orc-title");n.append(de("div","ls-eyebrow","My Forest Orchestra"),de("div","orc-count",`${e.joined} of ${Le.length} friends`));const o=de("button","ls-btn orc-play","▶ Hear my band"),a=[];o.addEventListener("click",()=>Li(a,i==null?void 0:i(e.joined,t))),s.append(n,o),t.appendChild(s);const r=de("div","orc-row");if(Le.forEach((l,h)=>{const d=h<e.joined,c=de("div",`orc-slot${d?" joined":""}${h===e.joined?" next":""}`),u=rn(l,{size:72,hidden:!d});d&&a.push(u),c.appendChild(u),c.appendChild(de("div","orc-name",d?l.name.split(" ")[0]:h===e.joined?"Next friend":"???")),c.appendChild(de("div","orc-inst",d?l.plays:`at ${(h+1)*_t} golden notes`)),r.appendChild(c)}),t.appendChild(r),e.next){const l=de("div","orc-bar"),h=de("div","orc-bar-fill");h.style.width=`${e.have/e.need*100}%`,l.appendChild(h),t.append(l,de("div","orc-hint",`${e.left} more golden note${e.left===1?"":"s"} and a new friend joins your band! Golden notes are in tune, clean and smooth.`))}else t.appendChild(de("div","orc-hint","Your whole Forest Orchestra is here! Every golden note makes them cheer."));return t}function Fr(i){const e=de("div","orc-welcome"),t=rn(i,{size:96});e.critter=t,e.appendChild(t),setTimeout(()=>t.react("hello"),350);const s=de("div","orc-welcome-t");return s.append(de("div","orc-welcome-h",`🎉 ${i.name} joined your band!`),de("div","orc-welcome-s",`Your golden notes brought a new friend. ${i.name.split(" ")[0]} plays ${i.plays}. Listen!`)),e.appendChild(s),e}function re(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const _r=112,qn=["#ff8a3d","#4d9de0","#ffc23d","#ff6a8e"],Qn=[{name:"Bruno the Bear",short:"Bruno",intro:"I’m Bruno! G is the lowest, thickest string.",kind:"bear",body:"#c98b5a",belly:"#f1d2b0"},{name:"Dot the Dog",short:"Dot",intro:"I’m Dot! D is the second string, next to G.",kind:"dog",body:"#8fb6e8",belly:"#e3eefc"},{name:"Ava the Cat",short:"Ava",intro:"I’m Ava! A is the string we tune first.",kind:"cat",body:"#f2c84b",belly:"#fff1c4"},{name:"Eli the Bird",short:"Eli",intro:"I’m Eli! E is the highest, thinnest string.",kind:"bird",body:"#ff8a8a",belly:"#ffe0e0"}],kr={golden:["Bow-zing!","Golden!","Shiny!","Perfect!"],great:["Yay!","Lovely!","So good!","Nice one!"],good:["Got it!","Good!","Keep going!"]},xr=i=>i[Math.floor(Math.random()*i.length)];function xt(i,e,{gap:t=.07,vol:s=.12,dur:n=.35}={}){if(!i||i.ctx.state!=="running")return 0;const o=i.ctx,a=o.currentTime+.01;return e.forEach((r,l)=>{const h=a+l*t,d=440*Math.pow(2,(r-69)/12);for(const[c,u]of[[1,1],[2.76,.25]]){const p=o.createOscillator();p.type="sine",p.frequency.value=d*c;const f=o.createGain();f.gain.setValueAtTime(1e-4,h),f.gain.linearRampToValueAtTime(s*u,h+.006),f.gain.exponentialRampToValueAtTime(1e-4,h+n),p.connect(f).connect(i.master),p.start(h),p.stop(h+n+.05)}}),(e.length-1)*t+n}class Mr{constructor(e,t){this.deps=t,this.root=re("div","fx-root"),this.critterBox=re("div","fx-critter"),this.bubble=re("div","fx-bubble hidden"),this.critterSlot=re("div","fx-critter-slot"),this.critterBox.append(this.bubble,this.critterSlot),this._critters={},this._hat=null,this._playUntil=0,this.nameEl=re("div","fx-critter-name",""),this.critterBox.appendChild(this.nameEl),this.balloonBox=re("div","fx-balloon"),this._buildBalloon();const s=re("div","fx-hud");this.comboEl=re("div","fx-combo hidden"),this.comboN=re("span","fx-combo-n","0"),this.comboEl.append(this.comboN,re("span","fx-combo-l","in a row")),this.bandEl=re("div","fx-band"),this.bandPic=re("div","fx-band-pic");const n=re("div","fx-band-t");this.bandN=re("span","fx-band-n",""),this.bandL=re("span","fx-band-l","");const o=re("div","fx-band-bar");this.bandFill=re("div","fx-band-fill"),o.appendChild(this.bandFill),n.append(this.bandN,o,this.bandL),this.bandEl.append(this.bandPic,n),s.append(this.comboEl,this.bandEl);const a=re("div","fx-top");a.append(this.critterBox,this.balloonBox,s),this.root.appendChild(a),this.canvas=re("canvas","fx-ribbon"),this.root.appendChild(this.canvas),this.popLayer=re("div","fx-pops"),this.root.appendChild(this.popLayer),e.appendChild(this.root),this.combo=0,this.bestCombo=0,this._last=null,this._hue=0,this._mood="idle",this._moodSince=0,this.setString(2),this.applyTreasures()}_buildBalloon(){const e=Y("svg",{viewBox:"0 0 100 130",class:"fx-balloon-svg"});this.balloonG=Y("g",{class:"fx-bal"},e),this.balloonScale=Y("g",{},this.balloonG),this.balloonShape=Y("path",{stroke:Xe,"stroke-width":3,"stroke-linejoin":"round"},this.balloonScale),this.balloonShine=Y("ellipse",{cx:38,cy:38,rx:6,ry:10,fill:"#fff",opacity:.55,transform:"rotate(25 38 38)"},this.balloonScale),Y("path",{d:"M50,92 Q46,104 52,112 Q56,120 50,128",fill:"none",stroke:Xe,"stroke-width":1.5},this.balloonG),this.burstG=Y("g",{class:"fx-burst"},e);for(let t=0;t<10;t++){const s=t/10*Math.PI*2;Y("circle",{cx:50+Math.cos(s)*34,cy:50+Math.sin(s)*34,r:t%2?3:4.5,fill:["#ffc23d","#ff6a8e","#2ec4b6","#7b5cff","#ff8a3d"][t%5],stroke:Xe,"stroke-width":1},this.burstG)}this.balloonBox.appendChild(e),this.setGrowth(0,!1)}_balloonPath(e){return $i(e)}setString(e){const t=e==null||e<0||e>3?2:e;if(t===this._animal)return;this._animal=t;const s=Qn[t];this._showCritter(),this.nameEl.textContent=s.short,this.nameEl.style.color=Fi[t],Ze("balloon")||this.balloonShape.setAttribute("fill",qn[t]),this._met??(this._met=new Set),this._met.has(t)||(this._met.add(t),this.say(s.intro,2800),this.critter.react("hello"))}_showCritter(){var a;const e=performance.now()<this._playUntil,t=this._animal??2,s=e?`violin${t}`:`${t}`,n=e?"play":this._mood;let o=this._critters[s];o||(o=this._critters[s]=It(Qn[t].kind,{size:_r,mood:n,hat:this._hat,instrument:e?"violin":null})),o!==this.critter&&((a=this.critter)==null||a.remove(),this.critterSlot.appendChild(o),this.critter=o),o.setHat(this._hat),o.setMood(n)}playAlong(e){this._playUntil=performance.now()+e,this._showCritter(),clearTimeout(this._playT),this._playT=setTimeout(()=>{this._playUntil=0,this._showCritter()},e)}_stopPlayAlong(){this._playUntil&&(clearTimeout(this._playT),this._playUntil=0,this._showCritter())}_react(e){performance.now()>=this._playUntil&&this.critter.react(e)}applyTreasures(){var t,s,n;const e=Ze("balloon");this.balloonShape.setAttribute("d",this._balloonPath(e==null?void 0:e.shape)),this.balloonShape.setAttribute("fill",(e==null?void 0:e.color)??qn[this._animal??2]),this._ribbon=((t=Ze("ribbon"))==null?void 0:t.id)??null,this._hat=((s=Ze("hat"))==null?void 0:s.id)??null,(n=this.critter)==null||n.setHat(this._hat)}setGolden(e,t=!1){var o;const s=Ti(e),n=((o=s.next)==null?void 0:o.kind)??"full";n!==this._bandKey&&(this._bandKey=n,this.bandPic.innerHTML="",s.next?this.bandPic.appendChild(rn(s.next,{size:46,hidden:!0})):this.bandPic.textContent="🎺"),s.next?(this.bandN.textContent=`${s.have} / ${s.need}`,this.bandL.textContent="golden notes to the next band friend",this.bandFill.style.width=`${s.have/s.need*100}%`):(this.bandN.textContent=String(e),this.bandL.textContent="golden notes · full band!",this.bandFill.style.width="100%"),t&&(this.bandEl.classList.remove("bump"),this.bandEl.offsetWidth,this.bandEl.classList.add("bump"))}setGrowth(e,t){const s=Math.max(0,Math.min(1,e)),n=.35+s*.65;this.balloonScale.setAttribute("transform",`translate(50 90) scale(${n}) translate(-50 -90)`),this.balloonBox.classList.toggle("good",!!t&&s>0)}frame({freq:e,cents:t,inTune:s,tone:n}){const o=performance.now(),a=e?s?"happy":"curious":"idle";a!==this._mood&&o-this._moodSince>180&&(this._mood=a,this._moodSince=o,o>=this._playUntil&&this.critter.setMood(a)),this._drawRibbon(e,t,s,n)}_drawRibbon(e,t,s,n){const o=this.canvas,a=window.devicePixelRatio||1,r=Math.round(o.clientWidth*a),l=Math.round(o.clientHeight*a);if(!r||!l)return;(o.width!==r||o.height!==l)&&(o.width=r,o.height=l,this._last=null);const h=o.getContext("2d"),d=Math.max(1,Math.round(2*a));h.globalCompositeOperation="copy",h.drawImage(o,-d,0),h.globalCompositeOperation="source-over";const c=r-6*a;if(!e||t==null){this._last=null;return}const u=l/2,p=Math.max(-50,Math.min(50,t));let f=u+p/50*(l/2-8*a);const m=n==null?void 0:n.quality;(m==="scratchy"||m==="airy")&&(f+=(Math.random()-.5)*10*a);const g=(n==null?void 0:n.db)??-30,v=(n==null?void 0:n.steadiness)??.6,k=Math.max(3,Math.min(16,(g+55)*.35))*(.6+.4*v)*a;let F;this._hue=(this._hue+2)%360,this._ribbon==="ribbon-rainbow"?F=`hsl(${this._hue},85%,58%)`:this._ribbon==="ribbon-candy"?F=Math.floor(this._hue/20)%2?"#ff6a8e":"#ffd1dc":this._ribbon==="ribbon-ocean"?F=`hsl(${180+20*Math.sin(this._hue/20)},70%,50%)`:F=s?m==="clean"?"#2ec4b6":"#7bc96f":"#ff8a3d",m==="scratchy"&&(F="#e05a47");const w=this._last??{x:c-d,y:f};h.strokeStyle=F,h.lineWidth=k,h.lineCap="round",h.beginPath(),h.moveTo(w.x-d,w.y),h.lineTo(c,f),h.stroke(),s&&m==="clean"&&Math.random()<.25&&(h.fillStyle="#fff",h.beginPath(),h.arc(c-Math.random()*8*a,f+(Math.random()-.5)*k,1.6*a,0,Math.PI*2),h.fill()),this._last={x:c,y:f}}clearRibbon(){var t;const e=this.canvas;(t=e.getContext("2d"))==null||t.clearRect(0,0,e.width,e.height),this._last=null}noteDone(e,{silent:t=!1}={}){var a,r;let s=0;const n=!t&&this.deps.soundsOn()?this.deps.getSynth():null,o=.06+.12*(((r=(a=this.deps).getVolume)==null?void 0:r.call(a))??.5);return e==="golden"||e==="great"||e==="good"?(this.combo++,this.bestCombo=Math.max(this.bestCombo,this.combo),this._pop(e==="golden"?"Golden!":e==="great"?"Great!":"Good!",e),this._balloon(e==="golden"?"pop":"float"),this._react(e),e!=="good"&&this.say(xr(kr[e])),e==="golden"?s=xt(n,[96,100,103,108],{vol:o}):e==="great"&&(s=xt(n,[96,103],{vol:o*.8})),this.combo>=5&&this.combo%5===0&&(setTimeout(()=>this._pop(`${this.combo} in a row!`,"combo"),250),this.say(this.combo>=10?"You’re on fire!":"Wow, a combo!"),s=Math.max(s,xt(n,[96,98,100,103,105,108],{gap:.05,vol:o})),this.comboEl.classList.remove("milestone"),this.comboEl.offsetWidth,this.comboEl.classList.add("milestone"))):(this.combo=0,this._balloon("shrink"),e==="late"&&(this.say("Almost!"),this._react("almost"))),this.comboN.textContent=String(this.combo),this.comboEl.classList.toggle("hidden",this.combo<2),s}resetRun(){this.combo=0,this.bestCombo=0,this.comboEl.classList.add("hidden"),this.setGrowth(0,!1),this.clearRibbon(),this.bubble.classList.add("hidden"),this._stopPlayAlong()}say(e,t=1400){this.bubble.textContent=e,this.bubble.classList.remove("hidden","show"),this.bubble.offsetWidth,this.bubble.classList.add("show"),clearTimeout(this._sayT),this._sayT=setTimeout(()=>this.bubble.classList.add("hidden"),t)}_pop(e,t){const s=re("div",`fx-pop ${t}`,e);this.popLayer.appendChild(s),setTimeout(()=>s.remove(),1300)}_balloon(e){const t=this.balloonBox;t.classList.remove("pop","float","shrink"),t.offsetWidth,t.classList.add(e),clearTimeout(this._balT),this._balT=setTimeout(()=>{t.classList.remove(e),this.setGrowth(0,!1)},650)}}function $i(i){return i==="heart"?"M50,90 C20,68 10,48 18,32 C26,16 44,18 50,32 C56,18 74,16 82,32 C90,48 80,68 50,90 Z":i==="star"?"M50,8 L61,36 L91,37 L67,56 L76,86 L50,69 L24,86 L33,56 L9,37 L39,36 Z":"M50,90 C22,88 14,60 16,46 C18,22 34,10 50,10 C66,10 82,22 84,46 C86,60 78,88 50,90 Z"}function ge(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Sr=["bear","dog","cat","bird"],Ct=74,Lr={bear:"#fde3cc",dog:"#dcebff",cat:"#fff3c2",bird:"#ffe0e6"};function Tr(i){return i?i.reading?"👀":{bowzones:"🚂",tone:"🛣️",steady:"🎻",vibrato:"〰️",double:"♫",harmonic:"✧"}[i.check]??"♪":"♪"}let $r=0;function $t(i,{kind:e="cat",badge:t="♪",size:s=48,label:n=""}={}){const o=Y("svg",{viewBox:"0 0 100 100",width:s,height:s,class:`stk stk-${i}`,role:"img","aria-label":n||it[i]});if(i==="none")return Y("circle",{cx:50,cy:50,r:44,fill:"rgba(255,255,255,0.5)",stroke:"#b9ae9c","stroke-width":3,"stroke-dasharray":"7 6"},o),Y("text",{x:50,y:60,"text-anchor":"middle","font-size":28,fill:"#b9ae9c","font-weight":700},o,t),o;const a=`stk${++$r}`,r=Y("defs",{},o);Y("circle",{cx:51,cy:53,r:47,fill:"rgba(43,33,64,0.25)"},o);let l="#ffffff";if(i==="shiny"&&(l="#ffc23d"),i==="sparkly"){const p=Y("linearGradient",{id:`${a}r`,x1:0,y1:0,x2:1,y2:1},r);["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93","#ff595e"].forEach((m,g)=>Y("stop",{offset:`${g*20}%`,"stop-color":m},p));const f=Y("linearGradient",{id:`${a}b`,x1:0,y1:0,x2:1,y2:1},r);["#ffe3f1","#fff6c8","#dcfce4","#dcecff","#efe0ff"].forEach((m,g)=>Y("stop",{offset:`${g*25}%`,"stop-color":m},f)),l=`url(#${a}r)`}Y("circle",{cx:50,cy:50,r:46,fill:l,stroke:Xe,"stroke-width":2.5},o);const h=i==="plain"?"#ffffff":i==="sparkly"?`url(#${a}b)`:Lr[e]??"#fff3c2";Y("circle",{cx:50,cy:50,r:i==="plain"||i==="colour"?41:39,fill:h,stroke:i==="plain"||i==="colour"?"none":Xe,"stroke-width":1.5},o);const d=Y("clipPath",{id:`${a}c`},r);Y("circle",{cx:50,cy:50,r:41},d);const c=Y("g",{"clip-path":`url(#${a}c)`},o),u=It(e,{size:Ct,crop:"face",mono:i==="plain",animated:!1,mood:i==="sparkly"?"proud":"idle"});u.style.width="",u.style.height="";for(const[p,f]of Object.entries({x:50-Ct/2,y:50-Ct/2,width:Ct,height:Ct}))u.setAttribute(p,f);if(c.appendChild(u),(i==="shiny"||i==="sparkly")&&Y("path",{d:"M22,34 C26,20 40,12 54,12",fill:"none",stroke:"#fff","stroke-width":5,"stroke-linecap":"round",opacity:.8},o),i==="sparkly"){const p=Y("g",{class:"stk-sparks"},o);for(const[f,m,g]of[[80,18,7],[16,72,5],[86,66,4]])Y("path",{d:`M${f},${m-g} L${f+g*.3},${m-g*.3} L${f+g},${m} L${f+g*.3},${m+g*.3} L${f},${m+g} L${f-g*.3},${m+g*.3} L${f-g},${m} L${f-g*.3},${m-g*.3} Z`,fill:"#fff",stroke:Xe,"stroke-width":1},p)}return Y("circle",{cx:80,cy:80,r:14,fill:"#fff",stroke:Xe,"stroke-width":2.5},o),Y("text",{x:80,y:86,"text-anchor":"middle","font-size":16,"font-weight":700,fill:Xe},o,t),o}function Nr(i){const e=ge("div","tr-overlay"),t=ge("div","stk-book");e.appendChild(t);let s=0,n=0;for(const c of i.levels)for(const u of c.lessons)u.exercises.forEach((p,f)=>{s++,i.stickerOf(u,f).level!=="none"&&n++});const o=ge("div","stk-book-head");o.append(ge("div","stk-book-title","📒 My Sticker Book"),ge("div","stk-book-count",`${n} of ${s} stickers`));const a=ge("button","ls-btn","Close");a.addEventListener("click",()=>e.remove()),o.appendChild(a),t.appendChild(o);const r=ge("div","stk-legend");for(const c of["plain","colour","shiny","sparkly"]){const u=ge("span");u.append($t(c,{kind:"cat",size:30}),ge("span",null,`${it[c]}${c==="plain"?" (1★)":c==="colour"?" (2★)":c==="shiny"?" (3★)":" (3★ + golden notes)"}`)),r.appendChild(u)}t.appendChild(r);const l=ge("div","stk-tabs"),h=ge("div","stk-page");t.append(l,h);const d=c=>{[...l.children].forEach((u,p)=>u.classList.toggle("active",p===c)),h.innerHTML="";for(const u of i.levels[c].lessons){const p=ge("div","stk-row");p.appendChild(ge("div","stk-row-t",u.title));const f=ge("div","stk-row-s");u.exercises.forEach((m,g)=>{const v=i.stickerOf(u,g),k=ge("div","stk-slot");k.title=`${m.title}: ${it[v.level]}`,k.appendChild($t(v.level,{kind:v.kind,badge:v.badge,size:52})),f.appendChild(k)}),p.appendChild(f),h.appendChild(p)}};i.levels.forEach((c,u)=>{const p=ge("button","stk-tab",`${u+1}. ${c.title}`);p.addEventListener("click",()=>d(u)),l.appendChild(p)}),d(i.startLevel??0),e.addEventListener("click",c=>{c.target===e&&e.remove()}),document.body.appendChild(e)}const zr="http://www.w3.org/2000/svg",et="#2B2140";function he(i,e={},t=null,s=null){const n=document.createElementNS(zr,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function O(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function js(i,e=56){if((i==null?void 0:i.kind)==="hat"){const s=It("cat",{size:e,crop:"face",hat:i.id,animated:!1,mood:"happy"});return s.classList.add("tr-icon"),s}const t=he("svg",{viewBox:"0 0 100 100",width:e,height:e,class:"tr-icon"});if(!i)return he("circle",{cx:50,cy:50,r:34,fill:"#e2dace",stroke:"#c8bfb0","stroke-width":3,"stroke-dasharray":"6 5"},t),he("text",{x:50,y:62,"text-anchor":"middle","font-size":34,"font-weight":700,fill:"#a99f90"},t,"?"),t;if(i.kind==="balloon"){const s=he("g",{transform:"translate(10 0) scale(0.8)"},t);he("path",{d:$i(i.shape),fill:i.color,stroke:et,"stroke-width":3.5,"stroke-linejoin":"round"},s),he("path",{d:"M50,92 Q46,104 52,112 Q56,120 50,124",fill:"none",stroke:et,"stroke-width":2},s)}else if(i.kind==="ribbon"){const s={"ribbon-rainbow":["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93"],"ribbon-candy":["#ff6a8e","#ffd1dc","#ff6a8e","#ffd1dc","#ff6a8e"],"ribbon-ocean":["#1982c4","#2ec4b6","#5cc8f0","#2ec4b6","#1982c4"]}[i.id],n=`rg${Math.random().toString(36).slice(2,7)}`,o=he("linearGradient",{id:n},he("defs",{},t));s.forEach((a,r)=>he("stop",{offset:`${r/(s.length-1)*100}%`,"stop-color":a},o)),he("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:et,"stroke-width":18,"stroke-linecap":"round"},t),he("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:`url(#${n})`,"stroke-width":12,"stroke-linecap":"round"},t)}return t}function Xs(i){try{const e=window.speechSynthesis;if(!e)return!1;e.cancel();const t=new SpeechSynthesisUtterance(i.replace(/⊓/g,"down-bow sign").replace(/♯/g,"sharp").replace(/♭/g,"flat"));return t.rate=.92,t.pitch=1.1,e.speak(t),!0}catch{return!1}}const Ni=()=>typeof window<"u"&&"speechSynthesis"in window;function Or(i){const e=i.slice();for(let t=e.length-1;t>0;t--){const s=Math.floor(Math.random()*(t+1));[e[t],e[s]]=[e[s],e[t]]}return e}function zi(i,{isNew:e=!1}={}){const t=Ks[i.cat],s=O("div",`mc-card${e?" new":""}`);s.style.setProperty("--mc",t.color);const n=O("div","mc-band");if(n.append(O("span",null,t.name),O("span","mc-num",`#${mt.indexOf(i)+1}`)),s.append(n,O("div","mc-title",i.title),O("p","mc-text",i.text)),Ni()){const o=O("button","ls-btn mc-read","🔊 Read to me");o.addEventListener("click",()=>Xs(`${i.title}. ${i.text}`)),s.appendChild(o)}return s}function Ir(i){const e=O("div","tr-overlay"),t=O("div","tr-box mc-box");t.appendChild(zi(i));const s=O("button","ls-btn primary","Close");s.addEventListener("click",()=>{var o;(o=window.speechSynthesis)==null||o.cancel(),e.remove()});const n=O("div","tr-btns");n.appendChild(s),t.appendChild(n),e.appendChild(t),e.addEventListener("click",o=>{o.target===e&&s.click()}),document.body.appendChild(e)}function Rr(i){return new Promise(e=>{const t=O("div","tr-overlay"),s=O("div","tr-box");t.appendChild(s),document.body.appendChild(t);const n=()=>{var c;(c=window.speechSynthesis)==null||c.cancel(),t.remove(),e()},o=Ar(),a=rr(o);s.append(O("div","tr-title",i.title),O("div","tr-sub","Answer the treasure riddle to open the chest!"));const r=O("div","tr-riddle"),l=O("div","tr-q",o.q);if(r.appendChild(l),Ni()){const c=O("button","tr-say","🔊");c.title="Read it to me",c.addEventListener("click",()=>Xs(`${o.q} ${o.options.join("? ")}?`)),r.appendChild(c)}const h=O("div","tr-opts");for(const c of Or(o.options)){const u=O("button","tr-opt",c);u.addEventListener("click",()=>{const p=c===a;br(o.id,p);for(const m of h.children)m.disabled=!0,m.textContent===a&&m.classList.add("right");p||u.classList.add("tried");const f=O("div",`tr-fb ${p?"right":""}`,p?"Yes! ✨ +3 golden notes for remembering!":`Good try! The answer is: ${a}.`);r.appendChild(f),p&&xt(i.synth,[96,100,103],{vol:.12}),Xs(p?"Yes! Well remembered!":`Good try! The answer is ${a}.`),setTimeout(()=>d(),p?1100:2200)}),h.appendChild(u)}r.appendChild(h),s.appendChild(r);function d(){s.innerHTML="",s.append(O("div","tr-title",i.title),O("div","tr-sub","Tap the chest to open it!"));const c=O("button","tr-chest");c.setAttribute("aria-label","Open the treasure chest");const u=he("svg",{viewBox:"0 0 120 100"});he("circle",{cx:60,cy:50,r:46,class:"tr-glow"},u).setAttribute("fill","#ffe58a"),he("rect",{x:18,y:46,width:84,height:44,rx:6,fill:"#c98b5a",stroke:et,"stroke-width":3.5},u),he("rect",{x:18,y:60,width:84,height:8,fill:"#ffc23d",stroke:et,"stroke-width":2.5},u);const f=he("g",{class:"tr-lid"},u);he("path",{d:"M18,48 L18,34 C18,18 102,18 102,34 L102,48 Z",fill:"#d99a68",stroke:et,"stroke-width":3.5,"stroke-linejoin":"round"},f),he("rect",{x:54,y:40,width:12,height:14,rx:2,fill:"#ffc23d",stroke:et,"stroke-width":2.5},u),c.appendChild(u),s.appendChild(c);const m=O("div","tr-reveal hidden");s.appendChild(m);const g=O("div","tr-btns");s.appendChild(g);let v=!1;c.addEventListener("click",()=>{if(v)return;v=!0,c.classList.add("open"),xt(i.synth,[84,88,91,96,100,103],{gap:.06,vol:.12});const k=fr(i.golden??0),F=gr();setTimeout(()=>{var D;m.classList.remove("hidden"),c.classList.add("small");const w=O("div","tr-reveal-row");if(k.item){const G=k.item,B=O("div","tr-got");B.append(js(G,72),O("div","tr-name",G.name),O("div","tr-kind",G.rare?"✨ Rare treasure!":`A new ${G.kind}!`)),w.appendChild(B)}else{const G=O("div","tr-got");G.append(O("div","tr-name",`+${k.bonus} golden notes!`),O("div","tr-kind","You have every treasure!")),w.appendChild(G)}if(m.appendChild(w),F&&m.append(O("div","tr-kind","📖 And a new Music Card!"),zi(F,{isNew:!0})),k.item&&((D=Ze(k.item.kind))==null?void 0:D.id)!==k.item.id){const G=O("button","ls-btn primary",`Use the ${k.item.kind}!`);G.addEventListener("click",()=>{var B;Mi(k.item.id),(B=i.onEquip)==null||B.call(i),n()}),g.appendChild(G)}const A=O("button","ls-btn","Yay!");A.addEventListener("click",()=>{var G;(G=i.onEquip)==null||G.call(i),n()}),g.appendChild(A)},550)})}})}function Pr(i){var p;const e=i.onChange,t=O("section","tr-shelf"),s=O("div","tr-shelf-head"),n=O("div","tr-shelf-stk");for(const f of["sparkly","shiny","colour","plain"]){const m=O("span","tr-shelf-gem");m.append($t(f,{kind:"cat",size:30}),O("b",null,String(i.stickerCounts[f]||0))),m.title=it[f],n.appendChild(m)}const o=O("button","ls-btn tr-book","📒 My sticker book");o.addEventListener("click",()=>{var f;return(f=i.onOpenBook)==null?void 0:f.call(i)}),s.append(O("div","ls-eyebrow","My treasures"),n,o),t.appendChild(s),t.appendChild(wr({onPlay:f=>{var m;return(m=i.onPlayBand)==null?void 0:m.call(i,f)}})),t.appendChild(O("div","ls-eyebrow tr-sub-h","Things for your animals"));const a=O("div","tr-grid"),r=pr();for(const f of r){const m=((p=Ze(f.kind))==null?void 0:p.id)===f.id,g=O("button",`tr-item${m?" on":""}`);g.title=m?`${f.name} (tap to take off)`:`${f.name} (tap to use)`,g.append(js(f,48),O("span",null,f.name)),g.addEventListener("click",()=>{Mi(f.id),e==null||e()}),a.appendChild(g)}const l=Ot.length-r.length;for(let f=0;f<Math.min(l,4);f++){const m=O("div","tr-item locked");m.append(js(null,48),O("span",null,"???")),a.appendChild(m)}t.appendChild(a);const h=Si(),d=O("div","tr-album-head");d.append(O("div","ls-eyebrow",`Music Cards · ${h.length} of ${mt.length}`)),t.appendChild(d);const c=O("div","mc-album");let u=0;for(const f of mt){const m=h.includes(f);if(!m&&++u>4)continue;const g=O(m?"button":"div",`mc-mini${m?"":" locked"}`);m?(g.style.setProperty("--mc",Ks[f.cat].color),g.append(O("span","mc-mini-cat",Ks[f.cat].name),O("span","mc-mini-t",f.title)),g.addEventListener("click",()=>Ir(f))):g.append(O("span","mc-mini-t","?")),c.appendChild(g)}return t.appendChild(c),u>4&&t.appendChild(O("div","tr-more",`…and ${u-4} more cards to discover!`)),t.appendChild(O("p","tr-hint",r.length?"Tap a treasure to use it, or a card to read it again. Win chests by finishing a lesson, finishing today’s practice, or when a new friend joins your band. Every chest has a riddle and a new Music Card!":"Win a treasure chest by finishing a lesson, finishing today’s practice, or when a new friend joins your band. Every chest has a riddle and a new Music Card to collect!")),t}const Kr="vaw-recordings",qs="takes";let ht=null;function Hr(){return ht||(ht=new Promise((i,e)=>{if(typeof indexedDB>"u"){e(new Error("no indexedDB"));return}const t=indexedDB.open(Kr,1);t.onupgradeneeded=()=>t.result.createObjectStore(qs),t.onsuccess=()=>i(t.result),t.onerror=()=>e(t.error)}),ht.catch(()=>{ht=null}),ht)}function Oi(i,e){return Hr().then(t=>new Promise((s,n)=>{const o=t.transaction(qs,i),a=e(o.objectStore(qs));o.oncomplete=()=>s(a instanceof IDBRequest?a.result:a),o.onerror=()=>n(o.error)}))}const Qs=(i,e,t)=>`${i}#${e}#${t}`;async function jr(i,e,t,s={}){if(!t||!t.size)return;const n={blob:t,type:t.type,at:Date.now(),...s};try{const o=await Ii(i,e,"then");await Oi("readwrite",a=>{o||a.put(n,Qs(i,e,"then")),a.put(n,Qs(i,e,"now"))})}catch{}}async function Ii(i,e,t){try{return await Oi("readonly",s=>s.get(Qs(i,e,t)))||null}catch{return null}}class ln{constructor(){this.rec=null}static supported(){return typeof MediaRecorder<"u"}start(e){if(this.cancel(),!e||!ln.supported()||!e.active)return!1;try{const s=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(o=>{var a;return(a=MediaRecorder.isTypeSupported)==null?void 0:a.call(MediaRecorder,o)});this.rec=new MediaRecorder(e,s?{mimeType:s,audioBitsPerSecond:48e3}:void 0);const n=[];return this.rec._chunks=n,this.rec.ondataavailable=o=>{var a;(a=o.data)!=null&&a.size&&n.push(o.data)},this.rec.start(1e3),!0}catch{return this.rec=null,!1}}stop(){const e=this.rec;return this.rec=null,!e||e.state==="inactive"?Promise.resolve(null):new Promise(t=>{const s=e._chunks;e.onstop=()=>t(s.length?new Blob(s,{type:e.mimeType||"audio/webm"}):null);try{e.stop()}catch{t(null)}})}cancel(){if(this.rec&&this.rec.state!=="inactive"){this.rec.onstop=null;try{this.rec.stop()}catch{}}this.rec=null}}function E(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Bs={golden:"Golden note! In tune, clean and even.",great:"Great! Nice and in tune.",good:"Good! Now make it shine: centre the pitch, smooth bow.",late:"Almost: hold it in tune for longer.",miss:"Missed. Keep going!"},ys=i=>i.length?i.reduce((e,t)=>e+t,0)/i.length:0,Xr=["open","1st","2nd","3rd","4th"],qr=i=>`${i}${i===1?"st":i===2?"nd":i===3?"rd":"th"} position`,Qr=[.6,.8,.95];function Wr(i){return Qr.filter(e=>i>=e-1e-9).length}function Gs(i,e=3){return"★".repeat(i)+"☆".repeat(Math.max(0,e-i))}function vs(i){return i.rest?"Rest":i.midis.map(e=>Fa(e,i.flat)).join(" + ")}function Wn(i,e){if(i.rest)return"Rest";const t=st[i.string].name;return e==="harmonic"&&i.offset===12?`Harmonic on the ${t} string: touch lightly at the midpoint`:i.finger===0?`Open ${t} string`:`${t} string · ${Xr[i.finger]} finger · ${qr(i.position)}`}const Vr=150,Re=36,Ri=330,qt=300,ut=i=>30+i*30,Qt=i=>Re+Ri*(1-Math.pow(2,-i/12));class Ur{constructor(e){const t="http://www.w3.org/2000/svg";this.ns=t,this.svg=document.createElementNS(t,"svg"),this.svg.setAttribute("viewBox",`0 0 ${Vr} ${qt+4}`),this.svg.classList.add("ls-fb"),this._add("path",{d:`M18 ${Re} L132 ${Re} L138 ${qt} L12 ${qt} Z`,class:"ls-fb-board"});for(const[s,n]of[[2,"I"],[5,"III"],[8,"V"],[12,"VII"]]){const o=Qt(s);this._add("line",{x1:16,x2:134,y1:o,y2:o,class:"ls-fb-pos"});const a=this._add("text",{x:4,y:o+3,class:"ls-fb-posname"});a.textContent=n}this._add("line",{x1:16,x2:134,y1:Re,y2:Re,class:"ls-fb-nut"}),st.forEach((s,n)=>{this._add("line",{x1:ut(n),x2:ut(n),y1:Re,y2:qt,class:"ls-fb-string","stroke-width":2.4-n*.45});const o=this._add("text",{x:ut(n),y:12,class:"ls-fb-strname"});o.textContent=s.name}),this.targetG=this._add("g",{}),this.ghost=this._add("circle",{r:7,class:"ls-fb-ghost",cx:-50,cy:-50}),e.appendChild(this.svg)}_add(e,t){const s=document.createElementNS(this.ns,e);for(const[n,o]of Object.entries(t))s.setAttribute(n,o);return this.svg.appendChild(s),s}_dotY(e){return e===0?Re-11:(Qt(e-1)+Qt(e))/2}setTarget(e,t){if(this.targetG.innerHTML="",this._target=e&&!e.rest?e:null,!this._target)return;const s=ut(e.string),n=t==="harmonic"&&e.offset===12,o=n?Qt(12):this._dotY(e.offset),a=document.createElementNS(this.ns,"circle");a.setAttribute("cx",s),a.setAttribute("cy",o),a.setAttribute("r",10),a.setAttribute("class",e.finger===0?"ls-fb-target open":n?"ls-fb-target harmonic":"ls-fb-target");const r=document.createElementNS(this.ns,"text");if(r.setAttribute("x",s),r.setAttribute("y",o+4),r.setAttribute("class","ls-fb-finger"),r.textContent=n?"◦":String(e.finger),this.targetG.append(a,r),e.midis.length>1){const l=Math.max(...e.midis);for(let h=e.string+1;h<4;h++){const d=l-st[h].midi;if(d>=0&&d<=24){const c=a.cloneNode();c.setAttribute("cx",ut(h)),c.setAttribute("cy",this._dotY(d)),c.setAttribute("class",d===0?"ls-fb-target open":"ls-fb-target"),this.targetG.appendChild(c);break}}}}setDetected(e,t){const s=this._target;if(!s||!e){this.ghost.setAttribute("cx",-50);return}const n=12*Math.log2(e/Se(st[s.string].midi));if(n<-.6||n>25){this.ghost.setAttribute("cx",-50);return}const o=n<=.5?Re-11:Re+Ri*(1-Math.pow(2,-(n-.5)/12));this.ghost.setAttribute("cx",ut(s.string)),this.ghost.setAttribute("cy",o),this.ghost.setAttribute("class",t?"ls-fb-ghost good":"ls-fb-ghost")}}class Jr{constructor(e,t){this.container=e,this.deps=t,this.settings=an(),this.onPlayingChange=null,this.root=E("div","ls-root"),this.browserEl=E("div","ls-browser"),this.playerEl=E("div","ls-player hidden"),this.coachEl=E("div","ls-coachview hidden"),this.root.append(this.browserEl,this.playerEl,this.coachEl),this.tone=new Za,this._practiceMs=0,this._lastFrame=performance.now(),e.appendChild(this.root),this._run=null,this._synth=null,this._drone=null,this._demoUntil=0,this._assist={},this._sessionGolden=0,this.recorder=new ln,this._renderBrowser()}get active(){return!!this._run&&this._run.state!=="done"}get coaching(){return!this.coachEl.classList.contains("hidden")}get listening(){return!this.playerEl.classList.contains("hidden")||!this.coachEl.classList.contains("hidden")}_renderBrowser(){const e=this.browserEl;e.innerHTML="";const t=E("div","ls-top"),s=E("div","ls-top-title");s.append(E("div","ls-eyebrow","Violin Lessons"),E("h2","ls-h2","From open strings to mastery"));const n=za(),o=E("div","ls-stats");o.append(this._stat(`${n.done}/${n.total}`,"lessons"),this._stat(`${n.stars}/${n.maxStars}`,"stars"));const a=E("div","ls-top-actions"),r=zs(),l=E("button","ls-btn primary",n.done===0?"Start first lesson":"Continue");l.disabled=!r,l.addEventListener("click",()=>r&&this.openLesson(r.lesson.id));const h=E("label","ls-check"),d=E("input");d.type="checkbox",d.checked=this.settings.unlockAll,d.addEventListener("change",()=>{this.settings.unlockAll=d.checked,zn(this.settings),this._renderBrowser()}),h.append(d,document.createTextNode(" Unlock all lessons")),a.append(l,h),t.append(s,o,a),e.appendChild(t),e.appendChild(this._renderToday()),e.appendChild(Pr({stickerCounts:this._stickerCounts(),onOpenBook:()=>{var p;return Nr({levels:pt,stickerOf:(f,m)=>this._stickerOf(f,m),startLevel:Math.max(0,pt.indexOf((p=zs())==null?void 0:p.level))})},onPlayBand:p=>Xn(this._getSynth(),p,this.settings.volume),onChange:()=>this._renderBrowser()})),pt.forEach((p,f)=>{const m=E("section","ls-level"),g=E("div","ls-level-head"),v=Na(p),k=E("div","ls-level-title");k.append(E("span","ls-level-num",`Level ${f+1}`),E("span","ls-level-name",p.title));const F=E("div","ls-level-sub",`${p.subtitle} · intonation target ±${p.tolerance}¢`),w=E("div","ls-bar"),A=E("div","ls-bar-fill");A.style.width=`${v.done/v.total*100}%`,w.appendChild(A);const D=E("div","ls-level-count",`${v.done}/${v.total}`);g.append(k,F,w,D),m.appendChild(g);const G=E("div","ls-grid");p.lessons.forEach(B=>{const T=Ae.findIndex($=>$.lesson.id===B.id),x=ns(B.id),_=Qe(B),M=E("button",`ls-card${_?" done":""}${x?"":" locked"}${(r==null?void 0:r.lesson.id)===B.id?" current":""}`);M.disabled=!x;const S=wi(B),y=E("div","ls-card-top");y.append(E("span","ls-card-num",String(T+1)),E("span","ls-card-stars",x?Gs(Math.round(S.got/S.max*3)):"🔒")),M.append(y,E("div","ls-card-title",B.title),E("div","ls-card-sum",B.summary),E("div","ls-card-meta",`${B.exercises.length} exercises · ${S.got}/${S.max} ★`)),M.addEventListener("click",()=>this.openLesson(B.id)),G.appendChild(M)}),m.appendChild(G),e.appendChild(m)});const c=E("div","ls-foot"),u=E("button","ls-btn ghost","Reset lesson progress");u.addEventListener("click",()=>{confirm("Erase all lesson stars, stickers, band friends, treasures and progress?")&&(Oa(),mr(),this._renderBrowser())}),c.append(E("p","ls-foot-text","Tip: tune your violin in the Workstation tab before each session. Pitch detection works best in a quiet room with the microphone close to the violin."),u),e.appendChild(c)}_stickerOf(e,t){this._kindCache??(this._kindCache=new Map);const s=`${e.id}#${t}`;let n=this._kindCache.get(s);const o=e.exercises[t];if(!n){n="cat";try{const a=$n(Sn(o.notes,o.beats??1),o).filter(l=>!l.rest),r=[0,0,0,0];for(const l of a)l.string>=0&&l.string<=3&&r[l.string]++;n=Sr[r.indexOf(Math.max(...r))]}catch{}this._kindCache.set(s,n)}return{level:Gt(ve(e.id,t).stars,Xt(e.id,t)),kind:n,badge:Tr(o)}}_stickerCounts(){const e={};for(const{lesson:t}of Ae)t.exercises.forEach((s,n)=>{const o=Gt(ve(t.id,n).stars,Xt(t.id,n));e[o]=(e[o]||0)+1});return e}_stat(e,t){const s=E("div","ls-stat");return s.append(E("div","ls-stat-v",e),E("div","ls-stat-n",t)),s}_renderToday(){const e=E("section","ls-today"),t=On(),s=E("div","ls-today-left");s.append(E("div","ls-eyebrow","Today’s practice"));const n=E("div","ls-goal"),o=Math.min(1,t.todayMin/t.goalMin);n.style.setProperty("--pct",`${o*360}deg`),n.append(E("span","ls-goal-v",`${Math.floor(t.todayMin)}`),E("span","ls-goal-n",`of ${t.goalMin} min`));const a=E("div","ls-streak",t.streak>0?`🔥 ${t.streak}-day streak`:"Start a streak today!"),r=E("button","ls-btn","🎻 Bow Coach");r.addEventListener("click",()=>this.openCoach()),s.append(n,a,r);const l=E("ol","ls-plan"),h={warmup:"Warm-up · bow",review:"Review",new:"New"};for(const c of In()){const u=Ae.find(g=>g.lesson.id===c.lessonId);if(!u)continue;const p=u.lesson.exercises[c.ex],f=E("li",`ls-plan-item${c.done?" done":""}`),m=E("button","ls-plan-btn");m.append(E("span","ls-plan-check",c.done?"✓":""),E("span","ls-plan-kind",h[c.kind]),E("span","ls-plan-title",`${u.lesson.title}: ${(p==null?void 0:p.title)??""}`)),m.addEventListener("click",()=>this.openLesson(c.lessonId,c.ex)),f.appendChild(m),l.appendChild(f)}const d=E("div","ls-today-right");return d.append(E("div","ls-today-hint","A good session: warm up your bow, review something you know, then learn something new."),l),e.append(s,d),e}openCoach(){var r;this.browserEl.classList.add("hidden"),this.playerEl.classList.add("hidden"),this.coachEl.classList.remove("hidden"),this.coachEl.innerHTML="";const e=E("div","ls-phead"),t=E("button","ls-btn ghost","‹ Back");t.addEventListener("click",()=>this.closeCoach());const s=E("div","ls-ptitles");s.append(E("div","ls-eyebrow","Free practice"),E("h2","ls-h2","Bow Coach"),E("p","ls-psum","Play long notes on any string. The coach listens to your tone and shows which lane of the bow highway your sound comes from: bridge, sweet spot or fingerboard. It also checks for scratchy or airy sounds and an even bow.")),e.append(t,s);const n=E("details","ls-tips");n.open=!0,n.appendChild(E("summary",null,"How to get a beautiful tone"));const o=E("ul");for(const l of["Contact point: keep the bow in the middle lane, halfway between bridge and fingerboard.","Weight: let your arm’s weight sink into the string through the index finger. Don’t squeeze.","Speed: the more bow speed, the further from the bridge; the more weight, the closer to it.","Straight bow: the bow should stay parallel to the bridge. Watch it in a mirror!","Calibrate first: play your best sound, then near the fingerboard, then near the bridge."])o.appendChild(E("li",null,l));n.appendChild(o);const a=E("div","ls-coach-stage");this.bigCoach=new Pn(a,this.tone),this.coachEl.append(e,n,a),this.tone.reset(),(r=this.onPlayingChange)==null||r.call(this,!0),window.scrollTo({top:0})}closeCoach(){var e;this._flushPractice(),this.coachEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),(e=this.onPlayingChange)==null||e.call(this,!1),this._renderBrowser()}_flushPractice(){this._practiceMs>0&&Ia(this._practiceMs),this._practiceMs=0}_confetti(){const e=E("div","ls-confetti"),t=["#c46a2a","#3f7cc4","#b08a1e","#c24848","#228b22","#9b7fcf"];for(let s=0;s<80;s++){const n=E("i");n.style.left=`${Math.random()*100}%`,n.style.background=t[s%t.length],n.style.animationDelay=`${Math.random()*.6}s`,n.style.animationDuration=`${1.6+Math.random()*1.4}s`,n.style.setProperty("--drift",`${(Math.random()-.5)*200}px`),e.appendChild(n)}document.body.appendChild(e),setTimeout(()=>e.remove(),3600)}openLesson(e,t=null){const s=Ae.find(n=>n.lesson.id===e);s&&(this._stopRun(),this.level=s.level,this.lesson=s.lesson,this.lessonIndex=Ae.indexOf(s),t==null&&(t=s.lesson.exercises.findIndex((n,o)=>ve(e,o).stars<1),t<0&&(t=0)),this.browserEl.classList.add("hidden"),this.coachEl.classList.add("hidden"),this.playerEl.classList.remove("hidden"),this._buildPlayer(),this.selectExercise(t),window.scrollTo({top:0}))}closeLesson(){var e;this._stopAudio(),this._flushPractice(),this._stopRun(),this._stopDrone(),(e=this._synth)==null||e.stopAll(),this.playerEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),this._renderBrowser()}_buildPlayer(){var D;const e=this.playerEl;e.innerHTML="";const t=this.lesson,s=E("div","ls-phead"),n=E("button","ls-btn ghost","‹ All lessons");n.addEventListener("click",()=>this.closeLesson());const o=E("div","ls-ptitles");if(o.append(E("div","ls-eyebrow",`Level ${pt.indexOf(this.level)+1} · ${this.level.title} · Lesson ${this.lessonIndex+1}`),E("h2","ls-h2",t.title),E("p","ls-psum",t.summary)),s.append(n,o),e.appendChild(s),(D=t.tips)!=null&&D.length){const G=E("details","ls-tips");G.open=!0,G.appendChild(E("summary",null,"Teacher’s tips"));const B=E("ul");for(const T of t.tips)B.appendChild(E("li",null,T));G.appendChild(B),e.appendChild(G)}this.exTabs=E("div","ls-extabs"),e.appendChild(this.exTabs);const a=E("div","ls-staff-box"),r=E("div","ls-staff-head");r.append(E("span","ls-eyebrow","Music")),this.namesCb=this._checkbox(r,"Letter names",this.settings.showNames,G=>{var B;this.settings.showNames=G,this._persist(),this.staff.setShowNames(G&&!((B=this.exercise)!=null&&B.reading))}),a.appendChild(r),this.staff=new Va(a),e.appendChild(a);const l=E("div","ls-main"),h=E("div","ls-stage");this.exTitle=E("div","ls-extitle"),this.exInfo=E("div","ls-exinfo");const d=E("div","ls-target");this.repEl=E("div","ls-rep"),this.noteEl=E("div","ls-note","–"),this.descEl=E("div","ls-desc",""),this.msgEl=E("div","ls-msg","Press Start, then play the note shown."),this.holdBar=E("div","ls-hold"),this.holdFill=E("div","ls-hold-fill"),this.holdBar.appendChild(this.holdFill),d.append(this.repEl,this.noteEl,this.descEl,this.holdBar,this.msgEl);const c=E("div","ls-meter");this.meterZone=E("div","ls-meter-zone"),this.meterNeedle=E("div","ls-meter-needle");const u=E("div","ls-meter-ticks");u.append(E("span",null,"♭ flat"),E("span",null,"in tune"),E("span",null,"sharp ♯")),c.append(this.meterZone,E("div","ls-meter-center"),this.meterNeedle),this.detEl=E("div","ls-detected","Listening…"),h.append(this.exTitle,this.exInfo,d),this.fx=new Mr(h,{getSynth:()=>this._getSynth(),getVolume:()=>this.settings.volume,soundsOn:()=>this.settings.rewardSounds!==!1}),this.fx.setGolden(Ut()),this.zones=new ir(h),h.append(c,u,this.detEl),this.coach=new Pn(h,this.tone,{compact:!0});const p=E("div","ls-side"),f=E("div","ls-fb-box");this.fb=new Ur(f),p.appendChild(f);const m=E("div","ls-controls");this.btnStart=E("button","ls-btn primary big","Start"),this.btnStart.addEventListener("click",()=>this._toggleRun()),this.btnListen=E("button","ls-btn","▶ Listen"),this.btnListen.addEventListener("click",()=>this._listen()),this.btnTone=E("button","ls-btn","♪ Play note"),this.btnTone.addEventListener("click",()=>this._playCurrentNote()),this.btnSkip=E("button","ls-btn","Skip note"),this.btnSkip.addEventListener("click",()=>this._skipNote());const g=E("div","ls-ctl-row");g.append(this.btnListen,this.btnTone,this.btnSkip);const v=E("div","ls-opts");this.waitCb=this._checkbox(v,"Wait for me (no tempo)",this.settings.waitMode,G=>{this.settings.waitMode=G,this._persist(),this._prepareExercise()}),this._checkbox(v,"Drone on the key note",this.settings.drone,G=>{this.settings.drone=G,this._persist(),G?this._startDrone():this._stopDrone()}),this._checkbox(v,"Metronome click",this.settings.click,G=>{this.settings.click=G,this._persist()}),this._checkbox(v,"Reward sounds",this.settings.rewardSounds!==!1,G=>{this.settings.rewardSounds=G,this._persist()});const k=E("label","ls-range");this.tempoVal=E("span","ls-range-v");const F=E("input");F.type="range",F.min=50,F.max=150,F.step=5,F.value=this.settings.tempoPct,F.addEventListener("input",()=>{this.settings.tempoPct=Number(F.value),this._persist(),this._updateTempoLabel()}),k.append(E("span",null,"Tempo"),F,this.tempoVal),v.appendChild(k);const w=E("label","ls-range"),A=E("input");A.type="range",A.min=0,A.max=1,A.step=.05,A.value=this.settings.volume,A.addEventListener("input",()=>{this.settings.volume=Number(A.value),this._persist(),this._applyVolume()}),w.append(E("span",null,"Volume"),A,E("span","ls-range-v","")),v.appendChild(w),m.append(this.btnStart,g,v),p.appendChild(m),l.append(h,p),e.appendChild(l),this.resultEl=E("div","ls-result hidden"),e.appendChild(this.resultEl)}_checkbox(e,t,s,n){const o=E("label","ls-check"),a=E("input");return a.type="checkbox",a.checked=s,a.addEventListener("change",()=>n(a.checked)),o.append(a,document.createTextNode(` ${t}`)),e.appendChild(o),a}_persist(){zn(this.settings)}_renderExTabs(){this.exTabs.innerHTML="",this.lesson.exercises.forEach((e,t)=>{const s=ve(this.lesson.id,t),n=E("button",`ls-extab${t===this.exIndex?" active":""}${s.stars?" done":""}`),o=this._stickerOf(this.lesson,t),a=E("span","ls-extab-s");a.append($t(o.level,{kind:o.kind,badge:o.badge,size:22}),document.createTextNode(` ${Gs(s.stars)}`)),a.title=it[o.level],n.append(E("span","ls-extab-n",`${t+1}. ${e.title}`),a),n.addEventListener("click",()=>this.selectExercise(t)),this.exTabs.appendChild(n)})}selectExercise(e){this._stopAudio(),this._stopRun(),this.exIndex=e,this.exercise=this.lesson.exercises[e],this._renderExTabs(),this._prepareExercise()}_assistFor(){const e=`${this.lesson.id}#${this.exIndex}`;return this._assist[e]||(this._assist[e]={tempo:1,tolAdd:0,fails:0}),this._assist[e]}_tolerance(){return(this.exercise.tol??this.level.tolerance)+this._assistFor().tolAdd}_mode(){return this.exercise.check==="bowzones"||this.exercise.mode==="tempo"&&!this.settings.waitMode?"tempo":"hold"}_bpm(){return(this.exercise.bpm||60)*this.settings.tempoPct/100*this._assistFor().tempo}_updateTempoLabel(){if(!this.tempoVal)return;const e=Math.round(this._bpm());this.tempoVal.textContent=`${this.settings.tempoPct}% · ♩=${e}`}_prepareExercise(){this._stopRun();const e=this.exercise;this.notes=$n(Sn(e.notes,e.beats??1),e),this.exTitle.textContent=e.title;const t=this._mode();this._renderExInfo(),this._updateTempoLabel(),this.btnSkip.classList.toggle("hidden",t==="tempo"),this._prepareRest(e,t)}_renderExInfo(){const e=this.exercise,t=this._mode(),s=ve(this.lesson.id,this.exIndex),n=[t==="tempo"?`In tempo · ♩=${e.bpm}`:"Wait mode: hold each note in tune",`${e.reps} × through`,`±${this._tolerance()}¢`];e.check==="vibrato"&&n.push("vibrato required"),e.check==="double"&&n.push("double stops"),e.check==="bowzones"&&n.push("4 counts down-bow, 4 counts up-bow"),s.plays&&n.push(`best ${Math.round(s.best*100)}%`);const o=this._assistFor();o.tempo<1&&n.push(`helper: ${Math.round(o.tempo*100)}% speed`),o.tempo>1&&n.push(`challenge: ${Math.round(o.tempo*100)}% speed`),o.tolAdd>0&&n.push("helper: a little more room for tuning"),this.exInfo.textContent=n.join(" · ")}_prepareRest(e,t){var o;const s=e.check==="bowzones";this.zones.show(s),this.waitCb.disabled=s,this.waitCb.parentElement.classList.toggle("disabled",s),this.zones.setProgress(null),this.zones.setZoneResults(null),s&&this.zones.setMessage("Use the whole bow: one zone per count, the same amount of bow on every beat."),this.seq=[];for(let a=0;a<e.reps;a++)this.notes.forEach((r,l)=>{t==="hold"&&r.rest||this.seq.push({note:r,rep:a,ni:l,result:null})});this._renderStrip(0);const n=(o=this.seq[0])==null?void 0:o.note;this._showTarget(n,0),this.msgEl.textContent=t==="tempo"?"Press Start. You get a one-bar count-in, then play along with the click.":"Press Start, then play each note. Hold it in tune until the bar fills.",this.msgEl.className="ls-msg",this.holdFill.style.width="0%",this.btnStart.textContent="Start",this.resultEl.classList.add("hidden"),this.fx.resetRun(),this.fx.setGrowth(0,!1),this.settings.drone&&this._startDrone()}_renderStrip(e){var n;const t=this.exercise;this.staff.showNames=this.settings.showNames&&!t.reading,this.staff.render(this.notes,{meter:t.meter||4,pickup:t.pickup||0,check:t.check,bowMarks:t.check==="bowzones"}),this._chipRep=((n=this.seq[e])==null?void 0:n.rep)??0;const s=this.seq[e];s&&this.staff.setCurrent(s.ni)}_setCurrentChip(e){const t=this.seq[e];t&&(t.rep!==this._chipRep&&(this._chipRep=t.rep,this.staff.clearResults(),this.staff.setShowNames(this.settings.showNames&&!this.exercise.reading)),this.staff.setCurrent(t.ni))}_colorChip(e){const t=this.seq[e];!(t!=null&&t.result)||t.rep!==this._chipRep||(this.staff.setResult(t.ni,t.result),this.exercise.reading&&this.staff.revealName(t.ni))}_showTarget(e,t){var a,r;const s=this.seq[t];this.repEl.textContent=s?`Rep ${s.rep+1} of ${this.exercise.reps} · note ${s.ni+1} of ${this.notes.length}`:"",this._hintShown=!1,this._targetShownAt=performance.now();const n=this.exercise.reading&&this._run&&this._run.state==="playing";this.noteEl.textContent=e?n?"?":vs(e):"–",this.noteEl.classList.toggle("reading",!!n),this.descEl.textContent=e?n?"Read the highlighted note on the staff and play it":Wn(e,this.exercise.check):"",this.fb.setTarget(n?null:e,this.exercise.check),(a=this.coach)==null||a.setTarget(this.exercise.check==="tone"?this.exercise.lane:this.exercise.check==="steady"?"sweet":null),e&&!e.rest&&((r=this.fx)==null||r.setString(e.string));const o=this._tolerance();this.meterZone.style.left=`${50-o}%`,this.meterZone.style.width=`${o*2}%`}_getSynth(){var t;const e=this.deps.getCtx();return e?(e.state!=="running"&&e.resume().catch(()=>{}),(!this._synth||this._synth.ctx!==e)&&((t=this._synth)==null||t.dispose(),this._synth=new Ns(e)),this._applyVolume(),this._synth):null}_applyVolume(){var t;const e=this.settings.volume;(t=this._synth)==null||t.setVolumes({guide:e,click:e,backing:e}),this._drone&&this._drone.gain.gain.setTargetAtTime(.09*e,this._drone.ctx.currentTime,.1)}_listen(){var n;const e=this._getSynth();if(!e)return;this.active&&this._stopRun(),e.stopAll();const t=60/this._bpm();let s=e.ctx.currentTime+.15;for(const o of this.notes){const a=o.beats*t;if(!o.rest)for(const r of o.midis)e.note(r,s,a*.95,.22);s+=a}this._demoUntil=performance.now()+(s-e.ctx.currentTime)*1e3+300,(n=this.fx)==null||n.playAlong((s-e.ctx.currentTime)*1e3),this.msgEl.textContent="Listen to how it should sound…",this.msgEl.className="ls-msg"}_playCurrentNote(){var o,a;const e=this._getSynth();if(!e)return;const t=this.seq[((o=this._run)==null?void 0:o.idx)??0],s=t==null?void 0:t.note;if(!s||s.rest)return;const n=e.ctx.currentTime+.05;for(const r of s.midis)e.note(r,n,1.2,.25);this._demoUntil=performance.now()+1500,(a=this.fx)==null||a.playAlong(1300)}_startDrone(){var r;this._stopDrone();const e=this.deps.getCtx(),t=(r=this.notes)==null?void 0:r.find(l=>!l.rest);if(!e||!t)return;const n=43+(t.midi%12-7+12)%12,o=e.createGain();o.gain.value=1e-4,o.connect(e.destination);const a=[n,n-12].map(l=>{const h=e.createOscillator();return h.type="triangle",h.frequency.value=Se(l),h.connect(o),h.start(),h});o.gain.setTargetAtTime(.09*this.settings.volume,e.currentTime,.3),this._drone={ctx:e,gain:o,oscs:a}}_stopDrone(){const e=this._drone;e&&(this._drone=null,e.gain.gain.setTargetAtTime(1e-4,e.ctx.currentTime,.1),setTimeout(()=>{for(const t of e.oscs)try{t.stop()}catch{}e.gain.disconnect()},500))}_toggleRun(){if(this._run&&this._run.state!=="done"){this._stopRun(),this._prepareExercise();return}this._startRun()}_startRun(){var s,n,o,a,r;this.resultEl.classList.add("hidden"),(s=this._synth)==null||s.stopAll(),this._demoUntil=0;for(const l of this.seq)l.result=null,l.tier=null,l.tone=[];this.fx.resetRun(),this.recorder.start((o=(n=this.deps).getInputStream)==null?void 0:o.call(n));const e=this._mode();this._renderStrip(0);const t={mode:e,idx:0,state:"playing",lastFrame:performance.now(),centsAll:[]};if(e==="tempo"){this._getSynth();const l=60/this._bpm();t.spb=l,t.countIn=4,t.t0=performance.now()/1e3+.3+t.countIn*l;let h=0;for(const c of this.seq)c.start=h*l,h+=c.note.beats,c.end=h*l,c.inTune=0,c.heard=0,c.frames=0,c.cents=[],c.zoneDb=[[],[],[],[]];let d=0;for(const c of this.seq)c.note.rest||(c.bowDir=d++%2===0?"down":"up");t.zoneStats=[[],[],[],[]],t.totalBeats=h,t.clickBeat=-t.countIn}else this._resetHold(t);this._run=t,this.btnStart.textContent="Stop",this._showTarget((a=this.seq[0])==null?void 0:a.note,0),this.msgEl.textContent=e==="tempo"?"Count-in…":"Play the note shown.",this.msgEl.className="ls-msg",(r=this.onPlayingChange)==null||r.call(this,!0)}_resetHold(e){e.inTuneMs=0,e.wrongMs=0,e.silentMs=0,e.missed=!1,e.noteStart=performance.now(),e.window=[]}_stopRun(){var t,s;if(!this._run)return;const e=this._run.state!=="done";this._run=null,(t=this._synth)==null||t.stopAll(),this.btnStart&&(this.btnStart.textContent="Start"),this.recorder.cancel(),e&&((s=this.onPlayingChange)==null||s.call(this,!1))}_skipNote(){const e=this._run;!e||e.mode!=="hold"||e.state!=="playing"||(this.seq[e.idx].result="miss",this.seq[e.idx].tier="miss",this.fx.noteDone("miss"),this._colorChip(e.idx),this._advanceHold())}_centsFrom(e,t){let s=null;for(const n of t.midis){const o=1200*Math.log2(e/Se(n));(s==null||Math.abs(o)<Math.abs(s))&&(s=o)}return s}_showMeter(e,t,s){var r;if((r=this.fx)==null||r.frame({freq:e,cents:t,inTune:s,tone:this._lastTone}),e==null||t==null){this.meterNeedle.classList.add("idle"),this.detEl.textContent="Listening…",this.fb.setDetected(null);return}const n=Math.max(-50,Math.min(50,t));this.meterNeedle.classList.remove("idle"),this.meterNeedle.style.left=`${50+n}%`,this.meterNeedle.classList.toggle("good",s);const o=_s(e),a=Math.round(t);this.detEl.textContent=o?`You: ${o.name}${o.octave} · ${Math.abs(a)>99?"wrong note":`${a>0?"+":""}${a}¢`}`:"Listening…",this.fb.setDetected(e,s)}update(e,t=null,s=48e3){var h,d,c,u;const n=this._run,o=performance.now(),a=Math.min(100,o-this._lastFrame);this._lastFrame=o;const r=t&&o>=this._demoUntil?this.tone.analyze(t,s,e):null;if(this._lastTone=r,this.coachEl.classList.contains("hidden")||(h=this.bigCoach)==null||h.update(r),this.playerEl.classList.contains("hidden")||(d=this.coach)==null||d.update(r),e&&(this.active||!this.coachEl.classList.contains("hidden"))&&(this._practiceMs+=a,this._practiceMs>5e3&&this._flushPractice()),this.playerEl.classList.contains("hidden"))return;if(o<this._demoUntil){this._showMeter(null,null,!1),n&&(n.lastFrame=o);return}if(!n||n.state!=="playing"){const p=(u=(c=this.seq)==null?void 0:c[(n==null?void 0:n.idx)??0])==null?void 0:u.note;if(p&&!p.rest&&e){const f=this._centsFrom(e,p);this._showMeter(e,f,Math.abs(f)<=this._tolerance())}else this._showMeter(null,null,!1);return}const l=Math.min(100,o-n.lastFrame);n.lastFrame=o,n.mode==="hold"?this._updateHold(e,l,o):this._updateTempo(e)}_updateHold(e,t,s){var f,m;const n=this._run,o=this.seq[n.idx],a=o.note,r=this.exercise,l=this._tolerance(),h=r.check==="vibrato",d=1e3*(r.holdSec??Math.max(.35,Math.min(1.2,a.beats*.5)));let c=null,u=!1;if(e&&(c=this._centsFrom(e,a),u=Math.abs(c)<=(h?l+30:l)),this._showMeter(e,c,u),r.reading&&!this._hintShown&&s-this._targetShownAt>6e3&&(this._hintShown=!0,this.noteEl.textContent=vs(a),this.descEl.textContent=`Hint: ${Wn(a,r.check)}`,this.fb.setTarget(a,r.check),n.missed=!0),u&&(r.check==="tone"||r.check==="steady")){const g=this._lastTone,v=g&&g.sounding&&(g.quality==="clean"||g.quality==="rough"),k=r.check==="tone"?(g==null?void 0:g.lane)===r.lane:(g==null?void 0:g.lane)==="sweet"||(g==null?void 0:g.lane)==null;if(!(v&&k)){n.inTuneMs=Math.max(0,n.inTuneMs-t),this.holdFill.style.width=`${Math.min(100,n.inTuneMs/d*100)}%`,this.msgEl.className="ls-msg warn",this.msgEl.textContent=`In tune! ${r.check==="tone"&&v?`Now move your bow ${{sweet:"to the sweet spot (lane 3)",tasto:"towards the fingerboard (lane 4–5)",bridge:"towards the bridge (lane 2)"}[r.lane]}.`:Is(g).text}`;return}}if(!e)n.silentMs+=t,n.silentMs>250&&(n.inTuneMs=0,n.window=[]),n.wrongMs=Math.max(0,n.wrongMs-t);else if(u){for(n.silentMs=0,n.inTuneMs+=t,n.wrongMs=Math.max(0,n.wrongMs-t),n.window.push({t:s,cents:c});n.window.length&&s-n.window[0].t>d;)n.window.shift();this._sampleTone(o)}else if(n.silentMs=0,n.wrongMs+=t,n.inTuneMs=Math.max(0,n.inTuneMs-t*2),n.wrongMs>350&&!n.missed&&(n.missed=!0),n.wrongMs>200){const g=Math.round(c);this.msgEl.className="ls-msg warn";let v;Math.abs(g)>=100?v=`That’s ${((f=_s(e))==null?void 0:f.name)??"?"}. Aim for ${vs(a)}.`:a.finger===0?v=`Open string is ${g>0?"sharp":"flat"} (${g>0?"+":""}${g}¢): retune it in the Workstation tab.`:g>0?v=`Sharp (+${g}¢): move the finger back towards the scroll.`:v=`Flat (${g}¢): move the finger forward towards the bridge.`,this.msgEl.textContent=v}const p=Math.min(1,n.inTuneMs/d);if(this.holdFill.style.width=`${p*100}%`,this.fx.setGrowth(p,u),this.holdFill.classList.toggle("good",p>0),n.inTuneMs>=d){if(r.check==="steady"&&(((m=this._lastTone)==null?void 0:m.steadiness)??0)<.55){this.msgEl.className="ls-msg warn",this.msgEl.textContent="Nice tone! Keep the bow speed even so the volume stays steady.";return}if(h){const k=n.window.map(A=>A.cents),F=k.reduce((A,D)=>A+D,0)/(k.length||1),w=k.length?Math.max(...k)-Math.min(...k):0;if(w<20){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Good pitch. Now add vibrato (wobble ${Math.round(w)}¢, aim for 20¢+)`;return}if(Math.abs(F)>l){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Vibrato is off-centre (${Math.round(F)}¢). Rock back from the note, not past it.`;return}}const v=s-n.noteStart>d+5e3;for(const k of n.window)n.centsAll.push(k.cents);o.result=n.missed||v?"late":"clean",o.tier=this._tierFor(o,n.window.map(k=>k.cents),{longNote:d>=800}),this.msgEl.className="ls-msg good",this.msgEl.textContent=o.result!=="clean"?"Got it. Try to find it faster next time.":o.tier==="golden"?Bs.golden:`${o.tier==="great"?"Great!":"Good!"} ${this._goldenTip(o)??""}`,this._onNoteTier(o,!0),this._colorChip(n.idx),this._advanceHold()}}_sampleTone(e){const t=this._lastTone;e.tone||(e.tone=[]),t&&t.sounding&&!t.tooHigh&&t.quality&&e.tone.push({q:t.quality,lane:t.lane,st:t.steadiness??0})}_tierFor(e,t,{longNote:s=!1,inTuneShare:n=1}={}){if(e.checks=null,e.result==="miss")return"miss";if(e.result!=="clean")return"late";const o=this.exercise,a=this._tolerance()-this._assistFor().tolAdd;if(!t.length)return"good";const r=ys(t),l=o.check==="vibrato"?Math.abs(r):ys(t.map(Math.abs)),h=e.tone||[];let d=null,c=null,u=null;if(!["double","harmonic"].includes(o.check)&&h.length>=3){d=h.filter(g=>g.q==="clean").length/h.length;const m=o.check==="tone"?o.lane:"sweet";if(c=h.filter(g=>g.lane===m).length/h.length,s){const g=h.slice(-Math.max(2,Math.floor(h.length/3))).map(v=>v.st).sort((v,k)=>v-k);u=g[Math.floor(g.length/2)]}}return e.checks={pitch:l<=a*.45&&n>=.75,clean:d==null?null:d>=.75,lane:c==null?null:c>=.6,steady:u==null?null:u>=.55,even:e.stroke?e.stroke.even&&e.stroke.spread<=5:null},e.sharp=r>0,l<=a*.6&&(d??1)>=.6&&n>=.6?Object.values(e.checks).every(m=>m!==!1)?"golden":"great":"good"}_goldenTip(e){const t=e.checks;if(!t)return null;const s=this.exercise;return t.pitch===!1?e.note.finger===0?`For Golden: the open string is a little ${e.sharp?"high":"low"}. Ask a grown-up to check the tuning.`:`For Golden: centre the note. It was a tiny bit ${e.sharp?"high, so slide your finger back a hair":"low, so slide your finger up a hair"}.`:t.clean===!1?"For Golden: make the sound cleaner. Let the arm’s weight sink in and keep the bow moving.":t.lane===!1?s.check==="tone"&&s.lane!=="sweet"?`For Golden: keep the bow ${{tasto:"over the fingerboard",bridge:"close to the bridge"}[s.lane]} the whole time.`:"For Golden: keep the bow in the sweet spot, halfway between the bridge and the fingerboard.":t.steady===!1?"For Golden: keep the bow speed the same, so the sound doesn’t get louder or softer.":t.even===!1?"For Golden: use the same amount of bow in every zone.":null}_onNoteTier(e,t){const s=e.tier,n=this.fx.noteDone(s,{silent:!t});if(s==="golden"){dr(1),this._sessionGolden++;const o=kt(Ut()-1);this.fx.setGolden(Ut(),!0),kt()>o&&o<Le.length&&this.fx.say("Someone’s coming to hear you play!",2200)}t&&n>0&&(this._demoUntil=performance.now()+n*1e3+80)}_advanceHold(){const e=this._run;if(e.idx++,this.holdFill.style.width="0%",e.idx>=this.seq.length){this._finish();return}this._resetHold(e),this._setCurrentChip(e.idx),this._showTarget(this.seq[e.idx].note,e.idx)}_updateTempo(e){var g,v,k;const t=this._run,s=(((v=(g=this.deps).getLatencyMs)==null?void 0:v.call(g))??80)/1e3,n=performance.now()/1e3,o=this._synth,a=o&&o.ctx.state==="running";for(;t.t0+t.clickBeat*t.spb<=n+.15&&t.clickBeat<=t.totalBeats;){const F=t.t0+t.clickBeat*t.spb,w=t.clickBeat<0;if(a&&F>=n-.02&&(this.settings.click||w)){const A=o.ctx.currentTime+(F-n);o.click(A,(t.clickBeat%4+4)%4===0,w?this.settings.volume:null)}t.clickBeat++}const r=n-t.t0;if(r<0){const F=Math.ceil(-r/t.spb);this.msgEl.textContent=`Count-in… ${F}`,this.msgEl.className="ls-msg";const w=(k=this.seq[0])==null?void 0:k.note;if(e&&w&&!w.rest){const A=this._centsFrom(e,w);this._showMeter(e,A,Math.abs(A)<=this._tolerance())}else this._showMeter(null,null,!1);return}let l=t.idx;for(;l<this.seq.length&&this.seq[l].end<=r;)l++;l!==t.idx&&l<this.seq.length&&(t.idx=l,this._showTarget(this.seq[l].note,l),this._setCurrentChip(l));const h=this.exercise.check==="bowzones",d=this.seq[t.idx];if(h&&d&&!d.note.rest&&r>=d.start){const F=Math.min(.999,(r-d.start)/(d.end-d.start)),w=d.bowDir==="down";this.zones.setProgress(w?F:1-F,(w?1:5)+Math.floor(F*4),d.bowDir)}const c=r-s,u=this._tolerance();let p=null,f=!1;const m=this.seq.find(F=>c>=F.start&&c<F.end);if(m&&!m.note.rest){const F=m.end-m.start,w=Math.min(.08,F*.25);if(e&&(p=this._centsFrom(e,m.note),f=Math.abs(p)<=u),c-m.start>=w){m.frames++,e&&m.heard++,f&&(m.inTune++,m.cents.push(p),this._sampleTone(m));const A=this._lastTone;if(h&&e&&A&&A.db!=null){const D=(c-m.start)/F,G=Math.min(3,Math.floor(D*4)),B=m.bowDir==="up"?3-G:G;m.zoneDb[B].push(A.db)}}}if(this._showMeter(e,p,f),m&&!m.note.rest){const F=Math.min(1,(c-m.start)/(m.end-m.start));this.holdFill.style.width=`${F*100}%`,this.holdFill.classList.toggle("good",f),this.fx.setGrowth(F*(m.frames?m.inTune/m.frames:0),f)}for(;t.scored==null||t.scored<this.seq.length;){const F=t.scored??0,w=this.seq[F];if(!w||c<w.end)break;if(w.note.rest)w.result="clean";else{const A=w.frames?w.inTune/w.frames:0,D=w.end-w.start<.2?.25:.4;if(w.result=A>=D?"clean":A>=D/2?"late":"miss",t.centsAll.push(...w.cents),this.msgEl.className=`ls-msg ${w.result==="clean"?"good":w.result==="miss"?"warn":""}`,this.msgEl.textContent=w.result==="clean"?"On it!":w.result==="late"?"Almost: hold it in tune for longer.":"Missed. Keep going!",h){const G=or(w.zoneDb);this.zones.setZoneResults(G.results),G.results.forEach((T,x)=>t.zoneStats[x].push(T)),w.result==="clean"&&!G.even&&(w.result="late"),w.stroke=G;const B=w.result==="miss"?"Pitch missed. ":"";this.zones.setMessage(B+ar(G),G.even&&w.result==="clean"?"good":"warn"),this.msgEl.textContent=w.result==="clean"?"In tune and even. Great stroke!":`${B}${G.even?"Hold the note in tune for all four counts.":"Even out the bow (see the zones)."}`}}if(!w.note.rest){const A=w.frames?w.inTune/w.frames:0;w.tier=this._tierFor(w,w.cents,{longNote:w.end-w.start>=1,inTuneShare:A}),w.result==="clean"&&!h&&(this.msgEl.textContent=w.tier==="golden"?Bs.golden:this._goldenTip(w)??Bs[w.tier]),this._onNoteTier(w,!1)}t.scored=F+1,this._colorChip(F)}(t.scored??0)>=this.seq.length&&this._finish()}_finish(){var De,Ke;const e=this._run;if(!e)return;e.state="done",(De=this.onPlayingChange)==null||De.call(this,!1),this.btnStart.textContent="Start";const t=this.lesson.id,s=this.exIndex,n=this.seq.filter(I=>!I.note.rest),o=n.reduce((I,le)=>I+(le.result==="clean"?1:le.result==="late"?.5:0),0),a=n.length?o/n.length:0,r=Wr(a),l=ve(t,s),h=Xt(t,s),d=Gt(l.stars,h),c=Qe(this.lesson),{improved:u}=$a(t,s,a,r),p=Qe(this.lesson),f=I=>n.filter(le=>le.tier===I).length,m=f("golden"),g=n.length?m/n.length:0;r>=1&&hr(t,s,g);const v=Gt(r,g),k=Gt(ve(t,s).stars,Xt(t,s)),F=Kn[k]>Kn[d],w=this._stickerOf(this.lesson,s);this._renderExTabs(),this._flushPractice();const A=r>=1&&Ra(t,s);(r===3||F||!c&&p)&&this._confetti();const D=this._assistFor();let G=null;r===0?(D.fails++,D.fails>=2&&(D.fails=0,e.mode==="tempo"&&D.tempo>.6?(D.tempo=Math.max(.6,+(Math.min(1,D.tempo)-.15).toFixed(2)),G=`Let’s slow it down a little, to ${Math.round(D.tempo*100)}% speed. You’ve got this!`):D.tolAdd<16&&(D.tolAdd+=8,G="I’ll give you a little more room for tuning. Try again!"))):(D.fails=0,r===3&&(D.tempo<1||D.tolAdd>0)&&(D.tempo<1&&(D.tempo=Math.min(1,+(D.tempo+.15).toFixed(2))),D.tolAdd=Math.max(0,D.tolAdd-8),G="Super! Next time a little less help.")),G&&(this._renderExInfo(),this._updateTempoLabel());const B=e.centsAll,T=ys(B),x=n.filter(I=>I.result==="clean").length,_=this.resultEl;_.innerHTML="";const M=E("div","ls-result-box"),S=E("div",`ls-result-gem stk-row-${v}${F?" peel":""}`);S.appendChild($t(v,{kind:w.kind,badge:w.badge,size:84}));const y=E("div","ls-result-gem-t");y.append(E("div","ls-result-gem-name",v==="none"?"Keep going!":`${it[v]}${v==="sparkly"?"!!":"!"}`),E("div","ls-result-stars",Gs(r))),F&&k!=="none"&&y.appendChild(E("div","ls-result-new",`New ${it[k].toLowerCase()} for your sticker book!`)),S.appendChild(y);const $=It(w.kind,{size:104,mood:r>0?"proud":"happy",hat:((Ke=Ze("hat"))==null?void 0:Ke.id)??null});$.classList.add("ls-result-pal"),S.appendChild($),setTimeout(()=>$.react(v==="sparkly"?"golden":r>=3?"great":r>0?"good":"almost"),450),M.append(S,E("div","ls-result-acc",`${Math.round(a*100)}%`),E("div","ls-result-line",`${x} of ${n.length} notes in tune${u?" · new best!":""}`));const N=E("div","ls-tiers");for(const[I,le]of[["golden","Golden"],["great","Great"],["good","Good"]]){const Dt=E("span",`ls-tier ${I}`);Dt.append(E("b",null,String(f(I))),E("span",null,le)),N.appendChild(Dt)}M.appendChild(N);const j=this._goldenChecklist(n);j&&M.appendChild(j),this.fx.bestCombo>=3&&M.appendChild(E("div","ls-result-line",`Best streak: ${this.fx.bestCombo} notes in a row`));const te=Math.ceil(xi*n.length),J=Math.round(h*n.length);let oe;if(v==="sparkly"?oe="A sparkly sticker! Beautiful tuning and a beautiful bow.":m>J&&J>0?oe=`New record: ${m} golden notes (was ${J})! ${te-m>0?`${te-m} more for the sparkly sticker.`:""}`:r>=3?oe=`Sparkly sticker challenge: ${te} golden notes (you got ${m}). Centre each note and keep the bow smooth in the sweet spot.`:oe=m>0?`You made ${m} golden note${m>1?"s":""}! Can you make ${m+1}?`:"Golden notes: in tune, a clean sound and a smooth bow. Can you make one?",M.appendChild(E("p","ls-result-goal",oe)),B.length>4){const I=Math.round(T);M.appendChild(E("div","ls-result-line",Math.abs(I)<=3?"Tuning: right in the middle. Excellent.":`Tuning: you lean a little ${I>0?"sharp (high)":"flat (low)"}, about ${Math.abs(I)}¢.`))}let pe;if(G?pe=G:r===0?pe=this.exercise.check==="bowzones"?"Good try! Keep the sound the same in every zone. Try again, you’re learning!":"Good try! Listen once more, then play it slowly. 60% earns a star.":r<3?pe="Good work! Play it again for 3 stars.":pe=v==="sparkly"?"Perfect! Ready for a challenge?":"Perfect! Try a challenge below, or go for the sparkly sticker.",M.appendChild(E("p","ls-result-advice",pe)),!c&&p){const I=Ae[this.lessonIndex+1];M.appendChild(E("p","ls-result-unlock",I?`Lesson complete! Unlocked: ${I.lesson.title}`:"You have completed the entire course. Bravo, maestro!"))}if(this.exercise.check==="bowzones"&&e.zoneStats){const I=e.zoneStats.map(Dt=>Dt.reduce((Ji,gn)=>Ji+(gn==="good"?1:gn==="ok"?.5:0),0)/(Dt.length||1)),le=I.indexOf(Math.min(...I));M.appendChild(E("div","ls-result-line",Math.min(...I)>=.8?"Bow: even through all four zones. Beautiful whole bows!":`Bow: the ${Ps[le]} zone needs the most work (${Math.round(I[le]*100)}% even).`))}A&&M.appendChild(E("p","ls-result-unlock","✓ Ticked off today’s practice plan"));const ae=On();M.appendChild(E("p","ls-result-line",`Today: ${Math.floor(ae.todayMin)} of ${ae.goalMin} minutes${ae.streak>1?` · 🔥 ${ae.streak}-day streak`:""}`));const Be=[];!c&&p&&Es(`lesson:${t}`)&&Be.push("You finished a whole lesson!"),A&&In().every(I=>I.done)&&Es("plan")&&Be.push("You finished today’s practice!");const X=ur(Le.length),W=[];for(const I of X){const le=Fr(Le[I]);W.push(le.critter),M.appendChild(le),Es(`band:${I}`)&&Be.push(`${Le[I].name.split(" ")[0]} brought you a present!`)}if(X.length){const I=()=>Li(W,Xn(this._getSynth(),kt(),this.settings.volume));setTimeout(I,1700);const le=E("button","ls-btn orc-play","▶ Hear your band");le.addEventListener("click",I),M.appendChild(le),this._confetti()}if(Be.length){const I=E("button","ls-btn chest",Be.length>1?`🎁 Open your ${Be.length} treasure chests!`:"🎁 Open your treasure chest!");I.addEventListener("click",async()=>{I.remove();for(const le of Be)await Rr({title:le,golden:this._sessionGolden,synth:this._getSynth(),onEquip:()=>this.fx.applyTreasures()});this.fx.applyTreasures()}),M.appendChild(I)}const fe=E("div","ls-tvn hidden");M.appendChild(fe),this._renderThenNow(fe,t,s,a,r);const ne=E("div","ls-result-btns"),R=E("button","ls-btn","Play again");if(R.addEventListener("click",()=>{this._stopAudio(),this._prepareExercise(),this._startRun()}),ne.appendChild(R),r===3&&D.tempo<=1&&D.tolAdd===0){if(e.mode==="tempo"&&D.tempo<1.3){const I=E("button","ls-btn challenge","⚡ Challenge: faster!");I.addEventListener("click",()=>{D.tempo=+(Math.max(1,D.tempo)+.1).toFixed(2),this._stopAudio(),this._prepareExercise(),this._startRun()}),ne.appendChild(I)}if(this.settings.showNames&&!this.exercise.reading){const I=E("button","ls-btn challenge","👀 Challenge: no letter names");I.addEventListener("click",()=>{this.settings.showNames=!1,this._persist(),this.namesCb&&(this.namesCb.checked=!1),this._stopAudio(),this._prepareExercise(),this._startRun()}),ne.appendChild(I)}}if(this.exIndex+1<this.lesson.exercises.length){const I=E("button","ls-btn primary","Next exercise ›");I.addEventListener("click",()=>{this._stopAudio(),this.selectExercise(this.exIndex+1)}),ne.appendChild(I)}else{const I=Ae[this.lessonIndex+1];if(I&&ns(I.lesson.id)){const le=E("button","ls-btn primary","Next lesson ›");le.addEventListener("click",()=>{this._stopAudio(),this.openLesson(I.lesson.id,0)}),ne.appendChild(le)}}const ie=E("button","ls-btn ghost","Close");ie.addEventListener("click",()=>{this._stopAudio(),_.classList.add("hidden")}),ne.appendChild(ie),M.appendChild(ne),_.appendChild(M),_.classList.remove("hidden"),this.msgEl.className="ls-msg",this.msgEl.textContent="Finished. Press Start to go again."}_goldenChecklist(e){const t=e.filter(l=>l.checks);if(t.length<3)return null;const s=this.exercise,n=s.check==="tone"&&s.lane!=="sweet"?{tasto:"Bow over the fingerboard",bridge:"Bow near the bridge"}[s.lane]:"Bow in the sweet spot",o=[["pitch","🎯","Note right in the middle"],["clean","✨","Clean, ringing sound"],["lane","🛣️",n],["steady","〰️","Steady bow speed"],["even","🚂","Same sound in every bow zone"]],a=E("div","ls-gold");a.appendChild(E("div","ls-gold-title","What makes a Golden note?"));let r=null;for(const[l,h,d]of o){const c=t.map(g=>g.checks[l]).filter(g=>g!=null);if(!c.length)continue;const u=c.filter(Boolean).length/c.length;(!r||u<r.pct)&&(r={k:l,pct:u});const p=E("div",`ls-gold-row ${u>=.7?"ok":""}`),f=E("div","ls-gold-bar"),m=E("div","ls-gold-fill");m.style.width=`${Math.round(u*100)}%`,f.appendChild(m),p.append(E("span","ls-gold-i",h),E("span","ls-gold-n",d),f,E("span","ls-gold-v",u>=.7?"✓":`${Math.round(u*100)}%`)),a.appendChild(p)}if(r&&r.pct<.7){const l={pitch:"Next time: listen closely and slide your finger until the note rings right in the middle.",clean:"Next time: let your arm’s weight sink into the string, and never stop the bow.",lane:s.check==="tone"&&s.lane!=="sweet"?`Next time: keep watching the bow; try to stay ${{tasto:"over the fingerboard",bridge:"near the bridge"}[s.lane]}.`:"Next time: keep the bow halfway between the bridge and the fingerboard, like driving in the middle of the road.",steady:"Next time: move the bow at the same speed from start to end, like a slow train.",even:"Next time: count out loud and move one zone per count."};a.appendChild(E("div","ls-gold-tip",l[r.k]))}else r&&a.appendChild(E("div","ls-gold-tip good","Every part of Golden is looking great!"));return a}async _renderThenNow(e,t,s,n,o){const a=await this.recorder.stop();if(!a)return;const r=await Ii(t,s,"then");await jr(t,s,a,{acc:n,stars:o});const l=new Date;l.setHours(0,0,0,0),e.innerHTML="";const h=E("div","ls-tvn-row");if(r&&r.at<l.getTime()){e.appendChild(E("div","ls-tvn-title","🎧 Then vs Now: hear how much you’ve grown!"));const d=new Date(r.at).toLocaleDateString(void 0,{month:"short",day:"numeric"});h.append(this._playBtn(`▶ Then (${d})`,r.blob),this._playBtn("▶ Now",a))}else{e.appendChild(E("div","ls-tvn-title","🎧 I saved your playing!")),h.appendChild(this._playBtn("▶ Hear yourself",a)),e.appendChild(h),e.appendChild(E("div","ls-tvn-sub","Come back another day to compare Then vs Now.")),e.classList.remove("hidden");return}e.appendChild(h),e.classList.remove("hidden")}_playBtn(e,t){const s=E("button","ls-btn tvn",e);return s.addEventListener("click",()=>{const n=s.classList.contains("playing");if(this._stopAudio(),n)return;const o=URL.createObjectURL(t),a=new Audio(o);a.volume=Math.min(1,.4+this.settings.volume),this._audio={a,url:o,b:s},s.classList.add("playing"),a.addEventListener("ended",()=>this._stopAudio()),a.play().catch(()=>this._stopAudio())}),s}_stopAudio(){if(!this._audio)return;const{a:e,url:t,b:s}=this._audio;this._audio=null,e.pause(),URL.revokeObjectURL(t),s.classList.remove("playing")}pause(){this._flushPractice(),this.active&&(this._stopRun(),this._prepareExercise()),this._stopDrone()}resume(){this.listening&&this.settings.drone&&this._startDrone()}}function is(i){const e=((i==null?void 0:i.label)||"").toLowerCase();return/bluetooth|airpods|buds|hands-?free|\bbt\b|hfp|sco/.test(e)?"bluetooth":/usb|interface|scarlett|focusrite|irig|behringer|presonus|audient|motu|zoom|tascam|roland|boss|steinberg|line in|line-in|instrument|guitar|xlr|ux1|um2|evo|ssl/.test(e)?"usb":/headset|wired|headphone|earphone|earpiece|jack|3\.5|trrs|external/.test(e)?"wired":"builtin"}const Yr={usb:"USB audio",wired:"Wired headset",bluetooth:"Bluetooth (adds latency)",builtin:"Built-in mic"};function Zr(i,e){let t=i.label||`Input ${e+1}`;return t=t.replace(/^Default\s*[-–]\s*/i,"").replace(/^Communications\s*[-–]\s*/i,""),t}class el{constructor(e){this.onDeviceChange=null,this.onChannelMode=null,this.onGainChange=null,this.el=document.createElement("div"),this.el.className="ip-root";const t=document.createElement("span");t.className="sb-label",t.textContent="Input",this.el.appendChild(t);const s=document.createElement("div");s.className="sb-dd ip-dd",this.dd=new ce(s,{placeholder:"Microphone…",title:"Audio input"}),this.dd.onChange=l=>{var h;return(h=this.onDeviceChange)==null?void 0:h.call(this,l)},this.el.appendChild(s);const n=document.createElement("div");n.className="sb-dd ip-ch",this.ch=new ce(n,{placeholder:"Channel",title:"Input channel"}),this.ch.setItems([{value:"mix",label:"Mix (L+R)"},{value:"left",label:"Left / In 1"},{value:"right",label:"Right / In 2"}]),this.ch.value="mix",this.ch.onChange=l=>{var h;return(h=this.onChannelMode)==null?void 0:h.call(this,l)},this.chWrap=n,this.el.appendChild(n);const o=document.createElement("label");o.className="ip-gain",o.title="Input boost (useful for quiet line/USB inputs)";const a=document.createElement("input");a.type="range",a.min="0.25",a.max="4",a.step="0.05",a.value="1",this.gainInput=a;const r=document.createElement("span");r.textContent="×1.0",a.addEventListener("input",()=>{var l;r.textContent=`×${Number(a.value).toFixed(1)}`,(l=this.onGainChange)==null||l.call(this,Number(a.value))}),o.append(a,r),this.el.appendChild(o),this.meter=document.createElement("div"),this.meter.className="ip-meter",this.meterFill=document.createElement("div"),this.meterFill.className="ip-meter-fill",this.meter.appendChild(this.meterFill),this.el.appendChild(this.meter),this.hint=document.createElement("div"),this.hint.className="ip-hint",this.el.appendChild(this.hint),e.appendChild(this.el)}setDevices(e,t){this._inputs=e;const s=e.map((n,o)=>({value:n.deviceId,label:`${Zr(n,o)}  ·  ${Yr[is(n)]}`}));this.dd.setItems(s),t&&s.some(n=>n.value===t)&&(this.dd.value=t),this._updateHint(t)}setCurrent(e){this.dd.value=e,this._updateHint(e)}setChannelCount(e){this.chWrap.classList.toggle("hidden",e<2)}setGain(e){this.gainInput.value=String(e),this.gainInput.dispatchEvent(new Event("input"))}_updateHint(e){var n;const t=(n=this._inputs)==null?void 0:n.find(o=>o.deviceId===e),s=t?is(t):null;this.hint.textContent=s==="bluetooth"?"Bluetooth mics add a lot of delay. Use a wired or USB input for play-along.":s==="usb"?"USB input: pick the channel your instrument is plugged into.":""}updateLevel(e){const t=Math.max(0,Math.min(1,(e+60)/60));this.meterFill.style.width=`${t*100}%`,this.meterFill.classList.toggle("hot",e>-6)}}/*! Capacitor: https://capacitorjs.com/ - MIT License */var gt;(function(i){i.Unimplemented="UNIMPLEMENTED",i.Unavailable="UNAVAILABLE"})(gt||(gt={}));class Cs extends Error{constructor(e,t,s){super(e),this.message=e,this.code=t,this.data=s}}const tl=i=>{var e,t;return i!=null&&i.androidBridge?"android":!((t=(e=i==null?void 0:i.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||t===void 0)&&t.bridge?"ios":"web"},sl=i=>{const e=i.CapacitorCustomPlatform||null,t=i.Capacitor||{},s=t.Plugins=t.Plugins||{},n=()=>e!==null?e.name:tl(i),o=()=>n()!=="web",a=c=>{const u=h.get(c);return!!(u!=null&&u.platforms.has(n())||r(c))},r=c=>{var u;return(u=t.PluginHeaders)===null||u===void 0?void 0:u.find(p=>p.name===c)},l=c=>i.console.error(c),h=new Map,d=(c,u={})=>{const p=h.get(c);if(p)return console.warn(`Capacitor plugin "${c}" already registered. Cannot register plugins twice.`),p.proxy;const f=n(),m=r(c);let g;const v=async()=>(!g&&f in u?g=typeof u[f]=="function"?g=await u[f]():g=u[f]:e!==null&&!g&&"web"in u&&(g=typeof u.web=="function"?g=await u.web():g=u.web),g),k=(B,T)=>{var x,_;if(m){const M=m==null?void 0:m.methods.find(S=>T===S.name);if(M)return M.rtype==="promise"?S=>t.nativePromise(c,T.toString(),S):(S,y)=>t.nativeCallback(c,T.toString(),S,y);if(B)return(x=B[T])===null||x===void 0?void 0:x.bind(B)}else{if(B)return(_=B[T])===null||_===void 0?void 0:_.bind(B);throw new Cs(`"${c}" plugin is not implemented on ${f}`,gt.Unimplemented)}},F=B=>{let T;const x=(..._)=>{const M=v().then(S=>{const y=k(S,B);if(y){const $=y(..._);return T=$==null?void 0:$.remove,$}else throw new Cs(`"${c}.${B}()" is not implemented on ${f}`,gt.Unimplemented)});return B==="addListener"&&(M.remove=async()=>T()),M};return x.toString=()=>`${B.toString()}() { [capacitor code] }`,Object.defineProperty(x,"name",{value:B,writable:!1,configurable:!1}),x},w=F("addListener"),A=F("removeListener"),D=(B,T)=>{const x=w({eventName:B},T),_=async()=>{const S=await x;A({eventName:B,callbackId:S},T)},M=new Promise(S=>x.then(()=>S({remove:_})));return M.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await _()},M},G=new Proxy({},{get(B,T){switch(T){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return m?D:w;case"removeListener":return A;default:return F(T)}}});return s[c]=G,h.set(c,{name:c,proxy:G,platforms:new Set([...Object.keys(u),...m?[f]:[]])}),G};return t.convertFileSrc||(t.convertFileSrc=c=>c),t.getPlatform=n,t.handleError=l,t.isNativePlatform=o,t.isPluginAvailable=a,t.registerPlugin=d,t.Exception=Cs,t.DEBUG=!!t.DEBUG,t.isLoggingEnabled=!!t.isLoggingEnabled,t},nl=i=>i.Capacitor=sl(i),At=nl(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),ds=At.registerPlugin;class cn{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,t){let s=!1;this.listeners[e]||(this.listeners[e]=[],s=!0),this.listeners[e].push(t);const o=this.windowListeners[e];o&&!o.registered&&this.addWindowListener(o),s&&this.sendRetainedArgumentsForEvent(e);const a=async()=>this.removeListener(e,t);return Promise.resolve({remove:a})}async removeAllListeners(){this.listeners={};for(const e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,t,s){const n=this.listeners[e];if(!n){if(s){let o=this.retainedEventArguments[e];o||(o=[]),o.push(t),this.retainedEventArguments[e]=o}return}n.forEach(o=>o(t))}hasListeners(e){var t;return!!(!((t=this.listeners[e])===null||t===void 0)&&t.length)}registerWindowListener(e,t){this.windowListeners[t]={registered:!1,windowEventName:e,pluginEventName:t,handler:s=>{this.notifyListeners(t,s)}}}unimplemented(e="not implemented"){return new At.Exception(e,gt.Unimplemented)}unavailable(e="not available"){return new At.Exception(e,gt.Unavailable)}async removeListener(e,t){const s=this.listeners[e];if(!s)return;const n=s.indexOf(t);n!==-1&&this.listeners[e].splice(n,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){const t=this.retainedEventArguments[e];t&&(delete this.retainedEventArguments[e],t.forEach(s=>{this.notifyListeners(e,s)}))}}const Vn=i=>encodeURIComponent(i).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),Un=i=>i.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class il extends cn{async getCookies(){const e=document.cookie,t={};return e.split(";").forEach(s=>{if(s.length<=0)return;let[n,o]=s.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");n=Un(n).trim(),o=Un(o).trim(),t[n]=o}),t}async setCookie(e){try{const t=Vn(e.key),s=Vn(e.value),n=e.expires?`; expires=${e.expires.replace("expires=","")}`:"",o=(e.path||"/").replace("path=",""),a=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${t}=${s||""}${n}; path=${o}; ${a};`}catch(t){return Promise.reject(t)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(t){return Promise.reject(t)}}async clearCookies(){try{const e=document.cookie.split(";")||[];for(const t of e)document.cookie=t.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}}ds("CapacitorCookies",{web:()=>new il});const ol=async i=>new Promise((e,t)=>{const s=new FileReader;s.onload=()=>{const n=s.result;e(n.indexOf(",")>=0?n.split(",")[1]:n)},s.onerror=n=>t(n),s.readAsDataURL(i)}),al=(i={})=>{const e=Object.keys(i);return Object.keys(i).map(n=>n.toLocaleLowerCase()).reduce((n,o,a)=>(n[o]=i[e[a]],n),{})},rl=(i,e=!0)=>i?Object.entries(i).reduce((s,n)=>{const[o,a]=n;let r,l;return Array.isArray(a)?(l="",a.forEach(h=>{r=e?encodeURIComponent(h):h,l+=`${o}=${r}&`}),l.slice(0,-1)):(r=e?encodeURIComponent(a):a,l=`${o}=${r}`),`${s}&${l}`},"").substr(1):null,ll=(i,e={})=>{const t=Object.assign({method:i.method||"GET",headers:i.headers},e),n=al(i.headers)["content-type"]||"";if(typeof i.data=="string")t.body=i.data;else if(n.includes("application/x-www-form-urlencoded")){const o=new URLSearchParams;for(const[a,r]of Object.entries(i.data||{}))o.set(a,r);t.body=o.toString()}else if(n.includes("multipart/form-data")||i.data instanceof FormData){const o=new FormData;if(i.data instanceof FormData)i.data.forEach((r,l)=>{o.append(l,r)});else for(const r of Object.keys(i.data))o.append(r,i.data[r]);t.body=o;const a=new Headers(t.headers);a.delete("content-type"),t.headers=a}else(n.includes("application/json")||typeof i.data=="object")&&(t.body=JSON.stringify(i.data));return t};class cl extends cn{async request(e){const t=ll(e,e.webFetchExtra),s=rl(e.params,e.shouldEncodeUrlParams),n=s?`${e.url}?${s}`:e.url,o=await fetch(n,t),a=o.headers.get("content-type")||"";let{responseType:r="text"}=o.ok?e:{};a.includes("application/json")&&(r="json");let l,h;switch(r){case"arraybuffer":case"blob":h=await o.blob(),l=await ol(h);break;case"json":l=await o.json();break;case"document":case"text":default:l=await o.text()}const d={};return o.headers.forEach((c,u)=>{d[u]=c}),{data:l,headers:d,status:o.status,url:o.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}}const dl=ds("CapacitorHttp",{web:()=>new cl});var Jn;(function(i){i.Dark="DARK",i.Light="LIGHT",i.Default="DEFAULT"})(Jn||(Jn={}));var Yn;(function(i){i.StatusBar="StatusBar",i.NavigationBar="NavigationBar"})(Yn||(Yn={}));class hl extends cn{async setStyle(){this.unavailable("not available for web")}async setAnimation(){this.unavailable("not available for web")}async show(){this.unavailable("not available for web")}async hide(){this.unavailable("not available for web")}}ds("SystemBars",{web:()=>new hl});const ul="modulepreload",pl=function(i,e){return new URL(i,e).href},Zn={},fl=function(e,t,s){let n=Promise.resolve();if(t&&t.length>0){let a=function(d){return Promise.all(d.map(c=>Promise.resolve(c).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const r=document.getElementsByTagName("link"),l=document.querySelector("meta[property=csp-nonce]"),h=(l==null?void 0:l.nonce)||(l==null?void 0:l.getAttribute("nonce"));n=a(t.map(d=>{if(d=pl(d,s),d in Zn)return;Zn[d]=!0;const c=d.endsWith(".css"),u=c?'[rel="stylesheet"]':"";if(!!s)for(let m=r.length-1;m>=0;m--){const g=r[m];if(g.href===d&&(!c||g.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${d}"]${u}`))return;const f=document.createElement("link");if(f.rel=c?"stylesheet":ul,c||(f.as="script"),f.crossOrigin="",f.href=d,h&&f.setAttribute("nonce",h),document.head.appendChild(f),c)return new Promise((m,g)=>{f.addEventListener("load",m),f.addEventListener("error",()=>g(new Error(`Unable to preload CSS for ${d}`)))})}))}function o(a){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=a,window.dispatchEvent(r),!r.defaultPrevented)throw a}return n.then(a=>{for(const r of a||[])r.status==="rejected"&&o(r.reason);return e().catch(o)})},ml="__capgo_keep_url_path_after_reload",ws="__capgo_history_stack__",ei=100,gl=typeof window<"u"&&typeof document<"u"&&typeof history<"u";if(gl){const i=window;if(!i.__capgoHistoryPatched){i.__capgoHistoryPatched=!0;const e=()=>{try{if(i.__capgoKeepUrlPathAfterReload)return!0}catch{}try{return window.localStorage.getItem(ml)==="1"}catch{return!1}},t=()=>{try{const A=window.sessionStorage.getItem(ws);if(!A)return{stack:[],index:-1};const D=JSON.parse(A);return!D||!Array.isArray(D.stack)||typeof D.index!="number"?{stack:[],index:-1}:D}catch{return{stack:[],index:-1}}},s=(A,D)=>{try{window.sessionStorage.setItem(ws,JSON.stringify({stack:A,index:D}))}catch{}},n=()=>{try{window.sessionStorage.removeItem(ws)}catch{}},o=A=>{try{const D=A??window.location.href,G=new URL(D instanceof URL?D.toString():D,window.location.href);return`${G.pathname}${G.search}${G.hash}`}catch{return null}},a=(A,D)=>{if(A.length<=ei)return{stack:A,index:D};const G=A.length-ei,B=A.slice(G),T=Math.max(0,D-G);return{stack:B,index:T}},r=A=>{document.readyState==="complete"||document.readyState==="interactive"?A():window.addEventListener("DOMContentLoaded",A,{once:!0})};let l=!1,h=!1,d=!1;const c=()=>{if(!l)return;const A=t(),D=o();if(D){if(A.stack.length===0){A.stack.push(D),A.index=0,s(A.stack,A.index);return}(A.index<0||A.index>=A.stack.length)&&(A.index=A.stack.length-1),A.stack[A.index]!==D&&(A.stack[A.index]=D,s(A.stack,A.index))}},u=(A,D)=>{if(!l||h)return;const G=o(A);if(!G)return;let{stack:B,index:T}=t();B.length===0?(B.push(G),T=B.length-1):D?((T<0||T>=B.length)&&(T=B.length-1),B[T]=G):T>=B.length-1?(B.push(G),T=B.length-1):(B=B.slice(0,T+1),B.push(G),T=B.length-1),{stack:B,index:T}=a(B,T),s(B,T)},p=()=>{if(!l||h)return;const A=t();if(A.stack.length===0){c();return}const D=A.index>=0&&A.index<A.stack.length?A.index:A.stack.length-1,G=o();if(A.stack.length===1&&G===A.stack[0])return;const B=A.stack[0];if(!B)return;h=!0;try{history.replaceState(history.state,document.title,B);for(let _=1;_<A.stack.length;_+=1)history.pushState(history.state,document.title,A.stack[_])}catch{h=!1;return}h=!1;const T=A.stack.length-1,x=D-T;x!==0?history.go(x):(history.replaceState(history.state,document.title,A.stack[D]),window.dispatchEvent(new PopStateEvent("popstate")))},f=()=>{!l||d||(d=!0,r(()=>{d=!1,p()}))};let m=null,g=null;const v=()=>{if(!l||h)return;const A=o();if(!A)return;const D=t(),G=D.stack.lastIndexOf(A);G>=0?D.index=G:(D.stack.push(A),D.index=D.stack.length-1);const B=a(D.stack,D.index);s(B.stack,B.index)},k=()=>{m&&g||(m=history.pushState,g=history.replaceState,history.pushState=function(D,G,B){const T=m==null?void 0:m.call(history,D,G,B);return u(B,!1),T},history.replaceState=function(D,G,B){const T=g==null?void 0:g.call(history,D,G,B);return u(B,!0),T},window.addEventListener("popstate",v))},F=()=>{m&&(history.pushState=m,m=null),g&&(history.replaceState=g,g=null),window.removeEventListener("popstate",v)},w=A=>{if(l===A){l&&(c(),f());return}l=A,l?(k(),c(),f()):(F(),n())};window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload",A=>{var D;const G=A,B=(D=G==null?void 0:G.detail)===null||D===void 0?void 0:D.enabled;typeof B=="boolean"?(i.__capgoKeepUrlPathAfterReload=B,w(B)):(i.__capgoKeepUrlPathAfterReload=!0,w(!0))}),w(e())}}var ti;(function(i){i[i.UNKNOWN=0]="UNKNOWN",i[i.UPDATE_NOT_AVAILABLE=1]="UPDATE_NOT_AVAILABLE",i[i.UPDATE_AVAILABLE=2]="UPDATE_AVAILABLE",i[i.UPDATE_IN_PROGRESS=3]="UPDATE_IN_PROGRESS"})(ti||(ti={}));var si;(function(i){i[i.UNKNOWN=0]="UNKNOWN",i[i.PENDING=1]="PENDING",i[i.DOWNLOADING=2]="DOWNLOADING",i[i.INSTALLING=3]="INSTALLING",i[i.INSTALLED=4]="INSTALLED",i[i.FAILED=5]="FAILED",i[i.CANCELED=6]="CANCELED",i[i.DOWNLOADED=11]="DOWNLOADED"})(si||(si={}));var ni;(function(i){i[i.OK=0]="OK",i[i.CANCELED=1]="CANCELED",i[i.FAILED=2]="FAILED",i[i.NOT_AVAILABLE=3]="NOT_AVAILABLE",i[i.NOT_ALLOWED=4]="NOT_ALLOWED",i[i.INFO_MISSING=5]="INFO_MISSING"})(ni||(ni={}));const Je=ds("CapacitorUpdater",{web:()=>fl(()=>import("./web-B2grNnLk.js"),[],import.meta.url).then(i=>new i.CapacitorUpdaterWeb)}),Al="https://github.com/lgkeroack/violin/releases/download/web-latest/update.json",bl=1800*1e3,Jt="1.2.0";let Fs=!1,Pi=0,ii=null;function oi(i,e){const t=String(i).split(/[.-]/).map(n=>parseInt(n,10)||0),s=String(e).split(/[.-]/).map(n=>parseInt(n,10)||0);for(let n=0;n<Math.max(t.length,s.length);n++){const o=(t[n]||0)-(s[n]||0);if(o)return o}return 0}async function Dl(){const i=await dl.get({url:`${Al}?t=${Date.now()}`,headers:{Accept:"application/json","Cache-Control":"no-cache"},responseType:"json"});if(i.status<200||i.status>=300)throw new Error(`manifest HTTP ${i.status}`);return typeof i.data=="string"?JSON.parse(i.data):i.data}async function ai(i){var e,t;if(!(Fs||ii)){Fs=!0,Pi=Date.now();try{const s=await Dl();if(!(s!=null&&s.version)||!(s!=null&&s.url))return;const n=await Je.current(),o=((e=n.bundle)==null?void 0:e.version)==="builtin"?Jt:(t=n.bundle)==null?void 0:t.version;if(oi(s.version,o)<=0)return;if(s.minNative&&oi(n.native,s.minNative)<0){i==null||i({needsApk:!0,version:s.version});return}const{bundles:a}=await Je.list();let r=a.find(l=>l.version===s.version&&l.status!=="error");r||(r=await Je.download({url:s.url,version:s.version,checksum:s.checksum||void 0})),await Je.next({id:r.id}),ii=r,i==null||i({version:s.version,notes:s.notes||"",apply:()=>Je.set({id:r.id})})}catch(s){console.warn("Live update check failed:",(s==null?void 0:s.message)||s)}finally{Fs=!1}}}async function El({onReady:i}={}){if(At.isNativePlatform()){try{await Je.notifyAppReady()}catch(e){console.warn("notifyAppReady failed:",(e==null?void 0:e.message)||e)}ai(i),document.addEventListener("visibilitychange",()=>{!document.hidden&&Date.now()-Pi>bl&&ai(i)})}}async function Bl(){var i,e;if(!At.isNativePlatform())return{bundle:Jt,native:"web"};try{const t=await Je.current();return{bundle:((i=t.bundle)==null?void 0:i.version)==="builtin"?Jt:(e=t.bundle)==null?void 0:e.version,native:t.native}}catch{return{bundle:Jt,native:"?"}}}function yl({notify:i}={}){if(At.isNativePlatform())return;const e=document.getElementById("install-btn");let t=null;if(window.addEventListener("beforeinstallprompt",a=>{a.preventDefault(),t=a,e==null||e.classList.remove("hidden")}),e==null||e.addEventListener("click",async()=>{t&&(t.prompt(),await t.userChoice.catch(()=>{}),t=null,e.classList.add("hidden"))}),window.addEventListener("appinstalled",()=>e==null?void 0:e.classList.add("hidden")),!("serviceWorker"in navigator))return;const s=!!navigator.serviceWorker.controller;let n=!1;navigator.serviceWorker.addEventListener("controllerchange",()=>{n||!s||(n=!0,window.location.reload())});const o=a=>{i==null||i({text:"A new version is ready.",action:"Reload",onAction:()=>a.postMessage("SKIP_WAITING")})};navigator.serviceWorker.register("./sw.js").then(a=>{a.waiting&&navigator.serviceWorker.controller&&o(a.waiting),a.addEventListener("updatefound",()=>{const r=a.installing;r==null||r.addEventListener("statechange",()=>{r.state==="installed"&&navigator.serviceWorker.controller&&o(r)})}),document.addEventListener("visibilitychange",()=>{document.hidden||a.update().catch(()=>{})})}).catch(a=>console.warn("Service worker registration failed:",a))}function Ki(i){var n;(n=document.querySelector(".app-update"))==null||n.remove();const e=document.createElement("div");e.className="app-update";const t=document.createElement("span");if(i.needsApk)t.textContent=`Version ${i.version} needs a newer app install. Download the latest APK from GitHub.`,e.appendChild(t);else{t.textContent=i.customText||`Update ${i.version} downloaded.`;const o=document.createElement("button");o.textContent=i.actionLabel||"Restart now",o.addEventListener("click",()=>{var a;return(a=i.apply)==null?void 0:a.call(i)}),e.append(t,o)}const s=document.createElement("button");s.className="secondary",s.textContent=i.needsApk?"OK":"Later",s.addEventListener("click",()=>e.remove()),e.appendChild(s),document.body.appendChild(e)}El({onReady:Ki});yl({notify:({text:i,action:e,onAction:t})=>Ki({version:"",customText:i,actionLabel:e,apply:t})});Bl().then(({bundle:i,native:e})=>{const t=document.getElementById("app-version");t&&(t.textContent=e==="web"?`v${i}`:`v${i} · app ${e}`)});const H=new Yi,Me=new Zi,Gl=new to,vl=document.getElementById("pitch-section"),Cl=document.getElementById("tuning-section"),wl=document.getElementById("scale-section"),Fl=document.getElementById("trainer-section"),_l=document.getElementById("metronome-section"),kl=document.getElementById("fingerboard-section"),xl=document.getElementById("mixer-section"),Ml=new ro(vl),dn=new lo(Cl),Ws=new Do(wl),Pe=new Eo(Fl),Fe=new yo(_l),lt=new uo(kl),se=new io(xl);dn.onTuningChange=i=>{lt.setTuning(i),Rt.setTuning(i)};const Hi=document.getElementById("song-browser-section"),ji=document.getElementById("song-player-section"),Rt=new ma(Hi),at=new ya(ji,{getCtx:()=>H.ctx});let qe="workstation";const tt=new Jr(document.getElementById("lessons-section"),{getCtx:()=>H.ctx,getLatencyMs:()=>Ls().latencyMs,getInputStream:()=>{var i;return((i=H.inputs.get(We()))==null?void 0:i.stream)??null}});tt.onPlayingChange=i=>{i?(Pt(),Xi()):qi()};let xe=null;async function Xi(){try{"wakeLock"in navigator&&!xe&&(xe=await navigator.wakeLock.request("screen"),xe.addEventListener("release",()=>{xe=null}))}catch{}}function qi(){var i;(i=xe==null?void 0:xe.release)==null||i.call(xe),xe=null}function Qi(i){Hi.classList.toggle("hidden",i),ji.classList.toggle("hidden",!i),document.body.classList.toggle("playing-song",i)}const Ce=new el(Rt.inputSlot);let ye=null,ft=new Set;function We(){return H.inputs.keys().next().value}function Vs(i){const e=document.createElement("div");e.className="app-toast",e.textContent=i,document.body.appendChild(e),setTimeout(()=>e.classList.add("show"),10),setTimeout(()=>{e.classList.remove("show"),setTimeout(()=>e.remove(),400)},3200)}function hn(i){var e,t,s;return((s=(t=(e=i==null?void 0:i.getAudioTracks)==null?void 0:e.call(i)[0])==null?void 0:t.getSettings)==null?void 0:s.call(t).deviceId)||null}async function os(i){const e=We();if(e==null)return!1;try{const t=await Me.getInputStream(i);return H.connectInputStream(e,t),rt=!0,ye=i||hn(t),se.setInputDevice(e,ye),Ce.setCurrent(ye),Ce.setChannelCount(H.getInputChannelCount(e)),Nt(),!0}catch(t){return console.warn("Failed to open input:",t.message),Vs("Could not open that input"),!1}}Ce.onDeviceChange=i=>{Pt(),os(i)};Ce.onChannelMode=i=>{const e=We();e!=null&&H.setInputChannelMode(e,i)};Ce.onGainChange=i=>{const e=We();e!=null&&H.setInputGain(e,i)};async function Sl(i){se.updateDevices(i);const e=i.inputs.filter(o=>o.deviceId),t=e.filter(o=>!ft.has(o.deviceId)&&o.deviceId!=="default"),s=ft.size>0;ft=new Set(e.map(o=>o.deviceId)),Ce.setDevices(e,ye);const n=t.find(o=>["usb","wired"].includes(is(o)));if(s&&n){await os(n.deviceId)&&Vs(`Switched input to ${n.label||"external device"}`);return}ye&&!ft.has(ye)&&await os(void 0)&&Vs("Input unplugged, using the default microphone")}Rt.onPlay=(i,e,t)=>{Pt(),Qi(!0),Xi(),requestAnimationFrame(()=>at.start(i,e,t))};at.onExit=()=>{Qi(!1),qi(),Rt.updateProgress()};at.onRiffRequest=(i,e,t)=>{Rt.openRiff(i,e,t)};function Wi(i){if(i!==qe){qe==="songplay"&&at.active&&at.pause(),qe==="lessons"&&tt.pause(),i==="lessons"&&tt.resume(),qe=i;for(const e of document.querySelectorAll(".app-tab")){const t=e.dataset.tab===i;e.classList.toggle("active",t),e.setAttribute("aria-selected",String(t))}for(const e of document.querySelectorAll("[data-tab-panel]"))e.classList.toggle("hidden",e.dataset.tabPanel!==i);document.body.classList.toggle("tab-songplay",i==="songplay");try{localStorage.setItem("vaw.activeTab",i)}catch{}}}for(const i of document.querySelectorAll(".app-tab"))i.addEventListener("click",()=>Wi(i.dataset.tab));try{const i=localStorage.getItem("vaw.activeTab");(i==="songplay"||i==="lessons")&&Wi(i)}catch{}Ws.onScaleChange=i=>lt.setScale(i);Pe.onStart=()=>{const i=Ws.scaleKey,e=Ws.rootPitchClass,t=dn.currentTuning;if(!i)return;const s=Bo(t,e,i,{octaves:Pe.octaves,direction:Pe.direction});s.length!==0&&(lt.clearTrainerState(),Pe.beginSession(s))};Pe.onTargetChange=i=>{lt.setTrainerTarget(i.stringIndex,i.positionIndex)};Pe.onHit=i=>{lt.markTrainerHit(i.stringIndex,i.positionIndex)};Pe.onStop=()=>{lt.clearTrainerState()};let Z=null;Fe.onStart=()=>{!Z&&H.ctx&&(Z=new di(H.ctx),Z.onBeat=i=>{Fe.flashBeat(i)}),Z&&(Z.bpm=Fe.bpm,Z.beatsPerMeasure=Fe.beats,Z.start())};Fe.onStop=()=>{Z==null||Z.stop()};Fe.onBpmChange=i=>{Z&&(Z.bpm=i)};Fe.onTimeSigChange=i=>{Z&&(Z.beatsPerMeasure=i)};Fe.onVolumeChange=i=>{Z&&Z.setVolume(i)};const un=new Map,pn=new Map;let ri=null,li=!1;async function fn(){li||(await H.init(),li=!0,zl())}async function mn(i){await fn();const e=H.createInput(),t=se.addInputStrip(e,i);if(un.set(e,new hi(t.meterCanvas)),i)try{const s=await Me.getInputStream(i);H.connectInputStream(e,s)}catch(s){console.warn("Input stream unavailable:",s.message)}return e}function Ll(i){H.inputs.size<=1||(H.removeInput(i),se.removeInputStrip(i),un.delete(i))}async function Tl(i,e){try{const t=await Me.getInputStream(e);H.switchInputDevice(i,t),i===We()&&(ye=e,Ce.setCurrent(e),Ce.setChannelCount(H.getInputChannelCount(i)))}catch(t){console.error("Failed to switch input device:",t)}}async function Vi(i){try{await fn();const e=await H.addOutput(i);if(e===-1)return;const t=se.addOutputStrip(e,i);return pn.set(e,new hi(t.meterCanvas)),e}catch(e){console.error("Failed to add output:",e)}}function $l(i){H.outputs.size<=1||(H.removeOutput(i),se.removeOutputStrip(i),pn.delete(i))}async function Nl(i,e){try{await H.switchOutputDevice(i,e)}catch(t){console.error("Failed to switch output device:",t)}}function zl(){if(ri)return;let i=0;function e(){const t=qe==="workstation",s=qe==="songplay"&&at.active,n=qe==="lessons"&&tt.listening,o=n&&(tt.active||tt.coaching);if(t){for(const[a,r]of un){const l=H.getInputLevel(a);r.draw(l.rmsDb,l.peakDb)}for(const[a,r]of pn){const l=H.getOutputLevel(a);r.draw(l.rmsDb,l.peakDb)}}if(qe==="songplay"&&!s&&i%3===0){const a=We();a!=null&&Ce.updateLevel(H.getInputLevel(a).rmsDb)}if(i++,s||o||(t||n)&&i%2===0){const{data:a,sampleRate:r}=H.getPitchData(),l=Gl.detect(a,r);t&&(Ml.update(l),dn.update(l),lt.update(l),Pe.active&&Pe.update(l)),s&&at.update(l),n&&tt.update(l,a,r)}t&&se.updateLatency(H.getLatency(),H.getBridgeLatency(),H.getLatencyBreakdown()),ri=requestAnimationFrame(e)}e()}se.onAddInput=()=>mn();se.onRemoveInput=i=>Ll(i);se.onAddOutput=()=>Vi();se.onRemoveOutput=i=>$l(i);se.onInputDeviceChange=(i,e)=>Tl(i,e);se.onOutputDeviceChange=(i,e)=>Nl(i,e);se.onInputGainChange=(i,e)=>H.setInputGain(i,e);se.onOutputGainChange=(i,e)=>H.setOutputGain(i,e);se.onInputMuteToggle=i=>{const e=H.toggleInputMute(i);se.setInputMuted(i,e)};se.onOutputMuteToggle=i=>{const e=H.toggleOutputMute(i);se.setOutputMuted(i,e)};se.onBufferSizeChange=async i=>{const e=Z==null?void 0:Z._playing;Z&&(Z.stop(),Z=null);const t=await H.reinitWithBufferSize(i);t&&(Z=new di(t),Z.onBeat=s=>{Fe.flashBeat(s)},e&&(Z.bpm=Fe.bpm,Z.beatsPerMeasure=Fe.beats,Z.start()))};var ci;const Ol=((ci=window.matchMedia)==null?void 0:ci.call(window,"(pointer: coarse)").matches)??!1,as=document.getElementById("mic-btn");let rt=!1;function Pt(){H.ctx&&H.ctx.state!=="running"&&H.ctx.resume().catch(()=>{}),Nt()}for(const i of["pointerdown","touchend","keydown"])window.addEventListener(i,Pt,{passive:!0});function Nt(){const i=H.ctx&&H.ctx.state!=="running",e=!rt||i;as.classList.toggle("hidden",!e),as.textContent=rt?"Tap to start audio":"Enable microphone"}as.addEventListener("click",async()=>{Pt(),rt||await Ui(),Nt()});async function Ui(){try{const i=await Me.getInputStream();let e=H.inputs.keys().next().value;e==null&&(e=await mn()),H.connectInputStream(e,i),rt=!0,ye=hn(i);try{const t=await Me.enumerate();se.updateDevices(t),ft=new Set(t.inputs.map(s=>s.deviceId).filter(Boolean)),Ce.setDevices(t.inputs.filter(s=>s.deviceId),ye),se.setInputDevice(e,ye)}catch{}}catch(i){console.warn("Microphone unavailable:",i.message),as.textContent="Microphone blocked: check permissions"}}async function Il(){var a,r;await fn();let i={inputs:[],outputs:[]};try{await Me.requestPermission(),i=await Me.enumerate()}catch(l){console.warn("Mic permission denied or unavailable:",l.message);try{i=await Me.enumerate()}catch{}}se.updateDevices(i),Me.listenForChanges(),Me.onDevicesChanged=l=>Sl(l),ft=new Set(i.inputs.map(l=>l.deviceId).filter(Boolean));const e=i.inputs.length>0?i.inputs[0].deviceId:void 0,t=i.outputs.length>0?i.outputs[0].deviceId:void 0;await mn(e),rt=[...H.inputs.values()].some(l=>l.stream),!rt&&i.inputs.length>0&&await Ui();const s=H.inputs.get(We());ye=hn(s==null?void 0:s.stream)||e||null;const n=i.inputs.find(l=>["usb","wired"].includes(is(l)));n&&n.deviceId!==ye&&await os(n.deviceId),Ce.setDevices(i.inputs.filter(l=>l.deviceId),ye),Ce.setChannelCount(H.getInputChannelCount(We()));const o=await Vi(t);if(Ol&&o!=null&&o!==-1){const l=H.toggleOutputMute(o);se.setOutputMuted(o,l)}Nt(),(r=(a=H.ctx)==null?void 0:a.addEventListener)==null||r.call(a,"statechange",Nt)}Il();export{ti as A,cn as W};
