(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const o of n)if(o.type==="childList")for(const a of o.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function t(n){const o={};return n.integrity&&(o.integrity=n.integrity),n.referrerPolicy&&(o.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?o.credentials="include":n.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(n){if(n.ep)return;n.ep=!0;const o=t(n);fetch(n.href,o)}})();let qs=1;class Gi{constructor(){this.ctx=null,this.mixBus=null,this.pitchAnalyser=null,this.bridgeNode=null,this.inputs=new Map,this.outputs=new Map}async init(){return this.ctx=new AudioContext({latencyHint:"interactive"}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode),this.ctx}createInput(){const e=qs++,t=this.ctx.createGain(),s=this.ctx.createAnalyser();return s.fftSize=2048,s.smoothingTimeConstant=.8,t.connect(s),t.connect(this.mixBus),this.inputs.set(e,{id:e,stream:null,source:null,gain:t,analyser:s,muted:!1,gainValue:1}),e}connectInputStream(e,t){const s=this.inputs.get(e);if(!s)return;s.source&&s.source.disconnect(),s.stream&&s.stream.getTracks().forEach(o=>o.stop());const n=this.ctx.createMediaStreamSource(t);s.source=n,s.stream=t,this._routeSource(s,s.gain)}_routeSource(e,t){if(!e.source)return;try{e.source.disconnect()}catch{}if(e.splitter)try{e.splitter.disconnect()}catch{}e.splitter=null;const s=e.channelMode||"mix";if(s==="left"||s==="right"){const n=this.ctx.createChannelSplitter(2);e.source.connect(n),n.connect(t,s==="left"?0:1),e.splitter=n}else e.source.connect(t)}setInputChannelMode(e,t){const s=this.inputs.get(e);s&&(s.channelMode=t,this._routeSource(s,s.gain))}getInputChannelCount(e){var s,n,o,a;const t=(o=(n=(s=this.inputs.get(e))==null?void 0:s.stream)==null?void 0:n.getAudioTracks)==null?void 0:o.call(n)[0];return((a=t==null?void 0:t.getSettings)==null?void 0:a.call(t).channelCount)||1}removeInput(e){var s,n,o;const t=this.inputs.get(e);t&&((s=t.source)==null||s.disconnect(),(n=t.splitter)==null||n.disconnect(),t.gain.disconnect(),(o=t.stream)==null||o.getTracks().forEach(a=>a.stop()),this.inputs.delete(e))}switchInputDevice(e,t){this.connectInputStream(e,t)}setInputGain(e,t){const s=this.inputs.get(e);s&&(s.gainValue=t,s.muted||s.gain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleInputMute(e){const t=this.inputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.gain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getInputLevel(e){const t=this.inputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}async addOutput(e){const t=qs++;if(this.outputs.size===0){this.mixBus.connect(this.ctx.destination),this.ctx.setSinkId&&e&&await this.ctx.setSinkId(e);const n=this.ctx.createAnalyser();n.fftSize=2048,n.smoothingTimeConstant=.8,this.mixBus.connect(n),this.outputs.set(t,{id:t,deviceId:e,primary:!0,ctx:this.ctx,gain:null,analyser:n,outputGain:this.ctx.createGain(),muted:!1,gainValue:1}),this.mixBus.disconnect(this.ctx.destination);const o=this.outputs.get(t).outputGain;this.mixBus.connect(o),o.connect(this.ctx.destination),o.connect(n),this.mixBus.disconnect(n)}else{if(this.outputs.size>=4)return-1;const n=new AudioContext({latencyHint:"interactive"});n.setSinkId&&e&&await n.setSinkId(e);const o=n.createMediaStreamSource(this.bridgeNode.stream),a=n.createGain(),r=n.createAnalyser();r.fftSize=2048,r.smoothingTimeConstant=.8,o.connect(a),a.connect(r),a.connect(n.destination),this.outputs.set(t,{id:t,deviceId:e,primary:!1,ctx:n,bridgeSource:o,gain:a,analyser:r,outputGain:a,muted:!1,gainValue:1})}return t}removeOutput(e){const t=this.outputs.get(e);t&&(t.primary?(t.outputGain.disconnect(),this.mixBus.disconnect(t.outputGain),this.mixBus.disconnect(t.analyser)):(t.bridgeSource.disconnect(),t.outputGain.disconnect(),t.ctx.close()),this.outputs.delete(e))}async switchOutputDevice(e,t){const s=this.outputs.get(e);s&&(s.deviceId=t,s.ctx.setSinkId&&await s.ctx.setSinkId(t))}setOutputGain(e,t){const s=this.outputs.get(e);s&&(s.gainValue=t,s.muted||s.outputGain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleOutputMute(e){const t=this.outputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.outputGain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getOutputLevel(e){const t=this.outputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}_getLevel(e){const t=new Float32Array(e.fftSize);e.getFloatTimeDomainData(t);let s=0,n=0;for(let c=0;c<t.length;c++){const d=Math.abs(t[c]);s+=t[c]*t[c],d>n&&(n=d)}const o=Math.sqrt(s/t.length),a=o>0?20*Math.log10(o):-100,r=n>0?20*Math.log10(n):-100;return{rms:o,peak:n,rmsDb:a,peakDb:r}}getPitchData(){const e=this.pitchAnalyser.fftSize,t=new Float32Array(e);return this.pitchAnalyser.getFloatTimeDomainData(t),{data:t,sampleRate:this.ctx.sampleRate}}getLatency(){const e=this.ctx.baseLatency||0,t=this.ctx.outputLatency||0;return(e+t)*1e3}getLatencyBreakdown(){const e=(this.ctx.baseLatency||0)*1e3,t=(this.ctx.outputLatency||0)*1e3;return{baseMs:e,outputMs:t}}getBridgeLatency(){var e;return 128/(((e=this.ctx)==null?void 0:e.sampleRate)||48e3)*1e3}async reinitWithBufferSize(e){if(this._reinitInProgress)return this.ctx;this._reinitInProgress=!0;try{return await this._doReinit(e)}finally{this._reinitInProgress=!1}}async _doReinit(e){var o,a,r,c,d;const t=e!=null?e/(((o=this.ctx)==null?void 0:o.sampleRate)||48e3):"interactive",s=[];for(const[l,h]of this.inputs)s.push({id:l,stream:h.stream,gainValue:h.gainValue,muted:h.muted}),h.source&&h.source.disconnect(),h.gain.disconnect(),h.analyser.disconnect();const n=[];for(const[l,h]of this.outputs)n.push({id:l,deviceId:h.deviceId,primary:h.primary,gainValue:h.gainValue,muted:h.muted}),!h.primary&&h.ctx?((a=h.bridgeSource)==null||a.disconnect(),(r=h.outputGain)==null||r.disconnect(),h.ctx.close()):h.primary&&((c=h.outputGain)==null||c.disconnect(),(d=this.mixBus)==null||d.disconnect(h.outputGain));this.outputs.clear(),this.mixBus&&this.mixBus.disconnect(),this.ctx&&await this.ctx.close(),this.ctx=new AudioContext({latencyHint:t}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode);for(const l of s){const h=this.inputs.get(l.id);if(!h)continue;const u=this.ctx.createGain(),p=this.ctx.createAnalyser();if(p.fftSize=2048,p.smoothingTimeConstant=.8,u.connect(p),u.connect(this.mixBus),h.gain=u,h.analyser=p,h.gainValue=l.gainValue,h.muted=l.muted,l.muted?u.gain.value=0:u.gain.value=l.gainValue,h.stream=l.stream,l.stream&&l.stream.active)try{const m=this.ctx.createMediaStreamSource(l.stream);h.source=m,h.splitter=null,this._routeSource(h,u)}catch(m){console.warn("Failed to reconnect stream after reinit:",m),h.source=null}else h.source=null}for(const l of n)if(l.primary){const h=this.ctx.createGain(),u=this.ctx.createAnalyser();if(u.fftSize=2048,u.smoothingTimeConstant=.8,this.mixBus.connect(h),h.connect(this.ctx.destination),h.connect(u),l.muted?h.gain.value=0:h.gain.value=l.gainValue,this.ctx.setSinkId&&l.deviceId)try{await this.ctx.setSinkId(l.deviceId)}catch{}this.outputs.set(l.id,{id:l.id,deviceId:l.deviceId,primary:!0,ctx:this.ctx,gain:null,analyser:u,outputGain:h,muted:l.muted,gainValue:l.gainValue})}else{const h=new AudioContext({latencyHint:"interactive"});if(h.setSinkId&&l.deviceId)try{await h.setSinkId(l.deviceId)}catch{}const u=h.createMediaStreamSource(this.bridgeNode.stream),p=h.createGain(),m=h.createAnalyser();m.fftSize=2048,m.smoothingTimeConstant=.8,u.connect(p),p.connect(m),p.connect(h.destination),l.muted?p.gain.value=0:p.gain.value=l.gainValue,this.outputs.set(l.id,{id:l.id,deviceId:l.deviceId,primary:!1,ctx:h,bridgeSource:u,gain:p,analyser:m,outputGain:p,muted:l.muted,gainValue:l.gainValue})}return this.ctx}destroy(){for(const[e]of this.inputs)this.removeInput(e);for(const[e,t]of this.outputs)t.primary||t.ctx.close();this.outputs.clear(),this.ctx&&this.ctx.close()}}class yi{constructor(){this.devices={inputs:[],outputs:[]},this.onDevicesChanged=null}async enumerate(){const e=await navigator.mediaDevices.enumerateDevices();return this.devices.inputs=e.filter(t=>t.kind==="audioinput"),this.devices.outputs=e.filter(t=>t.kind==="audiooutput"),this.devices}listenForChanges(){navigator.mediaDevices.addEventListener("devicechange",async()=>{var e;await this.enumerate(),(e=this.onDevicesChanged)==null||e.call(this,this.devices)})}async requestPermission(){(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(t=>t.stop())}async getInputStream(e){const t={echoCancellation:{ideal:!1},noiseSuppression:{ideal:!1},autoGainControl:{ideal:!1},channelCount:{ideal:2},latency:{ideal:0}};return e&&(t.deviceId={exact:e}),navigator.mediaDevices.getUserMedia({audio:t})}}const Ci=.15;class vi{constructor(){this._yinBuffer=null}detect(e,t){const s=Math.min(Math.floor(e.length/2),Math.ceil(t/50)),n=Math.min(e.length-s,Math.max(1024,s)),o=e.length-n-s,a=s;(!this._yinBuffer||this._yinBuffer.length!==a)&&(this._yinBuffer=new Float32Array(a));const r=this._yinBuffer;let c=0;for(let m=o;m<o+n+s;m++)c+=e[m]*e[m];if(c/(n+s)<1e-7)return null;r[0]=0;for(let m=1;m<a;m++){let f=0;for(let b=0;b<n;b++){const C=e[o+b]-e[o+b+m];f+=C*C}r[m]=f}r[0]=1;let d=0;for(let m=1;m<a;m++)d+=r[m],r[m]*=m/d;let l=-1;for(let m=2;m<a;m++)if(r[m]<Ci){for(;m+1<a&&r[m+1]<r[m];)m++;l=m;break}if(l===-1)return null;const h=l;let u;if(h>0&&h<a-1){const m=r[h-1],f=r[h],b=r[h+1],C=(b-m)/(2*(2*f-b-m));u=h+(isFinite(C)?C:0)}else u=h;const p=t/u;return p<50||p>5e3?null:p}}class On{constructor(e){this.ctx=e,this.bpm=120,this.beatsPerMeasure=4,this.volume=.5,this._playing=!1,this._currentBeat=0,this._nextNoteTime=0,this._timerId=null,this._scheduleAheadTime=.1,this._lookaheadMs=25,this._gainNode=this.ctx.createGain(),this._gainNode.gain.value=this.volume,this._gainNode.connect(this.ctx.destination),this.onBeat=null}get playing(){return this._playing}start(){this._playing||(this._playing=!0,this._currentBeat=0,this._nextNoteTime=this.ctx.currentTime,this._schedule(),this._timerId=setInterval(()=>this._schedule(),this._lookaheadMs))}stop(){this._playing&&(this._playing=!1,this._timerId!==null&&(clearInterval(this._timerId),this._timerId=null))}setVolume(e){this.volume=e,this._gainNode.gain.setTargetAtTime(e,this.ctx.currentTime,.01)}_schedule(){for(;this._nextNoteTime<this.ctx.currentTime+this._scheduleAheadTime;)this._scheduleBeat(this._currentBeat,this._nextNoteTime),this._advanceBeat()}_scheduleBeat(e,t){var c;const s=e===0,n=s?1e3:800,o=.06,a=this.ctx.createOscillator();a.type="sine",a.frequency.value=n;const r=this.ctx.createGain();r.gain.setValueAtTime(s?1:.7,t),r.gain.exponentialRampToValueAtTime(.001,t+o),a.connect(r),r.connect(this._gainNode),a.start(t),a.stop(t+o),(c=this.onBeat)==null||c.call(this,e,t)}_advanceBeat(){const e=60/this.bpm;this._nextNoteTime+=e,this._currentBeat=(this._currentBeat+1)%this.beatsPerMeasure}destroy(){this.stop(),this._gainNode.disconnect()}}class ae{constructor(e,t={}){this.onChange=null,this._value="",this._items=[],this._groups=[],this._isGrouped=!1,this._open=!1,this.el=document.createElement("div"),this.el.className="dropdown",t.title&&(this.el.title=t.title),this._trigger=document.createElement("button"),this._trigger.type="button",this._trigger.className="dropdown-trigger",this._trigger.setAttribute("aria-haspopup","listbox"),this._trigger.setAttribute("aria-expanded","false"),this._triggerText=document.createElement("span"),this._triggerText.className="dropdown-trigger-text",this._triggerText.textContent=t.placeholder||"Select...",this._trigger.appendChild(this._triggerText);const s=document.createElement("span");s.className="dropdown-arrow",this._trigger.appendChild(s),this.el.appendChild(this._trigger),this._listbox=document.createElement("div"),this._listbox.className="dropdown-listbox",this._listbox.setAttribute("role","listbox"),this.el.appendChild(this._listbox),this._trigger.addEventListener("click",n=>{n.stopPropagation(),this._toggle()}),this._trigger.addEventListener("keydown",n=>this._onKeydown(n)),this._listbox.addEventListener("keydown",n=>this._onKeydown(n)),this._outsideClickHandler=n=>{this.el.contains(n.target)||this.close()},e.appendChild(this.el)}get value(){return this._value}set value(e){this._value=e,this._updateDisplay(),this._updateSelection()}setItems(e){this._items=e,this._groups=[],this._isGrouped=!1,this._renderItems(),this._updateDisplay()}setGroupedItems(e){this._groups=e,this._items=[],this._isGrouped=!0,this._renderGrouped(),this._updateDisplay()}_hasOptions(){return this._isGrouped?this._groups.some(e=>e.items.length>0):this._items.length>0}_renderEmpty(){const e=document.createElement("div");e.className="dropdown-empty",e.textContent="No options available",this._listbox.appendChild(e)}_renderItems(){if(this._listbox.replaceChildren(),!this._items.length){this._renderEmpty();return}for(const e of this._items)this._listbox.appendChild(this._createOption(e))}_renderGrouped(){if(this._listbox.replaceChildren(),!this._groups.some(e=>e.items.length>0)){this._renderEmpty();return}for(const e of this._groups){const t=document.createElement("div");t.className="dropdown-group";const s=document.createElement("div");s.className="dropdown-group-label",s.textContent=e.label,t.appendChild(s);for(const n of e.items)t.appendChild(this._createOption(n));this._listbox.appendChild(t)}}_createOption(e){const t=document.createElement("div");t.className="dropdown-option",t.setAttribute("role","option"),t.dataset.value=e.value,e.value===this._value&&t.classList.add("selected");const s=document.createElement("span");s.className="dropdown-check",s.textContent="✓",t.appendChild(s);const n=document.createElement("span");return n.className="dropdown-option-text",n.textContent=e.label,t.appendChild(n),t.addEventListener("click",o=>{o.stopPropagation(),this._select(e.value),this.close()}),t}_select(e){var t;e!==this._value&&(this._value=e,this._updateDisplay(),this._updateSelection(),(t=this.onChange)==null||t.call(this,e))}_updateDisplay(){const t=(this._isGrouped?this._groups.flatMap(s=>s.items):this._items).find(s=>s.value===this._value);this._triggerText.textContent=t?t.label:this._value||"Select..."}_updateSelection(){const e=this._listbox.querySelectorAll(".dropdown-option");for(const t of e)t.classList.toggle("selected",t.dataset.value===this._value)}_toggle(){this._open?this.close():this.open()}open(){if(this._open)return;this._open=!0,this.el.classList.add("open"),this._trigger.setAttribute("aria-expanded","true"),this._positionListbox(),document.addEventListener("click",this._outsideClickHandler,!0);const e=this._listbox.querySelector(".dropdown-option.selected");e&&e.scrollIntoView({block:"nearest"})}close(){this._open&&(this._open=!1,this.el.classList.remove("open"),this._trigger.setAttribute("aria-expanded","false"),document.removeEventListener("click",this._outsideClickHandler,!0))}_positionListbox(){this._listbox.classList.remove("dropdown-listbox--above");const e=this._trigger.getBoundingClientRect();window.innerHeight-e.bottom<200&&this._listbox.classList.add("dropdown-listbox--above")}_onKeydown(e){switch(e.key){case"Escape":this.close(),this._trigger.focus(),e.preventDefault();break;case"Enter":case" ":this._open||(this.open(),e.preventDefault());break;case"ArrowDown":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(1);break;case"ArrowUp":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(-1);break}}_moveFocus(e){const t=[...this._listbox.querySelectorAll(".dropdown-option")];if(!t.length)return;const s=this._listbox.querySelector(".dropdown-option.focused");let n=s?t.indexOf(s)+e:e>0?0:t.length-1;n=Math.max(0,Math.min(t.length-1,n)),s&&s.classList.remove("focused"),t[n].classList.add("focused"),t[n].scrollIntoView({block:"nearest"});const o=t[n].dataset.value;this._select(o)}destroy(){this.close(),this.el.remove()}}class Fi{constructor(e,t,s){this.kind=s,this.onChange=null,this.el=document.createElement("div"),this.el.className="strip-device",this.dropdown=new ae(this.el,{title:`Select ${s} device`,placeholder:s==="input"?"Mic...":"Speaker..."}),this.dropdown.onChange=n=>{var o;(o=this.onChange)==null||o.call(this,n)},e.appendChild(this.el)}update(e){const t=this.kind==="input"?e.inputs:e.outputs,s=this.dropdown.value,n=t.map(o=>({value:o.deviceId,label:wi(o.label,this.kind,o.deviceId)}));this.dropdown.setItems(n),n.some(o=>o.value===s)&&(this.dropdown.value=s)}get value(){return this.dropdown.value}set value(e){this.dropdown.value=e}}function wi(i,e,t){if(!i)return`${e==="input"?"Mic":"Speaker"} ${t.slice(0,6)}`;let s=i;s=s.replace(/^Default\s*[-\u2013]\s*/i,""),s=s.replace(/^Communications\s*[-\u2013]\s*/i,"");const n=s.match(/^(.{6,}?)\s*\([^)]{15,}\)$/);return n&&(s=n[1].trim()),s||i}class _i{constructor(e){this.container=e,this.onAddInput=null,this.onRemoveInput=null,this.onAddOutput=null,this.onRemoveOutput=null,this.onInputDeviceChange=null,this.onOutputDeviceChange=null,this.onInputGainChange=null,this.onOutputGainChange=null,this.onInputMuteToggle=null,this.onOutputMuteToggle=null,this.onBufferSizeChange=null,this.inputStrips=new Map,this.outputStrips=new Map,this.devices={inputs:[],outputs:[]},this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="mixer-panel";const t=document.createElement("div");t.className="mixer-section";const s=document.createElement("div");s.className="section-header";const n=document.createElement("span");n.className="section-title section-title--input",n.textContent="Inputs",s.appendChild(n),this.addInputBtn=document.createElement("button"),this.addInputBtn.className="add-strip-btn",this.addInputBtn.textContent="+ Add Input",this.addInputBtn.addEventListener("click",()=>{var m;return(m=this.onAddInput)==null?void 0:m.call(this)}),s.appendChild(this.addInputBtn),this.inputStripContainer=document.createElement("div"),this.inputStripContainer.className="strip-group",t.appendChild(s),t.appendChild(this.inputStripContainer);const o=document.createElement("div");o.className="routing-visual";const a=document.createElement("div");a.className="routing-line",o.appendChild(a);const r=document.createElement("div");r.className="routing-info";const c=document.createElement("span");c.className="routing-arrow",c.textContent="→",r.appendChild(c),this._latencyWrap=document.createElement("div"),this._latencyWrap.className="latency-wrap",this.latencyEl=document.createElement("span"),this.latencyEl.className="routing-latency",this._latencyWrap.appendChild(this.latencyEl),this._latencyTooltip=document.createElement("div"),this._latencyTooltip.className="latency-tooltip",this._latencyWrap.appendChild(this._latencyTooltip),r.appendChild(this._latencyWrap);const d=document.createElement("span");d.className="routing-arrow",d.textContent="→",r.appendChild(d),o.appendChild(r);const l=document.createElement("div");l.className="routing-line",o.appendChild(l);const h=document.createElement("div");h.className="mixer-section";const u=document.createElement("div");u.className="section-header";const p=document.createElement("span");p.className="section-title section-title--output",p.textContent="Outputs",u.appendChild(p),this.addOutputBtn=document.createElement("button"),this.addOutputBtn.className="add-strip-btn",this.addOutputBtn.textContent="+ Add Output",this.addOutputBtn.addEventListener("click",()=>{var m;return(m=this.onAddOutput)==null?void 0:m.call(this)}),u.appendChild(this.addOutputBtn),this.outputStripContainer=document.createElement("div"),this.outputStripContainer.className="strip-group",h.appendChild(u),h.appendChild(this.outputStripContainer),e.appendChild(t),e.appendChild(o),e.appendChild(h),this.container.appendChild(e),this.container.appendChild(this._buildBufferSizeRow())}_buildBufferSizeRow(){const e=document.createElement("div");e.className="buffer-size-row";const t=document.createElement("span");t.className="buffer-size-label",t.textContent="Buffer Size",e.appendChild(t);const s=document.createElement("div");return s.className="buffer-size-dropdown-wrap",this._bufferDropdown=new ae(s,{placeholder:"Auto"}),this._bufferDropdown.setItems([{value:"",label:"Auto (default)"},{value:"64",label:"64 samples"},{value:"128",label:"128 samples"},{value:"256",label:"256 samples"},{value:"512",label:"512 samples"},{value:"1024",label:"1024 samples"}]),this._bufferDropdown.value="",this._bufferDropdown.onChange=n=>{var a;const o=n?parseInt(n,10):null;this._updateBufferEstimate(o),(a=this.onBufferSizeChange)==null||a.call(this,o)},e.appendChild(s),this._bufferEstimate=document.createElement("span"),this._bufferEstimate.className="buffer-size-estimate",e.appendChild(this._bufferEstimate),e}_updateBufferEstimate(e){if(!e){this._bufferEstimate.textContent="";return}const t=e/48e3*1e3;this._bufferEstimate.textContent=`~${t.toFixed(1)} ms at 48kHz`}addInputStrip(e,t){const s=this._createStrip("IN","input",e);return s.deviceSelector.onChange=n=>{var o;return(o=this.onInputDeviceChange)==null?void 0:o.call(this,e,n)},s.slider.addEventListener("input",()=>{var o;const n=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(n*100)}%`,(o=this.onInputGainChange)==null||o.call(this,e,n)}),s.muteBtn.addEventListener("click",()=>{var n;return(n=this.onInputMuteToggle)==null?void 0:n.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var n;return(n=this.onRemoveInput)==null?void 0:n.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.inputStripContainer.appendChild(s.el),this.inputStrips.set(e,s),this._updateRemoveButtons(),s}removeInputStrip(e){const t=this.inputStrips.get(e);t&&(t.el.remove(),this.inputStrips.delete(e),this._updateRemoveButtons())}addOutputStrip(e,t){const s=this._createStrip("OUT","output",e);return s.deviceSelector.onChange=n=>{var o;return(o=this.onOutputDeviceChange)==null?void 0:o.call(this,e,n)},s.slider.addEventListener("input",()=>{var o;const n=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(n*100)}%`,(o=this.onOutputGainChange)==null||o.call(this,e,n)}),s.muteBtn.addEventListener("click",()=>{var n;return(n=this.onOutputMuteToggle)==null?void 0:n.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var n;return(n=this.onRemoveOutput)==null?void 0:n.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.outputStripContainer.appendChild(s.el),this.outputStrips.set(e,s),this._updateRemoveButtons(),s}removeOutputStrip(e){const t=this.outputStrips.get(e);t&&(t.el.remove(),this.outputStrips.delete(e),this._updateRemoveButtons())}_createStrip(e,t,s){const n=document.createElement("div");n.className="mixer-strip",n.dataset.channelId=s,n.dataset.kind=t;const o=document.createElement("div");o.className="strip-label",o.textContent=e,n.appendChild(o);const a=new Fi(n,e,t),r=document.createElement("canvas");r.className="meter-canvas",r.width=12,r.height=40,n.appendChild(r);const c=document.createElement("input");c.type="range",c.className="gain-slider",c.min="0",c.max="2",c.step="0.01",c.value="1",n.appendChild(c);const d=document.createElement("div");d.className="gain-value",d.textContent="100%",n.appendChild(d);const l=document.createElement("button");l.className="mute-btn",l.textContent="M",n.appendChild(l);const h=document.createElement("button");return h.className="remove-btn",h.textContent="×",h.title="Remove",n.appendChild(h),{el:n,deviceSelector:a,meterCanvas:r,slider:c,gainLabel:d,muteBtn:l,removeBtn:h}}_updateRemoveButtons(){const e=this.inputStrips.size<=1;for(const s of this.inputStrips.values())s.removeBtn.style.display=e?"none":"";const t=this.outputStrips.size<=1;for(const s of this.outputStrips.values())s.removeBtn.style.display=t?"none":""}setInputMuted(e,t){const s=this.inputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}setInputDevice(e,t){const s=this.inputStrips.get(e);s&&t&&(s.deviceSelector.value=t)}setOutputMuted(e,t){const s=this.outputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}updateDevices(e){this.devices=e;for(const t of this.inputStrips.values())t.deviceSelector.update(e);for(const t of this.outputStrips.values())t.deviceSelector.update(e)}updateLatency(e,t,s){let n=`${e.toFixed(1)} ms`;const o=t!==void 0&&this.outputStrips.size>1;if(o&&(n+=` (+${t.toFixed(1)} ms bridge)`),this.latencyEl.textContent=n,s){let a=`Base latency: ${s.baseMs.toFixed(1)} ms
`;a+=`Output latency: ${s.outputMs.toFixed(1)} ms
`,o&&(a+=`Bridge latency: ${t.toFixed(1)} ms
`);const r=s.baseMs+s.outputMs+(o?t:0);a+=`Total: ${r.toFixed(1)} ms`,this._latencyTooltip.textContent=a}}}const rt=-60,Ws=0,Vs=1500,xi=20;class In{constructor(e){this.canvas=e,this.canvasCtx=e.getContext("2d"),this.peakHoldDb=rt,this.peakHoldTime=0,this.lastPeakDb=rt}draw(e,t){const s=performance.now(),n=this.canvasCtx,o=this.canvas.width,a=this.canvas.height;if(t>=this.peakHoldDb)this.peakHoldDb=t,this.peakHoldTime=s;else if(s-this.peakHoldTime>Vs){const p=(s-this.peakHoldTime-Vs)/1e3;this.peakHoldDb=Math.max(t,this.peakHoldDb-xi*p)}n.fillStyle="#0f0f1a",n.fillRect(0,0,o,a);const c=this._dbToNorm(e)*a,d=a-c,l=n.createLinearGradient(0,a,0,0);l.addColorStop(0,"#00e676"),l.addColorStop(.6,"#00e676"),l.addColorStop(.8,"#ffea00"),l.addColorStop(.95,"#ff1744"),l.addColorStop(1,"#ff1744"),n.fillStyle=l,n.fillRect(2,d,o-4,c);const h=this._dbToNorm(this.peakHoldDb),u=a-h*a;n.fillStyle="#ffffff",n.fillRect(1,u-1,o-2,2),n.fillStyle="rgba(255,255,255,0.15)";for(const p of[-6,-12,-24,-48]){const m=this._dbToNorm(p),f=a-m*a;n.fillRect(0,f,o,1)}}_dbToNorm(e){return(Math.max(rt,Math.min(Ws,e))-rt)/(Ws-rt)}}const Mi=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],xs=440,Ms=69;function jt(i){return Math.round(12*Math.log2(i/xs)+Ms)}function Fe(i){return xs*Math.pow(2,(i-Ms)/12)}function Lt(i){const e=Mi[i%12],t=Math.floor(i/12)-1;return{name:e,octave:t}}function Pn(i){const e=12*Math.log2(i/xs)+Ms,t=Math.round(e);return(e-t)*100}function ls(i){if(!i||i<20||i>1e4)return null;const e=jt(i),{name:t,octave:s}=Lt(e),n=Pn(i),o=Fe(e);return{name:t,octave:s,midi:e,cents:n,frequency:i,expectedFreq:o}}class Si{constructor(e){this.container=e,this._build(),this._lastNote=null}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="pitch-display";const t=document.createElement("div");t.className="pitch-left",this.noteEl=document.createElement("div"),this.noteEl.className="pitch-note inactive",this.noteEl.innerHTML="&mdash;",t.appendChild(this.noteEl),this.freqEl=document.createElement("div"),this.freqEl.className="pitch-frequency",this.freqEl.textContent="--- Hz",t.appendChild(this.freqEl),e.appendChild(t);const s=document.createElement("div");s.className="cents-gauge";const n=document.createElement("div");n.className="cents-bar-bg";const o=document.createElement("div");o.className="cents-center-line",n.appendChild(o),this.indicator=document.createElement("div"),this.indicator.className="cents-indicator",n.appendChild(this.indicator),s.appendChild(n);const a=document.createElement("div");a.className="cents-labels",a.innerHTML="<span>-50</span><span>0</span><span>+50</span>",s.appendChild(a),this.centsValueEl=document.createElement("div"),this.centsValueEl.className="cents-value",this.centsValueEl.textContent="",s.appendChild(this.centsValueEl),e.appendChild(s),this.container.appendChild(e)}update(e){if(!e){this.noteEl.classList.add("inactive");return}const t=ls(e);if(!t){this.noteEl.classList.add("inactive");return}this.noteEl.classList.remove("inactive"),this.noteEl.innerHTML=`${t.name}<span class="octave">${t.octave}</span>`,this.freqEl.textContent=`${t.frequency.toFixed(1)} Hz`;const s=t.cents,o=50+Math.max(-50,Math.min(50,s))/50*50;this.indicator.style.left=`${o}%`;const a=Math.abs(s);let r;a<5?r="var(--green)":a<15?r="var(--yellow)":r="var(--red)",this.indicator.style.background=r;const c=s>=0?"+":"";this.centsValueEl.textContent=`${c}${s.toFixed(1)} cents`,this.centsValueEl.style.color=r}}const ze=440,P=i=>ze*Math.pow(2,i/12),_e={"violin-standard":{label:"Violin (GDAE)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:ze},{name:"E",note:"E",octave:5,frequency:P(7)}]},"violin-drop-g":{label:"Violin Drop G (GDGD)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"G",note:"G",octave:4,frequency:P(-2)},{name:"D",note:"D",octave:5,frequency:P(5)}]},"violin-cross":{label:"Violin Cross (AEAE)",family:"Violin",strings:[{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"E",note:"E",octave:4,frequency:P(-5)},{name:"A",note:"A",octave:4,frequency:ze},{name:"E",note:"E",octave:5,frequency:P(7)}]},"5string-violin":{label:"5-String Violin (CGDAE)",family:"Violin",strings:[{name:"C",note:"C",octave:3,frequency:P(-21)},{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:ze},{name:"E",note:"E",octave:5,frequency:P(7)}]},"viola-standard":{label:"Viola (CGDA)",family:"Viola",strings:[{name:"C",note:"C",octave:3,frequency:P(-21)},{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:ze}]},"cello-standard":{label:"Cello (CGDA)",family:"Cello",strings:[{name:"C",note:"C",octave:2,frequency:P(-33)},{name:"G",note:"G",octave:2,frequency:P(-26)},{name:"D",note:"D",octave:3,frequency:P(-19)},{name:"A",note:"A",octave:3,frequency:P(-12)}]},"bass-standard":{label:"Double Bass (EADG)",family:"Double Bass",strings:[{name:"E",note:"E",octave:1,frequency:P(-41)},{name:"A",note:"A",octave:1,frequency:P(-36)},{name:"D",note:"D",octave:2,frequency:P(-31)},{name:"G",note:"G",octave:2,frequency:P(-26)}]},"bass-5string":{label:"5-String Bass (BEADG)",family:"Double Bass",strings:[{name:"B",note:"B",octave:0,frequency:P(-46)},{name:"E",note:"E",octave:1,frequency:P(-41)},{name:"A",note:"A",octave:1,frequency:P(-36)},{name:"D",note:"D",octave:2,frequency:P(-31)},{name:"G",note:"G",octave:2,frequency:P(-26)}]},"fiddle-open-g":{label:"Fiddle Open G (GDGB)",family:"Fiddle",strings:[{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"G",note:"G",octave:4,frequency:P(-2)},{name:"B",note:"B",octave:4,frequency:P(2)}]},"fiddle-open-d":{label:"Fiddle Open D (DADF#)",family:"Fiddle",strings:[{name:"D",note:"D",octave:3,frequency:P(-19)},{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"F#",note:"F#",octave:4,frequency:P(-3)}]},"fiddle-calico":{label:"Fiddle Calico (AEAC#)",family:"Fiddle",strings:[{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"E",note:"E",octave:4,frequency:P(-5)},{name:"A",note:"A",octave:4,frequency:ze},{name:"C#",note:"C#",octave:5,frequency:P(4)}]},hardingfele:{label:"Hardingfele (ADAE)",family:"Hardanger",strings:[{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:ze},{name:"E",note:"E",octave:5,frequency:P(7)}]},erhu:{label:"Erhu (DA)",family:"Erhu",strings:[{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:ze}]}},mt="violin-standard";class ki{constructor(e){this.container=e,this.currentTuning=mt,this.currentFrequency=null,this.onTuningChange=null,this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="tuning-panel";const t=document.createElement("div");t.className="tuning-header";const s=document.createElement("span");s.className="tuning-label",s.textContent="Tuning",t.appendChild(s);const n=document.createElement("div");n.className="tuning-select-wrap",this.presetDropdown=new ae(n,{placeholder:"Select tuning..."});const o={};for(const[r,c]of Object.entries(_e))o[c.family]||(o[c.family]=[]),o[c.family].push({key:r,preset:c});const a=[];for(const[r,c]of Object.entries(o))a.push({label:r,items:c.map(({key:d,preset:l})=>({value:d,label:l.label}))});this.presetDropdown.setGroupedItems(a),this.presetDropdown.value=mt,this.presetDropdown.onChange=r=>{this.currentTuning=r,this._renderStrings(),this.onTuningChange&&this.onTuningChange(this.currentTuning)},t.appendChild(n),e.appendChild(t),this.stringsContainer=document.createElement("div"),this.stringsContainer.className="tuning-strings",e.appendChild(this.stringsContainer),this.container.appendChild(e),this._renderStrings()}_renderStrings(){const e=_e[this.currentTuning];if(e){this.stringsContainer.innerHTML="",this.stringEls=[];for(const t of e.strings){const s=document.createElement("div");s.className="tuning-string";const n=document.createElement("div");n.className="tuning-string-note",n.textContent=t.name,s.appendChild(n);const o=document.createElement("div");o.className="tuning-string-octave",o.textContent=t.octave,s.appendChild(o);const a=document.createElement("div");a.className="tuning-string-freq",a.textContent=`${t.frequency.toFixed(1)} Hz`,s.appendChild(a);const r=document.createElement("div");r.className="tuning-string-indicator",s.appendChild(r),this.stringsContainer.appendChild(s),this.stringEls.push({el:s,indicator:r,frequency:t.frequency,note:t.name})}}}update(e){if(this.currentFrequency=e,!_e[this.currentTuning]||!this.stringEls)return;for(const a of this.stringEls)a.el.classList.remove("active","in-tune","close","off"),a.indicator.textContent="";if(!e)return;let s=null,n=1/0;for(const a of this.stringEls){const r=1200*Math.log2(e/a.frequency);Math.abs(r)<Math.abs(n)&&(n=r,s=a)}if(!s||Math.abs(n)>100)return;s.el.classList.add("active");const o=Math.abs(n);o<5?(s.el.classList.add("in-tune"),s.indicator.textContent="✓"):o<15?(s.el.classList.add("close"),s.indicator.textContent=n>0?"↑":"↓"):(s.el.classList.add("off"),s.indicator.textContent=n>0?"↑↑":"↓↓")}}const Li=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Us=13;function Rn(i){const e=12*Math.log2(i/440);return(Math.round(e)%12+12+9)%12}function Ti(i){return Li[Rn(i)]}class $i{constructor(e){this.container=e,this.currentTuning=mt,this.rows=[],this._scaleData=null,this._build(),this.setTuning(mt)}_build(){this.el=document.createElement("div"),this.el.className="fingerboard",this.container.appendChild(this.el)}setTuning(e){this.currentTuning=e;const t=_e[e];if(t){this.el.innerHTML="",this.rows=[];for(const s of t.strings){const n=document.createElement("div");n.className="fb-string-row";const o=document.createElement("span");o.className="fb-string-label",o.textContent=s.name,n.appendChild(o);const a=[];for(let r=0;r<Us;r++){const c=document.createElement("span");c.className="fb-position",r===0&&c.classList.add("open");const d=s.frequency*Math.pow(2,r/12),l=Ti(d),h=Rn(d);c.title=r===0?`${s.name} (open)`:l,c.setAttribute("data-note",r===0?s.name:l),c.dataset.pitchClass=h,n.appendChild(c),a.push(c)}this.el.appendChild(n),this.rows.push({el:n,positions:a,frequency:s.frequency})}this._applyScaleHighlights()}}setScale(e){this._scaleData=e,this._applyScaleHighlights()}_applyScaleHighlights(){for(const e of this.rows)for(const t of e.positions){if(t.classList.remove("scale-tone","scale-root"),!this._scaleData)continue;const s=parseInt(t.dataset.pitchClass,10);this._scaleData.pitchClasses.has(s)&&(t.classList.add("scale-tone"),s===this._scaleData.root&&t.classList.add("scale-root"))}}update(e){for(const o of this.rows){o.el.classList.remove("bowed");for(const a of o.positions)a.classList.remove("active")}if(!e)return;let t=null,s=-1,n=1/0;for(const o of this.rows){const a=12*Math.log2(e/o.frequency);if(a<-.5||a>12.5)continue;const r=Math.round(a);if(r<0||r>=Us)continue;const c=Math.abs(a-r);c<n&&(n=c,t=o,s=r)}t&&s>=0&&(t.el.classList.add("bowed"),t.positions[s].classList.add("active"))}setTrainerTarget(e,t){for(const s of this.rows)for(const n of s.positions)n.classList.remove("trainer-target");if(e>=0&&e<this.rows.length){const s=this.rows[e].positions[t];s&&s.classList.add("trainer-target")}}markTrainerHit(e,t){if(e<0||e>=this.rows.length)return;const s=this.rows[e].positions[t];s&&(s.classList.remove("trainer-target"),s.classList.add("trainer-hit"),setTimeout(()=>{s.classList.remove("trainer-hit"),s.classList.add("trainer-done")},300))}clearTrainerState(){for(const e of this.rows)for(const t of e.positions)t.classList.remove("trainer-target","trainer-hit","trainer-done")}}const Ni=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],zi=["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"],ds={major:{label:"Major (Ionian)",intervals:[0,2,4,5,7,9,11],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"natural-minor":{label:"Natural Minor (Aeolian)",intervals:[0,2,3,5,7,8,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"major-pentatonic":{label:"Major Pentatonic",intervals:[0,2,4,7,9],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"minor-pentatonic":{label:"Minor Pentatonic",intervals:[0,3,5,7,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"harmonic-minor":{label:"Harmonic Minor",intervals:[0,2,3,5,7,8,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"melodic-minor":{label:"Melodic Minor",intervals:[0,2,3,5,7,9,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass"]},dorian:{label:"Dorian",intervals:[0,2,3,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},mixolydian:{label:"Mixolydian",intervals:[0,2,4,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Fiddle"]},blues:{label:"Blues",intervals:[0,3,5,6,7,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},phrygian:{label:"Phrygian",intervals:[0,1,3,5,7,8,10],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},lydian:{label:"Lydian",intervals:[0,2,4,6,7,9,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass"]},locrian:{label:"Locrian",intervals:[0,1,3,5,6,8,10],difficulty:4,instruments:["Violin","Viola","Cello","Double Bass"]},"whole-tone":{label:"Whole Tone",intervals:[0,2,4,6,8,10],difficulty:3,instruments:["Violin","Viola","Cello"]},"diminished-hw":{label:"Diminished (H-W)",intervals:[0,1,3,4,6,7,9,10],difficulty:4,instruments:["Violin","Viola","Cello"]},"diminished-wh":{label:"Diminished (W-H)",intervals:[0,2,3,5,6,8,9,11],difficulty:4,instruments:["Violin","Viola","Cello"]},chromatic:{label:"Chromatic",intervals:[0,1,2,3,4,5,6,7,8,9,10,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]}},Oi=Ni.map((i,e)=>({value:String(e),label:i}));function Kn(i,e){const t=ds[e];return t?{pitchClasses:new Set(t.intervals.map(n=>(i+n)%12)),root:i}:null}const Ii=["","Beginner","Easy","Intermediate","Advanced","Expert"];function Pi(i){return Ii[i]||""}const Ri=["","●","●●","●●●","●●●●","●●●●●"];class Ki{constructor(e){this.container=e,this.onScaleChange=null,this._rootPitchClass=0,this._scaleKey="",this._instrumentFilter="",this._build()}get scaleKey(){return this._scaleKey}get rootPitchClass(){return this._rootPitchClass}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="scale-panel";const t=document.createElement("div");t.className="scale-header";const s=document.createElement("span");s.className="scale-label",s.textContent="Scale",t.appendChild(s);const n=document.createElement("div");n.className="scale-root-wrap",this._rootDropdown=new ae(n,{placeholder:"Root"}),this._rootDropdown.setItems(Oi),this._rootDropdown.value="0",this._rootDropdown.onChange=c=>{this._rootPitchClass=parseInt(c,10),this._emitChange()},t.appendChild(n);const o=document.createElement("div");o.className="scale-inst-wrap",this._instDropdown=new ae(o,{placeholder:"All instruments"}),this._instDropdown.setItems([{value:"",label:"All instruments"},...zi.map(c=>({value:c,label:c}))]),this._instDropdown.value="",this._instDropdown.onChange=c=>{this._instrumentFilter=c,this._rebuildScaleDropdown()},t.appendChild(o),e.appendChild(t);const a=document.createElement("div");a.className="scale-row";const r=document.createElement("div");r.className="scale-type-wrap",this._scaleDropdown=new ae(r,{placeholder:"Off"}),a.appendChild(r),this._diffBadge=document.createElement("span"),this._diffBadge.className="scale-difficulty",a.appendChild(this._diffBadge),this._scaleDropdown.onChange=c=>{this._scaleKey=c,this._updateDiffBadge(),this._emitChange()},e.appendChild(a),this.container.appendChild(e),this._rebuildScaleDropdown()}_rebuildScaleDropdown(){const e=this._scaleKey,t=[{value:"",label:"Off"}];for(const[s,n]of Object.entries(ds)){if(this._instrumentFilter&&!n.instruments.includes(this._instrumentFilter))continue;const o=Ri[n.difficulty]||"";t.push({value:s,label:`${n.label}  ${o}`})}this._scaleDropdown.setItems(t),t.some(s=>s.value===e)?(this._scaleDropdown.value=e,this._scaleKey=e):(this._scaleDropdown.value="",this._scaleKey=""),this._updateDiffBadge(),this._emitChange()}_updateDiffBadge(){const e=ds[this._scaleKey];if(!e){this._diffBadge.textContent="",this._diffBadge.className="scale-difficulty";return}const t=Pi(e.difficulty);this._diffBadge.textContent=t,this._diffBadge.className="scale-difficulty",this._diffBadge.classList.add(`diff-${e.difficulty}`)}_emitChange(){var t,s;if(!this._scaleKey){(t=this.onScaleChange)==null||t.call(this,null);return}const e=Kn(this._rootPitchClass,this._scaleKey);(s=this.onScaleChange)==null||s.call(this,e)}}class ji{constructor(e){this.container=e,this.onStart=null,this.onTargetChange=null,this.onHit=null,this.onComplete=null,this.onStop=null,this._octaves=1,this._direction="asc",this._tolerance=20,this._state="idle",this._sequence=[],this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=0,this._build()}get active(){return this._state==="playing"}get octaves(){return this._octaves}get direction(){return this._direction}get tolerance(){return this._tolerance}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="trainer-panel";const t=document.createElement("div");t.className="trainer-header";const s=document.createElement("span");s.className="trainer-label",s.textContent="Scale Trainer",t.appendChild(s),e.appendChild(t);const n=document.createElement("div");n.className="trainer-config";const o=document.createElement("div");o.className="trainer-config-item";const a=document.createElement("span");a.className="trainer-config-label",a.textContent="Octaves",o.appendChild(a);const r=document.createElement("div");r.className="trainer-config-wrap trainer-config-wrap--small",this._octavesDropdown=new ae(r,{placeholder:"1"}),this._octavesDropdown.setItems([{value:"1",label:"1"},{value:"2",label:"2"},{value:"3",label:"3"}]),this._octavesDropdown.value="1",this._octavesDropdown.onChange=b=>{this._octaves=parseInt(b,10)},o.appendChild(r),n.appendChild(o);const c=document.createElement("div");c.className="trainer-config-item";const d=document.createElement("span");d.className="trainer-config-label",d.textContent="Direction",c.appendChild(d);const l=document.createElement("div");l.className="trainer-config-wrap",this._directionDropdown=new ae(l,{placeholder:"Ascending"}),this._directionDropdown.setItems([{value:"asc",label:"Ascending"},{value:"desc",label:"Descending"},{value:"both",label:"Both"}]),this._directionDropdown.value="asc",this._directionDropdown.onChange=b=>{this._direction=b},c.appendChild(l),n.appendChild(c);const h=document.createElement("div");h.className="trainer-config-item";const u=document.createElement("span");u.className="trainer-config-label",u.textContent="Tolerance",h.appendChild(u);const p=document.createElement("div");p.className="trainer-config-wrap",this._toleranceDropdown=new ae(p,{placeholder:"20 cents"}),this._toleranceDropdown.setItems([{value:"10",label:"10 cents"},{value:"20",label:"20 cents"},{value:"30",label:"30 cents"},{value:"50",label:"50 cents"}]),this._toleranceDropdown.value="20",this._toleranceDropdown.onChange=b=>{this._tolerance=parseInt(b,10)},h.appendChild(p),n.appendChild(h),e.appendChild(n);const m=document.createElement("div");m.className="trainer-btn-row",this._startBtn=document.createElement("button"),this._startBtn.className="trainer-start-btn",this._startBtn.textContent="Start Practice",this._startBtn.addEventListener("click",()=>this._handleStart()),m.appendChild(this._startBtn),this._stopBtn=document.createElement("button"),this._stopBtn.className="trainer-stop-btn trainer-hidden",this._stopBtn.textContent="Stop",this._stopBtn.addEventListener("click",()=>this._handleStop()),m.appendChild(this._stopBtn),e.appendChild(m),this._progressRow=document.createElement("div"),this._progressRow.className="trainer-progress trainer-hidden";const f=document.createElement("div");f.className="trainer-progress-bar",this._progressFill=document.createElement("div"),this._progressFill.className="trainer-progress-fill",f.appendChild(this._progressFill),this._progressRow.appendChild(f),this._progressText=document.createElement("span"),this._progressText.className="trainer-progress-text",this._progressRow.appendChild(this._progressText),e.appendChild(this._progressRow),this._targetDisplay=document.createElement("div"),this._targetDisplay.className="trainer-target-display trainer-hidden",this._targetNote=document.createElement("div"),this._targetNote.className="trainer-target-note",this._targetDisplay.appendChild(this._targetNote),this._targetInstruction=document.createElement("div"),this._targetInstruction.className="trainer-target-instruction",this._targetInstruction.textContent="Play this note",this._targetDisplay.appendChild(this._targetInstruction),e.appendChild(this._targetDisplay),this._statsRow=document.createElement("div"),this._statsRow.className="trainer-stats trainer-hidden",this._hitsStat=this._createStat("0","Hits","hits"),this._missesStat=this._createStat("0","Misses","misses"),this._accuracyStat=this._createStat("-","Accuracy",""),this._centsStat=this._createStat("-","Avg Cents",""),this._statsRow.appendChild(this._hitsStat.el),this._statsRow.appendChild(this._missesStat.el),this._statsRow.appendChild(this._accuracyStat.el),this._statsRow.appendChild(this._centsStat.el),e.appendChild(this._statsRow),this._summaryEl=document.createElement("div"),this._summaryEl.className="trainer-summary trainer-hidden",e.appendChild(this._summaryEl),this.container.appendChild(e)}_createStat(e,t,s){const n=document.createElement("div");n.className="trainer-stat";const o=document.createElement("div");o.className="trainer-stat-value"+(s?` ${s}`:""),o.textContent=e,n.appendChild(o);const a=document.createElement("div");return a.className="trainer-stat-label",a.textContent=t,n.appendChild(a),{el:n,valEl:o}}_handleStart(){var e;this._state==="complete"&&this._summaryEl.classList.add("trainer-hidden"),(e=this.onStart)==null||e.call(this)}_handleStop(){var e;this._state="idle",this._updateUI(),(e=this.onStop)==null||e.call(this)}beginSession(e){!e||e.length===0||(this._sequence=e,this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=performance.now(),this._state="playing",this._updateUI(),this._emitTarget())}update(e){var o;if(this._state!=="playing")return;const t=this._sequence[this._currentIndex];if(!t)return;if(!e||e<20){this._consecutiveHits=0;return}const s=jt(e),n=Pn(e);s===t.midi&&Math.abs(n)<=this._tolerance?(this._consecutiveHits++,this._consecutiveHits>=3&&(this._hits++,this._centsSum+=Math.abs(n),this._centsCount++,(o=this.onHit)==null||o.call(this,t),this._advance())):(this._consecutiveHits=0,s!==t.midi&&e>20&&(s===this._lastWrongMidi?(this._wrongNoteFrames++,this._wrongNoteFrames>=5&&(this._misses++,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._updateStats())):(this._lastWrongMidi=s,this._wrongNoteFrames=1)))}_advance(){var e,t;this._currentIndex++,this._consecutiveHits=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._currentIndex>=this._sequence.length?(this._state="complete",this._updateUI(),this._showSummary(),(e=this.onComplete)==null||e.call(this,{hits:this._hits,misses:this._misses,accuracy:this._getAccuracy(),avgCents:this._getAvgCents(),elapsed:performance.now()-this._startTime}),(t=this.onStop)==null||t.call(this)):(this._updateStats(),this._updateProgress(),this._emitTarget())}_emitTarget(){var t;if(this._currentIndex>=this._sequence.length)return;const e=this._sequence[this._currentIndex];if(e){this._targetNote.textContent="",this._targetNote.appendChild(document.createTextNode(e.noteName));const s=document.createElement("span");s.className="octave",s.textContent=e.octave,this._targetNote.appendChild(s),(t=this.onTargetChange)==null||t.call(this,e)}}_getAccuracy(){const e=this._hits+this._misses;return e===0?0:Math.round(this._hits/e*100)}_getAvgCents(){return this._centsCount===0?0:(this._centsSum/this._centsCount).toFixed(1)}_updateStats(){this._hitsStat.valEl.textContent=this._hits,this._missesStat.valEl.textContent=this._misses;const e=this._hits+this._misses;this._accuracyStat.valEl.textContent=e>0?`${this._getAccuracy()}%`:"-",this._centsStat.valEl.textContent=this._centsCount>0?`${this._getAvgCents()}c`:"-"}_updateProgress(){const e=this._sequence.length,t=this._currentIndex,s=e>0?t/e*100:0;this._progressFill.style.width=`${s}%`,this._progressText.textContent=`${t} / ${e}`}_updateUI(){const e=this._state==="idle",t=this._state==="playing",s=this._state==="complete";this._startBtn.textContent=s?"Restart":"Start Practice",this._startBtn.classList.toggle("trainer-hidden",t),this._stopBtn.classList.toggle("trainer-hidden",!t),this._progressRow.classList.toggle("trainer-hidden",e),t&&this._updateProgress(),s&&(this._progressFill.style.width="100%",this._progressText.textContent=`${this._sequence.length} / ${this._sequence.length}`),this._targetDisplay.classList.toggle("trainer-hidden",!t),this._statsRow.classList.toggle("trainer-hidden",e),(t||s)&&this._updateStats(),s||this._summaryEl.classList.add("trainer-hidden")}_showSummary(){const e=performance.now()-this._startTime,t=Math.round(e/1e3),s=Math.floor(t/60),n=t%60,o=s>0?`${s}m ${n}s`:`${n}s`;this._summaryEl.replaceChildren(),this._summaryEl.classList.remove("trainer-hidden");const a=document.createElement("div");a.className="trainer-summary-title",a.textContent="Practice Complete!",this._summaryEl.appendChild(a);const r=document.createElement("div");r.className="trainer-summary-stats";const c=[{value:`${this._getAccuracy()}%`,label:"Accuracy"},{value:`${this._getAvgCents()}c`,label:"Avg Deviation"},{value:`${this._hits}`,label:"Hits"},{value:`${this._misses}`,label:"Misses"},{value:o,label:"Time"}];for(const d of c){const l=document.createElement("div");l.className="trainer-summary-stat";const h=document.createElement("div");h.className="trainer-summary-stat-value",h.textContent=d.value,l.appendChild(h);const u=document.createElement("div");u.className="trainer-summary-stat-label",u.textContent=d.label,l.appendChild(u),r.appendChild(l)}this._summaryEl.appendChild(r)}}function Xi(i,e,t,s={}){const{octaves:n=1,direction:o="asc"}=s,a=_e[i];if(!a)return[];const r=Kn(e,t);if(!r)return[];const{pitchClasses:c}=r,d=[];for(let b=0;b<a.strings.length;b++){const C=a.strings[b];for(let M=0;M<=12;M++){const x=C.frequency*Math.pow(2,M/12),w=jt(x),g=w%12;if(c.has(g)){const{name:G,octave:v}=Lt(w);d.push({midi:w,freq:Fe(w),noteName:G,octave:v,pitchClass:g,stringIndex:b,positionIndex:M})}}}if(d.length===0)return[];d.sort((b,C)=>b.midi-C.midi);const l=[];let h=-1;for(const b of d)b.midi!==h&&(l.push(b),h=b.midi);const u=l.filter(b=>b.pitchClass===e);if(u.length===0)return l;const p=u[0].midi,m=p+n*12,f=l.filter(b=>b.midi>=p&&b.midi<=m);if(f.length===0)return[];if(o==="desc")return f.slice().reverse();if(o==="both"){const b=f.slice(),C=f.slice().reverse().slice(1);return b.concat(C)}return f.slice()}const Js=[{value:"2/4",label:"2/4",beats:2},{value:"3/4",label:"3/4",beats:3},{value:"4/4",label:"4/4",beats:4},{value:"5/4",label:"5/4",beats:5},{value:"6/8",label:"6/8",beats:6},{value:"7/8",label:"7/8",beats:7},{value:"9/8",label:"9/8",beats:9},{value:"12/8",label:"12/8",beats:12}];class Hi{constructor(e){this.container=e,this.onStart=null,this.onStop=null,this.onBpmChange=null,this.onTimeSigChange=null,this.onVolumeChange=null,this._bpm=120,this._beats=4,this._playing=!1,this._beatDots=[],this._build()}get bpm(){return this._bpm}get beats(){return this._beats}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="metronome-panel";const t=document.createElement("div");t.className="metronome-header";const s=document.createElement("span");s.className="metronome-label",s.textContent="Metronome",t.appendChild(s),this._playBtn=document.createElement("button"),this._playBtn.className="metronome-play-btn",this._playBtn.textContent="▶",this._playBtn.title="Start / Stop",this._playBtn.addEventListener("click",()=>{var u,p;this._playing?(this._playing=!1,this._playBtn.textContent="▶",this._playBtn.classList.remove("active"),this._clearBeatDots(),(u=this.onStop)==null||u.call(this)):(this._playing=!0,this._playBtn.textContent="■",this._playBtn.classList.add("active"),(p=this.onStart)==null||p.call(this))}),t.appendChild(this._playBtn),e.appendChild(t);const n=document.createElement("div");n.className="metronome-controls";const o=document.createElement("div");o.className="metronome-bpm-group";const a=document.createElement("button");a.className="metronome-bpm-btn",a.textContent="−",a.addEventListener("click",()=>this._setBpm(this._bpm-1)),o.appendChild(a),this._bpmSlider=document.createElement("input"),this._bpmSlider.type="range",this._bpmSlider.className="metronome-bpm-slider",this._bpmSlider.min="40",this._bpmSlider.max="220",this._bpmSlider.value=String(this._bpm),this._bpmSlider.addEventListener("input",()=>{this._setBpm(parseInt(this._bpmSlider.value,10))}),o.appendChild(this._bpmSlider),this._bpmDisplay=document.createElement("input"),this._bpmDisplay.type="text",this._bpmDisplay.className="metronome-bpm-display",this._bpmDisplay.value=String(this._bpm),this._bpmDisplay.addEventListener("change",()=>{const u=parseInt(this._bpmDisplay.value,10);isNaN(u)?this._bpmDisplay.value=String(this._bpm):this._setBpm(u)}),this._bpmDisplay.addEventListener("keydown",u=>{u.key==="Enter"&&this._bpmDisplay.blur()}),o.appendChild(this._bpmDisplay);const r=document.createElement("span");r.className="metronome-bpm-unit",r.textContent="BPM",o.appendChild(r);const c=document.createElement("button");c.className="metronome-bpm-btn",c.textContent="+",c.addEventListener("click",()=>this._setBpm(this._bpm+1)),o.appendChild(c),n.appendChild(o);const d=document.createElement("div");d.className="metronome-timesig-wrap",this._timeSigDropdown=new ae(d,{placeholder:"4/4"}),this._timeSigDropdown.setItems(Js.map(u=>({value:u.value,label:u.label}))),this._timeSigDropdown.value="4/4",this._timeSigDropdown.onChange=u=>{var m;const p=Js.find(f=>f.value===u);p&&(this._beats=p.beats,this._buildBeatDots(),(m=this.onTimeSigChange)==null||m.call(this,p.beats))},n.appendChild(d);const l=document.createElement("div");l.className="metronome-vol-group";const h=document.createElement("span");h.className="metronome-vol-icon",h.textContent="🔊",l.appendChild(h),this._volSlider=document.createElement("input"),this._volSlider.type="range",this._volSlider.className="metronome-vol-slider",this._volSlider.min="0",this._volSlider.max="1",this._volSlider.step="0.01",this._volSlider.value="0.5",this._volSlider.addEventListener("input",()=>{var u;(u=this.onVolumeChange)==null||u.call(this,parseFloat(this._volSlider.value))}),l.appendChild(this._volSlider),n.appendChild(l),e.appendChild(n),this._beatContainer=document.createElement("div"),this._beatContainer.className="metronome-beats",e.appendChild(this._beatContainer),this.container.appendChild(e),this._buildBeatDots()}_setBpm(e){var t;this._bpm=Math.max(40,Math.min(220,e)),this._bpmSlider.value=String(this._bpm),this._bpmDisplay.value=String(this._bpm),(t=this.onBpmChange)==null||t.call(this,this._bpm)}_buildBeatDots(){this._beatContainer.replaceChildren(),this._beatDots=[];for(let e=0;e<this._beats;e++){const t=document.createElement("span");t.className="metronome-beat-dot",e===0&&t.classList.add("accent"),this._beatContainer.appendChild(t),this._beatDots.push(t)}}_clearBeatDots(){for(const e of this._beatDots)e.classList.remove("lit")}flashBeat(e){this._clearBeatDots(),e>=0&&e<this._beatDots.length&&this._beatDots[e].classList.add("lit")}}const Qi=[{id:"twinkle",genre:"Beginner",abc:`X:1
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
"D"A2A E2G|F A F D3|"G"B3 "A"E2G|"D"F3 D3|]`}],qi=[{id:"greensleeves",genre:"Folk",abc:`X:1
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
"D"D3 E F2 A2|"G"B2 d2 "D"A4|F2 D2 "A"E2 E2|"D"D6|]`}],Wi=[{id:"soldiers-joy",genre:"Old-Time",abc:`X:1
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
"D"d4 d4|"A"c4 c4|"G"B2 B2 "A"A2 G2|"D"F2 E2 D2|]`}],Vi=[{id:"ode-to-joy",genre:"Classical",abc:`X:1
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
"Gm"E3 E G2 F2|E4 D4|"A"^C2 D2 E2 F2|"D"D8|]`}],Ui=[{id:"jingle-bells",genre:"Holiday",abc:`X:1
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
"D"F6 F3 A3|A2 G2 B2 G6|F3 A3 "A"E3 F2 E|"D"D12|]`}],Ji=[{id:"riff-power-e",genre:"Rock & Metal",abc:`X:1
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
"C7"z2 C2 E2 G2|B4 G4|"C7"z2 G2 F2 G2|"F"A8|]`}],Yi=[{id:"tech-open-strings",genre:"Technique",abc:`X:1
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
AAAA BBBB cccc dddd|eeee dddd cccc BBBB|AcBd ceBd cAeA a4|]`}],Zi=[...Qi,...qi,...Wi,...Vi,...Ui,...Ji,...Yi].map(i=>({...i,source:"builtin"})),eo=["Beginner","Folk","World","Celtic","Old-Time","Bluegrass","Classical","Rock & Metal","Blues & Jazz","Hymns","Holiday","Technique"],jn={C:0,D:2,E:4,F:5,G:7,A:9,B:11},Ys=["F","C","G","D","A","E","B"],Zs=["B","E","A","D","G","C","F"],to={C:0,G:1,D:2,A:3,E:4,B:5,"F#":6,"C#":7,F:-1,Bb:-2,Eb:-3,Ab:-4,Db:-5,Gb:-6,Cb:-7,"G#":8,"D#":9,"A#":10,"E#":11,"B#":12,Fb:-8},en={maj:0,ion:0,mix:-1,dor:-2,min:-3,aeo:-3,m:-3,phr:-4,loc:-5,lyd:1};function hs(i){const e=(i||"").trim(),t={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(/^(HP|Hp)\b/.test(e))return t.tonic="A",t.mode="mix",t.tonicPc=9,t.accidentals={F:1,C:1},t.label="A Mix",t;if(/^none\b/i.test(e)||e==="")return t;const s=e.match(/^([A-Ga-g])([#b]?)\s*([A-Za-z]*)\s*(.*)$/);if(!s)return t;const n=s[1].toUpperCase()+s[2],o=s[3].toLowerCase();let a="maj";if(o==="m")a="min";else if(o.length>=3){const f=o.slice(0,3);f in en&&(a=f==="aeo"?"min":f==="ion"?"maj":f)}const c=(to[n]??0)+en[a],d={};if(c>0){for(let f=0;f<Math.min(c,7);f++)d[Ys[f]]=1;for(let f=7;f<c;f++)d[Ys[f-7]]=2}else if(c<0){for(let f=0;f<Math.min(-c,7);f++)d[Zs[f]]=-1;for(let f=7;f<-c;f++)d[Zs[f-7]]=-2}const l=s[4]||"",h=/(\^\^|\^|__|_|=)([A-Ga-g])/g;let u;for(;u=h.exec(l);){const f={"^^":2,"^":1,__:-2,_:-1,"=":0}[u[1]];d[u[2].toUpperCase()]=f}const p=(jn[n[0]]+(n[1]==="#"?1:n[1]==="b"?-1:0)+12)%12,m={maj:"",min:"m",mix:" Mix",dor:" Dor",phr:" Phr",lyd:" Lyd",loc:" Loc"}[a];return t.tonic=n,t.mode=a,t.accidentals=d,t.tonicPc=p,t.label=n+m,t}function Xn(i){const e=(i||"").trim();if(e==="C")return{num:4,den:4,text:"4/4"};if(e==="C|")return{num:2,den:2,text:"2/2"};const t=e.match(/^(\d+)(?:\+\d+)*\s*\/\s*(\d+)/);if(t){const n=e.split("/")[0].split("+").map(Number).reduce((o,a)=>o+a,0);return{num:n,den:Number(t[2]),text:`${n}/${t[2]}`}}return null}function Ss(i){const e=(i||"").trim().match(/^(\d+)\s*\/\s*(\d+)/);if(e)return Number(e[1])/Number(e[2]);const t=parseFloat(i);return isFinite(t)?t:null}function so(i){const e=(i||"").replace(/"[^"]*"/g,"").trim(),t=e.match(/((?:\d+\/\d+\s*)+)=\s*(\d+)/);if(t){const n=t[1].trim().split(/\s+/).reduce((o,a)=>o+(Ss(a)||0),0);return Number(t[2])*n*4}const s=e.match(/^(\d+)/);return s?Number(s[1]):null}const no={reel:150,jig:165,"slip jig":165,hornpipe:130,polka:140,waltz:120,march:110,strathspey:100,slide:180,mazurka:120,barndance:130,"three-two":120,air:80,hymn:90};function io(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t=[];let s=null;for(const n of e)/^X:/.test(n)?(s&&t.push(s.join(`
`)),s=[n]):s?s.push(n):/^[TKM]:/.test(n)&&(s=["X:1",n]);return s&&t.push(s.join(`
`)),t}function us(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t={title:"",titles:[],composer:"",origin:"",rhythm:""};let s={num:4,den:4,text:"4/4"},n=!1,o=null,a=null,r=hs("C"),c=!1;const d=[];for(const p of e){const m=p.replace(/(^|[^\\])%.*$/,"$1");if(c)d.push(m);else{const f=m.match(/^([A-Za-z]):\s?(.*)$/);if(!f){if(m.trim()==="")continue;c=!0,d.push(m);continue}const[,b,C]=f;switch(b){case"T":t.titles.push(C.trim());break;case"C":t.composer=t.composer||C.trim();break;case"O":t.origin=t.origin||C.trim();break;case"R":t.rhythm=C.trim().toLowerCase();break;case"M":{const M=Xn(C);M&&(s=M,n=!0);break}case"L":o=Ss(C);break;case"Q":a=so(C);break;case"K":r=hs(C),c=!0;break}}}if(t.title=t.titles[0]||"Untitled",!o){const p=s.num/s.den;o=n&&p<.75?1/16:1/8}a||(a=no[t.rhythm]||120);const l={meter:s,unitLen:o,tempo:a,key:r},{bars:h}=oo(d,l),u=ao(h);return ro(t,l,u)}function oo(i,e){let{unitLen:t,key:s}=e,n=e.meter;const o=[];let a=b(),r={},c=null,d=null,l="",h=null,u=!1,p=0,m=1,f=1;function b(){return{events:[],startRepeat:!1,endRepeat:!1,ending:null,part:"",doubleBar:!1,meter:null}}function C(g={}){(a.events.length>0||g.force)&&(a.ending=c,a.part=l,a.meter=n,o.push(a)),a=b(),r={}}function M(){for(let g=a.events.length-1;g>=0;g--)if(a.events[g].type!=="marker")return a.events[g];for(let g=o.length-1;g>=0;g--){const G=o[g].events;for(let v=G.length-1;v>=0;v--)if(G[v].type!=="marker")return G[v]}return null}function x(g,G){switch(g){case"K":s=hs(G);break;case"L":{const v=Ss(G);v&&(t=v);break}case"M":{const v=Xn(G);v&&(n=v);break}case"P":l=G.trim();break}}for(const g of i){let G=g;const v=G.match(/^([A-Za-z]):\s?(.*)$/);if(v){const[,_,F]=v;if(_==="V"){const L=F.trim().split(/\s+/)[0];h===null&&(h=L),u=L!==h}else _==="w"||_==="W"||u||x(_,F);continue}if(u)continue;G=G.replace(/\\\s*$/,"");let D=0;const S=G.length;for(;D<S;){const _=G[D];if(_===" "||_==="	"||_==="y"||_==="`"){D++;continue}if(_==="["&&/[A-Za-z]/.test(G[D+1]||"")&&G[D+2]===":"){const B=G.indexOf("]",D);if(B>D){const T=G[D+1],$=G.slice(D+3,B);if(T==="V"){const j=$.trim().split(/\s+/)[0];h===null&&(h=j),u=j!==h}else x(T,$);if(D=B+1,u)break;continue}}if(_==='"'){const B=G.indexOf('"',D+1),T=B>D?G.slice(D+1,B):"";/^[A-G]/.test(T)&&(d=T.split(/[\s(/]/)[0]),D=B>D?B+1:S;continue}if(_==="!"||_==="+"){const B=G.indexOf(_,D+1);D=B>D?B+1:D+1;continue}if(_==="{"){const B=G.indexOf("}",D);D=B>D?B+1:S;continue}if(".~HLMOPSTuvJR".includes(_)){D++;continue}if(_===")"){D++;continue}if(_==="("){const B=G.slice(D).match(/^\((\d)(?::(\d)?)?(?::(\d)?)?/);if(B){const T=Number(B[1]);let $=B[2]?Number(B[2]):null;const j=B[3]?Number(B[3]):T;if(!$){const J=n.num%3===0&&n.num>3;$={2:3,3:2,4:3,6:2,8:3}[T]??(J?3:2)}m=$/T,p=j,D+=B[0].length;continue}D++;continue}if(_==="|"||_===":"||_==="["&&(G[D+1]==="|"||/\d/.test(G[D+1]||""))){const B=G.slice(D).match(/^(:*)(\|\]|\[\||\|\||\||\[(?=\d))?(:*)(\[?\d+(?:[-,]\d+)*)?/);if(B&&B[0].length>0){const T=B[1],$=B[2]||"";let j=B[3],J=B[4]||"";const q=T.length>0;!$&&T.length>=2&&(j=":");const se=j.length>0,pe=$==="||"||$==="|]"||$==="[|";if($||q||se){if(a.events.length===0){const ee=o[o.length-1];ee&&(q&&(ee.endRepeat=!0),pe&&(ee.doubleBar=!0))}else q&&(a.endRepeat=!0),pe&&(a.doubleBar=!0),C();(q||pe)&&(c=null)}if(se&&(a.startRepeat=!0,c=null),J){J=J.replace("[","");const ee=[];for(const $e of J.split(",")){const[W,Q]=$e.split("-").map(Number);if(Q)for(let le=W;le<=Q;le++)ee.push(le);else ee.push(W)}c=ee}D+=B[0].length;continue}D++;continue}if(_===">"||_==="<"){let B=0;const T=_;for(;G[D]===T;)B++,D++;const $=1-Math.pow(.5,B),j=M();j&&(T===">"?(j.dur*=1+$,f=1-$):(j.dur*=1-$,f=1+$));continue}if(_==="-"){const B=M();B&&B.type==="note"&&(B.tie=!0),D++;continue}if(_==="["){const B=G.indexOf("]",D);if(B>D){const T=G.slice(D+1,B);let $=null,j=null;const J=/(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/g;let q;for(;q=J.exec(T);){const ee=tn(q[1],q[2],q[3],s,r);j===null&&(j=yt(q[4])),($===null||ee>$)&&($=ee)}D=B+1;const se=G.slice(D).match(/^(\d*\/*\d*)/);let pe=j??1;se&&se[1]&&(pe=yt(se[1]),D+=se[1].length),$!==null&&w({type:"note",midi:$},pe);continue}D++;continue}const F=G.slice(D).match(/^(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/);if(F){const B=tn(F[1],F[2],F[3],s,r);w({type:"note",midi:B},yt(F[4])),D+=F[0].length;continue}const L=G.slice(D).match(/^([zx])(\d*\/*\d*)/);if(L){w({type:"rest"},yt(L[2])),D+=L[0].length;continue}const k=G.slice(D).match(/^Z(\d*)/);if(k){const B=k[1]?Number(k[1]):1,T=n.num*(4/n.den);for(let $=0;$<B;$++)a.events.push({type:"rest",dur:T}),$<B-1&&C();D+=k[0].length;continue}D++}}C();function w(g,G){let v=G*t*4;p>0&&(v*=m,p--),f!==1&&(v*=f,f=1),g.dur=v,d&&(g.chord=d,d=null),a.events.push(g)}return{bars:o}}function yt(i){if(!i)return 1;const e=i.match(/^(\d*)(\/*)(\d*)$/);if(!e)return 1;const t=e[1]?Number(e[1]):1;let s=1;return e[2].length>0&&(s=e[3]?Number(e[3]):Math.pow(2,e[2].length),e[3]&&e[2].length>1&&(s=Number(e[3])*Math.pow(2,e[2].length-1))),t/s}function tn(i,e,t,s,n){const o=e.toUpperCase();let a=e===o?4:5;for(const d of t||"")d==="'"?a++:d===","&&a--;const r=o+a;let c;return i?(c={"^^":2,"^":1,__:-2,_:-1,"=":0}[i],n[r]=c):r in n?c=n[r]:c=s.accidentals[o]||0,(a+1)*12+jn[o]+c}function ao(i){const e=[];let t=0,s=1,n=-1,o=0,a=0,r=0;for(;a<i.length&&o++<1e4;){const l=i[a];if(l.startRepeat&&n!==a&&(t=a,s=1),n=-1,l.ending&&!l.ending.includes(s)){a++;continue}if(e.push({...l,pass:s,blockStart:t}),l.endRepeat){if(s<2){s++,a=t,n=t;continue}s=1,t=a+1}else l.doubleBar&&(t=a+1,s=1);a++}const c="ABCDEFGHIJKLMNOPQRSTUVWXYZ",d=new Map;for(const l of e){const h=l.part||l.blockStart;d.has(h)||d.set(h,l.part||c[r++%26]);const u=d.get(h),p=`${h}|${l.pass}`;l.section=l.pass>1?`${u} (repeat)`:u,l.sectionKey=p}return e}function ro(i,e,t){const s=[],n=[],o=[];let a=0;for(const c of t){const d=a;for(const h of c.events){if(h.chord&&n.push({start:a,symbol:h.chord}),h.type==="note"){const u=s[s.length-1];u&&u.tie&&u.midi===h.midi&&Math.abs(u.start+u.dur-a)<1e-6?(u.dur+=h.dur,u.tie=!!h.tie):s.push({midi:h.midi,start:a,dur:h.dur,tie:!!h.tie,bar:o.length})}a+=h.dur}const l=c.meter||e.meter;o.push({start:d,dur:a-d,section:c.section,sectionKey:c.sectionKey,meter:l})}for(const c of s)delete c.tie;const r=[];for(let c=0;c<o.length;c++){const d=o[c],l=r[r.length-1];l&&l.key===d.sectionKey?(l.end=d.start+d.dur,l.barEnd=c+1):r.push({key:d.sectionKey,name:d.section,start:d.start,end:d.start+d.dur,barStart:c,barEnd:c+1})}return{title:i.title,composer:i.composer,origin:i.origin,rhythm:i.rhythm,meter:e.meter,key:e.key,tempo:e.tempo,notes:s,bars:o,sections:r,chords:n,totalBeats:a}}const ue=5,co=[.3,.45,.6,.75,.88,1],lo=17,ho=12,uo={1:1,2:1,3:2,4:2,5:3,6:3,7:4,8:4},Ct=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];function po(i){const e=["th","st","nd","rd"],t=i%100;return i+(e[(t-20)%10]||e[t]||e[0])}function mo(i){return _e[i].strings.map(t=>jt(t.frequency))}function fo(i,e){if(i.length===0)return 0;const t=Math.min(...i.map(c=>c.midi)),s=Math.max(...i.map(c=>c.midi)),n=e[0],o=e[e.length-1]+12;let a=0,r=1/0;for(let c=-36;c<=36;c+=12){const d=t+c,l=s+c;let h=0;d<n&&(h+=(n-d)*10),l>o&&(h+=l-o),h+=Math.abs(c)*.01,h<r&&(r=h,a=c)}return a}function go(i,e){var r;const t=e.length,s=i.map(c=>{const d=[];for(let l=0;l<t;l++){const h=c.midi-e[l],u=l===t-1?lo:ho;if(h>=0&&h<=u){let p=h<=6?0:h===7?1:4+h;p+=h*.01,d.push({s:l,off:h,cost:p})}}if(d.length===0){const l=c.midi<e[0]?0:t-1;d.push({s:l,off:Math.max(0,c.midi-e[l]),cost:50})}return d}),n=s.map(c=>c.map(()=>({cost:1/0,prev:-1})));(r=s[0])==null||r.forEach((c,d)=>{n[0][d].cost=c.cost});for(let c=1;c<s.length;c++)for(let d=0;d<s[c].length;d++){const l=s[c][d];for(let h=0;h<s[c-1].length;h++){const u=s[c-1][h];let p=Math.abs(l.s-u.s)*.25;u.off>7&&l.off>7?p+=Math.abs(l.off-u.off)*.1:u.off>7!=l.off>7&&l.off!==0&&(p+=.5);const m=n[c-1][h].cost+l.cost+p;m<n[c][d].cost&&(n[c][d]={cost:m,prev:h})}}const o=n.length-1;if(o<0)return;let a=n[o].reduce((c,d,l,h)=>d.cost<h[c].cost?l:c,0);for(let c=o;c>=0;c--){const d=s[c][a];i[c].string=d.s,i[c].offset=d.off,a=n[c][a].prev}}function Ao(i){let e=0;for(let t=0;t<i.length;t++){const s=i[t],n=s.offset;if(n===0){s.finger=0,s.base=e,s.position=Ct[Math.min(e,Ct.length-1)];continue}const o=n-e;if(o<1||o>8){let a=Math.max(0,n-7),r=-1;for(let c=Math.max(0,n-8);c<=n-1;c++){let d=0;for(let l=t;l<Math.min(i.length,t+8);l++){const h=i[l].offset;if(h===0)continue;const u=h-c;if(u>=1&&u<=8)d++;else break}d+=[0,2,4,5,7,9,10,12].includes(c)?.3:0,d-=c*.01,d>r&&(r=d,a=c)}e=a}s.base=e,s.finger=uo[n-e]??4,s.position=Ct[Math.min(e,Ct.length-1)]}}function bo(i){return i.num%3===0&&i.num>3?4/i.den*3:4/i.den}function Do(i,e){return Math.abs(i-e)<.001}function Wt(i,e){const t=i/e;return Math.abs(t-Math.round(t))<.001}function Eo(i){const e=[];for(const t of i.sections){const s=t.barEnd-t.barStart,n=s>8?Math.ceil(s/4):s>4?2:1,o=Math.ceil(s/n);for(let a=0;a<n;a++){const r=t.barStart+a*o,c=Math.min(t.barEnd,r+o);if(r>=c)continue;const d=i.bars[r],l=i.bars[c-1];e.push({name:n>1?`${t.name} · ${a+1}`:t.name,section:t.name,start:d.start,end:l.start+l.dur,barStart:r,barEnd:c})}}return e.length===0&&e.push({name:"A",section:"A",start:0,end:i.totalBeats,barStart:0,barEnd:i.bars.length}),e}function Bo(i,e,t){for(let s=0;s<e.length;s++){const n=e[s],o=[];if(i.forEach((r,c)=>{r.phrase===s&&o.push(c)}),o.length===0)continue;const a=o.map((r,c)=>{const d=i[r],l=t.bars[d.bar]||{start:0,meter:t.meter},h=l.meter||t.meter,u=bo(h),p=d.start-l.start;let m=0;return Do(p,0)?m=4:Wt(p,u*2)?m=3:Wt(p,u)?m=2:Wt(p,u/2)&&(m=1),d.dur>=u-.001&&(m+=1.5),c===0&&(m+=10),m-=c*1e-4,{i:r,w:m}});a.sort((r,c)=>c.w-r.w),a.forEach((r,c)=>{let d=ue;for(let l=0;l<=ue;l++)if(c<Math.ceil(o.length*co[l])){d=l;break}i[r.i].minLevel=d}),n.noteCount=o.length}}function Go(i){const e=i.notes;if(e.length===0)return{score:1,label:"Beginner"};const t=i.totalBeats*60/i.tempo,s=e.length/Math.max(1,t),n=Math.max(...e.map(p=>p.position||1)),o=Math.max(...e.map(p=>p.midi))-Math.min(...e.map(p=>p.midi));new Set([0,2,4,5,7,9,11].map(p=>(p+i.key.tonicPc)%12));const a=new Set,r={C:0,D:2,E:4,F:5,G:7,A:9,B:11};for(const[p,m]of Object.entries(r))a.add((m+(i.key.accidentals[p]||0)+12)%12);const c=e.filter(p=>!a.has(p.midi%12)).length/e.length,d=e.reduce((p,m,f)=>p+(f>0&&m.offset!==0&&e[f-1].offset!==0&&m.base!==e[f-1].base?1:0),0),l=Math.min(...e.map(p=>p.dur))*60/i.tempo;let h=1+Math.min(4,s*.75)+(n-1)*.7+c*5+Math.min(1.5,d/Math.max(1,e.length)*15)+(o>19?.8:o>12?.4:0)+(l<.15?1:l<.25?.5:0)+(Object.keys(i.key.accidentals).length>=4?.5:0);h=Math.max(1,Math.min(10,h));const u=h<=2.5?"Beginner":h<=4.5?"Easy":h<=6.5?"Intermediate":h<=8?"Advanced":"Expert";return{score:Math.round(h*10)/10,label:u}}function yo(i,e){const t=mo(e),s=fo(i.notes,t),n=i.notes.map(c=>({...c,midi:c.midi+s}));go(n,t),Ao(n);const o=Eo(i);let a=0;for(const c of n){for(;a<o.length-1&&c.start>=o[a].end-1e-6;)a++;c.phrase=a}Bo(n,o,i);const r={title:i.title,tempo:i.tempo,meter:i.meter,key:i.key,totalBeats:i.totalBeats,bars:i.bars,chords:i.chords.map(c=>({...c})),transpose:s,tuningKey:e,openMidis:t,notes:n,phrases:o};return r.difficulty=Go(r),r.maxPosition=Math.max(1,...n.map(c=>c.position||1)),r.range=n.length?{lo:Math.min(...n.map(c=>c.midi)),hi:Math.max(...n.map(c=>c.midi))}:{lo:0,hi:0},r}const ks="vaw.songplay.progress.v1",Hn="vaw.songplay.usersongs.v1",Qn="vaw.songplay.settings.v1";function Ls(i,e){try{const t=localStorage.getItem(i);return t?JSON.parse(t):e}catch{return e}}function Xt(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}let ft=Ls(ks,{});function ps(i){return ft[i]||{plays:0,lastPlayed:0,phraseLevels:{},phraseMastered:{},mastery:0,bestScore:{},bestAccuracy:0,bestStreak:0,medal:{}}}function sn(i,e){ft[i]=e,Xt(ks,ft)}function Co(i){delete ft[i],Xt(ks,ft)}function Ts(){return Ls(Hn,[])}function qn(i){Xt(Hn,i)}function ms(){const i={tolerance:35,latencyMs:80,guideVolume:.35,clickVolume:.5,backingVolume:.4,guide:!0,click:!0,backing:!0,showNoteNames:!0,tuningCheck:!0,masterMode:!0,...Ls(Qn,{})};return i.guide=!0,i.click=!0,i.backing=!0,i.showNoteNames=!0,i}function Vt(i){Xt(Qn,i)}const fs=new Map;let vo=0;const Tt=new Map;function nn(){return[...Zi,...Ts().map(i=>({...i,source:"user"}))]}function $s(i){if(i.parsed)return i.parsed;let e=fs.get(i.id);return e||(e=us(i.abc),fs.set(i.id,e)),e}function xt(i,e){const t=`${i.id}|${e}`;let s=Tt.get(t);return s||(s=yo($s(i),e),Tt.set(t,s)),s}function Fo(i,e){const t=$s(i),s=xt(i,e);return{title:t.title,composer:t.composer||t.origin||"",key:t.key.label,meter:t.meter.text,tempo:Math.round(t.tempo),notes:s.notes.length,duration:t.totalBeats*60/t.tempo,difficulty:s.difficulty,maxPosition:s.maxPosition,phrases:s.phrases.length,rhythm:t.rhythm}}function wo(i){return i.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)}function Ut({title:i,abc:e,parsed:t,genre:s="My Songs",origin:n=""}){const o=Ts(),r={id:`user-${wo(i||"song")}-${Date.now().toString(36)}${(vo++).toString(36)}`,title:i,genre:s,origin:n};return e&&(r.abc=e),t&&(r.parsed=t),o.push(r),qn(o),{...r,source:"user"}}function _o(i){qn(Ts().filter(e=>e.id!==i)),fs.delete(i);for(const e of[...Tt.keys()])e.startsWith(i+"|")&&Tt.delete(e)}const gs="https://thesession.org",Wn={reel:"4/4",jig:"6/8","slip jig":"9/8",hornpipe:"4/4",polka:"2/4",slide:"12/8",waltz:"3/4",barndance:"4/4",strathspey:"4/4","three-two":"3/2",mazurka:"3/4",march:"4/4"},xo={reel:"1/4=140",jig:"3/8=110","slip jig":"3/8=110",hornpipe:"1/4=120",polka:"1/4=140",slide:"3/8=120",waltz:"1/4=120",barndance:"1/4=130",strathspey:"1/4=100","three-two":"1/2=80",mazurka:"1/4=120",march:"1/4=110"},Mo=Object.keys(Wn);async function Vn(i){const e=await fetch(i,{headers:{Accept:"application/json"}});if(!e.ok)throw new Error(`The Session returned ${e.status}`);return e.json()}async function So(i,{type:e="",page:t=1}={}){const s=new URLSearchParams({format:"json",perpage:"50",page:String(t)});let n="/tunes/popular";i&&(n="/tunes/search",s.set("q",i)),e&&s.set("type",e);const o=await Vn(`${gs}${n}?${s}`);return{tunes:(o.tunes||[]).map(a=>({id:a.id,name:a.name,type:a.type,url:a.url})),page:o.page||1,pages:o.pages||1,total:o.total||0}}function ko(i){const e=(i||"").match(/^([A-G][b#]?)(major|minor|dorian|mixolydian|lydian|phrygian|locrian)?/i);if(!e)return"C";const t=(e[2]||"major").toLowerCase(),s={major:"",minor:"m",dorian:"dor",mixolydian:"mix",lydian:"lyd",phrygian:"phr",locrian:"loc"}[t];return e[1]+s}async function Lo(i){const e=await Vn(`${gs}/tunes/${encodeURIComponent(i)}?format=json`),t=(e.type||"").toLowerCase(),s=Wn[t]||"4/4",n=xo[t]||"1/4=110",o=(e.settings||[]).map((a,r)=>{const c=String(a.abc||"").replace(/\\r\\n|\\n/g,`
`),d=[`X:${r+1}`,`T:${e.name}`,`R:${t}`,`M:${s}`,"L:1/8",`Q:${n}`,`O:The Session #${e.id} (setting ${r+1})`,`K:${ko(a.key)}`,c].join(`
`);return{settingId:a.id,key:a.key,abc:d}});return{id:e.id,name:e.name,type:t,url:e.url||`${gs}/tunes/${e.id}`,settings:o}}function Jt(i,e){let t=0,s;do s=i.getUint8(e.i++),t=t<<7|s&127;while(s&128);return t}function Yt(i,e,t){let s="";for(let n=0;n<t;n++)s+=String.fromCharCode(i.getUint8(e+n));return s}function To(i){const e=new DataView(i);if(Yt(e,0,4)!=="MThd")throw new Error("Not a MIDI file");const t=e.getUint32(4),s=e.getUint16(10),n=e.getUint16(12);if(n&32768)throw new Error("SMPTE-timed MIDI files are not supported");let o=8+t;const a=[],r={tempo:null,timeSig:null,keySig:null,title:""};for(let c=0;c<s&&o<e.byteLength;c++){const d=Yt(e,o,4),l=e.getUint32(o+4),h=o+8,u=h+l;if(o=u,d!=="MTrk")continue;const p={i:h};let m=0,f=0;const b=new Map,C=[];let M="",x=null;const w=new Set;for(;p.i<u;){m+=Jt(e,p);let g=e.getUint8(p.i);if(g&128)f=g,p.i++;else if(!f)break;const G=f&240,v=f&15;if(f===255){const D=e.getUint8(p.i++),S=Jt(e,p);if(D===81&&r.tempo==null){const _=e.getUint8(p.i)<<16|e.getUint8(p.i+1)<<8|e.getUint8(p.i+2);r.tempo=6e7/_}else D===88&&!r.timeSig?r.timeSig={num:e.getUint8(p.i),den:Math.pow(2,e.getUint8(p.i+1))}:D===89&&!r.keySig?r.keySig={sf:e.getInt8(p.i),minor:e.getUint8(p.i+1)===1}:D===3&&(M=Yt(e,p.i,S),c===0&&!r.title&&(r.title=M));p.i+=S,f=0;continue}if(f===240||f===247){const D=Jt(e,p);p.i+=D,f=0;continue}if(G===144||G===128){const D=e.getUint8(p.i++),S=e.getUint8(p.i++),_=v*128+D;if(G===144&&S>0)b.has(_)||b.set(_,{start:m,vel:S});else{const F=b.get(_);F&&(C.push({midi:D,start:F.start,end:m,ch:v,vel:F.vel}),b.delete(_))}w.add(v)}else if(G===160||G===176||G===224)p.i+=2;else if(G===192)x=e.getUint8(p.i++);else if(G===208)p.i+=1;else break}if(C.length>0){C.sort((G,v)=>G.start-v.start||v.midi-G.midi);const g=w.has(9)&&w.size===1;a.push({index:c,name:M||`Track ${c+1}`,notes:C,program:x,isDrums:g})}}return{division:n,tracks:a,meta:r}}const $o=["Piano","Chromatic Perc.","Organ","Guitar","Bass","Strings","Ensemble","Brass","Reed","Pipe","Synth Lead","Synth Pad","Synth FX","Ethnic","Percussive","SFX"];function No(i){const e=i.tracks.filter(n=>!n.isDrums).map(n=>{const o=n.notes.reduce((r,c)=>r+c.midi,0)/n.notes.length,a=n.program!=null?$o[Math.floor(n.program/8)]:"";return{index:n.index,name:n.name,family:a,count:n.notes.length,avgPitch:o}});let t=null,s=-1/0;for(const n of e){let o=Math.log(n.count+1)*2-Math.abs(n.avgPitch-72)*.15;/lead|melody|vocal|voice|violin|fiddle|solo/i.test(n.name)&&(o+=4),["Synth Lead","Strings","Reed","Pipe","Brass"].includes(n.family)&&(o+=1.5),n.family==="Bass"&&(o-=4),o>s&&(s=o,t=n.index)}return{tracks:e,suggested:t}}function zo(i,e,t){const s=i.tracks.find(F=>F.index===e);if(!s)throw new Error("Track not found");const n=i.division,o=n/8,a=[];for(const F of s.notes){if(F.end-F.start<o)continue;const L=a[a.length-1];if(L&&Math.abs(L.start-F.start)<n/16){F.midi>L.midi&&Object.assign(L,F);continue}a.push({...F})}for(let F=0;F<a.length-1;F++)a[F].end>a[F+1].start&&(a[F].end=a[F+1].start);const r=n/4,c=F=>Math.round(F/r)*r,d=[];for(const F of a){const L=c(F.start),k=Math.max(L+r,c(F.end)),B=d[d.length-1];B&&B.startTick===L||(B&&B.endTick>L&&(B.endTick=L),d.push({midi:F.midi,startTick:L,endTick:k}))}const l=i.meta.timeSig||{num:4,den:4},h=n*l.num*(4/l.den),p=(d.length?Math.floor(d[0].startTick/h):0)*h,m=d.map((F,L)=>({midi:F.midi,start:(F.startTick-p)/n,dur:Math.max(.0625,(F.endTick-F.startTick)/n),i:L})),f=m.length?Math.ceil((m[m.length-1].start+m[m.length-1].dur)/(h/n))*(h/n):h/n,b=h/n,C={num:l.num,den:l.den,text:`${l.num}/${l.den}`},M=[],x=[],w=Math.round(f/b);for(let F=0;F<w;F++){const k=`Part ${Math.floor(F/8)+1}`;M.push({start:F*b,dur:b,section:k,sectionKey:k,meter:C})}for(let F=0;F*8<w;F++){const L=F*8,k=Math.min(w,L+8);x.push({key:`Part ${F+1}`,name:`Part ${F+1}`,start:L*b,end:k*b,barStart:L,barEnd:k})}for(const F of m)F.bar=Math.min(w-1,Math.floor(F.start/b+1e-6));const g=i.meta.keySig,G=["Cb","Gb","Db","Ab","Eb","Bb","F","C","G","D","A","E","B","F#","C#"],v={C:0,"C#":1,Db:1,D:2,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,Ab:8,A:9,Bb:10,B:11,Cb:11},D=["F","C","G","D","A","E","B"],S=["B","E","A","D","G","C","F"];let _={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(g){const F=G[g.sf+7]||"C",L={};g.sf>0&&D.slice(0,g.sf).forEach(T=>{L[T]=1}),g.sf<0&&S.slice(0,-g.sf).forEach(T=>{L[T]=-1});const k=g.minor?(v[F]+9)%12:v[F],B=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];_={tonic:B[k],mode:g.minor?"min":"maj",accidentals:L,tonicPc:k,label:B[k]+(g.minor?"m":"")}}return{title:t||i.meta.title||s.name||"Imported MIDI",composer:"",origin:"Imported MIDI",rhythm:"",meter:C,key:_,tempo:Math.round(i.meta.tempo||120),notes:m,bars:M,sections:x,chords:[],totalBeats:f}}function y(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function on(i){const e=Math.floor(i/60),t=Math.round(i%60);return`${e}:${String(t).padStart(2,"0")}`}const Oo=["Beginner","Easy","Intermediate","Advanced","Expert"];class Io{constructor(e){this.container=e,this.onPlay=null,this.tuningKey=mt,this._view="library",this._query="",this._genre="All",this._difficulty="All",this._sort="recommended",this._selected=null,this._metaCache=new Map,this._build(),this.refresh()}setTuning(e){!_e[e]||e===this.tuningKey||(this.tuningKey=e,this._metaCache.clear(),this.tuningDropdown&&(this.tuningDropdown.value=e),this.refresh())}_meta(e){const t=`${e.id}|${this.tuningKey}`;let s=this._metaCache.get(t);if(!s){try{s=Fo(e,this.tuningKey)}catch(n){console.warn("Bad song",e.id,n),s=null}this._metaCache.set(t,s)}return s}_build(){const e=y("div","sb-root");this.root=e;const t=y("div","sb-top"),s=y("div","sb-brand");s.append(y("div","sb-brand-title","Song Play")),t.appendChild(s);const n=y("div","sb-tabs");this._tabBtns={};for(const[d,l]of[["library","Library"],["mine","My Songs"],["online","Find Online"],["import","Import"]]){const h=y("button","sb-tab",l);h.addEventListener("click",()=>this.showView(d)),n.appendChild(h),this._tabBtns[d]=h}t.appendChild(n);const o=y("div","sb-tuning");o.append(y("span","sb-label","Instrument"));const a=y("div","sb-dd");this.tuningDropdown=new ae(a,{placeholder:"Tuning"});const r={};for(const[d,l]of Object.entries(_e))(r[l.family]=r[l.family]||[]).push({value:d,label:l.label});this.tuningDropdown.setGroupedItems(Object.entries(r).map(([d,l])=>({label:d,items:l}))),this.tuningDropdown.value=this.tuningKey,this.tuningDropdown.onChange=d=>this.setTuning(d),o.appendChild(a),t.appendChild(o),e.appendChild(t),this.inputSlot=y("div","sb-input-slot"),e.appendChild(this.inputSlot);const c=y("div","sb-body");this.listPane=y("div","sb-list-pane"),this.detailPane=y("div","sb-detail-pane"),c.append(this.listPane,this.detailPane),e.appendChild(c),this.container.appendChild(e)}showView(e){var t,s;this._view=e,this._query="",this._selected=null,this._onlineAutoRun=!0,this._onlineQuery="",this._onlineType="",this.root.classList.remove("detail-open"),this.refresh(),(s=(t=this.root).scrollIntoView)==null||s.call(t,{block:"start"})}refresh(){for(const[e,t]of Object.entries(this._tabBtns))t.classList.toggle("active",e===this._view);this.listPane.replaceChildren(),this._view==="library"||this._view==="mine"?this._renderList():this._view==="online"?this._renderOnline():this._renderImport(),this._renderDetail()}_renderList(){const e=this.listPane,t=this._view==="mine",s=y("div","sb-filters"),n=y("input","sb-search");n.type="search",n.placeholder=t?"Search my songs…":"Search songs, composers, origins…",n.value=this._query,n.addEventListener("input",()=>{this._query=n.value,this._renderCards(l,t)}),s.appendChild(n);const o=y("div","sb-filter-row"),a=y("div","sb-dd sb-dd--small"),r=new ae(a,{placeholder:"Difficulty"});r.setItems([{value:"All",label:"All levels"},...Oo.map(h=>({value:h,label:h}))]),r.value=this._difficulty,r.onChange=h=>{this._difficulty=h,this._renderCards(l,t)};const c=y("div","sb-dd sb-dd--small"),d=new ae(c,{placeholder:"Sort"});if(d.setItems([{value:"recommended",label:"Recommended"},{value:"title",label:"Title A–Z"},{value:"easy",label:"Easiest first"},{value:"hard",label:"Hardest first"},{value:"mastery",label:"Mastery"},{value:"recent",label:"Recently played"},{value:"short",label:"Shortest"}]),d.value=this._sort,d.onChange=h=>{this._sort=h,this._renderCards(l,t)},o.append(a,c),s.appendChild(o),!t){const h=y("div","sb-chips");for(const u of["All",...eo]){const p=y("button","sb-chip",u);p.classList.toggle("active",this._genre===u),p.addEventListener("click",()=>{this._genre=u,h.querySelectorAll(".sb-chip").forEach(m=>m.classList.toggle("active",m===p)),this._renderCards(l,t)}),h.appendChild(p)}s.appendChild(h)}e.appendChild(s),this._countEl=y("div","sb-count"),e.appendChild(this._countEl);const l=y("div","sb-cards");e.appendChild(l),this._renderCards(l,t)}_filteredSongs(e){const t=this._query.trim().toLowerCase();let s=nn().filter(a=>e?a.source==="user":a.source==="builtin");const n=[];for(const a of s){const r=this._meta(a);if(r&&!(!e&&this._genre!=="All"&&a.genre!==this._genre)&&!(this._difficulty!=="All"&&r.difficulty.label!==this._difficulty)){if(t){const c=`${r.title} ${r.composer} ${a.genre} ${r.key} ${r.rhythm}`.toLowerCase();if(!t.split(/\s+/).every(d=>c.includes(d)))continue}n.push({song:a,meta:r,progress:ps(a.id)})}}const o={recommended:(a,r)=>(r.progress.lastPlayed?1:0)-(a.progress.lastPlayed?1:0)||a.meta.difficulty.score-r.meta.difficulty.score,title:(a,r)=>a.meta.title.localeCompare(r.meta.title),easy:(a,r)=>a.meta.difficulty.score-r.meta.difficulty.score,hard:(a,r)=>r.meta.difficulty.score-a.meta.difficulty.score,mastery:(a,r)=>(r.progress.mastery||0)-(a.progress.mastery||0),recent:(a,r)=>(r.progress.lastPlayed||0)-(a.progress.lastPlayed||0),short:(a,r)=>a.meta.duration-r.meta.duration}[this._sort];return n.sort(o),n}_renderCards(e,t){var o;e.replaceChildren();const s=this._filteredSongs(t);if(this._countEl.textContent=`${s.length} song${s.length===1?"":"s"}`,s.length===0){e.appendChild(y("div","sb-empty",t?'No songs yet. Use "Find Online" or "Import" to add tunes, or load a MIDI file of any song you own.':"No songs match these filters."));return}const n=document.createDocumentFragment();for(const{song:a,meta:r,progress:c}of s){const d=y("button","sb-card");((o=this._selected)==null?void 0:o.id)===a.id&&d.classList.add("selected"),d.addEventListener("click",()=>{this._selected=a,e.querySelectorAll(".sb-card").forEach(M=>M.classList.toggle("selected",M===d)),this._renderDetail(),this.root.classList.add("detail-open")});const l=y("div","sb-ring"),h=Math.min(110,c.mastery||0);l.style.setProperty("--pct",String(Math.min(100,h))),l.appendChild(y("span",null,`${h}%`)),h>=100&&l.classList.add("mastered");const u=y("div","sb-card-info");u.append(y("div","sb-card-title",r.title)),u.append(y("div","sb-card-sub",r.composer||a.genre));const p=y("div","sb-card-tags");p.append(y("span","sb-pill sb-pill--genre",a.genre)),p.append(y("span","sb-pill",`${r.key} · ${r.meter}`)),p.append(y("span","sb-pill",on(r.duration))),u.appendChild(p);const m=y("div","sb-diff"),f=y("div","sb-diff-bars"),b=Math.ceil(r.difficulty.score/2);for(let M=1;M<=5;M++)f.appendChild(y("span",M<=b?"on":""));m.append(f,y("div","sb-diff-label",r.difficulty.label));const C=Object.values(c.medal||{});if(C.length){const M=["platinum","gold","silver","bronze"].find(x=>C.includes(x));m.appendChild(y("div",`sb-medal-dot sb-medal-dot--${M}`,"●"))}d.append(l,u,m),n.appendChild(d)}e.appendChild(n)}_renderDetail(){var W,Q,le,I;const e=this.detailPane;e.replaceChildren();const t=this._selected;if(!t){const z=y("div","sb-detail-empty");z.append(y("div","sb-detail-empty-title","Choose a song")),e.appendChild(z);return}let s,n;try{s=xt(t,this.tuningKey),n=this._meta(t)}catch(z){e.appendChild(y("div","sb-error",`This song could not be loaded: ${z.message}`));return}const o=ps(t.id),a=y("button","sb-detail-close","←  Songs");a.addEventListener("click",()=>this.root.classList.remove("detail-open")),e.appendChild(a),e.append(y("h2","sb-detail-title",n.title)),e.append(y("div","sb-detail-sub",[n.composer,t.genre].filter(Boolean).join(" · ")));const r=y("div","sb-stats"),c=(z,X)=>{const ie=y("div","sb-stat");ie.append(y("div","sb-stat-v",X),y("div","sb-stat-l",z)),r.appendChild(ie)};c("Difficulty",`${n.difficulty.score}/10`),c("Notes",String(n.notes)),c("Length",on(n.duration)),c("Tempo (bpm)",String(n.tempo)),c("Key",n.key),c("Positions",n.maxPosition>1?`1st–${n.maxPosition}${["","st","nd","rd"][n.maxPosition]||"th"}`:"1st"),e.appendChild(r),s.transpose&&e.appendChild(y("div","sb-note",`Transposed ${s.transpose>0?"up":"down"} ${Math.abs(s.transpose/12)} octave${Math.abs(s.transpose)>12?"s":""} to fit ${_e[this.tuningKey].label}.`));const d=y("div","sb-progress"),l=y("div","sb-mastery");l.append(y("div","sb-mastery-label","Mastery"));const h=y("div","sb-mastery-bar"),u=y("div","sb-mastery-fill");u.style.width=`${Math.min(100,o.mastery||0)/1.1}%`,(o.mastery||0)>100&&u.classList.add("over"),h.appendChild(u),l.append(h,y("div","sb-mastery-val",`${o.mastery||0}%`)),d.appendChild(l);const p=y("div","sb-levels");for(const z of s.phrases){const X=z.name.replace(" (repeat)",""),ie=((W=o.phraseLevels)==null?void 0:W[X])??0,me=(Q=o.phraseMastered)==null?void 0:Q[X],at=y("div","sb-level");at.title=`${z.name}: level ${ie}/${ue}${me?" (mastered)":""}`;const qt=y("div","sb-level-fill");qt.style.height=`${20+ie/ue*80}%`,me&&qt.classList.add("mastered"),at.appendChild(qt),p.appendChild(at)}d.appendChild(p);const m=y("div","sb-best"),f=o.bestScore||{},b=["easy","medium","hard","master"].filter(z=>f[z]).map(z=>{var X;return`${z[0].toUpperCase()+z.slice(1)} ${f[z].toLocaleString()}${(X=o.medal)!=null&&X[z]?` (${o.medal[z]})`:""}`}).join(" · ");m.textContent=`Plays: ${o.plays||0} · Best accuracy: ${o.bestAccuracy||0}% · Best streak: ${o.bestStreak||0}${b?` · ${b}`:""}`,d.appendChild(m),e.appendChild(d);const C=y("div","sb-modes"),M=y("div","sb-mode");M.append(y("div","sb-mode-title","Learn a Song"));const x=y("button","sb-btn sb-btn-primary","Play");x.addEventListener("click",()=>{var z;return(z=this.onPlay)==null?void 0:z.call(this,t,s,{mode:"learn"})}),M.appendChild(x),C.appendChild(M);const w=y("div","sb-mode");w.append(y("div","sb-mode-title","Score Attack"));const g=y("div","sb-btn-row");for(const[z,X]of[["easy","Easy"],["medium","Medium"],["hard","Hard"],["master","Master"]]){const ie=y("button","sb-btn",X);z==="master"&&!(((le=o.medal)==null?void 0:le.hard)==="gold"||((I=o.medal)==null?void 0:I.hard)==="platinum")&&(ie.title="Tip: earn Gold on Hard first. Master hides the notes as they approach."),ie.addEventListener("click",()=>{var me;return(me=this.onPlay)==null?void 0:me.call(this,t,s,{mode:"score",difficulty:z})}),g.appendChild(ie)}w.appendChild(g),C.appendChild(w);const G=y("div","sb-mode");G.append(y("div","sb-mode-title","Riff Repeater"));const v=y("div","sb-riff-grid"),D=s.phrases.map((z,X)=>({value:String(X),label:`${X+1}. ${z.name}`})),S=y("div","sb-dd sb-dd--small"),_=new ae(S,{placeholder:"From"});_.setItems(D),_.value="0";const F=y("div","sb-dd sb-dd--small"),L=new ae(F,{placeholder:"To"});L.setItems(D),L.value=String(Math.min(s.phrases.length-1,1));const k=y("div","sb-dd sb-dd--small"),B=new ae(k,{placeholder:"Level"});B.setItems([{value:"dynamic",label:"Dynamic"},...Array.from({length:ue+1},(z,X)=>({value:String(X),label:X===ue?`Level ${X} (all notes)`:`Level ${X}`}))]),B.value=String(ue);const T=(z,X)=>{const ie=y("label","sb-field");return ie.append(y("span","sb-label",z),X),ie};v.append(T("From",S),T("To",F),T("Level",k));const $=y("label","sb-field sb-field--wide");$.append(y("span","sb-label","Speed"));const j=y("input");j.type="range",j.min="25",j.max="125",j.step="5",j.value="70";const J=y("span","sb-speed-val","70%");j.addEventListener("input",()=>{J.textContent=`${j.value}%`}),$.append(j,J),v.appendChild($);const q=y("label","sb-check"),se=y("input");se.type="checkbox",se.checked=!0,q.append(se,y("span",null,"Speed Trainer")),v.appendChild(q),G.appendChild(v);const pe=y("button","sb-btn sb-btn-primary","Start loop");pe.addEventListener("click",()=>{var me;let z=Number(_.value||0),X=Number(L.value||0);X<z&&([z,X]=[X,z]);const ie=B.value==="dynamic"?"dynamic":Number(B.value);(me=this.onPlay)==null||me.call(this,t,s,{mode:"riff",riff:{from:z,to:X,level:ie,speed:Number(j.value),trainer:se.checked}})}),G.appendChild(pe),C.appendChild(G),e.appendChild(C);const ee=y("div","sb-detail-foot"),$e=y("button","sb-link","Reset progress");if($e.addEventListener("click",()=>{confirm(`Reset all progress for "${n.title}"?`)&&(Co(t.id),this.refresh())}),ee.appendChild($e),t.source==="user"){const z=y("button","sb-link sb-link--danger","Remove from My Songs");z.addEventListener("click",()=>{confirm(`Remove "${n.title}"?`)&&(_o(t.id),this._selected=null,this.refresh())}),ee.appendChild(z)}if(t.abc){const z=y("button","sb-link","View ABC");z.addEventListener("click",()=>{const X=y("pre","sb-abc",t.abc);z.replaceWith(X)}),ee.appendChild(z)}e.appendChild(ee)}openRiff(e,t,s){var o;const n=xt(e,this.tuningKey);(o=this.onPlay)==null||o.call(this,e,n,{mode:"riff",riff:{from:t,to:s,level:ue,speed:70,trainer:!0}})}_renderOnline(){const e=this.listPane,t=y("div","sb-online");t.append(y("div","sb-online-title","Search The Session")),t.append(y("p","sb-muted","Tens of thousands of traditional Irish, Scottish and other folk tunes, transcribed by the community at thesession.org. Search by name, or leave the box empty to browse the most popular tunes."));const s=y("div","sb-online-row"),n=y("input","sb-search");n.type="search",n.placeholder="e.g. Drowsy Maggie, Kesh, Butterfly…",n.value=this._onlineQuery||"";const o=y("div","sb-dd sb-dd--small"),a=new ae(o,{placeholder:"Any type"});a.setItems([{value:"",label:"Any type"},...Mo.map(h=>({value:h,label:h[0].toUpperCase()+h.slice(1)}))]),a.value=this._onlineType||"";const r=y("button","sb-btn sb-btn-primary","Search");s.append(n,o,r),t.appendChild(s);const c=y("div","sb-online-results");t.appendChild(c);const d=y("div","sb-credit");d.innerHTML='Contains information from <a href="https://thesession.org" target="_blank" rel="noopener">The Session</a>, made available under the <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">Open Database License (ODbL)</a>.',t.appendChild(d),e.appendChild(t);const l=async(h=1)=>{this._onlineQuery=n.value.trim(),this._onlineType=a.value,c.replaceChildren(y("div","sb-muted","Searching…"));try{const u=await So(this._onlineQuery,{type:this._onlineType,page:h});c.replaceChildren(),c.appendChild(y("div","sb-count",`${u.total.toLocaleString()} tunes · page ${u.page} of ${u.pages}`));for(const m of u.tunes){const f=y("div","sb-online-item");f.append(y("div","sb-online-name",m.name),y("span","sb-pill",m.type));const b=y("button","sb-btn","Open");b.addEventListener("click",()=>this._openSessionTune(m.id,f)),f.appendChild(b),c.appendChild(f)}const p=y("div","sb-btn-row");if(u.page>1){const m=y("button","sb-btn","← Prev");m.addEventListener("click",()=>l(u.page-1)),p.appendChild(m)}if(u.page<u.pages){const m=y("button","sb-btn","Next →");m.addEventListener("click",()=>l(u.page+1)),p.appendChild(m)}c.appendChild(p)}catch(u){c.replaceChildren(y("div","sb-error",`Could not reach The Session (${u.message}). Check your internet connection.`))}};r.addEventListener("click",()=>l(1)),n.addEventListener("keydown",h=>{h.key==="Enter"&&l(1)}),this._onlineAutoRun!==!1&&(this._onlineAutoRun=!1,l(1))}async _openSessionTune(e,t){const s=y("div","sb-online-settings");s.textContent="Loading…",t.after(s);try{const n=await Lo(e);s.replaceChildren(),s.appendChild(y("div","sb-muted",`${n.settings.length} setting${n.settings.length===1?"":"s"}. Each one is a different transcription:`)),n.settings.slice(0,12).forEach((a,r)=>{const c=y("div","sb-online-setting");let d="";try{const h=us(a.abc),u=xt({id:`session-${e}-${a.settingId}`,abc:a.abc},this.tuningKey);d=`${h.key.label} · ${u.notes.length} notes · ${u.difficulty.label}`}catch{d="unparseable"}c.append(y("span",null,`Setting ${r+1}`),y("span","sb-muted",d));const l=y("button","sb-btn sb-btn-primary","Add to My Songs");l.addEventListener("click",()=>{const h=Ut({title:n.name,abc:a.abc,origin:`The Session #${n.id}`});this._selected=h,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),c.appendChild(l),s.appendChild(c)});const o=y("a","sb-link","View on thesession.org ↗");o.href=n.url,o.target="_blank",o.rel="noopener",s.appendChild(o)}catch(n){s.textContent=`Failed to load tune: ${n.message}`}}_renderImport(){const e=this.listPane,t=y("div","sb-import");t.append(y("div","sb-online-title","Import songs")),t.append(y("p","sb-muted","Bring your own music. Load a MIDI file (any song you own: rock, pop, film, games…) and pick the melody track. Or paste or load ABC notation from sites like abcnotation.com. Imported songs stay in this browser under My Songs."));const s=y("div","sb-file-row"),n=y("input");n.type="file",n.accept=".mid,.midi,.abc,.txt,audio/midi,audio/x-midi",n.id="sb-file-input";const o=y("label","sb-btn sb-btn-primary","Choose MIDI / ABC file…");o.htmlFor="sb-file-input",s.append(o,n),t.appendChild(s);const a=y("div","sb-import-out");t.appendChild(a),n.addEventListener("change",async()=>{var h;const l=(h=n.files)==null?void 0:h[0];if(l){a.replaceChildren();try{if(/\.(mid|midi)$/i.test(l.name)){const u=await l.arrayBuffer(),p=To(u),{tracks:m,suggested:f}=No(p);if(m.length===0)throw new Error("No melodic tracks found");a.appendChild(y("div","sb-muted","Pick the track to play (the likely melody is highlighted):"));const b=l.name.replace(/\.(mid|midi)$/i,"");for(const C of m){const M=y("div","sb-online-setting");C.index===f&&M.classList.add("suggested"),M.append(y("span",null,C.name),y("span","sb-muted",`${C.family||"Instrument"} · ${C.count} notes`));const x=y("button","sb-btn sb-btn-primary","Add");x.addEventListener("click",()=>{const w=zo(p,C.index,`${b}${m.length>1?` (${C.name})`:""}`),g=Ut({title:w.title,parsed:w,origin:"MIDI import"});this._selected=g,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),M.appendChild(x),a.appendChild(M)}}else{const u=await l.text();this._importAbcText(u,a)}}catch(u){a.appendChild(y("div","sb-error",`Import failed: ${u.message}`))}n.value=""}}),t.appendChild(y("div","sb-label sb-label--block","Paste ABC notation"));const r=y("textarea","sb-abc-input");r.placeholder=`X:1
T:My Tune
M:4/4
L:1/8
Q:1/4=100
K:D
|:DEFG A2 FA|...`,r.rows=9,t.appendChild(r);const c=y("div","sb-import-out"),d=y("button","sb-btn sb-btn-primary","Add tune(s)");d.addEventListener("click",()=>this._importAbcText(r.value,c)),t.append(d,c),e.appendChild(t)}_importAbcText(e,t){t.replaceChildren();const s=io(e);if(s.length===0){t.appendChild(y("div","sb-error","No ABC tunes found. A tune needs at least a K: (key) line."));return}let n=0,o=null;for(const a of s)try{const r=us(a);if(r.notes.length<2)throw new Error("no notes");o=Ut({title:r.title,abc:a,origin:"ABC import"}),n++}catch(r){t.appendChild(y("div","sb-error",`Skipped a tune: ${r.message}`))}n&&(t.appendChild(y("div","sb-ok",`Added ${n} tune${n===1?"":"s"} to My Songs.`)),this._selected=o,this._view="mine",this.refresh(),this.root.classList.add("detail-open"))}findSong(e){return nn().find(t=>t.id===e)||null}updateProgress(){this._view==="library"||this._view==="mine"?this.refresh():this._renderDetail()}static parsedFor(e){return $s(e)}}const Po=[[/^(maj7|M7)/,[0,4,7,11]],[/^(m7|min7|-7)/,[0,3,7,10]],[/^(dim|°)/,[0,3,6]],[/^(aug|\+)/,[0,4,8]],[/^(sus4|sus)/,[0,5,7]],[/^sus2/,[0,2,7]],[/^(m|min|-)/,[0,3,7]],[/^7/,[0,4,7,10]],[/^6/,[0,4,7,9]],[/^/,[0,4,7]]],Ro={C:0,D:2,E:4,F:5,G:7,A:9,B:11};function Ko(i){const e=(i||"").match(/^([A-G])([#b]?)(.*)$/);if(!e)return null;const t=(Ro[e[1]]+(e[2]==="#"?1:e[2]==="b"?-1:0)+12)%12,s=e[3];for(const[n,o]of Po)if(n.test(s))return{root:t,intervals:o};return{root:t,intervals:[0,4,7]}}class As{constructor(e){this.ctx=e,this.master=e.createGain(),this.master.gain.value=.8,this.master.connect(e.destination),this.guideBus=e.createGain(),this.backingBus=e.createGain(),this.clickBus=e.createGain();for(const t of[this.guideBus,this.backingBus,this.clickBus])t.connect(this.master);this._active=new Set}setVolumes({guide:e,backing:t,click:s}){const n=this.ctx.currentTime;e!=null&&this.guideBus.gain.setTargetAtTime(e,n,.02),t!=null&&this.backingBus.gain.setTargetAtTime(t,n,.02),s!=null&&this.clickBus.gain.setTargetAtTime(s,n,.02)}_track(e,t){this._active.add(e),e.onended=()=>this._active.delete(e),e.stop(t)}note(e,t,s,n=.25){const o=this.ctx,a=Fe(e),r=o.createOscillator();r.type="sawtooth",r.frequency.value=a;const c=o.createOscillator(),d=o.createGain();c.frequency.value=5.5,d.gain.setValueAtTime(0,t),d.gain.linearRampToValueAtTime(a*.006,t+Math.min(.35,s)),c.connect(d).connect(r.frequency);const l=o.createBiquadFilter();l.type="lowpass",l.frequency.value=Math.min(5e3,a*5),l.Q.value=.8;const h=o.createGain(),u=Math.max(.06,s*.95);h.gain.setValueAtTime(1e-4,t),h.gain.linearRampToValueAtTime(n,t+.04),h.gain.setTargetAtTime(n*.75,t+.05,.1),h.gain.setTargetAtTime(1e-4,t+u,.04),r.connect(l).connect(h).connect(this.guideBus),r.start(t),c.start(t),this._track(r,t+u+.3),this._track(c,t+u+.3)}chord(e,t,s){const n=Ko(e);if(!n)return;const o=this.ctx,a=Math.max(.2,s);for(const d of n.intervals){const l=55+(n.root+d-7+12)%12+0,h=o.createOscillator();h.type="triangle",h.frequency.value=Fe(l);const u=o.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.linearRampToValueAtTime(.07,t+.08),u.gain.setTargetAtTime(1e-4,t+a-.05,.08),h.connect(u).connect(this.backingBus),h.start(t),this._track(h,t+a+.4)}const r=o.createOscillator();r.type="sine",r.frequency.value=Fe(36+n.root);const c=o.createGain();c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(.35,t+.01),c.gain.setTargetAtTime(1e-4,t+.05,Math.min(.5,a/2)),r.connect(c).connect(this.backingBus),r.start(t),this._track(r,t+a+.4)}drone(e,t,s){const n=this.ctx;for(const o of[43+(e-7+12)%12,50+(e-2+12)%12]){const a=n.createOscillator();a.type="triangle",a.frequency.value=Fe(o);const r=n.createGain();r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.06,t+.3),r.gain.setTargetAtTime(1e-4,t+s,.2),a.connect(r).connect(this.backingBus),a.start(t),this._track(a,t+s+1)}}click(e,t=!1,s=null){const n=this.ctx,o=n.createOscillator();o.type="square",o.frequency.value=t?1600:1100;const a=n.createGain();if(a.gain.setValueAtTime(t?.35:.2,e),a.gain.exponentialRampToValueAtTime(1e-4,e+.04),s!=null){const r=n.createGain();r.gain.value=s,o.connect(a).connect(r).connect(this.master)}else o.connect(a).connect(this.clickBus);o.start(e),this._track(o,e+.05)}stopAll(){for(const e of this._active)try{e.stop()}catch{}this._active.clear()}dispose(){this.stopAll(),this.master.disconnect()}}const jo={C:"#5fae6a",G:"#d9894a",D:"#5b93d6",A:"#d8b04a",E:"#cf5c5c",B:"#9b7fcf","F#":"#c97aa8","C#":"#5fb0a8",F:"#c97aa8"},an=["#d9894a","#5b93d6","#d8b04a","#cf5c5c","#9b7fcf","#5fae6a"],Ae="Georgia, 'Palatino Linotype', Palatino, serif",Zt=2.6,Xo=.16,rn=.14,ct={easy:{label:"Easy",level:1,strikes:5},medium:{label:"Medium",level:3,strikes:4},hard:{label:"Hard",level:ue,strikes:3},master:{label:"Master",level:ue,strikes:3,fade:!0}};function Ho(i,e){return jo[i==null?void 0:i.name]||an[e%an.length]}function N(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function cn(i){i=Math.max(0,i);const e=Math.floor(i/60),t=Math.floor(i%60);return`${e}:${String(t).padStart(2,"0")}`}function Ye(i){return i.name.replace(" (repeat)","")}class Qo{constructor(e,t){this.container=e,this.deps=t,this.onExit=null,this.onRiffRequest=null,this.settings=ms(),this._state="idle",this._freq=null,this._freqTime=0,this._raf=null,this._particles=[],this._popups=[],this._synth=null,this._cam=0,this._build(),this._onKey=s=>this._handleKey(s),this._onVisibility=()=>{document.hidden&&this._state==="playing"&&this.pause()},document.addEventListener("visibilitychange",this._onVisibility)}get active(){return this._state==="playing"||this._state==="tuning"||this._state==="paused"}_build(){const e=N("div","sp-root");this.root=e;const t=N("div","sp-hud"),s=N("div","sp-hud-left");this.hudTitle=N("div","sp-title"),this.hudSub=N("div","sp-sub"),s.append(this.hudTitle,this.hudSub);const n=N("div","sp-hud-stats"),o=d=>{const l=N("div","sp-stat"),h=N("div","sp-stat-value","0");return l.append(h,N("div","sp-stat-label",d)),n.appendChild(l),{box:l,v:h}};this.stScore=o("Score"),this.stMult=o("Multiplier"),this.stStreak=o("Streak"),this.stAcc=o("Accuracy"),this.stStrikes=o("Strikes"),t.append(s,n),this.timeline=N("canvas","sp-timeline");const a=N("div","sp-stage");this.canvas=N("canvas","sp-canvas"),a.appendChild(this.canvas),this.stage=a,this.overlay=N("div","sp-overlay hidden"),a.appendChild(this.overlay);const r=N("div","sp-controls");this.btnPause=N("button","sp-btn sp-btn-primary","Pause"),this.btnPause.addEventListener("click",()=>this._state==="paused"?this.resume():this.pause()),this.btnRestart=N("button","sp-btn","Restart"),this.btnRestart.addEventListener("click",()=>this.restart()),this.btnExit=N("button","sp-btn sp-exit","Library"),this.btnExit.addEventListener("click",()=>this.exit());const c=N("label","sp-speed");c.append(N("span",null,"Speed")),this.speedInput=N("input"),this.speedInput.type="range",this.speedInput.min="25",this.speedInput.max="125",this.speedInput.step="5",this.speedInput.value="100",this.speedVal=N("span","sp-speed-val","100%"),this.speedInput.addEventListener("input",()=>this._setSpeed(Number(this.speedInput.value)/100)),c.append(this.speedInput,this.speedVal),r.append(this.btnPause,this.btnRestart,c,this.btnExit),e.append(t,this.timeline,a,r),this.container.appendChild(e),this._ro=new ResizeObserver(()=>this._resize()),this._ro.observe(a),this._ro.observe(this.timeline)}_resize(){const e=window.devicePixelRatio||1,t=this.stage.getBoundingClientRect();this._w=Math.max(200,t.width),this._h=Math.max(160,t.height),this.canvas.width=Math.round(this._w*e),this.canvas.height=Math.round(this._h*e),this.canvas.style.width=this._w+"px",this.canvas.style.height=this._h+"px",this._dpr=e;const s=this.timeline.getBoundingClientRect();this.timeline.width=Math.round(Math.max(100,s.width)*e),this.timeline.height=Math.round(Math.max(10,s.height)*e)}start(e,t,s){var c,d;this.song=e,this.chart=t,this.opts={mode:"learn",difficulty:"hard",...s},this.settings=ms(),this.progress=ps(e.id),this.preset=_e[t.tuningKey],this.beatSec=60/t.tempo,this.notes=t.notes.map((l,h)=>({...l,i:h,sec:l.start*this.beatSec,durSec:l.dur*this.beatSec})),this.phrases=t.phrases.map(l=>({...l,sec:l.start*this.beatSec,endSec:l.end*this.beatSec})),this.endSec=t.totalBeats*this.beatSec;{const l=t.meter,h=l.num%3===0&&l.num>3;this._clickSec=(h?3*(4/l.den):4/l.den)*this.beatSec;const u=l.num*(4/l.den)*this.beatSec,p=Math.round(u/this._clickSec);this._countInSec=p>=3?u:u*2}this._barStartSecs=new Set(t.bars.map(l=>Math.round(l.start*this.beatSec*1e3)));const n=this.opts.mode;let o=1;n==="riff"&&(o=(((c=this.opts.riff)==null?void 0:c.speed)??100)/100),this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this.speed=o,this.title=e.title||t.title,this.hudTitle.textContent=this.title;const a=n==="learn"?"Learn a Song":n==="score"?`Score Attack · ${ct[this.opts.difficulty].label}`:"Riff Repeater";this.hudSub.textContent=`${a} · ${t.key.label} · ${t.meter.text} · ${Math.round(t.tempo)} bpm`,this.stMult.box.style.display=n==="score"?"":"none",this.stStrikes.box.style.display=n==="score"?"":"none",this.stScore.box.style.display=n==="learn"?"none":"",document.addEventListener("keydown",this._onKey),this._resize();const r=this.deps.getCtx();(d=r==null?void 0:r.resume)==null||d.call(r),this._resetRun(),this._pausedAt=null,this._anchorSong=0,this.settings.tuningCheck&&n!=="riff"?this._showTuningCheck():this._beginPlay(),this._loop()}_resetRun(){const e=this.opts.mode;this.score=0,this.streak=0,this.bestStreak=0,this.multiplier=1,this.hits=0,this.misses=0,this.perfects=0,this.strikes=0,this.consecMiss=0,this.failed=!1,this._particles=[],this._popups=[];for(const t of this.notes)t.state="pending",t.frames=0,t.firstMatch=null,t.cents=null,t.holdFrames=0;for(const t of this.phrases)t.level=null,t.evaluated=!1,t.hits=0,t.total=0,t.faded=!1;if(e==="riff"){const t=this.opts.riff;this.rangeStart=this.phrases[t.from].sec,this.rangeEnd=this.phrases[t.to].endSec,this.loopCount=0,this.loopStats=[]}else this.rangeStart=0,this.rangeEnd=this.endSec;this._levelByKey={};for(let t=0;t<this.phrases.length;t++){const s=Ye(this.phrases[t]);s in this._levelByKey||(this._levelByKey[s]=this.progress.phraseLevels[s]??0)}}_levelFor(e){const t=this.opts.mode;if(t==="score")return ct[this.opts.difficulty].level;if(t==="riff"){const s=this.opts.riff.level;return s==="dynamic"?this._levelByKey[Ye(this.phrases[e])]:s}return this._levelByKey[Ye(this.phrases[e])]}_isMasterFade(e){const t=this.opts.mode;return t==="score"?!!ct[this.opts.difficulty].fade:t==="learn"&&this.settings.masterMode?!!this.progress.phraseMastered[Ye(this.phrases[e])]:!1}_beginPlay(){this._hideOverlay(),this._resetRun();const e=this.deps.getCtx();e&&!this._synth?this._synth=new As(e):e&&this._synth&&this._synth.ctx!==e&&(this._synth.dispose(),this._synth=new As(e)),this._applyVolumes(),this._seek(this.rangeStart-this._countInSec),this._state="playing",this.btnPause.textContent="Pause",this.btnPause.disabled=!1}_applyVolumes(){if(!this._synth)return;const e=this.settings;this._synth.setVolumes({guide:e.guide?e.guideVolume:0,backing:e.backing?e.backingVolume:0,click:e.click?e.clickVolume:0})}_now(){const e=this.deps.getCtx();return e&&e.state==="running"?e.currentTime:performance.now()/1e3}_clockIsCtx(){const e=this.deps.getCtx();return!!(e&&e.state==="running")}_seek(e){var t;this._anchorSong=e,this._anchorClock=this._now(),this._anchorIsCtx=this._clockIsCtx(),this._scheduledUntil=e,(t=this._synth)==null||t.stopAll(),this._nextBeat=Math.ceil(e/this._clickSec-1e-6)}get songSec(){if(this._state==="paused"||this._state!=="playing")return this._pausedAt??this._anchorSong??0;if(this._anchorIsCtx!==this._clockIsCtx()){const e=this._anchorSong;this._seek(e)}return this._anchorSong+(this._now()-this._anchorClock)*this.speed}_setSpeed(e){const t=this.songSec;this.speed=e,this.speedVal.textContent=`${Math.round(e*100)}%`,this._state==="playing"&&this._seek(t)}pause(){var e;this._state==="playing"&&(this._pausedAt=this.songSec,this._state="paused",(e=this._synth)==null||e.stopAll(),this.btnPause.textContent="Resume",this._showPauseMenu())}resume(){if(this._state!=="paused")return;this._hideOverlay();const e=this._pausedAt-2*this.beatSec;this._state="playing",this._pausedAt=null,this._seek(Math.max(this.rangeStart-this._countInSec,e)),this.btnPause.textContent="Pause"}restart(){this.chart&&(this._pausedAt=null,this._beginPlay())}exit(){var e;this.stop(),(e=this.onExit)==null||e.call(this)}stop(){var e;this._state="idle",(e=this._synth)==null||e.stopAll(),this._hideOverlay(),document.removeEventListener("keydown",this._onKey),this._raf&&cancelAnimationFrame(this._raf),this._raf=null}_handleKey(e){e.target&&(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")||(e.code==="Space"?(e.preventDefault(),this._state==="playing"?this.pause():this._state==="paused"&&this.resume()):e.key==="Escape"?this._state==="playing"?this.pause():this.exit():(e.key==="r"||e.key==="R")&&this.restart())}update(e){this._freq=e,this._freqTime=performance.now(),this._state==="tuning"?this._updateTuning(e):this._state==="playing"&&this._judge(e)}_evalSec(){return this.songSec-this.settings.latencyMs/1e3*this.speed}_visible(e){const s=this.phrases[e.phrase].level??this._levelFor(e.phrase);return e.minLevel<=s}_judge(e){const t=this._evalSec(),s=Xo*this.speed,n=rn*this.speed,o=this.settings.tolerance;let a=null;e&&(a=69+12*Math.log2(e/440));for(const r of this.notes){if(r.state!=="pending"||r.sec<this.rangeStart-1e-6||r.sec>=this.rangeEnd-1e-6)continue;if(r.sec-s>t)break;if(!this._visible(r))continue;const c=r.sec+Math.max(Math.min(r.durSec,.6*this.speed),.12*this.speed)+n;if(t>c){this._registerMiss(r);continue}if(a==null)continue;const d=(a-r.midi)*100;if(Math.abs(d)<=o){r.firstMatch==null&&(r.firstMatch=t),r.frames++,r.cents=r.cents==null?d:r.cents*.6+d*.4;const l=r.durSec/this.speed<.18?1:2;r.frames>=l&&this._registerHit(r);break}}for(const r of this.notes)if(r.state==="hit"&&!(r.sec+r.durSec<t)){if(r.sec-s>t)break;r.holding=a!=null&&Math.abs((a-r.midi)*100)<=o}this._evaluatePhrases(t)}_registerHit(e){e.state="hit";const t=(e.firstMatch-e.sec)/this.speed,s=Math.abs(t)<.08&&Math.abs(e.cents??0)<20;e.grade=s?"perfect":"good",this.hits++,s&&this.perfects++,this.streak++,this.consecMiss=0,this.bestStreak=Math.max(this.bestStreak,this.streak),this.multiplier=Math.min(4,1+Math.floor(this.streak/10)),this.score+=(s?150:100)*this.multiplier;const n=this.phrases[e.phrase];n.hits++,n.total++;const o=this._notePos(e,0);this._burst(o.x,o.y,this._colorOf(e.string),s?22:12);let a=s?"Perfect":t<0?"Early":"Late";!s&&Math.abs(e.cents??0)>=20&&Math.abs(t)<.08&&(a=e.cents>0?"Sharp":"Flat"),this._popup(o.x,o.y-30,a,s?"#9fd8a4":"#f0d58a"),this.streak>0&&this.streak%25===0&&this._popup(this._w/2,this._h*.3,`${this.streak} note streak!`,"#f5f0e8",1.6)}_registerMiss(e){e.state="miss",this.misses++,this.streak=0,this.multiplier=1,this.consecMiss++;const t=this.phrases[e.phrase];t.total++;const s=this._notePos(e,0);this._popup(s.x,s.y-30,"Miss","#e48a8a"),this.opts.mode==="score"&&this.consecMiss>=3&&(this.consecMiss=0,this.strikes++,this._popup(this._w/2,this._h*.35,`STRIKE ${this.strikes}`,"#e06b6b",2),this.strikes>=ct[this.opts.difficulty].strikes&&(this.failed=!0,this._finish()))}_evaluatePhrases(e){const t=this.opts.mode;for(let s=0;s<this.phrases.length;s++){const n=this.phrases[s];if(n.level==null&&n.sec-Zt*this.speed<=this.songSec&&(n.level=this._levelFor(s),n.faded=this._isMasterFade(s)),n.evaluated||e<n.endSec+rn*this.speed+.05)continue;if(n.sec<this.rangeStart-1e-6||n.endSec>this.rangeEnd+1e-6){n.evaluated=!0;continue}if(n.evaluated=!0,n.total===0)continue;const o=n.hits/n.total;if(n.acc=o,t==="learn"||t==="riff"&&this.opts.riff.level==="dynamic"){const a=Ye(n),r=this._levelByKey[a];o>=.85&&r<ue?(this._levelByKey[a]=r+1,this._popup(this._w/2,this._h*.22,"LEVEL UP","#a9c8ee",1.8)):o>=.9&&r===ue?this.progress.phraseMastered[a]?n.faded&&(this.progress.phraseMasterCleared=this.progress.phraseMasterCleared||{},this.progress.phraseMasterCleared[a]=!0):(this.progress.phraseMastered[a]=!0,this._popup(this._w/2,this._h*.22,"PHRASE MASTERED","#c9b6ec",2)):o<.4&&r>0&&(this._levelByKey[a]=r-1,this._popup(this._w/2,this._h*.22,"Level down","#e8b98a",1.4))}}}_schedule(){var c;if(!this._synth||!this._clockIsCtx()||this._state!=="playing")return;const e=.3*this.speed,t=this._scheduledUntil,s=this.songSec+e;if(s<=t)return;const n=d=>this._anchorClock+(d-this._anchorSong)/this.speed,o=this._now(),a=this._clickSec;for(;this._nextBeat*a<s;){const d=this._nextBeat*a;if(d>=t-1e-6&&d<=this.rangeEnd+1e-6){const l=d<this.rangeStart-1e-6;if(this.settings.click||l){const h=l?!1:this._barStartSecs.has(Math.round(d*1e3)),u=n(d);u>=o-.01&&this._synth.click(u,h,l&&!this.settings.click?this.settings.clickVolume:null)}}this._nextBeat++}for(const d of this.notes){if(d.sec<t||d.sec>=s||d.sec<this.rangeStart-1e-6||d.sec>=this.rangeEnd-1e-6||!this._visible(d))continue;const l=n(d.sec);l>=o-.01&&this._synth.note(d.midi,l,d.durSec/this.speed)}const r=this.chart.chords;if(r.length>0)for(let d=0;d<r.length;d++){const l=r[d],h=l.start*this.beatSec;if(h<t||h>=s||h<this.rangeStart-1e-6||h>=this.rangeEnd-1e-6)continue;const u=(((c=r[d+1])==null?void 0:c.start)??this.chart.totalBeats)*this.beatSec,p=n(h);p>=o-.01&&this._synth.chord(l.symbol,p,Math.min(u,this.rangeEnd)/this.speed-h/this.speed)}else for(const d of this.chart.bars){const l=d.start*this.beatSec;if(l<t||l>=s||l<this.rangeStart-1e-6||l>=this.rangeEnd-1e-6)continue;const h=n(l);h>=o-.01&&this._synth.drone(this.chart.key.tonicPc,h,d.dur*this.beatSec/this.speed)}this._scheduledUntil=s}_loop(){this._raf&&cancelAnimationFrame(this._raf);const e=()=>{this._raf=requestAnimationFrame(e),this._state==="playing"&&(performance.now()-this._freqTime>100&&this._judge(null),this._schedule(),this._checkEnd()),this._render(),this._renderTimeline(),this._updateHud()};e()}_checkEnd(){const e=this.songSec;if(this.opts.mode==="riff"){e>=this.rangeEnd+.4*this.speed&&this._riffLoop();return}e>=this.endSec+1.2*this.speed&&this._finish()}_riffLoop(){const e=this.opts.riff;let t=0,s=0;for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state==="hit"&&s++,(o.state==="hit"||o.state==="miss")&&t++);const n=t?s/t:0;if(this.loopCount++,this.loopStats.push({acc:n,speed:this.speed}),e.trainer&&n>=.9&&this.speed<1){const o=Math.min(1,Math.round((this.speed+.05)*100)/100);this.speed=o,this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this._popup(this._w/2,this._h*.25,`Speed up → ${Math.round(o*100)}%`,"#a9c8ee",1.8)}this._popup(this._w/2,this._h*.4,`Loop ${this.loopCount}: ${Math.round(n*100)}%`,"#f5f0e8",1.6);for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state="pending",o.frames=0,o.firstMatch=null,o.cents=null);for(const o of this.phrases)o.evaluated=!1,o.hits=0,o.total=0,o.level=null;this._saveDynamicLevels(),this._seek(this.rangeStart-2*this.beatSec)}_saveDynamicLevels(){(this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic")&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery(),sn(this.song.id,this.progress))}_recomputeMastery(){var s;const e=Object.keys(this._levelByKey);if(e.length===0)return;let t=0;for(const n of e){let a=(this._levelByKey[n]??0)/ue*100;this.progress.phraseMastered[n]&&(a=100),(s=this.progress.phraseMasterCleared)!=null&&s[n]&&(a=110),t+=a}this.progress.mastery=Math.round(t/e.length)}_finish(){var a;if(this._state==="results")return;this._pausedAt=this.songSec,this._state="results",this.btnPause.disabled=!0,(a=this._synth)==null||a.stopAll();const e=this.hits+this.misses,t=e?this.hits/e:0,s=this.progress;s.plays=(s.plays||0)+1,s.lastPlayed=Date.now(),s.bestAccuracy=Math.max(s.bestAccuracy||0,Math.round(t*100)),s.bestStreak=Math.max(s.bestStreak||0,this.bestStreak);let n=null,o=!1;if(this.opts.mode==="score"){const r=this.opts.difficulty;this.failed||(n=t>=.98?"platinum":t>=.9?"gold":t>=.75?"silver":t>=.5?"bronze":null),(s.bestScore[r]||0)<this.score&&(s.bestScore[r]=this.score,o=!0);const c={bronze:1,silver:2,gold:3,platinum:4};n&&c[n]>(c[s.medal[r]]||0)&&(s.medal[r]=n)}this.opts.mode==="learn"&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery()),sn(this.song.id,s),this._showResults({acc:t,medal:n,newBest:o})}_colorOf(e){var t;return Ho((t=this.preset)==null?void 0:t.strings[e],e)}_geometry(){const e=this._w,t=this._h,s=this.preset?this.preset.strings.length:4,n=t<360,o=t*(n?.56:.6),a=t*.86,r=(a-o)/Math.max(1,s-1||1),c=a+r*.55,d={x:e/2,y:t*.04},l=e<520?7:9,h=Math.max(26,e*.08),u=(e-h-Math.max(12,e*.08))/l,p=(1/.1-1)/(Zt*this.speed);return{W:e,H:t,nStr:s,nearTop:o,nearBottom:a,rowH:r,floorY:c,vp:d,span:l,left:h,colW:u,k:p}}_project(e,t,s,n){const o=1/(1+Math.max(-.4/n.k,s)*n.k);return{x:n.vp.x+(e-n.vp.x)*o,y:n.vp.y+(t-n.vp.y)*o,f:o}}_rowY(e,t){return t.nearTop+e*t.rowH}_colX(e,t){return t.left+(e-this._cam+.5)*t.colW}_notePos(e,t){const s=this._geometry();return this._project(this._colX(e.offset,s),this._rowY(e.string,s),t,s)}_render(){const e=this.canvas.getContext("2d");if(!e||!this._w)return;const t=this._dpr||1;e.setTransform(t,0,0,t,0,0);const s=this._geometry(),{W:n,H:o}=s,a=e.createLinearGradient(0,0,0,o);if(a.addColorStop(0,"#111a2e"),a.addColorStop(.6,"#1a2744"),a.addColorStop(1,"#1e3a6e"),e.fillStyle=a,e.fillRect(0,0,n,o),!this.chart)return;const r=this.songSec,c=this._state==="playing"?this._evalSec():r,d=Zt*this.speed;let l=1/0,h=-1/0,u=null;for(const B of this.notes)if(!(B.sec+B.durSec<r-.2)){if(B.sec>r+d*.8)break;this._visible(B)&&(u===null&&B.offset>0&&(u=B.base),B.offset>0&&(l=Math.min(l,B.offset),h=Math.max(h,B.offset)))}let p=this._cam;l!==1/0&&(l-1<this._cam&&(p=Math.max(0,l-1)),h+1>this._cam+s.span&&(p=Math.max(0,h+1-s.span)),h<=s.span-1&&(p=0)),this._cam+=(p-this._cam)*.08,this._anchorBase=u??this._anchorBase??0;const m=B=>B-r,f=Math.floor(this._cam),b=Math.ceil(this._cam+s.span),C=this._project(this._colX(f-.5,s),s.floorY,0,s),M=this._project(this._colX(b+.5,s),s.floorY,0,s),x=this._project(this._colX(f-.5,s),s.floorY,d,s),w=this._project(this._colX(b+.5,s),s.floorY,d,s),g=e.createLinearGradient(0,x.y,0,C.y);g.addColorStop(0,"rgba(236,229,216,0)"),g.addColorStop(1,"rgba(236,229,216,0.07)"),e.fillStyle=g,e.beginPath(),e.moveTo(C.x,C.y),e.lineTo(M.x,M.y),e.lineTo(w.x,w.y),e.lineTo(x.x,x.y),e.closePath(),e.fill();const G=this._anchorBase;{const B=this._project(this._colX(G+.5,s),s.floorY,0,s),T=this._project(this._colX(G+8.5,s),s.floorY,0,s),$=this._project(this._colX(G+8.5,s),s.floorY,d*.6,s),j=this._project(this._colX(G+.5,s),s.floorY,d*.6,s),J=e.createLinearGradient(0,j.y,0,B.y);J.addColorStop(0,"rgba(196,154,42,0)"),J.addColorStop(1,"rgba(196,154,42,0.14)"),e.fillStyle=J,e.beginPath(),e.moveTo(B.x,B.y),e.lineTo(T.x,T.y),e.lineTo($.x,$.y),e.lineTo(j.x,j.y),e.closePath(),e.fill()}for(let B=f;B<=b+1;B++){const T=this._project(this._colX(B-.5,s),s.floorY,0,s),$=this._project(this._colX(B-.5,s),s.floorY,d,s),j=B-G===2||B-G===4||B-G===5||B-G===7;e.strokeStyle=j?"rgba(236,229,216,0.25)":"rgba(236,229,216,0.1)",e.lineWidth=1,e.beginPath(),e.moveTo(T.x,T.y),e.lineTo($.x,$.y),e.stroke()}const v=Math.floor(r/this.beatSec),D=Math.ceil((r+d)/this.beatSec),S=this.chart.bars,_=new Set(S.map(B=>Math.round(B.start*1e3)));for(let B=v;B<=D;B++){const T=B*this.beatSec,$=m(T);if($<-.05||$>d)continue;const j=_.has(Math.round(B*1e3)),J=this._project(this._colX(f-.5,s),s.floorY,$,s),q=this._project(this._colX(b+.5,s),s.floorY,$,s);e.strokeStyle=j?"rgba(236,229,216,0.38)":"rgba(236,229,216,0.12)",e.lineWidth=j?2*J.f+.5:1,e.beginPath(),e.moveTo(J.x,J.y),e.lineTo(q.x,q.y),e.stroke()}e.textAlign="left";for(const B of this.phrases){const T=m(B.sec);if(T<0||T>d)continue;const $=this._project(this._colX(b+.6,s),s.floorY,T,s);e.fillStyle="rgba(236,229,216,0.65)",e.font=`600 ${Math.max(9,14*$.f)}px ${Ae}`,e.fillText(B.name,Math.min(n-60,$.x+4),$.y-4)}const F=s.nStr;for(let B=0;B<F;B++){const T=this._rowY(B,s),$=this._project(this._colX(f-.5,s),T,0,s),j=this._project(this._colX(b+.5,s),T,0,s);e.strokeStyle=this._colorOf(B),e.globalAlpha=.85,e.lineWidth=2.5+(F-B)*.5,e.beginPath(),e.moveTo($.x,T),e.lineTo(j.x,T),e.stroke(),e.globalAlpha=1,e.fillStyle=this._colorOf(B),e.font=`700 13px ${Ae}`,e.textAlign="left",e.fillText(this.preset.strings[B].name,6,T+4)}e.textAlign="center",e.font=`600 11px ${Ae}`;for(let B=Math.max(0,f);B<=b;B++){const T=this._colX(B,s),$=B-G;e.fillStyle=$>=1&&$<=8?"rgba(232,206,140,0.9)":"rgba(236,229,216,0.4)",e.fillText(String(B),T,s.floorY+14)}e.fillStyle="rgba(232,206,140,0.9)",e.font=`600 11px ${Ae}`,e.textAlign="left",e.fillText(`${po(this._positionOfBase(G))} position`,10,38);const L=[];for(const B of this.notes)if(!(B.sec+B.durSec<r-.4*this.speed)){if(B.sec>r+d)break;B.sec<this.rangeStart-1e-6||B.sec>=this.rangeEnd-1e-6||this._visible(B)&&L.push(B)}for(let B=L.length-1;B>=0;B--)this._drawNote(e,L[B],r,s,d);if(this._drawPitchCursor(e,s,c),this._drawFx(e),this._state==="playing"&&r<this.rangeStart){const B=Math.ceil((this.rangeStart-r)/this._clickSec-1e-6);B>0&&(e.fillStyle="rgba(245,240,232,0.92)",e.font=`700 ${Math.min(96,o*.22)}px ${Ae}`,e.textAlign="center",e.fillText(String(B),n/2,o*.4))}const k=this.phrases.find(B=>r>=B.sec&&r<B.endSec);if(e.textAlign="left",e.fillStyle="rgba(236,229,216,0.85)",e.font=`600 13px ${Ae}`,k){const B=k.level??this._levelFor(this.phrases.indexOf(k)),T=this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic"?` · Level ${B}/${ue}`:"";e.fillText(`${k.name}${T}${k.faded?" · MASTER MODE":""}`,10,20)}e.textAlign="right",e.fillText(`${cn(Math.max(0,r)/this.speed)} / ${cn(this.endSec/this.speed)}`,n-10,20)}_positionOfBase(e){const t=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];return t[Math.max(0,Math.min(t.length-1,Math.round(e)))]}_drawNote(e,t,s,n,o){const a=t.sec-s,r=t.sec+t.durSec-s,c=this._colorOf(t.string),d=this._rowY(t.string,n),l=t.offset===0,h=Math.floor(this._cam),u=Math.ceil(this._cam+n.span);let p=1;if(this.phrases[t.phrase].faded&&(p=Math.max(0,Math.min(1,(a/o-.35)/.25))),t.state==="miss"&&(p*=.35),p<=.01&&t.state!=="hit")return;if(e.save(),e.globalAlpha=p,t.durSec>.3*this.beatSec*2||t.durSec/this.speed>.35){const g=Math.max(0,a),G=Math.min(o,r);if(G>g){const v=l?null:this._colX(t.offset,n),D=l?null:n.colW*.22,S=l?null:this._project(v-D,d,g,n),_=l?null:this._project(v+D,d,g,n),F=l?null:this._project(v+D,d,G,n),L=l?null:this._project(v-D,d,G,n);if(e.fillStyle=c,e.globalAlpha=p*(t.state==="hit"?t.holding?.85:.45:.4),!l)e.beginPath(),e.moveTo(S.x,S.y),e.lineTo(_.x,_.y),e.lineTo(F.x,F.y),e.lineTo(L.x,L.y),e.closePath(),e.fill();else{const k=this._project(this._colX(h,n),d,g,n),B=this._project(this._colX(u,n),d,g,n),T=this._project(this._colX(h,n),d,G,n),$=this._project(this._colX(u,n),d,G,n);e.globalAlpha=p*.18,e.beginPath(),e.moveTo(k.x,k.y),e.lineTo(B.x,B.y),e.lineTo($.x,$.y),e.lineTo(T.x,T.y),e.closePath(),e.fill()}e.globalAlpha=p}}if(t.state==="hit"){e.restore();return}a<-.02&&t.state;const f=Math.max(0,a);if(l){const g=this._project(this._colX(h+.1,n),d,f,n),G=this._project(this._colX(u-.1,n),d,f,n),v=n.rowH*.32*g.f+3;if(e.fillStyle=c,e.globalAlpha=p*.85,this._roundRect(e,g.x,g.y-v/2,G.x-g.x,v,v/2),e.fill(),e.globalAlpha=p,e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,18*g.f)}px ${Ae}`,e.textAlign="center",e.fillText("0",(g.x+G.x)/2,g.y+6*g.f),this.settings.showNoteNames&&g.f>.35){const D=Lt(t.midi);e.fillStyle="rgba(255,255,255,0.85)",e.font=`600 ${Math.max(8,12*g.f)}px ${Ae}`,e.fillText(`${D.name}${D.octave}`,(g.x+G.x)/2+40*g.f,g.y-v)}e.restore();return}const b=this._project(this._colX(t.offset,n),d,f,n),C=this._project(this._colX(t.offset,n),n.floorY,f,n),M=n.colW*.78*b.f,x=Math.min(n.rowH*.8,n.colW*.6)*b.f+4;e.strokeStyle=c,e.globalAlpha=p*.35,e.lineWidth=Math.max(1,3*b.f),e.beginPath(),e.moveTo(b.x,b.y),e.lineTo(C.x,C.y),e.stroke(),e.fillStyle=c,e.globalAlpha=p*.25,e.beginPath(),e.ellipse(C.x,C.y,M*.45,3*b.f+1,0,0,Math.PI*2),e.fill(),e.globalAlpha=p;const w=e.createLinearGradient(0,b.y-x/2,0,b.y+x/2);if(w.addColorStop(0,"#f5f0e8"),w.addColorStop(.25,c),w.addColorStop(1,c),e.fillStyle=w,this._roundRect(e,b.x-M/2,b.y-x/2,M,x,Math.min(8,x/3)),e.fill(),e.strokeStyle=t.state==="miss"?"#e06b6b":"rgba(245,240,232,0.9)",e.lineWidth=Math.max(1,2*b.f),e.stroke(),e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,x*.62)}px ${Ae}`,e.textAlign="center",e.fillText(String(t.finger),b.x,b.y+x*.22),this.settings.showNoteNames&&b.f>.3){const g=Lt(t.midi);e.fillStyle="rgba(255,255,255,0.9)",e.font=`600 ${Math.max(8,12*b.f)}px ${Ae}`,e.fillText(`${g.name}${g.octave}`,b.x,b.y-x/2-4*b.f)}e.restore()}_drawPitchCursor(e,t,s){if(!(this._freq&&performance.now()-this._freqTime<150))return;const o=69+12*Math.log2(this._freq/440);let a=null;for(const p of this.notes)if(!(p.state!=="pending"||!this._visible(p))&&!(p.sec+p.durSec<s-.2)){a=p;break}let r;if(a&&Math.abs(a.sec-s)<1.2*this.speed)r=a.string;else{r=0;const p=this.chart.openMidis;for(let m=p.length-1;m>=0;m--)if(o>=p[m]-.5){r=m;break}}const c=o-this.chart.openMidis[r];if(c<-1||c>20)return;const d=this._colX(c,t),l=this._rowY(r,t);let h="#c9d3e6",u="";if(a&&a.string===r){const p=(o-a.midi)*100;Math.abs(p)<=this.settings.tolerance?h="#8fd19a":h="#e8b25f",Math.abs(p)<150&&(u=`${p>0?"+":""}${Math.round(p)}¢`)}e.save(),e.shadowColor=h,e.shadowBlur=16,e.strokeStyle=h,e.lineWidth=3,e.beginPath(),e.arc(d,l,11,0,Math.PI*2),e.stroke(),e.restore(),u&&(e.fillStyle=h,e.font=`700 11px ${Ae}`,e.textAlign="center",e.fillText(u,d,l+26))}_roundRect(e,t,s,n,o,a){e.beginPath(),e.moveTo(t+a,s),e.arcTo(t+n,s,t+n,s+o,a),e.arcTo(t+n,s+o,t,s+o,a),e.arcTo(t,s+o,t,s,a),e.arcTo(t,s,t+n,s,a),e.closePath()}_burst(e,t,s,n){for(let o=0;o<n;o++){const a=Math.random()*Math.PI*2,r=1.5+Math.random()*4;this._particles.push({x:e,y:t,vx:Math.cos(a)*r,vy:Math.sin(a)*r-2,life:1,color:s})}}_popup(e,t,s,n,o=1){this._popups.push({x:e,y:t,text:s,color:n,life:1,scale:o})}_drawFx(e){for(const t of this._particles)t.x+=t.vx,t.y+=t.vy,t.vy+=.15,t.life-=.03,e.globalAlpha=Math.max(0,t.life),e.fillStyle=t.color,e.fillRect(t.x-2,t.y-2,4,4);this._particles=this._particles.filter(t=>t.life>0),e.textAlign="center";for(const t of this._popups)t.y-=.6,t.life-=.018,e.globalAlpha=Math.max(0,Math.min(1,t.life*1.5)),e.fillStyle=t.color,e.font=`800 ${Math.round(15*t.scale)}px ${Ae}`,e.fillText(t.text,t.x,t.y);this._popups=this._popups.filter(t=>t.life>0).slice(-14),e.globalAlpha=1}_renderTimeline(){const e=this.timeline,t=e.getContext("2d");if(!t||!this.chart)return;const s=this._dpr||1,n=e.width/s,o=e.height/s;t.setTransform(s,0,0,s,0,0),t.clearRect(0,0,n,o),t.fillStyle="#e2dace",t.fillRect(0,0,n,o);const a=this.endSec||1;for(let c=0;c<this.phrases.length;c++){const d=this.phrases[c],l=d.sec/a*n,h=d.endSec/a*n,u=d.level??this._levelFor(c),p=Ye(d),m=this.opts.mode==="learn"&&this.progress.phraseMastered[p],f=d.sec>=this.rangeStart-1e-6&&d.endSec<=this.rangeEnd+1e-6,b=.25+.75*(u/ue);t.fillStyle=f?m?"#6b4c9a":d.evaluated&&d.acc!=null?d.acc>=.85?"#228b22":d.acc>=.5?"#c49a2a":"#b83a3a":"#5a6a88":"rgba(90,106,136,0.25)",t.fillRect(l+1,o-o*b,Math.max(1,h-l-2),o*b)}const r=Math.max(0,this.songSec)/a*n;t.fillStyle="#1a2744",t.fillRect(r-1,0,2,o)}_updateHud(){if(!this.chart||this._state==="idle")return;const e=(this.hits||0)+(this.misses||0);this.stScore.v.textContent=(this.score||0).toLocaleString(),this.stMult.v.textContent=`×${this.multiplier||1}`,this.stStreak.v.textContent=String(this.streak||0),this.stAcc.v.textContent=e?`${Math.round(this.hits/e*100)}%`:"—";const t=this.opts.mode==="score"?ct[this.opts.difficulty].strikes:0;this.stStrikes.v.textContent=t?`${"✕".repeat(this.strikes||0)}${"·".repeat(Math.max(0,t-(this.strikes||0)))}`:""}_hideOverlay(){this.overlay.classList.add("hidden"),this.overlay.replaceChildren()}_showOverlay(...e){this.overlay.replaceChildren(...e),this.overlay.classList.remove("hidden")}_showTuningCheck(){this._state="tuning";const e=N("div","sp-card");e.append(N("h3",null,"Tune Up")),e.append(N("p","sp-muted",`Play each open string. This song is arranged for ${this.preset.label}.`));const t=N("div","sp-tune-list");this._tuneRows=this.preset.strings.map((a,r)=>{const c=N("div","sp-tune-row"),d=N("span","sp-tune-name",`${a.name}${a.octave}`);d.style.color=this._colorOf(r);const l=N("div","sp-tune-meter"),h=N("div","sp-tune-needle");l.appendChild(h);const u=N("span","sp-tune-val","—");return c.append(d,l,u),t.appendChild(c),{row:c,needle:h,val:u,freq:a.frequency,okFrames:0,done:!1}}),e.appendChild(t);const s=N("div","sp-card-btns"),n=N("button","sp-btn sp-btn-primary","Start song");n.addEventListener("click",()=>this._beginPlay());const o=N("button","sp-btn","Always skip tuning");o.addEventListener("click",()=>{this.settings.tuningCheck=!1,Vt(this.settings),this._beginPlay()}),s.append(n,o),e.appendChild(s),this._showOverlay(e)}_updateTuning(e){if(this._tuneRows){for(const t of this._tuneRows){if(!e)continue;const s=1200*Math.log2(e/t.freq);if(Math.abs(s)>80)continue;const n=Math.max(-50,Math.min(50,s));t.needle.style.left=`${50+n}%`,t.val.textContent=`${s>0?"+":""}${Math.round(s)}¢`,Math.abs(s)<8?t.okFrames++:t.okFrames=Math.max(0,t.okFrames-1),t.okFrames>12&&!t.done&&(t.done=!0,t.row.classList.add("ok"),t.val.textContent="✓ in tune")}this._tuneRows.every(t=>t.done)&&(this._tuneRows=null,setTimeout(()=>{this._state==="tuning"&&this._beginPlay()},600))}}_showPauseMenu(){const e=N("div","sp-card");e.append(N("h3",null,"Paused"));const t=N("div","sp-card-btns sp-card-btns--col"),s=N("button","sp-btn sp-btn-primary","Resume");s.addEventListener("click",()=>this.resume());const n=N("button","sp-btn","Restart");n.addEventListener("click",()=>this.restart());const o=N("button","sp-btn","Riff Repeater this phrase");o.addEventListener("click",()=>{var f;const p=this._pausedAt??0;let m=this.phrases.findIndex(b=>p>=b.sec&&p<b.endSec);m<0&&(m=0),this.stop(),(f=this.onRiffRequest)==null||f.call(this,this.song,m,m)});const a=N("button","sp-btn","Back to library");a.addEventListener("click",()=>this.exit()),t.append(s,n,o,a),e.appendChild(t);const r=N("label","sp-setting");r.append(N("span",null,"Latency offset"));const c=N("input");c.type="range",c.min="0",c.max="300",c.step="10",c.value=String(this.settings.latencyMs);const d=N("span",null,`${this.settings.latencyMs} ms`);c.addEventListener("input",()=>{this.settings.latencyMs=Number(c.value),d.textContent=`${c.value} ms`,Vt(this.settings)}),r.append(c,d);const l=N("label","sp-setting");l.append(N("span",null,"Pitch tolerance"));const h=N("input");h.type="range",h.min="10",h.max="60",h.step="5",h.value=String(this.settings.tolerance);const u=N("span",null,`±${this.settings.tolerance}¢`);h.addEventListener("input",()=>{this.settings.tolerance=Number(h.value),u.textContent=`±${h.value}¢`,Vt(this.settings)}),l.append(h,u),e.append(r,l),this._showOverlay(e)}_showResults({acc:e,medal:t,newBest:s}){const n=N("div","sp-card sp-results"),o=this.failed?"Song Failed":"Song Complete";n.append(N("h3",null,o)),n.append(N("div","sp-muted",this.title));const a=N("div","sp-res-grid"),r=(p,m)=>{const f=N("div","sp-res-item");f.append(N("div","sp-res-value",m),N("div","sp-res-label",p)),a.appendChild(f)};if(r("Accuracy",`${Math.round(e*100)}%`),r("Notes hit",`${this.hits}/${this.hits+this.misses}`),r("Best streak",String(this.bestStreak)),r("Perfect",String(this.perfects)),this.opts.mode==="score"&&r("Score",this.score.toLocaleString()),this.opts.mode==="learn"&&r("Mastery",`${this.progress.mastery}%`),n.appendChild(a),t){const p=N("div",`sp-medal sp-medal--${t}`,`${t.toUpperCase()} MEDAL`);n.appendChild(p)}s&&n.appendChild(N("div","sp-newbest","New high score!"));const c=N("div","sp-res-phrases");let d=null;this.phrases.forEach((p,m)=>{if(p.total===0)return;const f=p.hits/p.total;(!d||f<d.a)&&(d={i:m,a:f});const b=N("div","sp-res-phrase");b.title=`${p.name}: ${Math.round(f*100)}%`;const C=N("div","sp-res-phrase-fill");C.style.height=`${Math.max(6,f*100)}%`,C.style.background=f>=.85?"var(--green)":f>=.5?"var(--yellow)":"var(--red)",b.appendChild(C),c.appendChild(b)}),n.appendChild(c);const l=N("div","sp-card-btns"),h=N("button","sp-btn sp-btn-primary","Play again");if(h.addEventListener("click",()=>this.restart()),l.appendChild(h),d&&d.a<.9){const p=N("button","sp-btn",`Practice "${this.phrases[d.i].name}"`);p.addEventListener("click",()=>{var m;this.stop(),(m=this.onRiffRequest)==null||m.call(this,this.song,d.i,d.i)}),l.appendChild(p)}const u=N("button","sp-btn","Library");u.addEventListener("click",()=>this.exit()),l.appendChild(u),n.appendChild(l),this._showOverlay(n)}static noteFreq(e){return Fe(e)}}const qo={C:0,D:2,E:4,F:5,G:7,A:9,B:11},Wo=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"],Vo=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"],He=[{name:"G",midi:55},{name:"D",midi:62},{name:"A",midi:69},{name:"E",midi:76}],Uo={G:0,D:1,A:2,E:3};function qe(i){const e=/^([A-Ga-g])([#b♯♭]?)(-?\d)$/.exec(i);if(!e)throw new Error(`Bad note "${i}"`);const t=e[2]==="#"||e[2]==="♯"?1:e[2]==="b"||e[2]==="♭"?-1:0;return(Number(e[3])+1)*12+qo[e[1].toUpperCase()]+t}function Jo(i,e=!1){return`${(e?Vo:Wo)[(i%12+12)%12]}${Math.floor(i/12)-1}`}function Yo(i,e=1){const t=[];for(const s of i.trim().split(/\s+/)){if(!s||s==="|")continue;let n=s,o=e,a=null;const r=n.indexOf(":");r>=0&&(o=Number(n.slice(r+1)),n=n.slice(0,r));let c=null;const d=n.indexOf("^");d>=0&&(c=Number(n.slice(d+1)),n=n.slice(0,d));const l=n.indexOf("@");if(l>=0&&(a=Uo[n.slice(l+1).toUpperCase()],n=n.slice(0,l)),n==="r"){t.push({midi:null,midis:[],beats:o,string:null,pos:null,flat:!1,rest:!0});continue}const h=n.split("+"),u=h.map(qe);t.push({midi:u[0],midis:u,beats:o,string:a,pos:c,flat:h.some(p=>/b|♭/.test(p.slice(1))),rest:!1})}return t}const ln=19,dn=[1,1,1,2,2,3,3,4,5,5,6,6,7,8,8,9,9,10,10,11];function Zo(i){return i===-1||i===0?1:i===1||i===2?2:i===3||i===4?3:i===5||i===6?4:null}function es(i){return dn[Math.max(0,Math.min(dn.length-1,i))]}function ea(i,e={}){const t=e.minPos??1,s=e.maxPos??11,n=i.filter(d=>!d.rest);if(n.length===0)return i;const o=n.map(d=>{const l=[],h=d.midis.length>1?Math.min(...d.midis):d.midi;for(let u=0;u<4;u++){if(d.string!=null&&d.string!==u)continue;const p=h-He[u].midi;if(!(p<0)){if(p===0&&!e.noOpen){for(let m=1;m<=ln;m++){const f=es(m);f<t||f>s||d.pos!=null&&f!==d.pos||l.push({s:u,h:m,finger:0,cost:m>=5?.8:0,open:!0})}continue}for(let m=1;m<=ln;m++){const f=es(m);if(d.pos!=null?f!==d.pos:f<t||f>s)continue;const b=Zo(p-m);if(b==null)continue;let C=.04*m+(f>1?.6:0);const M=p-m;M===6&&(C+=1.2),M===5&&m<=2&&u<3&&(C+=.8),M===-1&&(C+=.25),m===1&&(C+=.2),(m===6||m===9||m===11)&&(C+=.3),l.push({s:u,h:m,finger:b,cost:C,open:!1})}}}return l.length===0&&l.push({s:3,h:2,finger:4,cost:99,open:!1}),l}),a=o.map(d=>d.map(()=>({cost:1/0,prev:-1})));o[0].forEach((d,l)=>{a[0][l].cost=d.cost});for(let d=1;d<o.length;d++)for(let l=0;l<o[d].length;l++){const h=o[d][l];for(let u=0;u<o[d-1].length;u++){const p=a[d-1][u].cost;if(p===1/0)continue;const m=o[d-1][u];let f=Math.abs(h.s-m.s)*.3;if(h.h!==m.h){if(h.open)continue;f+=2+.08*Math.abs(h.h-m.h),h.s!==m.s&&(f+=1)}const b=p+h.cost+f;b<a[d][l].cost&&(a[d][l]={cost:b,prev:u})}}const r=o.length-1;let c=0;for(let d=1;d<a[r].length;d++)a[r][d].cost<a[r][c].cost&&(c=d);for(let d=r;d>=0;d--){const l=o[d][c],h=n[d];h.string=l.s,h.finger=l.finger,h.position=l.open?null:es(l.h),h.offset=(h.midis.length>1?Math.min(...h.midis):h.midi)-He[l.s].midi,c=a[d][c].prev}return i}const ta=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],sa=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"],$t={major:[2,2,1,2,2,2,1],minor:[2,1,2,2,1,2,2],harmonic:[2,1,2,2,1,3,1],melodic:[2,1,2,2,2,2,1]},na={major:[4,3,5],minor:[3,4,5],dom7:[4,3,3,2],dim7:[3,3,3,3]};function Dt(i,e=!1,t=null){const s=`${(e?sa:ta)[i%12]}${Math.floor(i/12)-1}`;return t==null?s:`${s}:${t}`}function gt(i,e,t){const s=[i];let n=i;for(let o=0;o<t;o++)n+=e[o%e.length],s.push(n);return s}function R(i,e="major",t=1,{flat:s=!1,beats:n=null,up:o=!0,down:a=!0}={}){const r=qe(i),c=7*t,d=gt(r,$t[e],c);let l=d.slice().reverse();if(e==="melodic"){const u=d[d.length-1];l=gt(u,$t.minor.slice().reverse().map(p=>-p),c)}return[...o?d:[],...a?l.slice(o?1:0):[]].map(u=>Dt(u,s,n)).join(" ")}function de(i,e="major",t=1,{flat:s=!1,beats:n=null}={}){const o=qe(i),a=na[e],r=gt(o,a,a.length*t);return[...r,...r.slice(0,-1).reverse()].map(d=>Dt(d,s,n)).join(" ")}function Mt(i,e="major",t=1,{flat:s=!1,beats:n=null}={}){const o=qe(i),a=7*t,r=gt(o,$t[e],a+2),c=[];for(let l=0;l<a-1;l++)c.push(r[l],r[l+2]);c.push(r[a]);const d=[];for(let l=a;l>=2;l--)d.push(r[l],r[l-2]);return[...c,...d.slice(1)].map(l=>Dt(l,s,n)).join(" ")}function hn(i,e="major",{flat:t=!1,beats:s=null}={}){const n=qe(i),o=gt(n,$t[e],7),a=[];for(const r of o)a.push(r,r+12);return a.map(r=>Dt(r,t,s)).join(" ")}function Nt(i,e,{beats:t=null}={}){const s=qe(i),n=qe(e),o=[];for(let r=s;r<=n;r++)o.push(r);return[...o,...o.slice(0,-1).reverse()].map(r=>Dt(r,!1,t)).join(" ")}function ce(i,e){return Array.from({length:e},()=>i).join(" ")}function zt(i,e,t=null){return i.trim().split(/\s+/).map(s=>{const n=t==null?s:`${s.split(":")[0]}:${t}`;return ce(n,e)}).join(" ")}const A=(i,e,t={})=>({title:i,notes:e,reps:4,bpm:60,mode:"hold",...t}),Un={id:"beginner",title:"Beginner",subtitle:"Open strings, first fingers and first songs",tolerance:40,lessons:[{id:"b-hello",title:"Hello, Violin!",summary:"Meet your violin and bow, learn the names of the four strings, and make your very first sounds.",tips:["Stand or sit tall. The violin rests on your left shoulder, held by your jaw, not squeezed.",'String names from low to high: G – D – A – E. Remember them with "Good Dogs Always Eat".','Make a soft "bunny" bow hold: thumb bent under the stick, fingers draped over the top.',"It's fine to pluck (pizzicato) first. Use your right index finger over the fingerboard."],exercises:[A("Say hello to each string","G3:2 D4:2 A4:2 E5:2",{reps:3,holdSec:.6,tol:50}),A("Find the A string","A4:2",{reps:6,holdSec:.8,tol:50})]},{id:"b-a-string",title:"The A String",summary:"Your first sound. Bow the open A string with long, even strokes.",tips:["Hold the bow loosely, with a bent thumb opposite your middle finger.","Keep the bow halfway between the bridge and the fingerboard, parallel to the bridge.","Let the weight of your arm sink into the string. Don't press."],exercises:[A("Long open A","A4:4",{reps:8,holdSec:2}),A("A-string rhythm","A4 A4 A4 A4 A4:2 A4:2 A4:4",{mode:"tempo",reps:4,bpm:60})]},{id:"b-bow-highway",title:"The Bow Highway",summary:"Between the bridge and the fingerboard is a five-lane highway. Drive your bow in the middle lane: the sweet spot.",tips:["Lane 1 is right next to the bridge, lane 5 is over the fingerboard. Lane 3 is the sweet spot.","Keep the bow parallel to the bridge, like a train on its tracks.","The Bow Coach listens to your sound and shows where your bow seems to be. Calibrate it once first!"],exercises:[A("Sweet spot on A","A4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),A("Sweet spot on D","D4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),A("Smooth and even","A4:4 D4:4",{reps:4,holdSec:2.5,check:"steady"})]},{id:"b-e-string",title:"The E String",summary:"The highest, brightest string. Lower your bow arm slightly to reach it.",tips:["Your bow arm sits at a different height for each string: highest for E, lowest for G.","The E string is thin, so use a little less weight than on A."],exercises:[A("Long open E","E5:4",{reps:8,holdSec:2}),A("E-string rhythm","E5 E5 E5 E5 E5:2 E5:2 E5:4",{mode:"tempo",reps:4}),A("A and E","A4:2 E5:2",{reps:6})]},{id:"b-d-string",title:"The D String",summary:"Move your bow arm up a level to the warm D string.",tips:["Raise the elbow together with the hand when you move to a lower string."],exercises:[A("Long open D","D4:4",{reps:8,holdSec:2}),A("D-string rhythm","D4 D4 D4 D4 D4:2 D4:2 D4:4",{mode:"tempo",reps:4}),A("D and A","D4:2 A4:2",{reps:6})]},{id:"b-g-string",title:"The G String",summary:"The lowest, darkest string. It needs the most arm weight and the slowest bow.",tips:["Raise your arm the most for the G string. Avoid touching the D string by accident."],exercises:[A("Long open G","G3:4",{reps:8,holdSec:2}),A("G-string rhythm","G3 G3 G3 G3 G3:2 G3:2 G3:4",{mode:"tempo",reps:4}),A("G and D","G3:2 D4:2",{reps:6})]},{id:"b-crossings",title:"Open String Crossings",summary:"Move smoothly between neighbouring strings using only your arm level.",tips:["Prepare the new arm level just before the string change.","Keep the bow speed steady through the crossing."],exercises:[A("Open string ladder","G3 D4 A4 E5 E5 A4 D4 G3",{reps:6,beats:2}),A("Pairs in time","G3 G3 D4 D4 A4 A4 E5 E5 | E5 E5 A4 A4 D4 D4 G3 G3",{mode:"tempo",reps:4,bpm:66}),A("Skipping strings","G3 A4 D4 E5 | E5 D4 A4 G3",{reps:4,beats:2})]},{id:"b-reading-open",title:"Reading Music: Open Strings",summary:"Find each open string on the staff. The letter names are hidden. Read the note, then play it!",tips:["Open E sits in the top space of the staff. Open A is in the second space from the bottom.","Open D hangs just below the staff. Open G is way down, under two little ledger lines.","Stuck? After a few seconds the app shows you a hint."],exercises:[A("A or E?","A4:2 E5:2 E5:2 A4:2 E5:2 A4:2 A4:2 E5:2",{reps:2,reading:!0,holdSec:.6}),A("D or A?","D4:2 A4:2 A4:2 D4:2 D4:2 A4:2 D4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),A("All four strings","G3:2 E5:2 D4:2 A4:2 E5:2 G3:2 A4:2 D4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-long-tones",title:"Long Tones & Bow Control",summary:"A beautiful tone comes from a steady bow. Hold each open string for a full bow.",tips:["Divide the bow evenly: reach the middle exactly halfway through the note.","Listen for a clear sound with no scratch or whistle."],exercises:[A("Four slow bows","G3:4 D4:4 A4:4 E5:4",{reps:3,holdSec:4}),A("Whole-bow rhythm","G3:4 D4:4 A4:4 E5:4 E5:4 A4:4 D4:4 G3:4",{mode:"tempo",reps:2,bpm:60})]},{id:"b-bow-zones",title:"Whole Bows: 4 Bow Zones",summary:"Split the bow into four zones: frog, lower middle, upper middle, tip. Count 1-2-3-4 going down-bow, one zone per count, then 5-6-7-8 coming back up.",tips:["Before you start, find the four zones on your bow. Your teacher may mark them with little stickers or tape.","Down-bow (⊓) on 1-2-3-4: from the frog to the tip. Up-bow (V) on 5-6-7-8: from the tip back to the frog.","Move the same distance on every count. The orange dot shows where the string should be on the bow.","Keep the sound the same from frog to tip: use a little more weight near the tip, a little less at the frog."],exercises:[A("Open A, 8 counts","A4:4 A4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),A("Open D, 8 counts","D4:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),A("Open E and G","E5:4 E5:4 G3:4 G3:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("All four strings","G3:4 G3:4 D4:4 D4:4 A4:4 A4:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-first-finger",title:"First Finger",summary:"Place your first finger a whole step above each open string.",tips:["Keep your left wrist straight and your fingertips curved.","Press with the fingertip just enough to stop the string.","On the A string, first finger plays B. On E it plays F♯, on D it plays E, on G it plays A."],exercises:[A("A string: A–B","A4 B4 A4 B4",{reps:6,beats:2}),A("E string: E–F♯","E5 F#5 E5 F#5",{reps:6,beats:2}),A("D string: D–E","D4 E4@D D4 E4@D",{reps:6,beats:2}),A("G string: G–A","G3 A3 G3 A3",{reps:6,beats:2})]},{id:"b-second-finger",title:"Second Finger (High 2)",summary:"Second finger goes right next to third finger’s spot, a whole step above first finger.",tips:['In D and A major, second finger is "high": C♯ on A, F♯ on D, B on G, G♯ on E.',"Leave first finger down while you add second finger."],exercises:[A("A string: A B C♯","A4 B4 C#5 B4",{reps:6,beats:2}),A("D string: D E F♯","D4 E4@D F#4 E4@D",{reps:6,beats:2}),A("E string: E F♯ G♯","E5 F#5 G#5 F#5",{reps:4,beats:2}),A("G string: G A B","G3 A3 B3 A3",{reps:4,beats:2})]},{id:"b-hot-cross-buns",title:"First Song: Hot Cross Buns",summary:"Your first melody, on the A string with fingers 0–1–2.",tips:["Count steadily. Each short note gets half a beat."],exercises:[A("Slowly, note by note","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{reps:3}),A("In time","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{mode:"tempo",reps:3,bpm:72})]},{id:"b-reading-a",title:"Reading Music: A-String Notes",summary:"A, B and C♯ on the staff. Each finger moves the note up one line or space.",tips:["A is in a space, B is on the middle line, C♯ is in the next space up (with a sharp sign ♯).","Notes going up the staff = fingers going down onto the string."],exercises:[A("A, B, C♯","A4:2 B4:2 C#5:2 B4:2 A4:2 C#5:2 B4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),A("Add open E","E5:2 C#5:2 A4:2 B4:2 E5:2 B4:2 C#5:2 A4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-third-finger",title:"Third Finger",summary:"Third finger sits a half step above high second finger: D on A, G on D, C on G, A on E.",tips:["Third finger on A (D) should match the open D string an octave higher. Listen for that ring.","Keep fingers 1 and 2 down while you place 3."],exercises:[A("A string: up to D","A4 B4 C#5 D5 C#5 B4",{reps:4,beats:2}),A("D string: up to G","D4 E4@D F#4 G4 F#4 E4@D",{reps:4,beats:2}),A("Ringing D: open D, then 3rd finger D","D4:2 D5:2",{reps:6})]},{id:"b-octaves",title:"Octaves with Whole Bows",summary:"Play an open string for 8 counts, then the same note an octave higher with your finger for 8 counts, using all four bow zones each time.",tips:["An octave is the same note, higher. Open D and 3rd finger D on the A string are an octave apart.","When the octave is in tune, the open string underneath rings along with it. Listen for that ring!","1-2-3-4 down-bow, 5-6-7-8 up-bow, just like the bow-zone lesson."],exercises:[A("D octave: open D → 3rd finger on A","D4:4 D4:4 D5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("G octave: open G → 3rd finger on D","G3:4 G3:4 G4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("A octave: open A → 3rd finger on E","A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("E octave: 1st finger on D → open E","E4@D:4 E4@D:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("All four octaves","G3:4 G3:4 G4:4 G4:4 D4:4 D4:4 D5:4 D5:4 A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-mary-lamb",title:"Mary Had a Little Lamb",summary:"A classic tune for practising fingers 1, 2 and 3 on the A string.",tips:["Let each finger fall from above onto the string, like a hammer."],exercises:[A("Slowly","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{reps:2}),A("In time","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{mode:"tempo",reps:2,bpm:80})]},{id:"b-d-major",title:"D Major Scale",summary:"Your first scale: D string and A string, fingers 0-1-2-3.",tips:["The half steps are between 2 and 3 on each string: F♯–G and C♯–D. Keep those fingers touching.","Practise slowly with a drone in your ear. Play each note four times to settle the hand."],exercises:[A("Four on each note",zt(R("D4","major",1,{up:!0,down:!1}),4),{reps:1,bpm:80}),A("Up and down",R("D4"),{reps:4,beats:2}),A("In time",R("D4"),{mode:"tempo",reps:4,bpm:72})]},{id:"b-twinkle",title:"Twinkle, Twinkle, Little Star",summary:"A tune that uses the A and E strings with fingers up to 2.",tips:["Watch the string crossing between A and E: move the arm, not the wrist."],exercises:[A("Slowly","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{reps:2}),A("In time","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{mode:"tempo",reps:2,bpm:80})]},{id:"b-a-major",title:"A Major Scale",summary:"The same finger pattern, moved over to the A and E strings.",tips:["Half steps fall between 2 and 3 again: C♯–D and G♯–A."],exercises:[A("Up and down",R("A4"),{reps:4,beats:2}),A("In time",R("A4"),{mode:"tempo",reps:4,bpm:76})]},{id:"b-fourth-finger",title:"Fourth Finger",summary:"Your little finger plays the same note as the next open string.",tips:["Keep the 4th finger curved. Let the hand lean towards it rather than stretching.","Check it against the open string: the two should sound identical."],exercises:[A("A string 4 = open E","E5@A:2 E5:2",{reps:6}),A("D string 4 = open A","A4@D:2 A4:2",{reps:6}),A("G string 4 = open D","D4@G:2 D4:2",{reps:6}),A("Walk up with 4","A4 B4 C#5 D5 E5@A D5 C#5 B4",{reps:4,beats:2})]},{id:"b-ode-to-joy",title:"Ode to Joy",summary:"Beethoven’s famous theme in D major. The graduation piece for Level 1.",tips:["Notice the dotted rhythm at the end of each phrase: long–short–long."],exercises:[A("Slowly","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{reps:2}),A("In time","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{mode:"tempo",reps:3,bpm:84})]}]},Jn={id:"elementary",title:"Elementary",subtitle:"Finger patterns, all four strings, rhythm and new keys",tolerance:30,lessons:[{id:"e-g-major",title:"G Major Scale, Two Octaves",summary:"Use all four strings in one scale: from open G up to G on the E string.",tips:["On the E string, second finger is LOW (G natural), touching first finger."],exercises:[A("One octave",R("G3"),{reps:4,beats:2}),A("Two octaves",R("G3","major",2),{reps:3}),A("Two octaves in time",R("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-two",title:"Low Second Finger",summary:"Second finger slides back to touch first finger: C on A, F on D, B♭ on G, G on E.",tips:["Practise high and low 2 back to back. Feel the half-step difference.","Low 2 should touch the side of first finger."],exercises:[A("A string: C♯ vs C","B4 C#5 B4 C5",{reps:6,beats:2}),A("D string: F♯ vs F","E4@D F#4 E4@D F4",{reps:6,beats:2}),A("E string: G♯ vs G","F#5 G#5 F#5 G5",{reps:6,beats:2}),A("G string: B vs B♭","A3 B3 A3 Bb3",{reps:6,beats:2})]},{id:"e-c-major",title:"C Major Scale",summary:"Low 2 on the D and A strings, starting with third finger on the G string.",tips:["C major has no sharps: every 2nd finger is low except on the G string."],exercises:[A("Up and down",R("C4"),{reps:4,beats:2}),A("In time",R("C4"),{mode:"tempo",reps:4,bpm:84})]},{id:"e-lightly-row",title:"Lightly Row",summary:"A cheerful folk tune that crosses between the A and E strings.",tips:["Keep the bow close to the next string to make crossings easy."],exercises:[A("Slowly","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{reps:2}),A("In time","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{mode:"tempo",reps:3,bpm:92})]},{id:"e-bow-lanes",title:"Bow Lanes: Soft and Strong",summary:"Change lanes on purpose. Near the fingerboard sounds soft and gentle, nearer the bridge sounds strong and bright.",tips:["For a soft sound, move to lane 4 or 5 and use a lighter, faster bow.","For a strong sound, move to lane 2 and use more arm weight with a slower bow.","Too close to the bridge with too little weight makes a glassy whistle. Find the balance!"],exercises:[A("Soft lane (near the fingerboard)","A4:4",{reps:4,holdSec:2,check:"tone",lane:"tasto"}),A("Strong lane (near the bridge)","D4:4",{reps:4,holdSec:2,check:"tone",lane:"bridge"}),A("Back to the sweet spot","G3:4 D4:4 A4:4 E5:4",{reps:2,holdSec:2,check:"tone",lane:"sweet"})]},{id:"e-reading-dg",title:"Reading Music: D and G Strings",summary:"Notes below the staff and on the bottom lines: the D and G string notes.",tips:["E (D string, 1st finger) is on the bottom line. F♯ is in the first space, G on the second line.",'On the G string, A and B are below the staff. C sits on its own ledger line ("middle C").'],exercises:[A("D-string notes","D4:2 E4@D:2 F#4:2 G4:2 F#4:2 D4:2 G4:2 E4@D:2",{reps:2,reading:!0,holdSec:.6}),A("G-string notes","G3:2 A3:2 B3:2 C4:2 B3:2 G3:2 C4:2 A3:2",{reps:2,reading:!0,holdSec:.6})]},{id:"e-whole-bow-scales",title:"Whole-Bow Scales",summary:"A slow scale with a whole bow on every note: 4 counts each, alternating down-bow and up-bow, through all four zones.",tips:["Change notes exactly at the frog and the tip, without a bump in the sound.","Let each finger land just before the bow change."],exercises:[A("D major, whole bows","D4:4 E4:4 F#4:4 G4:4 A4:4 B4:4 C#5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),A("G major, whole bows","G3:4 A3:4 B3:4 C4:4 D4:4 E4:4 F#4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),A("Octave check: D4 / D5 / D4","D4:4 D5:4 D5:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2})]},{id:"e-eighths",title:"Rhythm: Eighth Notes",summary:"Two notes per beat. Use shorter bow strokes in the middle of the bow.",tips:['Count "1-and-2-and". Keep the bow strokes the same length.'],exercises:[A("Open strings in eighths",ce("A4:0.5",8)+" "+ce("E5:0.5",8)+" "+ce("D4:0.5",8)+" "+ce("G3:0.5",8),{mode:"tempo",reps:2,bpm:72}),A("D major in eighths",zt(R("D4"),2,.5),{mode:"tempo",reps:2,bpm:72})]},{id:"e-dotted",title:"Rhythm: Dotted & Long Notes",summary:"Dotted quarter + eighth, half notes and whole notes. Save bow on the short notes.",tips:["A dotted note lasts one and a half beats. Use more bow for it, less for the short note after it."],exercises:[A("Dotted A major","A4:1.5 B4:0.5 C#5:1.5 D5:0.5 E5:1.5 F#5:0.5 G#5:1.5 A5:0.5 | A5:2 E5:2 C#5:2 A4:2",{mode:"tempo",reps:3,bpm:72}),A("Long and short","G3:4 D4:2 D4 D4 A4:3 A4 E5:4",{mode:"tempo",reps:3,bpm:72})]},{id:"e-arpeggios",title:"First Arpeggios",summary:"Arpeggios outline a chord: root, third, fifth, octave.",tips:["Tune each note against the open strings: the root and fifth often match an open string."],exercises:[A("D major",de("D4"),{reps:4,beats:2}),A("A major",de("A4"),{reps:4,beats:2}),A("G major, two octaves",de("G3","major",2),{reps:3}),A("In time",de("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-one",title:"Low First Finger & F Major",summary:"First finger moves back a half step: B♭ on A, F on E, E♭ on D.",tips:["Low 1 sits close to the nut. Keep the rest of the hand in place."],exercises:[A("A string: B vs B♭","A4 B4 A4 Bb4",{reps:6,beats:2}),A("E string: F♯ vs F","E5 F#5 E5 F5",{reps:6,beats:2}),A("F major scale",R("F4","major",1,{flat:!0}),{reps:4,beats:2}),A("B♭ major scale",R("Bb3","major",1,{flat:!0}),{reps:4,beats:2})]},{id:"e-minor",title:"Minor Scales",summary:"Natural minor scales in A, E and D. They sound darker than major.",tips:["A minor uses the same notes as C major, but starts on A."],exercises:[A("A minor",R("A4","minor"),{reps:4,beats:2}),A("E minor",R("E4","minor"),{reps:4,beats:2}),A("D minor",R("D4","minor",1,{flat:!0}),{reps:4,beats:2}),A("A minor in time",R("A3","minor",2),{mode:"tempo",reps:2,bpm:84})]},{id:"e-crossing-patterns",title:"String Crossing Patterns",summary:"Alternate a fingered note with the neighbouring open string. Smooth, small arm motions.",tips:["Stay close to both strings. The motion comes from the arm, with a relaxed wrist."],exercises:[A("Rocking A–E","C#5 E5 B4 E5 A4 E5 B4 E5",{mode:"tempo",reps:4,bpm:76,beats:.5}),A("Rocking D–A","F#4 A4 E4@D A4 D4 A4 E4@D A4",{mode:"tempo",reps:4,bpm:76,beats:.5}),A("Across all four","G3 D4 A4 E5 A4 D4 | B3 D4 A4 E5 A4 D4",{mode:"tempo",reps:3,bpm:72,beats:.5})]},{id:"e-minuet",title:"Minuet in G",summary:"From the Notebook for Anna Magdalena Bach. Your first classical piece.",tips:["A minuet is a dance in 3: lean into beat one of every bar."],exercises:[A("Slowly","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{reps:2,meter:3}),A("In time","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{mode:"tempo",reps:3,bpm:96,meter:3})]},{id:"e-amazing-grace",title:"Amazing Grace",summary:"A slow hymn in 3/4 that sings on the D and G strings.",tips:["Connect the notes with a smooth bow change. Imagine singing it."],exercises:[A("In time","D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4@D | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | D5:3 | D5:2 B4 | D5:1.5 B4:0.5 D5:0.5 B4:0.5 | G4:2 D4 | E4@D:1.5 G4:0.5 G4:0.5 E4@D:0.5 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:3",{mode:"tempo",reps:2,bpm:80,meter:3,pickup:1})]},{id:"e-speed",title:"Speed Builder",summary:"Play the same scale faster in three steps. Accuracy first, speed second.",tips:["Only move to the next tempo when you get 3 stars at the current one."],exercises:[A("G major 2 oct · ♩=72",R("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72}),A("G major 2 oct · ♩=88",R("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:88}),A("G major 2 oct · ♩=104",R("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:104})]}]},ia={id:"intermediate",title:"Intermediate",subtitle:"Third position, shifting, vibrato and double stops",tolerance:25,lessons:[{id:"i-third-position",title:"Third Position",summary:"Move the whole hand up so first finger plays where third finger used to be.",tips:["Your palm touches the edge of the violin body in third position: use it as a landmark.","The thumb moves with the hand. Keep it relaxed and opposite first/second finger."],exercises:[A("A string in 3rd","D5@A^3 E5@A^3 F#5@A^3 G5@A^3 F#5@A^3 E5@A^3",{reps:4,beats:2}),A("E string in 3rd","A5@E^3 B5@E^3 C#6@E^3 D6@E^3 C#6@E^3 B5@E^3",{reps:4,beats:2}),A("D string in 3rd","G4@D^3 A4@D^3 B4@D^3 C5@D^3 B4@D^3 A4@D^3",{reps:4,beats:2}),A("G string in 3rd","C4@G^3 D4@G^3 E4@G^3 F4@G^3 E4@G^3 D4@G^3",{reps:4,beats:2})]},{id:"i-shifting",title:"Shifting 1st ↔ 3rd",summary:"Slide the hand between positions on one finger, releasing pressure while you travel.",tips:["Lighten the finger during the shift, then press again on arrival.","Shift with the whole arm, thumb included. Don't stretch."],exercises:[A("Same-finger shift on A","B4@A^1:2 D5@A^3:2",{reps:8}),A("Same-finger shift on E","F#5@E^1:2 A5@E^3:2",{reps:8}),A("Shift on 2nd finger","C#5@A^1:2 E5@A^3:2",{reps:6}),A("Scale with a shift","A4 B4@A^1 C#5@A^1 D5@A^1 E5@A^3 F#5@A^3 G#5@A^3 A5@A^3 G#5@A^3 F#5@A^3 E5@A^3 D5@A^1 C#5@A^1 B4@A^1 A4",{reps:3})]},{id:"i-second-position",title:"Second Position",summary:"The in-between position: first finger plays C on the A string.",tips:["Second position has no landmark. Tune the first note carefully against an open string."],exercises:[A("C major in 2nd","C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2",{reps:4,beats:2}),A("Across strings in 2nd","F4@D^2 G4@D^2 A4@D^2 Bb4@D^2 C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2 C5@A^2 Bb4@D^2 A4@D^2 G4@D^2 F4@D^2",{reps:3})]},{id:"i-two-octave-scales",title:"Two-Octave Scales With Shifts",summary:"C, D and B♭ major across two octaves, shifting up for the top notes.",tips:["Plan the shift: it usually happens on the A or E string, from first to third position."],exercises:[A("C major, 2 octaves",R("C4","major",2),{reps:3}),A("D major, 2 octaves",R("D4","major",2),{reps:3}),A("B♭ major, 2 octaves",R("Bb3","major",2,{flat:!0}),{reps:3}),A("D major in time",R("D4","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:80})]},{id:"i-vibrato",title:"Vibrato Basics",summary:"A gentle rocking of the finger that warms the tone. The app checks the pitch wobble.",tips:["Start slowly: rock the finger back from the note (flat) and return to it.","Keep the thumb soft. The motion comes from the wrist or forearm, not from squeezing.","The app looks for a pitch wave of at least ±10 cents, centred on the note."],exercises:[A("Vibrato on 3rd finger","D5:4 G4:4 A5:4",{reps:2,holdSec:3,check:"vibrato"}),A("Vibrato on 2nd finger","C#5:4 F#4:4 G#5:4",{reps:2,holdSec:3,check:"vibrato"}),A("Vibrato in 3rd position","E5@A^3:4 F#5@A^3:4 G5@A^3:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"i-contact-point",title:"Contact Point & Dynamics",summary:"Great players change contact point, weight and speed together. Play soft near the fingerboard and loud near the bridge, always with a clean tone.",tips:["Higher notes (shorter strings) need the bow closer to the bridge.","Crescendo = slowly move towards the bridge while adding weight. Diminuendo = the reverse."],exercises:[A("Piano on fingered notes","B4:4 C#5:4 D5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),A("Forte on fingered notes","E4@D:4 F#4:4 G4:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),A("Even long tones in 3rd position","D5@A^3:4 E5@A^3:4 F#5@A^3:4",{reps:2,holdSec:3,check:"steady"})]},{id:"i-reading-high",title:"Reading High Notes",summary:"Ledger lines above the staff: the notes of the E string in 3rd position and higher.",tips:["Count ledger lines from the staff: A (1st ledger line above), B above it, C on the 2nd line, D above it."],exercises:[A("E-string high notes","G5:2 A5:2 B5:2 C#6:2 D6:2 B5:2 A5:2 G5:2",{reps:2,reading:!0,holdSec:.6}),A("Mixed jumps","A5:2 D6:2 B5:2 E6:2 C#6:2 A5:2 E6:2 D6:2",{reps:2,reading:!0,holdSec:.6})]},{id:"i-chromatic",title:"Chromatic Scale",summary:"Every half step from G to A on the E string. Trains fine finger placement.",tips:["Slide the same finger for sharps (1–1, 2–2…), keeping the fingers close to the string."],exercises:[A("G string",Nt("G3","D4"),{reps:2}),A("Full first position",Nt("G3","B5"),{reps:2})]},{id:"i-double-stops",title:"Double Stops",summary:"Play two strings at once. Balance the bow weight evenly between them.",tips:["Find the bow level where both strings sound equally.","Pitch detection can only follow one voice, so the app accepts either note. Listen for a ringing, beat-free sound."],exercises:[A("Open fifths","G3+D4:4 D4+A4:4 A4+E5:4",{reps:3,check:"double",holdSec:2}),A("Fingered + open","B4+E5:2 C#5+E5:2 D5+E5:2 E5+E5@A:2",{reps:3,check:"double",holdSec:1.5}),A("Sixths on D and A","F#4+D5:2 G4+E5:2 A4+F#5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"i-sixteenths",title:"Sixteenth Notes",summary:"Four notes per beat. Small, even strokes in the upper half of the bow.",tips:["Lock the left fingers to the bow. Both hands must change at exactly the same time."],exercises:[A("Each note four times",zt(R("D4","major",1),4,.25),{mode:"tempo",reps:2,bpm:66}),A("Running scale",R("G3","major",2,{beats:.25}),{mode:"tempo",reps:3,bpm:72})]},{id:"i-triplets",title:"Triplets & Syncopation",summary:"Three notes per beat, and accents off the beat.",tips:["For syncopation, place the long note between the clicks and feel the click underneath it."],exercises:[A("Triplet scale",zt(R("A4","major",1),3,1/3),{mode:"tempo",reps:2,bpm:72}),A("Syncopation","A4:0.5 B4 C#5 D5:0.5 | E5:0.5 F#5 G#5 A5:0.5 | A5:0.5 G#5 F#5 E5:0.5 | D5:0.5 C#5 B4 A4:0.5",{mode:"tempo",reps:3,bpm:72})]},{id:"i-arpeggios",title:"Two-Octave Arpeggios",summary:"Major and minor arpeggios across two octaves, with a shift at the top.",tips:["Each arpeggio note is a chord tone: listen for the open strings ringing in sympathy."],exercises:[A("G major",de("G3","major",2),{reps:3}),A("A major",de("A3","major",2),{reps:3}),A("D minor",de("D4","minor",2,{flat:!0}),{reps:3}),A("B♭ major",de("Bb3","major",2,{flat:!0}),{reps:3})]},{id:"i-minor-forms",title:"Harmonic & Melodic Minor",summary:"The raised 7th (harmonic) and raised 6th and 7th going up (melodic).",tips:["Harmonic minor has an augmented second: an extra-wide step between 6 and 7."],exercises:[A("A harmonic minor",R("A3","harmonic",2),{reps:2}),A("A melodic minor",R("A3","melodic",2),{reps:2}),A("G melodic minor",R("G3","melodic",2,{flat:!0}),{reps:2}),A("D harmonic minor",R("D4","harmonic",2,{flat:!0}),{reps:2})]},{id:"i-canon",title:"Canon Theme (Pachelbel)",summary:"Long, singing notes in D major. Ideal for tone, bow distribution and vibrato.",tips:["Use the whole bow on every half note. Add vibrato on the long notes once it feels natural."],exercises:[A("Bass-line melody","F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2",{mode:"tempo",reps:3,bpm:66}),A("Canon-style variation","D5 C#5 D5 D4 C#4 A4 E4@D F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4@D G4 F#4 E4@D",{mode:"tempo",reps:2,bpm:72})]},{id:"i-greensleeves",title:"Greensleeves",summary:"A haunting English tune in A minor. Shape each phrase like a sentence.",tips:["Use a little more bow on the high E and slightly less on the following notes."],exercises:[A("In time","A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4@D:2 A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3",{mode:"tempo",reps:2,bpm:96,meter:3,pickup:1})]},{id:"i-ode-third",title:"Ode to Joy in Third Position",summary:"A familiar tune in a new place: the whole melody stays in third position.",tips:["Avoid open strings so the tone stays even. Your hand never leaves third position."],exercises:[A("In 3rd position","C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | C#5^3:1.5 B4^3:0.5 B4^3:2 | C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | B4^3:1.5 A4^3:0.5 A4^3:2",{mode:"tempo",reps:3,bpm:84})]}]},oa={id:"advanced",title:"Advanced",subtitle:"High positions, three octaves, thirds, harmonics and speed",tolerance:18,lessons:[{id:"a-fifth-position",title:"Fourth & Fifth Positions",summary:"Climb higher on the E and A strings. The fingers get closer together as you go up.",tips:["Bring the thumb under the neck and let the elbow swing to the right as you go higher."],exercises:[A("E string, 4th position","B5@E^4 C#6@E^4 D6@E^4 E6@E^4 D6@E^4 C#6@E^4",{reps:4,beats:2}),A("E string, 5th position","C6@E^5 D6@E^5 E6@E^5 F6@E^5 E6@E^5 D6@E^5",{reps:4,beats:2}),A("A string, 5th position","F5@A^5 G5@A^5 A5@A^5 Bb5@A^5 A5@A^5 G5@A^5",{reps:4,beats:2})]},{id:"a-shift-ladder",title:"Shifting Ladder",summary:"Shift 1 → 3 → 5 and back on one string, with the same finger.",tips:["Shifts get shorter as you go higher. Hear the target note before you move."],exercises:[A("First finger ladder (A string)","B4@A^1:2 D5@A^3:2 F#5@A^5:2 D5@A^3:2",{reps:6}),A("Second finger ladder (E string)","G#5@E^1:2 B5@E^3:2 D6@E^5:2 B5@E^3:2",{reps:6}),A("Third finger ladder (D string)","G4@D^1:2 B4@D^3:2 D5@D^5:2 B4@D^3:2",{reps:6})]},{id:"a-three-octave-g",title:"Three-Octave G Major",summary:"The essential three-octave scale, from the open G to the very top of the E string.",tips:["Standard fingering: shift to 3rd on A, then 5th and 7th position on E. Keep the hand frame steady."],exercises:[A("Slowly",R("G3","major",3),{reps:2}),A("In time",R("G3","major",3,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-arps",title:"Three-Octave Arpeggios",summary:"Major and minor arpeggios through three octaves.",tips:["Shift on the note before the string change so the arrival note is secure."],exercises:[A("G major",de("G3","major",3),{reps:2}),A("G minor",de("G3","minor",3,{flat:!0}),{reps:2}),A("A major",de("A3","major",3),{reps:2})]},{id:"a-thirds",title:"Broken Thirds",summary:"Scales in broken thirds develop the hand frame and the ear.",tips:["Think of finger pairs: 1–3, 2–4. Keep the lower finger down while you play the upper one."],exercises:[A("G major thirds",Mt("G3","major",2),{reps:2}),A("D major thirds",Mt("D4","major",2),{reps:2}),A("Thirds in time",Mt("A3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-harmonics",title:"Natural Harmonics",summary:"Touch the string lightly at its midpoint, without pressing, for a flute-like tone.",tips:["The octave harmonic is exactly halfway along the string, where 4th position 3rd finger would be.","Use a fast, light bow near the fingerboard."],exercises:[A("Octave harmonics","G4@G:4 D5@D:4 A5@A:4 E6@E:4",{reps:3,check:"harmonic",holdSec:1.5}),A("Open string, then harmonic","A4:2 A5@A:2 E5:2 E6@E:2",{reps:4,check:"harmonic",holdSec:1})]},{id:"a-double-thirds",title:"Double Stops: Thirds & Sixths",summary:"Two fingered notes at once. Tune the lower note first, then fit the upper note to it.",tips:["Thirds are fingered 1–3 or 2–4. Sixths are 1–2, 2–3 or 3–4 on neighbouring strings."],exercises:[A("D major thirds","D4+F#4:2 E4+G4:2 F#4+A4:2 G4+B4:2 A4+C#5:2 B4+D5:2",{reps:3,check:"double",holdSec:1.5}),A("G major sixths","B3+G4:2 C4+A4:2 D4+B4:2 E4+C5:2 F#4+D5:2 G4+E5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"a-tone-colours",title:"Tone Colours: Sul Tasto & Sul Ponticello",summary:"Composers sometimes ask for special colours: sul tasto (over the fingerboard, misty) and sul ponticello (at the bridge, glassy). Control them on purpose.",tips:["Sul tasto: light, fast bow over the fingerboard.","Sul ponticello: bow very close to the bridge with light weight, bringing out the high harmonics.","Then return to a rich, clean ordinario (normal) sound."],exercises:[A("Sul tasto","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),A("Sul ponticello","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),A("Ordinario, even bow","G4:4 D5:4 A5:4",{reps:2,holdSec:3,check:"steady"})]},{id:"a-detache-etude",title:"Détaché Étude",summary:"An original study in even sixteenths, mixing scale runs and string crossings.",tips:["Play at the balance point of the bow. Every note should be the same length and volume."],exercises:[A("Étude · ♩=72","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:72,beats:.25}),A("Étude · ♩=96","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:96,beats:.25})]},{id:"a-vibrato-scale",title:"Vibrato on Every Note",summary:"Continuous vibrato through a slow scale, without stopping between notes.",tips:["Keep the vibrato going through the finger change: the next finger starts vibrating as it lands."],exercises:[A("D major with vibrato",R("D4","major",2),{reps:1,holdSec:1.8,check:"vibrato"}),A("Wider, slower vibrato","A4@D^3:4 B4@D^3:4 C#5@A^3:4 D5@A^3:4",{reps:2,holdSec:2.5,check:"vibrato"})]},{id:"a-bariolage",title:"Bariolage",summary:"Rapid alternation between a stopped note and an open string, like a Baroque prelude.",tips:["A small circular arm motion drives the crossing. The left hand only changes every few notes."],exercises:[A("A against open E",ce("C#5 E5 A4 E5",2)+" "+ce("D5 E5 B4 E5",2)+" "+ce("C#5 E5 A4 E5",2)+" "+ce("B4 E5 G#4 E5",2),{mode:"tempo",reps:2,bpm:76,beats:.25}),A("D against open A",ce("F#4 A4 D4 A4",2)+" "+ce("G4 A4 E4@D A4",2)+" "+ce("F#4 A4 D4 A4",2)+" "+ce("E4@D A4 C#4 A4",2),{mode:"tempo",reps:2,bpm:84,beats:.25})]},{id:"a-chromatic-shifts",title:"Two-Octave Chromatic Scale",summary:"Chromatic scale from D to D two octaves up, with shifts on the E string.",tips:["Keep half steps narrow. Upper half steps are smaller than you think."],exercises:[A("D to D",Nt("D4","D6"),{reps:2}),A("In time",Nt("D4","D6",{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-minor",title:"Three-Octave Melodic Minor",summary:"A melodic minor over three octaves: the scale that tests everything.",tips:["Remember: raised 6 and 7 on the way up, natural on the way down."],exercises:[A("A melodic minor",R("A3","melodic",3),{reps:2}),A("G melodic minor",R("G3","melodic",3,{flat:!0}),{reps:2})]},{id:"a-caprice",title:"Arpeggio Caprice",summary:"An original étude of broken chords through a chord progression.",tips:["Prepare the chord shape in the left hand before the bow arrives."],exercises:[A("Chord progression","G3 D4 B4 G5 B4 D4 | A3 E4 C5 A5 C5 E4 | A3 D4 A4 D5 A4 D4 | G3 D4 B4 G5 D5 B4 | C4 E4 C5 G5 E5 C5 | D4 F#4 C5 A5 F#5 D5 | G3 G4 D5 B5 G5 D5 | G3:2",{mode:"tempo",reps:2,bpm:80,beats:.5})]}]},aa={id:"master",title:"Master",subtitle:"The top of the fingerboard, precision intonation and virtuosity",tolerance:12,lessons:[{id:"m-seventh-position",title:"Seventh Position & Beyond",summary:"The highest register of the E string, up to two octaves above open E.",tips:["Notes are very close together up here: let the fingers overlap slightly.","Bow closer to the bridge so the short string speaks clearly."],exercises:[A("7th position","E6@E^7 F#6@E^7 G6@E^7 A6@E^7 G6@E^7 F#6@E^7",{reps:4}),A("Up to E7","E6@E G#6@E B6@E E7@E B6@E G#6@E E6@E",{reps:3,beats:2})]},{id:"m-three-octave-scales",title:"Three-Octave Scales in Every Key",summary:"Major scales from A, B♭, C and D through three octaves, with a single fingering system.",tips:["Use the same shifting pattern for every key: change position on the same scale degrees."],exercises:[A("A major",R("A3","major",3),{reps:1}),A("B♭ major",R("Bb3","major",3,{flat:!0}),{reps:1}),A("C major",R("C4","major",3),{reps:1}),A("D major",R("D4","major",3),{reps:1}),A("A major in time",R("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-precision",title:"Precision Intonation",summary:"Pure intervals at a ±8 cent tolerance: fifths, fourths and octaves.",tips:["Play with a drone or against the open strings. Pure intervals have no beating."],exercises:[A("Octaves against open strings","G3:2 G4@D:2 D4:2 D5@A:2 A4:2 A5@E:2",{reps:3,tol:8}),A("Fifths and fourths","D4:2 A4@D:2 A4:2 E5@A:2 E5:2 B5:2 B5:2 E6:2",{reps:3,tol:8}),A("Leading notes","C#5:2 D5:2 G#5:2 A5:2 F#4:2 G4:2 B3:2 C4:2",{reps:3,tol:8})]},{id:"m-octaves",title:"Broken Octaves",summary:"Octaves with 1st and 4th fingers, keeping the frame of the hand fixed as it shifts.",tips:["Don't release the hand shape while shifting: the 1–4 frame travels as one unit."],exercises:[A("G major octaves",hn("G3","major"),{reps:2}),A("D major octaves",hn("D4","major"),{reps:2}),A("Double-stop octaves","G3+G4:2 A3+A4:2 B3+B4:2 C4+C5:2 D4+D5:2",{reps:2,check:"double",holdSec:1.5})]},{id:"m-arps-advanced",title:"Dominant & Diminished Arpeggios",summary:"Four-note arpeggios: dominant 7th and diminished 7th through three octaves.",tips:["Diminished 7ths are all minor thirds: the same finger spacing repeats all the way up."],exercises:[A("D dominant 7th",de("D4","dom7",2),{reps:2}),A("G diminished 7th",de("G3","dim7",3,{flat:!0}),{reps:2}),A("G major in time",de("G3","major",3,{beats:1/3}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-vibrato-high",title:"Expressive Vibrato up High",summary:"Narrow, fast vibrato on long notes in high positions.",tips:["Up high, use a narrower vibrato: the string is shorter, so small motions move the pitch more."],exercises:[A("Long notes, 5th–7th position","D6@E^5:4 E6@E^5:4 F#6@E^7:4 G6@E^7:4 A6@E^7:4",{reps:2,holdSec:3,check:"vibrato"}),A("Singing on the G string","D4@G:4 G4@G:4 B4@G:4 D5@G:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"m-velocity",title:"Velocity Étude",summary:"Original moto-perpetuo study: continuous sixteenths across the full range.",tips:["Practise in rhythms (long–short, short–long) away from the app, then return for a clean run."],exercises:[A("♩=96",R("G3","major",3,{beats:.25})+" "+de("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:96}),A("♩=120",R("G3","major",3,{beats:.25})+" "+de("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:120}),A("♩=132",R("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:132})]},{id:"m-lullaby",title:"Brahms Lullaby up High",summary:"A simple melody played entirely in high positions on the E string. Pure, sweet tone.",tips:["Stay on the E string. Shift slowly, with an expressive slide where the phrase allows."],exercises:[A("On the E string","B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 D6@E:0.5 G6@E F#6@E:1.5 E6@E:0.5 E6@E D6@E | A5@E:0.5 B5@E:0.5 C6@E A5@E A5@E:0.5 B5@E:0.5 C6@E:2 | A5@E:0.5 C6@E:0.5 F#6@E:0.5 E6@E:0.5 D6@E F#6@E G6@E:2",{mode:"tempo",reps:2,bpm:72,meter:3})]},{id:"m-prelude",title:"Prelude in E (original)",summary:"A bariolage prelude in the Baroque style, crossing three strings at speed.",tips:["The open E rings throughout. Keep the bow arm relaxed and let the strings do the work."],exercises:[A("Prelude",ce("E5 B4 G#4 B4",2)+" "+ce("E5 C#5 A4 C#5",2)+" "+ce("E5 D5@A B4 D5@A",2)+" "+ce("E5 B4 G#4 B4",2)+" "+ce("F#5 D#5 B4 D#5",2)+" E5:4",{mode:"tempo",reps:2,bpm:100,beats:.25})]},{id:"m-recital",title:"Master’s Recital",summary:"The final exam: a three-octave scale, arpeggio, thirds and a high-position melody at ±12 cents.",tips:["Warm up first. Treat it like a performance: one clean run counts."],exercises:[A("Three-octave D major",R("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Three-octave D arpeggio",de("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Thirds in D",Mt("D4","major",2,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Cantabile","F#6@E^7:2 E6@E:1 D6@E:1 C#6@E:2 B5@E:2 A5@E:2 B5@E:2 C#6@E:4",{mode:"tempo",reps:2,bpm:60})]}]},Ot=[Un,Jn,ia,oa,aa];for(const i of[Un,Jn])for(const e of i.lessons)for(const t of e.exercises)t.maxPos??(t.maxPos=1);const he=Ot.flatMap(i=>i.lessons.map(e=>({level:i,lesson:e}))),Ns="vaw.lessons.progress.v1",Yn="vaw.lessons.settings.v1";function zs(i,e){try{const t=localStorage.getItem(i);return t?JSON.parse(t):e}catch{return e}}function ot(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}let At=zs(Ns,{});const Zn=(i,e)=>`${i}#${e}`;function Ee(i,e){return At[Zn(i,e)]||{stars:0,best:0,plays:0,last:0}}function ra(i,e,t,s){const n=Ee(i,e),o={stars:Math.max(n.stars,s),best:Math.max(n.best,t),plays:n.plays+1,last:Date.now()};return At[Zn(i,e)]=o,ot(Ns,At),{improved:s>n.stars||t>n.best,record:o}}function ei(i){let e=0;return i.exercises.forEach((t,s)=>{e+=Ee(i.id,s).stars}),{got:e,max:i.exercises.length*3}}function Ie(i){return i.exercises.every((e,t)=>Ee(i.id,t).stars>=1)}function It(i){if(Os().unlockAll)return!0;const e=he.findIndex(t=>t.lesson.id===i);return e<=0?!0:Ie(he[e-1].lesson)}function ti(){for(const i of he)if(!Ie(i.lesson))return It(i.lesson.id)?i:null;return he[he.length-1]}function ca(i){return{done:i.lessons.filter(Ie).length,total:i.lessons.length}}function la(){let i=0,e=0,t=0;for(const s of Ot)for(const n of s.lessons){Ie(n)&&i++;const o=ei(n);e+=o.got,t+=o.max}return{done:i,total:he.length,stars:e,maxStars:t}}function da(){At={},ot(Ns,At)}function Os(){return{unlockAll:!1,waitMode:!1,tempoPct:100,drone:!1,click:!0,volume:.5,showNames:!0,dailyGoal:10,rewardSounds:!0,...zs(Yn,{})}}function un(i){ot(Yn,i)}const Ht="vaw.lessons.practice.v1";let Ge=zs(Ht,{days:{},plans:{}});function Qe(i=new Date){return`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`}function ha(i){if(!(i>0))return;const e=Qe();Ge.days[e]=(Ge.days[e]||0)+i,ot(Ht,Ge)}function pn(){const i=Os().dailyGoal||10,e=(Ge.days[Qe()]||0)/6e4;let t=0;const s=new Date;for((Ge.days[Qe(s)]||0)<6e4&&s.setDate(s.getDate()-1);(Ge.days[Qe(s)]||0)>=6e4;)t++,s.setDate(s.getDate()-1);return{todayMin:e,goalMin:i,streak:t}}function mn(){const i=Qe();let e=Ge.plans[i];if(!e){const t=[],n=he.filter(u=>It(u.lesson.id)).filter(u=>u.lesson.exercises.some(p=>p.check==="tone"||p.check==="steady")),o=n[n.length-1]||he[0],a=Math.max(0,o.lesson.exercises.findIndex(u=>u.check==="tone"||u.check==="steady"));t.push({kind:"warmup",lessonId:o.lesson.id,ex:a});const r=ti(),c=he.filter(u=>Ie(u.lesson)&&u!==r&&u!==o),d=[];for(const u of c)u.lesson.exercises.forEach((p,m)=>{const f=Ee(u.lesson.id,m);d.push({lessonId:u.lesson.id,ex:m,score:f.stars*10+(Date.now()-f.last<864e5?15:0)-Math.min(10,(Date.now()-f.last)/864e5)})});d.sort((u,p)=>u.score-p.score);const l=new Set;for(const u of d)if(!l.has(u.lessonId)&&(l.add(u.lessonId),t.push({kind:"review",lessonId:u.lessonId,ex:u.ex}),l.size>=2))break;if(r){let u=r.lesson.exercises.findIndex((p,m)=>Ee(r.lesson.id,m).stars<1);u<0&&(u=0),t.push({kind:"new",lessonId:r.lesson.id,ex:u})}e={items:t.filter((u,p)=>t.findIndex(m=>m.lessonId===u.lessonId&&m.ex===u.ex)===p).map(u=>({...u,done:!1}))},Ge.plans={[i]:e},ot(Ht,Ge)}return e.items}function ua(i,e){const t=Ge.plans[Qe()];if(!t)return!1;let s=!1;for(const n of t.items)!n.done&&n.lessonId===i&&n.ex===e&&(n.done=!0,s=!0);return s&&ot(Ht,Ge),s}const pa="http://www.w3.org/2000/svg",bs=10,ts=bs/2,ye=30,ma=93,si=["#c46a2a","#3f7cc4","#b08a1e","#c24848"],fa=[[0,0],[0,1],[1,0],[1,1],[2,0],[3,0],[3,1],[4,0],[4,1],[5,0],[5,1],[6,0]],ga=[[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[4,-1],[4,0],[5,-1],[5,0],[6,-1],[6,0]],Aa=["C","D","E","F","G","A","B"],ba={1:"♯","-1":"♭",0:"♮"};function fn(i,e){const t=(i%12+12)%12,[s,n]=(e?ga:fa)[t];return{step:(Math.floor(i/12)-1)*7+s,acc:n,letter:Aa[s]}}function Da(i){const e=[];for(const s of[4,2,1,.5,.25])e.push({base:s,dot:!1,len:s}),e.push({base:s,dot:!0,len:s*1.5});let t=e[0];for(const s of e)Math.abs(s.len-i)<Math.abs(t.len-i)&&(t=s);return{...t,triplet:Math.abs(i-1/3)<.01||Math.abs(i-2/3)<.01}}function H(i,e={},t=null,s=null){const n=document.createElementNS(pa,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}const Ea="M17,33 C12,34 10,27 15,25.5 C21,24 25,30 23,35 C21,41 11,42 7.5,36 C3,29 8,20 15,14 C21,8.5 23,1 21,-7 C19.5,-12 15.5,-11 15,-4 L19,47 C19.8,53 15,56 11.5,53.5";class Ba{constructor(e){this.wrap=document.createElement("div"),this.wrap.className="ls-staff-wrap",e.appendChild(this.wrap),this.showNames=!0,this._items=[]}render(e,t={}){this.notes=e,this.opts=t;const s=t.meter||4,n=t.pickup||0,o=n?s-n:0;this.wrap.innerHTML="",this._items=[];let a=ye,r=ye+8;const c=e.map(_=>{if(_.rest)return{rest:!0};const F=Math.min(..._.midis)>=ma,L=[...new Set(_.midis)].sort((k,B)=>k-B).map(k=>fn(F?k-12:k,_.flat));for(const k of L)a=Math.min(a,k.step),r=Math.max(r,k.step);return{heads:L,ottava:F}}),l=34+Math.max(0,r-(ye+8))*ts+14,h=_=>l+(ye+8-_)*ts,u=h(ye),p=Math.max(0,ye-a)*ts,m=u+p+34,f=m+26;let b=58,C=o;const M=[],x=[];e.forEach((_,F)=>{var k;const L=(k=c[F].heads)!=null&&k.some(B=>B.acc!==0)?10:0;b+=L,M.push(b),b+=30+Math.min(4,_.beats)*9,C+=_.beats,Math.abs(C/s-Math.round(C/s))<1e-6&&F<e.length-1&&(x.push(b-8),b+=6)});const w=b+20,g=H("svg",{class:"ls-staff",width:w,height:f,viewBox:`0 0 ${w} ${f}`});this.svg=g,this.highlight=H("rect",{class:"ls-staff-hl",x:-100,y:4,width:36,height:f-8,rx:8},g);for(let _=0;_<5;_++){const F=l+_*bs;H("line",{x1:8,x2:w-8,y1:F,y2:F,class:"ls-st-line"},g)}H("line",{x1:8,x2:8,y1:l,y2:u,class:"ls-st-line"},g),H("line",{x1:w-8,x2:w-8,y1:l,y2:u,class:"ls-st-bar end"},g);for(const _ of x)H("line",{x1:_,x2:_,y1:l,y2:u,class:"ls-st-line"},g);H("path",{d:Ea,class:"ls-st-clef",transform:`translate(6 ${l}) scale(0.95)`},g),H("circle",{cx:6+11*.95,cy:l+52*.95,r:2.6,class:"ls-st-clefdot"},g),H("text",{x:40,y:l+18,class:"ls-st-time"},g,String(s)),H("text",{x:40,y:l+38,class:"ls-st-time"},g,"4"),H("text",{x:10,y:m,class:"ls-st-rowlabel"},g,"Note"),H("text",{x:10,y:18,class:"ls-st-rowlabel"},g,"Finger");let G=0,v=new Map,D=o,S=0;e.forEach((_,F)=>{const L=H("g",{class:"ls-st-note"},g),k=M[F],B=c[F],T=Da(_.beats);if(B.rest)this._drawRest(L,k,h(ye+4),T);else{const $=B.heads,j=T.base<=1,q=($[0].step+$[$.length-1].step)/2<ye+4;for(const W of $){const Q=h(W.step);for(let I=ye-2;I>=W.step;I-=2)H("line",{x1:k-10,x2:k+10,y1:h(I),y2:h(I),class:"ls-st-ledger"},L);for(let I=ye+10;I<=W.step;I+=2)H("line",{x1:k-10,x2:k+10,y1:h(I),y2:h(I),class:"ls-st-ledger"},L);const le=v.has(W.step)?v.get(W.step):0;W.acc!==le&&(H("text",{x:k-12,y:Q+5,class:"ls-st-acc"},L,ba[W.acc]),v.set(W.step,W.acc)),H("ellipse",{cx:k,cy:Q,rx:6.2,ry:4.4,transform:`rotate(-20 ${k} ${Q})`,class:`ls-st-head${j?"":" open"}`},L),T.dot&&H("circle",{cx:k+10,cy:W.step%2===0?Q-3:Q,r:1.6,class:"ls-st-dot"},L)}if(T.base<4){const W=h($[0].step),Q=h($[$.length-1].step),le=q?k+5.6:k-5.6,I=q?W:Q,z=q?Q-34:W+34;H("line",{x1:le,x2:le,y1:I,y2:z,class:"ls-st-stem"},L);const X=T.base===.5?1:T.base===.25?2:0;for(let ie=0;ie<X;ie++){const me=z+(q?ie*7:-ie*7),at=q?`M${le},${me} c1,6 10,8 8,18 c2,-8 -4,-12 -8,-13 z`:`M${le},${me} c1,-6 10,-8 8,-18 c2,8 -4,12 -8,13 z`;H("path",{d:at,class:"ls-st-flag"},L)}T.triplet&&H("text",{x:k,y:q?z-4:z+12,class:"ls-st-trip"},L,"3")}if(B.ottava){const W=h($[$.length-1].step);H("text",{x:k,y:Math.max(32,(q?W-38:W)-10),class:"ls-st-8va"},L,"8va")}if(this.opts.bowMarks){const W=h($[$.length-1].step),Q=Math.max(30,Math.min(l-8,W-12));S++%2===0?H("path",{d:`M${k-6},${Q} L${k-6},${Q-9} L${k+6},${Q-9} L${k+6},${Q}`,class:"ls-st-bowmark"},L):H("path",{d:`M${k-5},${Q-10} L${k},${Q} L${k+5},${Q-10}`,class:"ls-st-bowmark"},L)}const se=si[_.string]??"currentColor";if(_.finger!=null){const W=this.opts.check==="harmonic"&&_.offset===12;H("text",{x:k,y:18,class:"ls-st-finger",fill:se},L,W?"◦":String(_.finger)).classList.toggle("hidden-name",!this.showNames)}const pe=_.midis.map(W=>{const Q=fn(W,_.flat);return Q.letter+(Q.acc===1?"♯":Q.acc===-1?"♭":"")}).join("+");H("text",{x:k,y:m,class:"ls-st-name",fill:se},L,pe).classList.toggle("hidden-name",!this.showNames),H("text",{x:k,y:m+15,class:"ls-st-str"},L,_.string!=null?He[_.string].name:"").classList.toggle("hidden-name",!this.showNames)}D+=_.beats,x[G]!=null&&Math.abs(D/s-Math.round(D/s))<1e-6&&(v=new Map,G++),this._items.push({g:L,x:k})}),this.wrap.appendChild(g),this.setCurrent(-1)}_drawRest(e,t,s,n){if(n.base>=2){const o=n.base===4?s-bs:s-4;H("rect",{x:t-6,y:o,width:12,height:5,class:"ls-st-rest"},e);return}if(n.base===1){H("path",{d:`M${t-2},${s-14} l6,7 l-5,6 l6,7 c-5,-2 -8,1 -4,6`,class:"ls-st-restq"},e);return}H("circle",{cx:t-2,cy:s-4,r:2.4,class:"ls-st-rest"},e),H("path",{d:`M${t-2},${s-3} l7,-2 l-5,14`,class:"ls-st-restq"},e)}setShowNames(e){this.showNames=e;for(const t of this.wrap.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))t.classList.toggle("hidden-name",!e)}revealName(e){const t=this._items[e];if(t)for(const s of t.g.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))s.classList.remove("hidden-name")}setCurrent(e){var n,o;const t=this._items[e];for(const a of this._items)a.g.classList.remove("current");if(!t){this.highlight.setAttribute("x",-100);return}t.g.classList.add("current"),this.highlight.setAttribute("x",t.x-18);const s=t.x-this.wrap.clientWidth/3;(o=(n=this.wrap).scrollTo)==null||o.call(n,{left:Math.max(0,s),behavior:"smooth"})}setResult(e,t){const s=this._items[e];s&&(s.g.classList.remove("good","ok","bad"),t&&s.g.classList.add(t==="clean"?"good":t==="late"?"ok":"bad"))}clearResults(){for(const e of this._items)e.g.classList.remove("good","ok","bad")}}const ni="vaw.bowcoach.calibration.v1",je={tasto:1.5,sweet:2.4,bridge:3.8,clean:.75,calibrated:!1};function Ga(){try{const i=localStorage.getItem(ni);return i?{...je,...JSON.parse(i)}:{...je}}catch{return{...je}}}function ya(i){try{localStorage.setItem(ni,JSON.stringify(i))}catch{}}const xe=2048;let ht=null;function Ca(i,e,t,s,n){const o=2*Math.PI*s/n,a=2*Math.cos(o);let r=0,c=0;for(let d=0;d<t;d++){const l=i[e+d]*ht[d]+a*r-c;c=r,r=l}return r*r+c*c-a*r*c}class va{constructor(){this.cal=Ga(),this._levels=[],this._smooth=null,this.reset()}reset(){this._levels=[],this._smooth=null,this.last=null}setCalibration(e){this.cal={...e},ya(this.cal)}analyze(e,t,s){const n=performance.now();if(!e||e.length<xe)return this.last=null;if(!ht){ht=new Float32Array(xe);for(let S=0;S<xe;S++)ht[S]=.5-.5*Math.cos(2*Math.PI*S/(xe-1))}const o=e.length-xe;let a=0,r=0;for(let S=0;S<xe;S++){const _=e[o+S];a+=_*_;const F=_*ht[S];r+=F*F}const c=Math.sqrt(a/xe),d=20*Math.log10(c+1e-9);for(s&&d>-55?this._levels.push({t:n,rms:c}):s||(this._levels=[]);this._levels.length&&n-this._levels[0].t>1200;)this._levels.shift();if(!s||d<-55||s>1400)return this.last={sounding:!!s&&d>=-55,tooHigh:!!s&&s>1400,db:d,rms:c},this.last;const l=Math.max(3,Math.min(40,Math.floor(Math.min(7e3,.45*t)/s))),h=Math.min(8,l);let u=0,p=0,m=0;for(let S=1;S<=l;S++){const F=3*Ca(e,o,xe,s*S,t)/xe;u+=F,S<=h&&(p+=F,m+=S*F)}const f=Math.max(0,Math.min(1,u/(r+1e-12))),b=p>0?m/p:1;let C=null;if(this._levels.length>20&&n-this._levels[0].t>700){const S=this._levels.map(L=>L.rms),_=S.reduce((L,k)=>L+k,0)/S.length,F=Math.sqrt(S.reduce((L,k)=>L+(k-_)**2,0)/S.length);C=Math.max(0,Math.min(1,1-F/(_+1e-9)/.35))}const M=this._smooth,x=.25;this._smooth=M?{brightness:M.brightness+x*(b-M.brightness),harmonicity:M.harmonicity+x*(f-M.harmonicity)}:{brightness:b,harmonicity:f};const w=this.lanePosition(this._smooth.brightness),g=this._smooth.harmonicity;let G="clean";const v=Math.max(.5,Math.min(.95,this.cal.clean??.75));g<v*.55?G=d>-32?"scratchy":"airy":g<v*.8&&(G="rough");const D=w<.3?"bridge":w>.7?"tasto":"sweet";return this.last={sounding:!0,db:d,rms:c,f0:s,brightness:this._smooth.brightness,harmonicity:g,steadiness:C,lanePos:w,lane:D,quality:G},this.last}lanePosition(e){const{tasto:t,sweet:s,bridge:n}=this.cal;let o;return e>=s?o=.5-.35*(e-s)/Math.max(.2,n-s):o=.5+.35*(s-e)/Math.max(.2,s-t),Math.max(.04,Math.min(.96,o))}}function Ds(i){return!i||!i.sounding?{text:"Play a long note so I can listen to your bow.",mood:""}:i.tooHigh?{text:"This note is too high for the Bow Coach to judge.",mood:""}:i.quality==="scratchy"?{text:"Scratchy! Use a little less weight, or a bit more bow speed.",mood:"bad"}:i.quality==="airy"?{text:"Airy and whispery. Sink more arm weight into the string.",mood:"bad"}:i.lane==="bridge"?{text:"Very bright and glassy: the bow is drifting towards the bridge.",mood:"warn"}:i.lane==="tasto"?{text:"Soft and flutey: the bow is drifting over the fingerboard.",mood:"warn"}:i.steadiness!=null&&i.steadiness<.45?{text:"Good spot! Now keep the bow speed even so the sound stays steady.",mood:"warn"}:i.quality==="rough"?{text:"Nearly there. Keep the bow straight, parallel to the bridge.",mood:"warn"}:{text:"Beautiful tone! Right in the sweet spot.",mood:"good"}}const Fa="http://www.w3.org/2000/svg";function fe(i,e={},t=null,s=null){const n=document.createElementNS(Fa,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function Z(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Me=260,vt=150,ut=22,Es=128,Ne=i=>ut+6+i*(Es-ut-12),ss={bridge:"near the bridge",sweet:"in the sweet spot",tasto:"near the fingerboard"};class gn{constructor(e,t,{compact:s=!1}={}){this.analyzer=t,this.root=Z("div",`bc-root${s?" compact":""}`);const n=Z("div","bc-head");n.append(Z("span","bc-title","Bow Coach")),this.calBtn=Z("button","bc-cal-btn",t.cal.calibrated?"Re-calibrate":"Calibrate"),this.calBtn.addEventListener("click",()=>this.openCalibration()),n.appendChild(this.calBtn),this.root.appendChild(n);const o=fe("svg",{viewBox:`0 0 ${Me} ${vt}`,class:"bc-svg"}),a=["#e9a3a3","#f1d39a","#a9d8a4","#a9d8a4","#a9c4ec"];for(let c=0;c<5;c++){const d=Ne(c/5),l=Ne((c+1)/5);fe("rect",{x:20,y:d,width:Me-40,height:l-d,fill:a[c],opacity:.55},o)}this.targetRect=fe("rect",{x:18,y:0,width:Me-36,height:0,class:"bc-target"},o);for(let c=0;c<4;c++){const d=70+c*40;fe("line",{x1:d,x2:d,y1:ut-4,y2:vt-4,class:"bc-string","stroke-width":2.4-c*.4},o)}fe("rect",{x:40,y:ut-10,width:Me-80,height:9,rx:3,class:"bc-bridge"},o),fe("text",{x:Me/2,y:ut-13,class:"bc-label"},o,"BRIDGE"),fe("rect",{x:46,y:Es,width:Me-92,height:vt-Es,rx:3,class:"bc-board"},o),fe("text",{x:Me/2,y:vt-6,class:"bc-label light"},o,"FINGERBOARD"),fe("text",{x:4,y:Ne(.1)+4,class:"bc-side"},o,"1"),fe("text",{x:4,y:Ne(.5)+4,class:"bc-side"},o,"3"),fe("text",{x:4,y:Ne(.9)+4,class:"bc-side"},o,"5"),this.bow=fe("g",{class:"bc-bow idle"},o),fe("rect",{x:4,y:-4,width:Me-8,height:8,rx:4,class:"bc-bow-stick"},this.bow),fe("rect",{x:8,y:-1.5,width:Me-16,height:3,class:"bc-bow-hair"},this.bow),this.root.appendChild(o),this.verdict=Z("div","bc-verdict","Play a long note so I can listen to your bow."),this.root.appendChild(this.verdict);const r=Z("div","bc-meters");this.cleanBar=this._meter(r,"Clean tone"),this.steadyBar=this._meter(r,"Even bow"),this.root.appendChild(r),s||this.root.appendChild(Z("p","bc-note","The coach listens to the sound: bright and glassy means the bow is near the bridge, soft and flutey means it is over the fingerboard, noise means too much weight or too slow a bow. Calibrate once on your own violin for the best results.")),e.appendChild(this.root),this._target=null}_meter(e,t){const s=Z("div","bc-meter");s.appendChild(Z("span","bc-meter-l",t));const n=Z("div","bc-meter-bar"),o=Z("div","bc-meter-fill");return n.appendChild(o),s.appendChild(n),e.appendChild(s),o}setTarget(e){this._target=e;const s={bridge:[0,.3],sweet:[.3,.7],tasto:[.7,1]}[e];if(!s){this.targetRect.setAttribute("height",0);return}const n=Ne(s[0]);this.targetRect.setAttribute("y",n-1),this.targetRect.setAttribute("height",Ne(s[1])-n+2)}update(e){var c;if((c=this._calFeed)==null||c.call(this,e),!e||!e.sounding||e.tooHigh||e.lanePos==null){this.bow.classList.add("idle");const d=Ds(e);this.verdict.textContent=d.text,this.verdict.className="bc-verdict",this.cleanBar.style.width="0%",this.steadyBar.style.width="0%";return}this.bow.classList.remove("idle"),this.bow.setAttribute("transform",`translate(0 ${Ne(e.lanePos)})`);const t=Ds(e);let s=t.text,n=t.mood;this._target&&this._target!=="sweet"&&e.quality!=="scratchy"&&e.quality!=="airy"&&(e.lane===this._target?(s=`Yes! That's the sound ${ss[this._target]}.`,n="good"):s=`Aim for the lane ${ss[this._target]}. You're ${ss[e.lane]}.`),this.verdict.textContent=s,this.verdict.className=`bc-verdict ${n}`,this.bow.classList.toggle("good",n==="good");const o=this.analyzer.cal.clean??.75,a=Math.max(0,Math.min(1,e.harmonicity/o));this.cleanBar.style.width=`${a*100}%`,this.cleanBar.className=`bc-meter-fill ${a>.8?"good":a>.55?"ok":"bad"}`;const r=e.steadiness??0;this.steadyBar.style.width=`${r*100}%`,this.steadyBar.className=`bc-meter-fill ${r>.6?"good":r>.4?"ok":"bad"}`}openCalibration(){const e=[{key:"sweet",title:"Your best sound",text:"Play the open A string with your most beautiful sound, halfway between the bridge and the fingerboard. Keep it going."},{key:"tasto",title:"Near the fingerboard",text:"Now move the bow over the end of the fingerboard and play softly. It should sound gentle and flutey."},{key:"bridge",title:"Near the bridge",text:"Now play close to the bridge. It will sound bright and glassy. That is OK for this step!"}],t={};let s=0;const n=Z("div","bc-cal"),o=Z("div","bc-cal-box");n.appendChild(o),document.body.appendChild(n);const a=()=>{this._calFeed=null,n.remove()},r=()=>{const l=t.sweet;if(!l){a();return}const h={sweet:l.b,tasto:t.tasto?Math.min(t.tasto.b,l.b-.25):l.b-(je.sweet-je.tasto),bridge:t.bridge?Math.max(t.bridge.b,l.b+.35):l.b+(je.bridge-je.sweet),clean:Math.max(.5,Math.min(.95,l.h)),calibrated:!0};this.analyzer.setCalibration(h),this.calBtn.textContent="Re-calibrate",o.innerHTML="",o.append(Z("h3",null,"All set!"),Z("p",null,"The Bow Coach now knows what your violin sounds like."));const u=Z("button","ls-btn primary","Done");u.addEventListener("click",a),o.appendChild(u)},c=()=>{const l=e[s];o.innerHTML="",o.append(Z("div","ls-eyebrow",`Calibrate · step ${s+1} of ${e.length}`),Z("h3",null,l.title),Z("p",null,l.text));const h=Z("div","bc-meter-bar big"),u=Z("div","bc-meter-fill good");h.appendChild(u);const p=Z("div","bc-cal-status","Waiting for sound…");o.append(h,p);const m=Z("div","ls-result-btns");if(s>0){const g=Z("button","ls-btn","Skip this step");g.addEventListener("click",d),m.appendChild(g)}const f=Z("button","ls-btn ghost","Cancel");f.addEventListener("click",a),m.appendChild(f),o.appendChild(m);const b=[],C=[];let M=performance.now(),x=0;const w=2500;this._calFeed=g=>{const G=performance.now(),v=Math.min(100,G-M);if(M=G,g&&g.sounding&&!g.tooHigh&&g.brightness!=null?(x+=v,b.push(g.brightness),C.push(g.harmonicity),p.textContent="Listening… keep playing"):p.textContent="Waiting for sound…",u.style.width=`${Math.min(100,x/w*100)}%`,x>=w){const D=S=>S.slice().sort((_,F)=>_-F)[Math.floor(S.length/2)];t[l.key]={b:D(b),h:D(C)},d()}}};function d(){s++,s>=e.length?r():c()}c()}}const wa="http://www.w3.org/2000/svg",Bs=["frog","lower middle","upper middle","tip"];function De(i,e={},t=null,s=null){const n=document.createElementNS(wa,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function Se(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const _a=360,ke=42,Re=336,xa=["FROG","LOWER MID","UPPER MID","TIP"],lt=(Re-ke)/4;class Ma{constructor(e){this.root=Se("div","bz-root hidden");const t=Se("div","bz-head");t.append(Se("span","bc-title","Bow zones")),this.countEl=Se("span","bz-count","–"),this.dirEl=Se("span","bz-dir","Get ready"),t.append(this.countEl,this.dirEl),this.root.appendChild(t);const s=De("svg",{viewBox:`0 0 ${_a} 96`,class:"bz-svg"});this.zoneRects=[];for(let o=0;o<4;o++){const a=De("rect",{x:ke+o*lt+1,y:34,width:lt-2,height:24,rx:4,class:"bz-zone"},s);this.zoneRects.push(a),De("text",{x:ke+(o+.5)*lt,y:14,class:"bz-zname"},s,xa[o]),De("text",{x:ke+(o+.5)*lt-13,y:84,class:"bz-cnt down"},s,String(o+1)),De("text",{x:ke+(o+.5)*lt+13,y:84,class:"bz-cnt up"},s,String(8-o))}De("rect",{x:ke-4,y:22,width:Re-ke+10,height:7,rx:3,class:"bz-stick"},s),De("rect",{x:8,y:22,width:36,height:36,rx:6,class:"bz-frog"},s),De("path",{d:`M${Re+4},22 L${Re+16},22 L${Re+10},58 L${Re},58 Z`,class:"bz-tip"},s),this.marker=De("g",{class:"bz-marker idle"},s),De("line",{x1:0,x2:0,y1:18,y2:66,class:"bz-string"},this.marker),De("circle",{cx:0,cy:46,r:7,class:"bz-dot"},this.marker),this.root.appendChild(s);const n=Se("div","bz-legend");n.append(Se("span","down","⊓ Down-bow: 1 2 3 4 (frog → tip)"),Se("span","up","V Up-bow: 5 6 7 8 (tip → frog)")),this.root.appendChild(n),this.msg=Se("div","bz-msg","Use the whole bow: one zone per count, the same amount of bow on every beat."),this.root.appendChild(this.msg),e.appendChild(this.root)}show(e){this.root.classList.toggle("hidden",!e)}setProgress(e,t,s){if(e==null){this.marker.classList.add("idle"),this.countEl.textContent="–",this.dirEl.textContent="Get ready";for(const o of this.zoneRects)o.classList.remove("now");return}this.marker.classList.remove("idle"),this.marker.setAttribute("transform",`translate(${ke+e*(Re-ke)} 0)`),this.countEl.textContent=String(t),this.dirEl.textContent=s==="down"?"Down-bow ⟶ towards the tip":"⟵ Up-bow towards the frog",this.dirEl.className=`bz-dir ${s}`;const n=Math.min(3,Math.floor(e*4+(s==="up"?1e-4:0)));this.zoneRects.forEach((o,a)=>o.classList.toggle("now",a===n))}setZoneResults(e){this.zoneRects.forEach((t,s)=>{t.classList.remove("good","ok","bad"),e!=null&&e[s]&&t.classList.add(e[s])})}setMessage(e,t=""){this.msg.textContent=e,this.msg.className=`bz-msg ${t}`}}function Sa(i){const e=i.map(l=>{if(!l||l.length<3)return null;const h=l.slice().sort((u,p)=>u-p);return h[Math.floor(h.length/2)]}),t=e.map((l,h)=>l==null?h:-1).filter(l=>l>=0),s=e.filter(l=>l!=null);if(s.length===0)return{even:!1,results:["bad","bad","bad","bad"],weakest:null,loudest:null,spread:99,missing:t};const n=Math.max(...s),o=Math.min(...s),a=e.map(l=>l==null?"bad":n-l<=4?"good":n-l<=8?"ok":"bad");let r=null,c=null;e.forEach((l,h)=>{l!=null&&((r==null||l<e[r])&&(r=h),(c==null||l>e[c])&&(c=h))}),t.length&&(r=t[0]);const d=n-o;return{even:t.length===0&&d<=8,results:a,weakest:r,loudest:c,spread:d,missing:t}}function ka(i){return i.even?"Even all the way. Lovely whole bow!":i.missing.length?`The sound stopped in the ${Bs[i.missing[0]]} zone. Keep the bow moving and on the string the whole time.`:i.weakest===3?"The sound faded at the tip. Lean a little more weight into the index finger there.":i.weakest===0?"The sound was weak at the frog. Don't rush the start: one zone per count.":i.loudest===0?"Too heavy at the frog. Let the bow’s own weight do the work there.":`The ${Bs[i.weakest]} zone was quieter. Keep the same bow speed through every zone.`}const ii="vaw.lessons.rewards.v1";function La(){try{const i=localStorage.getItem(ii);if(i)return{jar:0,golden:{},owned:[],equipped:{},chests:{},...JSON.parse(i)}}catch{}return{jar:0,golden:{},owned:[],equipped:{},chests:{}}}let oe=La();function We(){try{localStorage.setItem(ii,JSON.stringify(oe))}catch{}}const oi=.7;function Gs(){return oe.jar}function Ta(i){return oe.jar+=i,We(),oe.jar}function Ft(i,e){return oe.golden[`${i}#${e}`]||0}function $a(i,e,t){const s=`${i}#${e}`;return t>(oe.golden[s]||0)?(oe.golden[s]=t,We(),!0):!1}function dt(i,e){return i>=3&&e>=oi?"diamond":["none","bronze","silver","gold"][Math.max(0,Math.min(3,i))]}const pt={none:"No gem yet",bronze:"Bronze",silver:"Silver",gold:"Gold",diamond:"Diamond"},Et=[{id:"balloon-sun",kind:"balloon",name:"Sunny balloon",color:"#ffc23d"},{id:"balloon-teal",kind:"balloon",name:"Ocean balloon",color:"#2ec4b6"},{id:"balloon-pink",kind:"balloon",name:"Bubblegum balloon",color:"#ff6a8e"},{id:"balloon-violet",kind:"balloon",name:"Galaxy balloon",color:"#7b5cff"},{id:"balloon-heart",kind:"balloon",name:"Heart balloon",color:"#ff4d6d",shape:"heart",rare:!0},{id:"balloon-star",kind:"balloon",name:"Star balloon",color:"#ffb703",shape:"star",rare:!0},{id:"ribbon-rainbow",kind:"ribbon",name:"Rainbow ribbon",rare:!0},{id:"ribbon-candy",kind:"ribbon",name:"Candy ribbon"},{id:"ribbon-ocean",kind:"ribbon",name:"Ocean ribbon"},{id:"hat-party",kind:"hat",name:"Party hat"},{id:"hat-bow",kind:"hat",name:"Hair bow"},{id:"hat-flower",kind:"hat",name:"Flower"},{id:"hat-crown",kind:"hat",name:"Golden crown",rare:!0},{id:"hat-wizard",kind:"hat",name:"Wizard hat",rare:!0}];function Na(){return Et.filter(i=>oe.owned.includes(i.id))}function tt(i){const e=oe.equipped[i];return Et.find(t=>t.id===e&&oe.owned.includes(e))||null}function ai(i){const e=Et.find(t=>t.id===i);!e||!oe.owned.includes(i)||(oe.equipped[e.kind]=oe.equipped[e.kind]===i?null:i,We())}function za(i=0){const e=Et.filter(r=>!oe.owned.includes(r.id));if(!e.length)return oe.jar+=5,We(),{bonus:5};const t=Math.min(.6,.15+i*.02),s=e.filter(r=>r.rare),n=e.filter(r=>!r.rare),o=s.length&&(Math.random()<t||!n.length)?s:n,a=o[Math.floor(Math.random()*o.length)];return oe.owned.push(a.id),oe.equipped[a.kind]||(oe.equipped[a.kind]=a.id),We(),{item:a}}function An(i){const e=i==="plan"?`plan:${Qe()}`:i;return oe.chests[e]?!1:(oe.chests[e]=Date.now(),We(),!0)}function Oa(){oe={jar:0,golden:{},owned:[],equipped:{},chests:{}},We()}const Ia="http://www.w3.org/2000/svg";function O(i,e={},t=null,s=null){const n=document.createElementNS(Ia,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function re(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const ne="#2B2140",bn=["#ff8a3d","#4d9de0","#ffc23d","#ff6a8e"],Pa=[{name:"Bruno the Bear",short:"Bruno",kind:"bear",body:"#c98b5a",belly:"#f1d2b0"},{name:"Dot the Dog",short:"Dot",kind:"dog",body:"#8fb6e8",belly:"#e3eefc"},{name:"Ava the Cat",short:"Ava",kind:"cat",body:"#f2c84b",belly:"#fff1c4"},{name:"Eli the Bird",short:"Eli",kind:"bird",body:"#ff8a8a",belly:"#ffe0e0"}],Ra={golden:["Bow-zing!","Golden!","Shiny!","Perfect!"],great:["Yay!","Lovely!","So good!","Nice one!"],good:["Got it!","Good!","Keep going!"]},Ka=i=>i[Math.floor(Math.random()*i.length)];function St(i,e,{gap:t=.07,vol:s=.12,dur:n=.35}={}){if(!i||i.ctx.state!=="running")return 0;const o=i.ctx,a=o.currentTime+.01;return e.forEach((r,c)=>{const d=a+c*t,l=440*Math.pow(2,(r-69)/12);for(const[h,u]of[[1,1],[2.76,.25]]){const p=o.createOscillator();p.type="sine",p.frequency.value=l*h;const m=o.createGain();m.gain.setValueAtTime(1e-4,d),m.gain.linearRampToValueAtTime(s*u,d+.006),m.gain.exponentialRampToValueAtTime(1e-4,d+n),p.connect(m).connect(i.master),p.start(d),p.stop(d+n+.05)}}),(e.length-1)*t+n}class ja{constructor(e,t){this.deps=t,this.root=re("div","fx-root"),this.critterBox=re("div","fx-critter idle"),this.bubble=re("div","fx-bubble hidden"),this.critterBox.appendChild(this.bubble),this._buildCritter(),this.nameEl=re("div","fx-critter-name",""),this.critterBox.appendChild(this.nameEl),this.balloonBox=re("div","fx-balloon"),this._buildBalloon();const s=re("div","fx-hud");this.comboEl=re("div","fx-combo hidden"),this.comboN=re("span","fx-combo-n","0"),this.comboEl.append(this.comboN,re("span","fx-combo-l","in a row")),this.jarEl=re("div","fx-jar"),this._buildJar(),this.jarN=re("span","fx-jar-n","0");const n=re("div","fx-jar-l");n.append(this.jarN,re("span",null,"golden notes")),this.jarEl.appendChild(n),this.sessionEl=re("div","fx-session",""),s.append(this.comboEl,this.jarEl,this.sessionEl);const o=re("div","fx-top");o.append(this.critterBox,this.balloonBox,s),this.root.appendChild(o),this.canvas=re("canvas","fx-ribbon"),this.root.appendChild(this.canvas),this.popLayer=re("div","fx-pops"),this.root.appendChild(this.popLayer),e.appendChild(this.root),this.combo=0,this.bestCombo=0,this._last=null,this._hue=0,this._mood="idle",this._moodSince=0,this.setString(2),this.applyTreasures()}_buildCritter(){const e=O("svg",{viewBox:"0 0 100 100",class:"fx-critter-svg"});this.critterG=O("g",{class:"fx-crit"},e);const t=this.critterG;this.earsG=O("g",{},t),this.bodyC=O("ellipse",{cx:50,cy:60,rx:32,ry:30,stroke:ne,"stroke-width":3},t),this.bellyC=O("ellipse",{cx:50,cy:70,rx:18,ry:14},t),this.eyesG=O("g",{class:"fx-eyes"},t);for(const s of[38,62])O("ellipse",{cx:s,cy:52,rx:7,ry:8,fill:"#fff",stroke:ne,"stroke-width":2},this.eyesG),O("circle",{cx:s+1,cy:54,r:4,fill:ne},this.eyesG),O("circle",{cx:s+2.5,cy:52,r:1.4,fill:"#fff"},this.eyesG),O("circle",{cx:s-.5,cy:56,r:.8,fill:"#fff"},this.eyesG);this.happyEyes=O("g",{class:"fx-eyes-happy"},t);for(const s of[38,62])O("path",{d:`M${s-6},55 Q${s},46 ${s+6},55`,fill:"none",stroke:ne,"stroke-width":3,"stroke-linecap":"round"},this.happyEyes);O("ellipse",{cx:30,cy:64,rx:5,ry:3,fill:"#FF7E9D",opacity:.7},t),O("ellipse",{cx:70,cy:64,rx:5,ry:3,fill:"#FF7E9D",opacity:.7},t),this.noseG=O("g",{},t),O("path",{d:"M43,68 Q50,74 57,68",fill:"none",stroke:ne,"stroke-width":2.5,"stroke-linecap":"round",class:"fx-mouth calm"},t),O("path",{d:"M41,67 Q50,82 59,67 Z",fill:"#c0394b",stroke:ne,"stroke-width":2.5,"stroke-linejoin":"round",class:"fx-mouth big"},t),O("ellipse",{cx:50,cy:71,rx:3.5,ry:4,fill:"#c0394b",stroke:ne,"stroke-width":2,class:"fx-mouth oh"},t),this.hatG=O("g",{class:"fx-hat"},t),this.sparkG=O("g",{class:"fx-sparks"},e);for(const[s,n,o]of[[12,22,5],[88,18,6],[90,70,4],[8,74,4]])O("path",{d:`M${s},${n-o} L${s+o*.3},${n-o*.3} L${s+o},${n} L${s+o*.3},${n+o*.3} L${s},${n+o} L${s-o*.3},${n+o*.3} L${s-o},${n} L${s-o*.3},${n-o*.3} Z`,fill:"#ffc23d",stroke:ne,"stroke-width":1},this.sparkG);this.critterBox.appendChild(e)}_drawAnimal(e){this.earsG.innerHTML="",this.noseG.innerHTML="";const t=e.body,s=Xa(t,-.25),n={stroke:ne,"stroke-width":3,"stroke-linejoin":"round"};if(e.kind==="bear"){for(const o of[26,74])O("circle",{cx:o,cy:34,r:11,fill:t,...n},this.earsG),O("circle",{cx:o,cy:34,r:5,fill:e.belly},this.earsG);O("ellipse",{cx:50,cy:62,rx:4,ry:3,fill:ne},this.noseG)}else if(e.kind==="dog")O("path",{d:"M24,36 C10,40 12,66 22,70 C28,62 30,48 30,40 Z",fill:s,...n},this.earsG),O("path",{d:"M76,36 C90,40 88,66 78,70 C72,62 70,48 70,40 Z",fill:s,...n},this.earsG),O("ellipse",{cx:50,cy:62,rx:4.5,ry:3.2,fill:ne},this.noseG);else if(e.kind==="cat"){O("path",{d:"M24,44 L28,18 L44,34 Z",fill:t,...n},this.earsG),O("path",{d:"M76,44 L72,18 L56,34 Z",fill:t,...n},this.earsG),O("path",{d:"M47,61 L53,61 L50,64 Z",fill:"#ff8fa3",stroke:ne,"stroke-width":1.5},this.noseG);for(const o of[-1,1])O("line",{x1:50+o*10,y1:64,x2:50+o*24,y2:61,stroke:ne,"stroke-width":1.5},this.noseG),O("line",{x1:50+o*10,y1:66,x2:50+o*24,y2:68,stroke:ne,"stroke-width":1.5},this.noseG)}else O("path",{d:"M44,32 C40,18 48,14 50,26 C52,12 62,16 56,32 Z",fill:s,...n},this.earsG),O("path",{d:"M44,62 L56,62 L50,70 Z",fill:"#ffb703",stroke:ne,"stroke-width":2,"stroke-linejoin":"round"},this.noseG)}_buildBalloon(){const e=O("svg",{viewBox:"0 0 100 130",class:"fx-balloon-svg"});this.balloonG=O("g",{class:"fx-bal"},e),this.balloonScale=O("g",{},this.balloonG),this.balloonShape=O("path",{stroke:ne,"stroke-width":3,"stroke-linejoin":"round"},this.balloonScale),this.balloonShine=O("ellipse",{cx:38,cy:38,rx:6,ry:10,fill:"#fff",opacity:.55,transform:"rotate(25 38 38)"},this.balloonScale),O("path",{d:"M50,92 Q46,104 52,112 Q56,120 50,128",fill:"none",stroke:ne,"stroke-width":1.5},this.balloonG),this.burstG=O("g",{class:"fx-burst"},e);for(let t=0;t<10;t++){const s=t/10*Math.PI*2;O("circle",{cx:50+Math.cos(s)*34,cy:50+Math.sin(s)*34,r:t%2?3:4.5,fill:["#ffc23d","#ff6a8e","#2ec4b6","#7b5cff","#ff8a3d"][t%5],stroke:ne,"stroke-width":1},this.burstG)}this.balloonBox.appendChild(e),this.setGrowth(0,!1)}_balloonPath(e){return ri(e)}_buildJar(){const e=O("svg",{viewBox:"0 0 40 48",class:"fx-jar-svg"}),t=O("clipPath",{id:`fxjar${Math.random().toString(36).slice(2,7)}`},e);O("path",{d:"M8,12 L32,12 C36,16 36,40 32,44 L8,44 C4,40 4,16 8,12 Z"},t),this.jarFill=O("rect",{x:0,y:44,width:40,height:0,fill:"#ffb703","clip-path":`url(#${t.id})`},e),O("path",{d:"M8,12 L32,12 C36,16 36,40 32,44 L8,44 C4,40 4,16 8,12 Z",fill:"rgba(255,255,255,0.12)",stroke:ne,"stroke-width":2.5},e),O("rect",{x:9,y:5,width:22,height:7,rx:2,fill:"#c98b5a",stroke:ne,"stroke-width":2.5},e),O("text",{x:20,y:36,"text-anchor":"middle","font-size":16,fill:ne,"font-weight":700},e,"♪"),this.jarEl.appendChild(e)}setString(e){const t=e==null||e<0||e>3?2:e;if(t===this._animal)return;this._animal=t;const s=Pa[t];this.bodyC.setAttribute("fill",s.body),this.bellyC.setAttribute("fill",s.belly),this._drawAnimal(s),this.nameEl.textContent=s.short,this.nameEl.style.color=si[t],tt("balloon")||this.balloonShape.setAttribute("fill",bn[t])}applyTreasures(){var t,s;const e=tt("balloon");this.balloonShape.setAttribute("d",this._balloonPath(e==null?void 0:e.shape)),this.balloonShape.setAttribute("fill",(e==null?void 0:e.color)??bn[this._animal??2]),this._ribbon=((t=tt("ribbon"))==null?void 0:t.id)??null,this._drawHat(((s=tt("hat"))==null?void 0:s.id)??null)}_drawHat(e){this.hatG.innerHTML="",ci(this.hatG,e)}setJar(e,t=!1){this.jarN.textContent=String(e);const s=e===0?0:((e-1)%50+1)/50;this.jarFill.setAttribute("y",44-s*32),this.jarFill.setAttribute("height",s*32),t&&(this.jarEl.classList.remove("bump"),this.jarEl.offsetWidth,this.jarEl.classList.add("bump"))}setSessionText(e){this.sessionEl.textContent=e}setGrowth(e,t){const s=Math.max(0,Math.min(1,e)),n=.35+s*.65;this.balloonScale.setAttribute("transform",`translate(50 90) scale(${n}) translate(-50 -90)`),this.balloonBox.classList.toggle("good",!!t&&s>0)}frame({freq:e,cents:t,inTune:s,tone:n}){const o=performance.now(),a=e?s?"happy":"curious":"idle";a!==this._mood&&o-this._moodSince>180&&(this._mood=a,this._moodSince=o,this.critterBox.classList.remove("idle","happy","curious"),this.critterBox.classList.add(a)),this._drawRibbon(e,t,s,n)}_drawRibbon(e,t,s,n){const o=this.canvas,a=window.devicePixelRatio||1,r=Math.round(o.clientWidth*a),c=Math.round(o.clientHeight*a);if(!r||!c)return;(o.width!==r||o.height!==c)&&(o.width=r,o.height=c,this._last=null);const d=o.getContext("2d"),l=Math.max(1,Math.round(2*a));d.globalCompositeOperation="copy",d.drawImage(o,-l,0),d.globalCompositeOperation="source-over";const h=r-6*a;if(!e||t==null){this._last=null;return}const u=c/2,p=Math.max(-50,Math.min(50,t));let m=u+p/50*(c/2-8*a);const f=n==null?void 0:n.quality;(f==="scratchy"||f==="airy")&&(m+=(Math.random()-.5)*10*a);const b=(n==null?void 0:n.db)??-30,C=(n==null?void 0:n.steadiness)??.6,M=Math.max(3,Math.min(16,(b+55)*.35))*(.6+.4*C)*a;let x;this._hue=(this._hue+2)%360,this._ribbon==="ribbon-rainbow"?x=`hsl(${this._hue},85%,58%)`:this._ribbon==="ribbon-candy"?x=Math.floor(this._hue/20)%2?"#ff6a8e":"#ffd1dc":this._ribbon==="ribbon-ocean"?x=`hsl(${180+20*Math.sin(this._hue/20)},70%,50%)`:x=s?f==="clean"?"#2ec4b6":"#7bc96f":"#ff8a3d",f==="scratchy"&&(x="#e05a47");const w=this._last??{x:h-l,y:m};d.strokeStyle=x,d.lineWidth=M,d.lineCap="round",d.beginPath(),d.moveTo(w.x-l,w.y),d.lineTo(h,m),d.stroke(),s&&f==="clean"&&Math.random()<.25&&(d.fillStyle="#fff",d.beginPath(),d.arc(h-Math.random()*8*a,m+(Math.random()-.5)*M,1.6*a,0,Math.PI*2),d.fill()),this._last={x:h,y:m}}clearRibbon(){var t;const e=this.canvas;(t=e.getContext("2d"))==null||t.clearRect(0,0,e.width,e.height),this._last=null}noteDone(e,{silent:t=!1}={}){var a,r;let s=0;const n=!t&&this.deps.soundsOn()?this.deps.getSynth():null,o=.06+.12*(((r=(a=this.deps).getVolume)==null?void 0:r.call(a))??.5);return e==="golden"||e==="great"||e==="good"?(this.combo++,this.bestCombo=Math.max(this.bestCombo,this.combo),this._pop(e==="golden"?"Golden!":e==="great"?"Great!":"Good!",e),this._balloon(e==="golden"?"pop":"float"),e!=="good"&&this.say(Ka(Ra[e])),e==="golden"?s=St(n,[96,100,103,108],{vol:o}):e==="great"&&(s=St(n,[96,103],{vol:o*.8})),this.combo>=5&&this.combo%5===0&&(setTimeout(()=>this._pop(`${this.combo} in a row!`,"combo"),250),this.say(this.combo>=10?"You’re on fire!":"Wow, a combo!"),s=Math.max(s,St(n,[96,98,100,103,105,108],{gap:.05,vol:o})),this.comboEl.classList.remove("milestone"),this.comboEl.offsetWidth,this.comboEl.classList.add("milestone"))):(this.combo=0,this._balloon("shrink"),e==="late"&&this.say("Almost!")),this.comboN.textContent=String(this.combo),this.comboEl.classList.toggle("hidden",this.combo<2),s}resetRun(){this.combo=0,this.bestCombo=0,this.comboEl.classList.add("hidden"),this.setGrowth(0,!1),this.clearRibbon(),this.bubble.classList.add("hidden")}say(e,t=1400){this.bubble.textContent=e,this.bubble.classList.remove("hidden","show"),this.bubble.offsetWidth,this.bubble.classList.add("show"),clearTimeout(this._sayT),this._sayT=setTimeout(()=>this.bubble.classList.add("hidden"),t)}_pop(e,t){const s=re("div",`fx-pop ${t}`,e);this.popLayer.appendChild(s),setTimeout(()=>s.remove(),1300)}_balloon(e){const t=this.balloonBox;t.classList.remove("pop","float","shrink"),t.offsetWidth,t.classList.add(e),clearTimeout(this._balT),this._balT=setTimeout(()=>{t.classList.remove(e),this.setGrowth(0,!1)},650)}}function ri(i){return i==="heart"?"M50,90 C20,68 10,48 18,32 C26,16 44,18 50,32 C56,18 74,16 82,32 C90,48 80,68 50,90 Z":i==="star"?"M50,8 L61,36 L91,37 L67,56 L76,86 L50,69 L24,86 L33,56 L9,37 L39,36 Z":"M50,90 C22,88 14,60 16,46 C18,22 34,10 50,10 C66,10 82,22 84,46 C86,60 78,88 50,90 Z"}function ci(i,e){const t={stroke:ne,"stroke-width":2.5,"stroke-linejoin":"round"};if(e==="hat-party")O("path",{d:"M38,32 L50,4 L62,32 Z",fill:"#7b5cff",...t},i),O("path",{d:"M42,24 L58,24 M45,16 L55,16",stroke:"#ffc23d","stroke-width":3},i),O("circle",{cx:50,cy:4,r:4,fill:"#ff6a8e",...t},i);else if(e==="hat-bow")O("path",{d:"M50,28 L34,18 L34,38 Z M50,28 L66,18 L66,38 Z",fill:"#ff6a8e",...t},i),O("circle",{cx:50,cy:28,r:5,fill:"#ff4d6d",...t},i);else if(e==="hat-flower"){for(let s=0;s<5;s++){const n=s/5*Math.PI*2;O("circle",{cx:68+Math.cos(n)*7,cy:28+Math.sin(n)*7,r:6,fill:"#fff",...t},i)}O("circle",{cx:68,cy:28,r:5,fill:"#ffc23d",...t},i)}else e==="hat-crown"?(O("path",{d:"M32,32 L30,12 L41,22 L50,8 L59,22 L70,12 L68,32 Z",fill:"#ffc23d",...t},i),O("circle",{cx:50,cy:24,r:3,fill:"#ff6a8e"},i)):e==="hat-wizard"&&(O("path",{d:"M30,32 L70,32 L56,26 L48,0 L42,26 Z",fill:"#3d348b",...t},i),O("path",{d:"M48,16 l2,-4 l2,4 l-4,-2 h4 z",fill:"#ffc23d"},i))}function Xa(i,e){const t=parseInt(i.slice(1),16),s=r=>Math.max(0,Math.min(255,Math.round(r+r*e))),n=s(t>>16&255),o=s(t>>8&255),a=s(t&255);return`#${(n<<16|o<<8|a).toString(16).padStart(6,"0")}`}const Ha="http://www.w3.org/2000/svg",we="#2B2140";function Y(i,e={},t=null,s=null){const n=document.createElementNS(Ha,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function V(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Dn={none:["#e2dace","#cfc6b8"],bronze:["#e09a5c","#b8692f"],silver:["#e6ebf2","#a9b3c2"],gold:["#ffd85a","#e0a400"],diamond:["#b9f2ff","#5cc8f0"]};function ys(i,e=22){const[t,s]=Dn[i]??Dn.none,n=Y("svg",{viewBox:"0 0 40 40",width:e,height:e,class:`gem gem-${i}`,role:"img","aria-label":pt[i]});return i==="none"?(Y("path",{d:"M10,8 L30,8 L37,17 L20,36 L3,17 Z",fill:"none",stroke:s,"stroke-width":2.5,"stroke-dasharray":"3 3","stroke-linejoin":"round"},n),n):(Y("path",{d:"M10,8 L30,8 L37,17 L20,36 L3,17 Z",fill:s,stroke:we,"stroke-width":2.5,"stroke-linejoin":"round"},n),Y("path",{d:"M10,8 L30,8 L37,17 L3,17 Z",fill:t},n),Y("path",{d:"M13,17 L20,36 L27,17 Z",fill:t,opacity:.6},n),Y("path",{d:"M10,8 L30,8 L37,17 L20,36 L3,17 Z M3,17 L37,17 M13,17 L17,8 M27,17 L23,8 M13,17 L20,36 L27,17",fill:"none",stroke:we,"stroke-width":1.6,"stroke-linejoin":"round"},n),i==="diamond"&&Y("path",{d:"M34,2 l1.5,4 l4,1.5 l-4,1.5 l-1.5,4 l-1.5,-4 l-4,-1.5 l4,-1.5 Z",fill:"#fff",stroke:we,"stroke-width":1},n),n)}function Cs(i,e=56){const t=Y("svg",{viewBox:"0 0 100 100",width:e,height:e,class:"tr-icon"});if(!i)return Y("circle",{cx:50,cy:50,r:34,fill:"#e2dace",stroke:"#c8bfb0","stroke-width":3,"stroke-dasharray":"6 5"},t),Y("text",{x:50,y:62,"text-anchor":"middle","font-size":34,"font-weight":700,fill:"#a99f90"},t,"?"),t;if(i.kind==="balloon"){const s=Y("g",{transform:"translate(10 0) scale(0.8)"},t);Y("path",{d:ri(i.shape),fill:i.color,stroke:we,"stroke-width":3.5,"stroke-linejoin":"round"},s),Y("path",{d:"M50,92 Q46,104 52,112 Q56,120 50,124",fill:"none",stroke:we,"stroke-width":2},s)}else if(i.kind==="ribbon"){const s={"ribbon-rainbow":["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93"],"ribbon-candy":["#ff6a8e","#ffd1dc","#ff6a8e","#ffd1dc","#ff6a8e"],"ribbon-ocean":["#1982c4","#2ec4b6","#5cc8f0","#2ec4b6","#1982c4"]}[i.id],n=`rg${Math.random().toString(36).slice(2,7)}`,o=Y("linearGradient",{id:n},Y("defs",{},t));s.forEach((a,r)=>Y("stop",{offset:`${r/(s.length-1)*100}%`,"stop-color":a},o)),Y("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:we,"stroke-width":18,"stroke-linecap":"round"},t),Y("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:`url(#${n})`,"stroke-width":12,"stroke-linecap":"round"},t)}else{const s=Y("g",{transform:"translate(0 22)"},t);ci(s,i.id)}return t}function Qa(i){return new Promise(e=>{const t=V("div","tr-overlay"),s=V("div","tr-box");t.appendChild(s),s.append(V("div","tr-title",i.title),V("div","tr-sub",i.sub??"Tap the chest to open it!"));const n=V("button","tr-chest");n.setAttribute("aria-label","Open the treasure chest");const o=Y("svg",{viewBox:"0 0 120 100"});Y("circle",{cx:60,cy:50,r:46,class:"tr-glow"},o).setAttribute("fill","#ffe58a"),Y("rect",{x:18,y:46,width:84,height:44,rx:6,fill:"#c98b5a",stroke:we,"stroke-width":3.5},o),Y("rect",{x:18,y:60,width:84,height:8,fill:"#ffc23d",stroke:we,"stroke-width":2.5},o);const r=Y("g",{class:"tr-lid"},o);Y("path",{d:"M18,48 L18,34 C18,18 102,18 102,34 L102,48 Z",fill:"#d99a68",stroke:we,"stroke-width":3.5,"stroke-linejoin":"round"},r),Y("rect",{x:54,y:40,width:12,height:14,rx:2,fill:"#ffc23d",stroke:we,"stroke-width":2.5},o),n.appendChild(o),s.appendChild(n);const c=V("div","tr-reveal hidden");s.appendChild(c);const d=V("div","tr-btns");s.appendChild(d),document.body.appendChild(t);const l=()=>{t.remove(),e()};let h=!1;n.addEventListener("click",()=>{if(h)return;h=!0,n.classList.add("open"),St(i.synth,[84,88,91,96,100,103],{gap:.06,vol:.12});const u=za(i.golden??0);setTimeout(()=>{var m;if(c.classList.remove("hidden"),u.item){const f=u.item;c.append(Cs(f,96),V("div","tr-name",f.name),V("div","tr-kind",f.rare?"✨ Rare treasure!":`A new ${f.kind}!`));const b=((m=tt(f.kind))==null?void 0:m.id)===f.id,C=V("button","ls-btn primary",b?"Wearing it!":"Use it!");C.addEventListener("click",()=>{var M;b||ai(f.id),(M=i.onEquip)==null||M.call(i),l()}),d.appendChild(C)}else c.append(V("div","tr-name",`+${u.bonus} golden notes!`),V("div","tr-kind","You have every treasure. Wow!"));const p=V("button","ls-btn","Yay!");p.addEventListener("click",()=>{var f;(f=i.onEquip)==null||f.call(i),l()}),d.appendChild(p)},550)})})}function qa(i,e){var d;const t=V("section","tr-shelf"),s=V("div","tr-shelf-head"),n=V("div","tr-shelf-jar");n.append(V("span","tr-shelf-jar-n",String(Gs())),V("span",null,"golden notes in the jar"));const o=V("div","tr-shelf-gems");for(const l of["diamond","gold","silver","bronze"]){const h=V("span","tr-shelf-gem");h.append(ys(l,26),V("b",null,String(i[l]||0))),h.title=pt[l],o.appendChild(h)}s.append(V("div","ls-eyebrow","My treasures"),n,o),t.appendChild(s);const a=V("div","tr-grid"),r=Na();for(const l of r){const h=((d=tt(l.kind))==null?void 0:d.id)===l.id,u=V("button",`tr-item${h?" on":""}`);u.title=h?`${l.name} (tap to take off)`:`${l.name} (tap to use)`,u.append(Cs(l,48),V("span",null,l.name)),u.addEventListener("click",()=>{ai(l.id),e==null||e()}),a.appendChild(u)}const c=Et.length-r.length;for(let l=0;l<Math.min(c,4);l++){const h=V("div","tr-item locked");h.append(Cs(null,48),V("span",null,"???")),a.appendChild(h)}return t.appendChild(a),t.appendChild(V("p","tr-hint",r.length?"Tap a treasure to use it. Win more chests by finishing today’s practice and whole lessons. Golden notes give better chances of rare ones!":"Finish today’s practice or a whole lesson to win a treasure chest. Golden notes give better chances of rare treasures!")),t}const Wa="vaw-recordings",vs="takes";let Ze=null;function Va(){return Ze||(Ze=new Promise((i,e)=>{if(typeof indexedDB>"u"){e(new Error("no indexedDB"));return}const t=indexedDB.open(Wa,1);t.onupgradeneeded=()=>t.result.createObjectStore(vs),t.onsuccess=()=>i(t.result),t.onerror=()=>e(t.error)}),Ze.catch(()=>{Ze=null}),Ze)}function li(i,e){return Va().then(t=>new Promise((s,n)=>{const o=t.transaction(vs,i),a=e(o.objectStore(vs));o.oncomplete=()=>s(a instanceof IDBRequest?a.result:a),o.onerror=()=>n(o.error)}))}const Fs=(i,e,t)=>`${i}#${e}#${t}`;async function Ua(i,e,t,s={}){if(!t||!t.size)return;const n={blob:t,type:t.type,at:Date.now(),...s};try{const o=await di(i,e,"then");await li("readwrite",a=>{o||a.put(n,Fs(i,e,"then")),a.put(n,Fs(i,e,"now"))})}catch{}}async function di(i,e,t){try{return await li("readonly",s=>s.get(Fs(i,e,t)))||null}catch{return null}}class Is{constructor(){this.rec=null}static supported(){return typeof MediaRecorder<"u"}start(e){if(this.cancel(),!e||!Is.supported()||!e.active)return!1;try{const s=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(o=>{var a;return(a=MediaRecorder.isTypeSupported)==null?void 0:a.call(MediaRecorder,o)});this.rec=new MediaRecorder(e,s?{mimeType:s,audioBitsPerSecond:48e3}:void 0);const n=[];return this.rec._chunks=n,this.rec.ondataavailable=o=>{var a;(a=o.data)!=null&&a.size&&n.push(o.data)},this.rec.start(1e3),!0}catch{return this.rec=null,!1}}stop(){const e=this.rec;return this.rec=null,!e||e.state==="inactive"?Promise.resolve(null):new Promise(t=>{const s=e._chunks;e.onstop=()=>t(s.length?new Blob(s,{type:e.mimeType||"audio/webm"}):null);try{e.stop()}catch{t(null)}})}cancel(){if(this.rec&&this.rec.state!=="inactive"){this.rec.onstop=null;try{this.rec.stop()}catch{}}this.rec=null}}function E(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const En={golden:"Golden note! In tune, clean and even.",great:"Great! Nice and in tune.",good:"Good! Now make it shine: centre the pitch, smooth bow.",late:"Almost: hold it in tune for longer.",miss:"Missed. Keep going!"},Bn={none:0,bronze:1,silver:2,gold:3,diamond:4},ns=i=>i.length?i.reduce((e,t)=>e+t,0)/i.length:0,Ja=["open","1st","2nd","3rd","4th"],Ya=i=>`${i}${i===1?"st":i===2?"nd":i===3?"rd":"th"} position`,Za=[.6,.8,.95];function er(i){return Za.filter(e=>i>=e-1e-9).length}function is(i,e=3){return"★".repeat(i)+"☆".repeat(Math.max(0,e-i))}function os(i){return i.rest?"Rest":i.midis.map(e=>Jo(e,i.flat)).join(" + ")}function Gn(i,e){if(i.rest)return"Rest";const t=He[i.string].name;return e==="harmonic"&&i.offset===12?`Harmonic on the ${t} string: touch lightly at the midpoint`:i.finger===0?`Open ${t} string`:`${t} string · ${Ja[i.finger]} finger · ${Ya(i.position)}`}const tr=150,Le=36,hi=330,wt=300,et=i=>30+i*30,_t=i=>Le+hi*(1-Math.pow(2,-i/12));class sr{constructor(e){const t="http://www.w3.org/2000/svg";this.ns=t,this.svg=document.createElementNS(t,"svg"),this.svg.setAttribute("viewBox",`0 0 ${tr} ${wt+4}`),this.svg.classList.add("ls-fb"),this._add("path",{d:`M18 ${Le} L132 ${Le} L138 ${wt} L12 ${wt} Z`,class:"ls-fb-board"});for(const[s,n]of[[2,"I"],[5,"III"],[8,"V"],[12,"VII"]]){const o=_t(s);this._add("line",{x1:16,x2:134,y1:o,y2:o,class:"ls-fb-pos"});const a=this._add("text",{x:4,y:o+3,class:"ls-fb-posname"});a.textContent=n}this._add("line",{x1:16,x2:134,y1:Le,y2:Le,class:"ls-fb-nut"}),He.forEach((s,n)=>{this._add("line",{x1:et(n),x2:et(n),y1:Le,y2:wt,class:"ls-fb-string","stroke-width":2.4-n*.45});const o=this._add("text",{x:et(n),y:12,class:"ls-fb-strname"});o.textContent=s.name}),this.targetG=this._add("g",{}),this.ghost=this._add("circle",{r:7,class:"ls-fb-ghost",cx:-50,cy:-50}),e.appendChild(this.svg)}_add(e,t){const s=document.createElementNS(this.ns,e);for(const[n,o]of Object.entries(t))s.setAttribute(n,o);return this.svg.appendChild(s),s}_dotY(e){return e===0?Le-11:(_t(e-1)+_t(e))/2}setTarget(e,t){if(this.targetG.innerHTML="",this._target=e&&!e.rest?e:null,!this._target)return;const s=et(e.string),n=t==="harmonic"&&e.offset===12,o=n?_t(12):this._dotY(e.offset),a=document.createElementNS(this.ns,"circle");a.setAttribute("cx",s),a.setAttribute("cy",o),a.setAttribute("r",10),a.setAttribute("class",e.finger===0?"ls-fb-target open":n?"ls-fb-target harmonic":"ls-fb-target");const r=document.createElementNS(this.ns,"text");if(r.setAttribute("x",s),r.setAttribute("y",o+4),r.setAttribute("class","ls-fb-finger"),r.textContent=n?"◦":String(e.finger),this.targetG.append(a,r),e.midis.length>1){const c=Math.max(...e.midis);for(let d=e.string+1;d<4;d++){const l=c-He[d].midi;if(l>=0&&l<=24){const h=a.cloneNode();h.setAttribute("cx",et(d)),h.setAttribute("cy",this._dotY(l)),h.setAttribute("class",l===0?"ls-fb-target open":"ls-fb-target"),this.targetG.appendChild(h);break}}}}setDetected(e,t){const s=this._target;if(!s||!e){this.ghost.setAttribute("cx",-50);return}const n=12*Math.log2(e/Fe(He[s.string].midi));if(n<-.6||n>25){this.ghost.setAttribute("cx",-50);return}const o=n<=.5?Le-11:Le+hi*(1-Math.pow(2,-(n-.5)/12));this.ghost.setAttribute("cx",et(s.string)),this.ghost.setAttribute("cy",o),this.ghost.setAttribute("class",t?"ls-fb-ghost good":"ls-fb-ghost")}}class nr{constructor(e,t){this.container=e,this.deps=t,this.settings=Os(),this.onPlayingChange=null,this.root=E("div","ls-root"),this.browserEl=E("div","ls-browser"),this.playerEl=E("div","ls-player hidden"),this.coachEl=E("div","ls-coachview hidden"),this.root.append(this.browserEl,this.playerEl,this.coachEl),this.tone=new va,this._practiceMs=0,this._lastFrame=performance.now(),e.appendChild(this.root),this._run=null,this._synth=null,this._drone=null,this._demoUntil=0,this._assist={},this._sessionGolden=0,this.recorder=new Is,this._renderBrowser()}get active(){return!!this._run&&this._run.state!=="done"}get coaching(){return!this.coachEl.classList.contains("hidden")}get listening(){return!this.playerEl.classList.contains("hidden")||!this.coachEl.classList.contains("hidden")}_renderBrowser(){const e=this.browserEl;e.innerHTML="";const t=E("div","ls-top"),s=E("div","ls-top-title");s.append(E("div","ls-eyebrow","Violin Lessons"),E("h2","ls-h2","From open strings to mastery"));const n=la(),o=E("div","ls-stats");o.append(this._stat(`${n.done}/${n.total}`,"lessons"),this._stat(`${n.stars}/${n.maxStars}`,"stars"));const a=E("div","ls-top-actions"),r=ti(),c=E("button","ls-btn primary",n.done===0?"Start first lesson":"Continue");c.disabled=!r,c.addEventListener("click",()=>r&&this.openLesson(r.lesson.id));const d=E("label","ls-check"),l=E("input");l.type="checkbox",l.checked=this.settings.unlockAll,l.addEventListener("change",()=>{this.settings.unlockAll=l.checked,un(this.settings),this._renderBrowser()}),d.append(l,document.createTextNode(" Unlock all lessons")),a.append(c,d),t.append(s,o,a),e.appendChild(t),e.appendChild(this._renderToday()),e.appendChild(qa(this._gemCounts(),()=>this._renderBrowser())),Ot.forEach((p,m)=>{const f=E("section","ls-level"),b=E("div","ls-level-head"),C=ca(p),M=E("div","ls-level-title");M.append(E("span","ls-level-num",`Level ${m+1}`),E("span","ls-level-name",p.title));const x=E("div","ls-level-sub",`${p.subtitle} · intonation target ±${p.tolerance}¢`),w=E("div","ls-bar"),g=E("div","ls-bar-fill");g.style.width=`${C.done/C.total*100}%`,w.appendChild(g);const G=E("div","ls-level-count",`${C.done}/${C.total}`);b.append(M,x,w,G),f.appendChild(b);const v=E("div","ls-grid");p.lessons.forEach(D=>{const S=he.findIndex(T=>T.lesson.id===D.id),_=It(D.id),F=Ie(D),L=E("button",`ls-card${F?" done":""}${_?"":" locked"}${(r==null?void 0:r.lesson.id)===D.id?" current":""}`);L.disabled=!_;const k=ei(D),B=E("div","ls-card-top");B.append(E("span","ls-card-num",String(S+1)),E("span","ls-card-stars",_?is(Math.round(k.got/k.max*3)):"🔒")),L.append(B,E("div","ls-card-title",D.title),E("div","ls-card-sum",D.summary),E("div","ls-card-meta",`${D.exercises.length} exercises · ${k.got}/${k.max} ★`)),L.addEventListener("click",()=>this.openLesson(D.id)),v.appendChild(L)}),f.appendChild(v),e.appendChild(f)});const h=E("div","ls-foot"),u=E("button","ls-btn ghost","Reset lesson progress");u.addEventListener("click",()=>{confirm("Erase all lesson stars, gems, treasures and progress?")&&(da(),Oa(),this._renderBrowser())}),h.append(E("p","ls-foot-text","Tip: tune your violin in the Workstation tab before each session. Pitch detection works best in a quiet room with the microphone close to the violin."),u),e.appendChild(h)}_gemCounts(){const e={};for(const{lesson:t}of he)t.exercises.forEach((s,n)=>{const o=dt(Ee(t.id,n).stars,Ft(t.id,n));e[o]=(e[o]||0)+1});return e}_stat(e,t){const s=E("div","ls-stat");return s.append(E("div","ls-stat-v",e),E("div","ls-stat-n",t)),s}_renderToday(){const e=E("section","ls-today"),t=pn(),s=E("div","ls-today-left");s.append(E("div","ls-eyebrow","Today’s practice"));const n=E("div","ls-goal"),o=Math.min(1,t.todayMin/t.goalMin);n.style.setProperty("--pct",`${o*360}deg`),n.append(E("span","ls-goal-v",`${Math.floor(t.todayMin)}`),E("span","ls-goal-n",`of ${t.goalMin} min`));const a=E("div","ls-streak",t.streak>0?`🔥 ${t.streak}-day streak`:"Start a streak today!"),r=E("button","ls-btn","🎻 Bow Coach");r.addEventListener("click",()=>this.openCoach()),s.append(n,a,r);const c=E("ol","ls-plan"),d={warmup:"Warm-up · bow",review:"Review",new:"New"};for(const h of mn()){const u=he.find(b=>b.lesson.id===h.lessonId);if(!u)continue;const p=u.lesson.exercises[h.ex],m=E("li",`ls-plan-item${h.done?" done":""}`),f=E("button","ls-plan-btn");f.append(E("span","ls-plan-check",h.done?"✓":""),E("span","ls-plan-kind",d[h.kind]),E("span","ls-plan-title",`${u.lesson.title}: ${(p==null?void 0:p.title)??""}`)),f.addEventListener("click",()=>this.openLesson(h.lessonId,h.ex)),m.appendChild(f),c.appendChild(m)}const l=E("div","ls-today-right");return l.append(E("div","ls-today-hint","A good session: warm up your bow, review something you know, then learn something new."),c),e.append(s,l),e}openCoach(){var r;this.browserEl.classList.add("hidden"),this.playerEl.classList.add("hidden"),this.coachEl.classList.remove("hidden"),this.coachEl.innerHTML="";const e=E("div","ls-phead"),t=E("button","ls-btn ghost","‹ Back");t.addEventListener("click",()=>this.closeCoach());const s=E("div","ls-ptitles");s.append(E("div","ls-eyebrow","Free practice"),E("h2","ls-h2","Bow Coach"),E("p","ls-psum","Play long notes on any string. The coach listens to your tone and shows which lane of the bow highway your sound comes from: bridge, sweet spot or fingerboard. It also checks for scratchy or airy sounds and an even bow.")),e.append(t,s);const n=E("details","ls-tips");n.open=!0,n.appendChild(E("summary",null,"How to get a beautiful tone"));const o=E("ul");for(const c of["Contact point: keep the bow in the middle lane, halfway between bridge and fingerboard.","Weight: let your arm’s weight sink into the string through the index finger. Don’t squeeze.","Speed: the more bow speed, the further from the bridge; the more weight, the closer to it.","Straight bow: the bow should stay parallel to the bridge. Watch it in a mirror!","Calibrate first: play your best sound, then near the fingerboard, then near the bridge."])o.appendChild(E("li",null,c));n.appendChild(o);const a=E("div","ls-coach-stage");this.bigCoach=new gn(a,this.tone),this.coachEl.append(e,n,a),this.tone.reset(),(r=this.onPlayingChange)==null||r.call(this,!0),window.scrollTo({top:0})}closeCoach(){var e;this._flushPractice(),this.coachEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),(e=this.onPlayingChange)==null||e.call(this,!1),this._renderBrowser()}_flushPractice(){this._practiceMs>0&&ha(this._practiceMs),this._practiceMs=0}_confetti(){const e=E("div","ls-confetti"),t=["#c46a2a","#3f7cc4","#b08a1e","#c24848","#228b22","#9b7fcf"];for(let s=0;s<80;s++){const n=E("i");n.style.left=`${Math.random()*100}%`,n.style.background=t[s%t.length],n.style.animationDelay=`${Math.random()*.6}s`,n.style.animationDuration=`${1.6+Math.random()*1.4}s`,n.style.setProperty("--drift",`${(Math.random()-.5)*200}px`),e.appendChild(n)}document.body.appendChild(e),setTimeout(()=>e.remove(),3600)}openLesson(e,t=null){const s=he.find(n=>n.lesson.id===e);s&&(this._stopRun(),this.level=s.level,this.lesson=s.lesson,this.lessonIndex=he.indexOf(s),t==null&&(t=s.lesson.exercises.findIndex((n,o)=>Ee(e,o).stars<1),t<0&&(t=0)),this.browserEl.classList.add("hidden"),this.coachEl.classList.add("hidden"),this.playerEl.classList.remove("hidden"),this._buildPlayer(),this.selectExercise(t),window.scrollTo({top:0}))}closeLesson(){var e;this._stopAudio(),this._flushPractice(),this._stopRun(),this._stopDrone(),(e=this._synth)==null||e.stopAll(),this.playerEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),this._renderBrowser()}_buildPlayer(){var G;const e=this.playerEl;e.innerHTML="";const t=this.lesson,s=E("div","ls-phead"),n=E("button","ls-btn ghost","‹ All lessons");n.addEventListener("click",()=>this.closeLesson());const o=E("div","ls-ptitles");if(o.append(E("div","ls-eyebrow",`Level ${Ot.indexOf(this.level)+1} · ${this.level.title} · Lesson ${this.lessonIndex+1}`),E("h2","ls-h2",t.title),E("p","ls-psum",t.summary)),s.append(n,o),e.appendChild(s),(G=t.tips)!=null&&G.length){const v=E("details","ls-tips");v.open=!0,v.appendChild(E("summary",null,"Teacher’s tips"));const D=E("ul");for(const S of t.tips)D.appendChild(E("li",null,S));v.appendChild(D),e.appendChild(v)}this.exTabs=E("div","ls-extabs"),e.appendChild(this.exTabs);const a=E("div","ls-staff-box"),r=E("div","ls-staff-head");r.append(E("span","ls-eyebrow","Music")),this.namesCb=this._checkbox(r,"Letter names",this.settings.showNames,v=>{var D;this.settings.showNames=v,this._persist(),this.staff.setShowNames(v&&!((D=this.exercise)!=null&&D.reading))}),a.appendChild(r),this.staff=new Ba(a),e.appendChild(a);const c=E("div","ls-main"),d=E("div","ls-stage");this.exTitle=E("div","ls-extitle"),this.exInfo=E("div","ls-exinfo");const l=E("div","ls-target");this.repEl=E("div","ls-rep"),this.noteEl=E("div","ls-note","–"),this.descEl=E("div","ls-desc",""),this.msgEl=E("div","ls-msg","Press Start, then play the note shown."),this.holdBar=E("div","ls-hold"),this.holdFill=E("div","ls-hold-fill"),this.holdBar.appendChild(this.holdFill),l.append(this.repEl,this.noteEl,this.descEl,this.holdBar,this.msgEl);const h=E("div","ls-meter");this.meterZone=E("div","ls-meter-zone"),this.meterNeedle=E("div","ls-meter-needle");const u=E("div","ls-meter-ticks");u.append(E("span",null,"♭ flat"),E("span",null,"in tune"),E("span",null,"sharp ♯")),h.append(this.meterZone,E("div","ls-meter-center"),this.meterNeedle),this.detEl=E("div","ls-detected","Listening…"),d.append(this.exTitle,this.exInfo,l),this.fx=new ja(d,{getSynth:()=>this._getSynth(),getVolume:()=>this.settings.volume,soundsOn:()=>this.settings.rewardSounds!==!1}),this.fx.setJar(Gs()),this.zones=new Ma(d),d.append(h,u,this.detEl),this.coach=new gn(d,this.tone,{compact:!0});const p=E("div","ls-side"),m=E("div","ls-fb-box");this.fb=new sr(m),p.appendChild(m);const f=E("div","ls-controls");this.btnStart=E("button","ls-btn primary big","Start"),this.btnStart.addEventListener("click",()=>this._toggleRun()),this.btnListen=E("button","ls-btn","▶ Listen"),this.btnListen.addEventListener("click",()=>this._listen()),this.btnTone=E("button","ls-btn","♪ Play note"),this.btnTone.addEventListener("click",()=>this._playCurrentNote()),this.btnSkip=E("button","ls-btn","Skip note"),this.btnSkip.addEventListener("click",()=>this._skipNote());const b=E("div","ls-ctl-row");b.append(this.btnListen,this.btnTone,this.btnSkip);const C=E("div","ls-opts");this.waitCb=this._checkbox(C,"Wait for me (no tempo)",this.settings.waitMode,v=>{this.settings.waitMode=v,this._persist(),this._prepareExercise()}),this._checkbox(C,"Drone on the key note",this.settings.drone,v=>{this.settings.drone=v,this._persist(),v?this._startDrone():this._stopDrone()}),this._checkbox(C,"Metronome click",this.settings.click,v=>{this.settings.click=v,this._persist()}),this._checkbox(C,"Reward sounds",this.settings.rewardSounds!==!1,v=>{this.settings.rewardSounds=v,this._persist()});const M=E("label","ls-range");this.tempoVal=E("span","ls-range-v");const x=E("input");x.type="range",x.min=50,x.max=150,x.step=5,x.value=this.settings.tempoPct,x.addEventListener("input",()=>{this.settings.tempoPct=Number(x.value),this._persist(),this._updateTempoLabel()}),M.append(E("span",null,"Tempo"),x,this.tempoVal),C.appendChild(M);const w=E("label","ls-range"),g=E("input");g.type="range",g.min=0,g.max=1,g.step=.05,g.value=this.settings.volume,g.addEventListener("input",()=>{this.settings.volume=Number(g.value),this._persist(),this._applyVolume()}),w.append(E("span",null,"Volume"),g,E("span","ls-range-v","")),C.appendChild(w),f.append(this.btnStart,b,C),p.appendChild(f),c.append(d,p),e.appendChild(c),this.resultEl=E("div","ls-result hidden"),e.appendChild(this.resultEl)}_checkbox(e,t,s,n){const o=E("label","ls-check"),a=E("input");return a.type="checkbox",a.checked=s,a.addEventListener("change",()=>n(a.checked)),o.append(a,document.createTextNode(` ${t}`)),e.appendChild(o),a}_persist(){un(this.settings)}_renderExTabs(){this.exTabs.innerHTML="",this.lesson.exercises.forEach((e,t)=>{const s=Ee(this.lesson.id,t),n=E("button",`ls-extab${t===this.exIndex?" active":""}${s.stars?" done":""}`),o=dt(s.stars,Ft(this.lesson.id,t)),a=E("span","ls-extab-s");a.append(ys(o,18),document.createTextNode(` ${is(s.stars)}`)),a.title=pt[o],n.append(E("span","ls-extab-n",`${t+1}. ${e.title}`),a),n.addEventListener("click",()=>this.selectExercise(t)),this.exTabs.appendChild(n)})}selectExercise(e){this._stopAudio(),this._stopRun(),this.exIndex=e,this.exercise=this.lesson.exercises[e],this._renderExTabs(),this._prepareExercise()}_assistFor(){const e=`${this.lesson.id}#${this.exIndex}`;return this._assist[e]||(this._assist[e]={tempo:1,tolAdd:0,fails:0}),this._assist[e]}_tolerance(){return(this.exercise.tol??this.level.tolerance)+this._assistFor().tolAdd}_mode(){return this.exercise.check==="bowzones"||this.exercise.mode==="tempo"&&!this.settings.waitMode?"tempo":"hold"}_bpm(){return(this.exercise.bpm||60)*this.settings.tempoPct/100*this._assistFor().tempo}_updateTempoLabel(){if(!this.tempoVal)return;const e=Math.round(this._bpm());this.tempoVal.textContent=`${this.settings.tempoPct}% · ♩=${e}`}_prepareExercise(){this._stopRun();const e=this.exercise;this.notes=ea(Yo(e.notes,e.beats??1),e),this.exTitle.textContent=e.title;const t=this._mode();this._renderExInfo(),this._updateTempoLabel(),this.btnSkip.classList.toggle("hidden",t==="tempo"),this._prepareRest(e,t)}_renderExInfo(){const e=this.exercise,t=this._mode(),s=Ee(this.lesson.id,this.exIndex),n=[t==="tempo"?`In tempo · ♩=${e.bpm}`:"Wait mode: hold each note in tune",`${e.reps} × through`,`±${this._tolerance()}¢`];e.check==="vibrato"&&n.push("vibrato required"),e.check==="double"&&n.push("double stops"),e.check==="bowzones"&&n.push("4 counts down-bow, 4 counts up-bow"),s.plays&&n.push(`best ${Math.round(s.best*100)}%`);const o=this._assistFor();o.tempo<1&&n.push(`helper: ${Math.round(o.tempo*100)}% speed`),o.tempo>1&&n.push(`challenge: ${Math.round(o.tempo*100)}% speed`),o.tolAdd>0&&n.push("helper: a little more room for tuning"),this.exInfo.textContent=n.join(" · ")}_prepareRest(e,t){var o;const s=e.check==="bowzones";this.zones.show(s),this.waitCb.disabled=s,this.waitCb.parentElement.classList.toggle("disabled",s),this.zones.setProgress(null),this.zones.setZoneResults(null),s&&this.zones.setMessage("Use the whole bow: one zone per count, the same amount of bow on every beat."),this.seq=[];for(let a=0;a<e.reps;a++)this.notes.forEach((r,c)=>{t==="hold"&&r.rest||this.seq.push({note:r,rep:a,ni:c,result:null})});this._renderStrip(0);const n=(o=this.seq[0])==null?void 0:o.note;this._showTarget(n,0),this.msgEl.textContent=t==="tempo"?"Press Start. You get a one-bar count-in, then play along with the click.":"Press Start, then play each note. Hold it in tune until the bar fills.",this.msgEl.className="ls-msg",this.holdFill.style.width="0%",this.btnStart.textContent="Start",this.resultEl.classList.add("hidden"),this.fx.resetRun(),this.fx.setGrowth(0,!1),this.settings.drone&&this._startDrone()}_renderStrip(e){var n;const t=this.exercise;this.staff.showNames=this.settings.showNames&&!t.reading,this.staff.render(this.notes,{meter:t.meter||4,pickup:t.pickup||0,check:t.check,bowMarks:t.check==="bowzones"}),this._chipRep=((n=this.seq[e])==null?void 0:n.rep)??0;const s=this.seq[e];s&&this.staff.setCurrent(s.ni)}_setCurrentChip(e){const t=this.seq[e];t&&(t.rep!==this._chipRep&&(this._chipRep=t.rep,this.staff.clearResults(),this.staff.setShowNames(this.settings.showNames&&!this.exercise.reading)),this.staff.setCurrent(t.ni))}_colorChip(e){const t=this.seq[e];!(t!=null&&t.result)||t.rep!==this._chipRep||(this.staff.setResult(t.ni,t.result),this.exercise.reading&&this.staff.revealName(t.ni))}_showTarget(e,t){var a,r;const s=this.seq[t];this.repEl.textContent=s?`Rep ${s.rep+1} of ${this.exercise.reps} · note ${s.ni+1} of ${this.notes.length}`:"",this._hintShown=!1,this._targetShownAt=performance.now();const n=this.exercise.reading&&this._run&&this._run.state==="playing";this.noteEl.textContent=e?n?"?":os(e):"–",this.noteEl.classList.toggle("reading",!!n),this.descEl.textContent=e?n?"Read the highlighted note on the staff and play it":Gn(e,this.exercise.check):"",this.fb.setTarget(n?null:e,this.exercise.check),(a=this.coach)==null||a.setTarget(this.exercise.check==="tone"?this.exercise.lane:this.exercise.check==="steady"?"sweet":null),e&&!e.rest&&((r=this.fx)==null||r.setString(e.string));const o=this._tolerance();this.meterZone.style.left=`${50-o}%`,this.meterZone.style.width=`${o*2}%`}_getSynth(){var t;const e=this.deps.getCtx();return e?(e.state!=="running"&&e.resume().catch(()=>{}),(!this._synth||this._synth.ctx!==e)&&((t=this._synth)==null||t.dispose(),this._synth=new As(e)),this._applyVolume(),this._synth):null}_applyVolume(){var t;const e=this.settings.volume;(t=this._synth)==null||t.setVolumes({guide:e,click:e,backing:e}),this._drone&&this._drone.gain.gain.setTargetAtTime(.09*e,this._drone.ctx.currentTime,.1)}_listen(){const e=this._getSynth();if(!e)return;this.active&&this._stopRun(),e.stopAll();const t=60/this._bpm();let s=e.ctx.currentTime+.15;for(const n of this.notes){const o=n.beats*t;if(!n.rest)for(const a of n.midis)e.note(a,s,o*.95,.22);s+=o}this._demoUntil=performance.now()+(s-e.ctx.currentTime)*1e3+300,this.msgEl.textContent="Listen to how it should sound…",this.msgEl.className="ls-msg"}_playCurrentNote(){var o;const e=this._getSynth();if(!e)return;const t=this.seq[((o=this._run)==null?void 0:o.idx)??0],s=t==null?void 0:t.note;if(!s||s.rest)return;const n=e.ctx.currentTime+.05;for(const a of s.midis)e.note(a,n,1.2,.25);this._demoUntil=performance.now()+1500}_startDrone(){var r;this._stopDrone();const e=this.deps.getCtx(),t=(r=this.notes)==null?void 0:r.find(c=>!c.rest);if(!e||!t)return;const n=43+(t.midi%12-7+12)%12,o=e.createGain();o.gain.value=1e-4,o.connect(e.destination);const a=[n,n-12].map(c=>{const d=e.createOscillator();return d.type="triangle",d.frequency.value=Fe(c),d.connect(o),d.start(),d});o.gain.setTargetAtTime(.09*this.settings.volume,e.currentTime,.3),this._drone={ctx:e,gain:o,oscs:a}}_stopDrone(){const e=this._drone;e&&(this._drone=null,e.gain.gain.setTargetAtTime(1e-4,e.ctx.currentTime,.1),setTimeout(()=>{for(const t of e.oscs)try{t.stop()}catch{}e.gain.disconnect()},500))}_toggleRun(){if(this._run&&this._run.state!=="done"){this._stopRun(),this._prepareExercise();return}this._startRun()}_startRun(){var s,n,o,a,r;this.resultEl.classList.add("hidden"),(s=this._synth)==null||s.stopAll(),this._demoUntil=0;for(const c of this.seq)c.result=null,c.tier=null,c.tone=[];this.fx.resetRun(),this.recorder.start((o=(n=this.deps).getInputStream)==null?void 0:o.call(n));const e=this._mode();this._renderStrip(0);const t={mode:e,idx:0,state:"playing",lastFrame:performance.now(),centsAll:[]};if(e==="tempo"){this._getSynth();const c=60/this._bpm();t.spb=c,t.countIn=4,t.t0=performance.now()/1e3+.3+t.countIn*c;let d=0;for(const h of this.seq)h.start=d*c,d+=h.note.beats,h.end=d*c,h.inTune=0,h.heard=0,h.frames=0,h.cents=[],h.zoneDb=[[],[],[],[]];let l=0;for(const h of this.seq)h.note.rest||(h.bowDir=l++%2===0?"down":"up");t.zoneStats=[[],[],[],[]],t.totalBeats=d,t.clickBeat=-t.countIn}else this._resetHold(t);this._run=t,this.btnStart.textContent="Stop",this._showTarget((a=this.seq[0])==null?void 0:a.note,0),this.msgEl.textContent=e==="tempo"?"Count-in…":"Play the note shown.",this.msgEl.className="ls-msg",(r=this.onPlayingChange)==null||r.call(this,!0)}_resetHold(e){e.inTuneMs=0,e.wrongMs=0,e.silentMs=0,e.missed=!1,e.noteStart=performance.now(),e.window=[]}_stopRun(){var t,s;if(!this._run)return;const e=this._run.state!=="done";this._run=null,(t=this._synth)==null||t.stopAll(),this.btnStart&&(this.btnStart.textContent="Start"),this.recorder.cancel(),e&&((s=this.onPlayingChange)==null||s.call(this,!1))}_skipNote(){const e=this._run;!e||e.mode!=="hold"||e.state!=="playing"||(this.seq[e.idx].result="miss",this.seq[e.idx].tier="miss",this.fx.noteDone("miss"),this._colorChip(e.idx),this._advanceHold())}_centsFrom(e,t){let s=null;for(const n of t.midis){const o=1200*Math.log2(e/Fe(n));(s==null||Math.abs(o)<Math.abs(s))&&(s=o)}return s}_showMeter(e,t,s){var r;if((r=this.fx)==null||r.frame({freq:e,cents:t,inTune:s,tone:this._lastTone}),e==null||t==null){this.meterNeedle.classList.add("idle"),this.detEl.textContent="Listening…",this.fb.setDetected(null);return}const n=Math.max(-50,Math.min(50,t));this.meterNeedle.classList.remove("idle"),this.meterNeedle.style.left=`${50+n}%`,this.meterNeedle.classList.toggle("good",s);const o=ls(e),a=Math.round(t);this.detEl.textContent=o?`You: ${o.name}${o.octave} · ${Math.abs(a)>99?"wrong note":`${a>0?"+":""}${a}¢`}`:"Listening…",this.fb.setDetected(e,s)}update(e,t=null,s=48e3){var d,l,h,u;const n=this._run,o=performance.now(),a=Math.min(100,o-this._lastFrame);this._lastFrame=o;const r=t&&o>=this._demoUntil?this.tone.analyze(t,s,e):null;if(this._lastTone=r,this.coachEl.classList.contains("hidden")||(d=this.bigCoach)==null||d.update(r),this.playerEl.classList.contains("hidden")||(l=this.coach)==null||l.update(r),e&&(this.active||!this.coachEl.classList.contains("hidden"))&&(this._practiceMs+=a,this._practiceMs>5e3&&this._flushPractice()),this.playerEl.classList.contains("hidden"))return;if(o<this._demoUntil){this._showMeter(null,null,!1),n&&(n.lastFrame=o);return}if(!n||n.state!=="playing"){const p=(u=(h=this.seq)==null?void 0:h[(n==null?void 0:n.idx)??0])==null?void 0:u.note;if(p&&!p.rest&&e){const m=this._centsFrom(e,p);this._showMeter(e,m,Math.abs(m)<=this._tolerance())}else this._showMeter(null,null,!1);return}const c=Math.min(100,o-n.lastFrame);n.lastFrame=o,n.mode==="hold"?this._updateHold(e,c,o):this._updateTempo(e)}_updateHold(e,t,s){var m,f;const n=this._run,o=this.seq[n.idx],a=o.note,r=this.exercise,c=this._tolerance(),d=r.check==="vibrato",l=1e3*(r.holdSec??Math.max(.35,Math.min(1.2,a.beats*.5)));let h=null,u=!1;if(e&&(h=this._centsFrom(e,a),u=Math.abs(h)<=(d?c+30:c)),this._showMeter(e,h,u),r.reading&&!this._hintShown&&s-this._targetShownAt>6e3&&(this._hintShown=!0,this.noteEl.textContent=os(a),this.descEl.textContent=`Hint: ${Gn(a,r.check)}`,this.fb.setTarget(a,r.check),n.missed=!0),u&&(r.check==="tone"||r.check==="steady")){const b=this._lastTone,C=b&&b.sounding&&(b.quality==="clean"||b.quality==="rough"),M=r.check==="tone"?(b==null?void 0:b.lane)===r.lane:(b==null?void 0:b.lane)==="sweet"||(b==null?void 0:b.lane)==null;if(!(C&&M)){n.inTuneMs=Math.max(0,n.inTuneMs-t),this.holdFill.style.width=`${Math.min(100,n.inTuneMs/l*100)}%`,this.msgEl.className="ls-msg warn",this.msgEl.textContent=`In tune! ${r.check==="tone"&&C?`Now move your bow ${{sweet:"to the sweet spot (lane 3)",tasto:"towards the fingerboard (lane 4–5)",bridge:"towards the bridge (lane 2)"}[r.lane]}.`:Ds(b).text}`;return}}if(!e)n.silentMs+=t,n.silentMs>250&&(n.inTuneMs=0,n.window=[]),n.wrongMs=Math.max(0,n.wrongMs-t);else if(u){for(n.silentMs=0,n.inTuneMs+=t,n.wrongMs=Math.max(0,n.wrongMs-t),n.window.push({t:s,cents:h});n.window.length&&s-n.window[0].t>l;)n.window.shift();this._sampleTone(o)}else if(n.silentMs=0,n.wrongMs+=t,n.inTuneMs=Math.max(0,n.inTuneMs-t*2),n.wrongMs>350&&!n.missed&&(n.missed=!0),n.wrongMs>200){const b=Math.round(h);this.msgEl.className="ls-msg warn";let C;Math.abs(b)>=100?C=`That’s ${((m=ls(e))==null?void 0:m.name)??"?"}. Aim for ${os(a)}.`:a.finger===0?C=`Open string is ${b>0?"sharp":"flat"} (${b>0?"+":""}${b}¢): retune it in the Workstation tab.`:b>0?C=`Sharp (+${b}¢): move the finger back towards the scroll.`:C=`Flat (${b}¢): move the finger forward towards the bridge.`,this.msgEl.textContent=C}const p=Math.min(1,n.inTuneMs/l);if(this.holdFill.style.width=`${p*100}%`,this.fx.setGrowth(p,u),this.holdFill.classList.toggle("good",p>0),n.inTuneMs>=l){if(r.check==="steady"&&(((f=this._lastTone)==null?void 0:f.steadiness)??0)<.55){this.msgEl.className="ls-msg warn",this.msgEl.textContent="Nice tone! Keep the bow speed even so the volume stays steady.";return}if(d){const M=n.window.map(g=>g.cents),x=M.reduce((g,G)=>g+G,0)/(M.length||1),w=M.length?Math.max(...M)-Math.min(...M):0;if(w<20){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Good pitch. Now add vibrato (wobble ${Math.round(w)}¢, aim for 20¢+)`;return}if(Math.abs(x)>c){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Vibrato is off-centre (${Math.round(x)}¢). Rock back from the note, not past it.`;return}}const C=s-n.noteStart>l+5e3;for(const M of n.window)n.centsAll.push(M.cents);o.result=n.missed||C?"late":"clean",o.tier=this._tierFor(o,n.window.map(M=>M.cents),{longNote:l>=800}),this.msgEl.className="ls-msg good",this.msgEl.textContent=o.result==="clean"?En[o.tier]:"Got it. Try to find it faster next time.",this._onNoteTier(o,!0),this._colorChip(n.idx),this._advanceHold()}}_sampleTone(e){const t=this._lastTone;e.tone||(e.tone=[]),t&&t.sounding&&!t.tooHigh&&t.quality&&e.tone.push({q:t.quality,lane:t.lane,st:t.steadiness??0})}_tierFor(e,t,{longNote:s=!1,inTuneShare:n=1}={}){if(e.result==="miss")return"miss";if(e.result!=="clean")return"late";const o=this.exercise,a=this._tolerance()-this._assistFor().tolAdd;if(!t.length)return"good";const r=o.check==="vibrato"?Math.abs(ns(t)):ns(t.map(Math.abs)),c=e.tone||[];let d=1,l=1,h=1;if(!["double","harmonic"].includes(o.check)&&c.length>=3){d=c.filter(f=>f.q==="clean").length/c.length;const m=o.check==="tone"?o.lane:"sweet";if(l=c.filter(f=>f.lane===m).length/c.length,s){const f=c.slice(-Math.max(2,Math.floor(c.length/3))).map(b=>b.st).sort((b,C)=>b-C);h=f[Math.floor(f.length/2)]}}if(!(r<=a*.6&&d>=.6&&n>=.6))return"good";let p=r<=a*.45&&d>=.75&&l>=.6&&h>=.55&&n>=.75;return e.stroke&&(p=p&&e.stroke.even&&e.stroke.spread<=5),p?"golden":"great"}_onNoteTier(e,t){const s=e.tier,n=this.fx.noteDone(s,{silent:!t});s==="golden"&&(Ta(1),this._sessionGolden++,this.fx.setJar(Gs(),!0)),t&&n>0&&(this._demoUntil=performance.now()+n*1e3+80)}_advanceHold(){const e=this._run;if(e.idx++,this.holdFill.style.width="0%",e.idx>=this.seq.length){this._finish();return}this._resetHold(e),this._setCurrentChip(e.idx),this._showTarget(this.seq[e.idx].note,e.idx)}_updateTempo(e){var b,C,M;const t=this._run,s=(((C=(b=this.deps).getLatencyMs)==null?void 0:C.call(b))??80)/1e3,n=performance.now()/1e3,o=this._synth,a=o&&o.ctx.state==="running";for(;t.t0+t.clickBeat*t.spb<=n+.15&&t.clickBeat<=t.totalBeats;){const x=t.t0+t.clickBeat*t.spb,w=t.clickBeat<0;if(a&&x>=n-.02&&(this.settings.click||w)){const g=o.ctx.currentTime+(x-n);o.click(g,(t.clickBeat%4+4)%4===0,w?this.settings.volume:null)}t.clickBeat++}const r=n-t.t0;if(r<0){const x=Math.ceil(-r/t.spb);this.msgEl.textContent=`Count-in… ${x}`,this.msgEl.className="ls-msg";const w=(M=this.seq[0])==null?void 0:M.note;if(e&&w&&!w.rest){const g=this._centsFrom(e,w);this._showMeter(e,g,Math.abs(g)<=this._tolerance())}else this._showMeter(null,null,!1);return}let c=t.idx;for(;c<this.seq.length&&this.seq[c].end<=r;)c++;c!==t.idx&&c<this.seq.length&&(t.idx=c,this._showTarget(this.seq[c].note,c),this._setCurrentChip(c));const d=this.exercise.check==="bowzones",l=this.seq[t.idx];if(d&&l&&!l.note.rest&&r>=l.start){const x=Math.min(.999,(r-l.start)/(l.end-l.start)),w=l.bowDir==="down";this.zones.setProgress(w?x:1-x,(w?1:5)+Math.floor(x*4),l.bowDir)}const h=r-s,u=this._tolerance();let p=null,m=!1;const f=this.seq.find(x=>h>=x.start&&h<x.end);if(f&&!f.note.rest){const x=f.end-f.start,w=Math.min(.08,x*.25);if(e&&(p=this._centsFrom(e,f.note),m=Math.abs(p)<=u),h-f.start>=w){f.frames++,e&&f.heard++,m&&(f.inTune++,f.cents.push(p),this._sampleTone(f));const g=this._lastTone;if(d&&e&&g&&g.db!=null){const G=(h-f.start)/x,v=Math.min(3,Math.floor(G*4)),D=f.bowDir==="up"?3-v:v;f.zoneDb[D].push(g.db)}}}if(this._showMeter(e,p,m),f&&!f.note.rest){const x=Math.min(1,(h-f.start)/(f.end-f.start));this.holdFill.style.width=`${x*100}%`,this.holdFill.classList.toggle("good",m),this.fx.setGrowth(x*(f.frames?f.inTune/f.frames:0),m)}for(;t.scored==null||t.scored<this.seq.length;){const x=t.scored??0,w=this.seq[x];if(!w||h<w.end)break;if(w.note.rest)w.result="clean";else{const g=w.frames?w.inTune/w.frames:0,G=w.end-w.start<.2?.25:.4;if(w.result=g>=G?"clean":g>=G/2?"late":"miss",t.centsAll.push(...w.cents),this.msgEl.className=`ls-msg ${w.result==="clean"?"good":w.result==="miss"?"warn":""}`,this.msgEl.textContent=w.result==="clean"?"On it!":w.result==="late"?"Almost: hold it in tune for longer.":"Missed. Keep going!",d){const v=Sa(w.zoneDb);this.zones.setZoneResults(v.results),v.results.forEach((S,_)=>t.zoneStats[_].push(S)),w.result==="clean"&&!v.even&&(w.result="late"),w.stroke=v;const D=w.result==="miss"?"Pitch missed. ":"";this.zones.setMessage(D+ka(v),v.even&&w.result==="clean"?"good":"warn"),this.msgEl.textContent=w.result==="clean"?"In tune and even. Great stroke!":`${D}${v.even?"Hold the note in tune for all four counts.":"Even out the bow (see the zones)."}`}}if(!w.note.rest){const g=w.frames?w.inTune/w.frames:0;w.tier=this._tierFor(w,w.cents,{longNote:w.end-w.start>=1,inTuneShare:g}),w.result==="clean"&&!d&&(this.msgEl.textContent=En[w.tier]),this._onNoteTier(w,!1)}t.scored=x+1,this._colorChip(x)}(t.scored??0)>=this.seq.length&&this._finish()}_finish(){var le;const e=this._run;if(!e)return;e.state="done",(le=this.onPlayingChange)==null||le.call(this,!1),this.btnStart.textContent="Start";const t=this.lesson.id,s=this.exIndex,n=this.seq.filter(I=>!I.note.rest),o=n.reduce((I,z)=>I+(z.result==="clean"?1:z.result==="late"?.5:0),0),a=n.length?o/n.length:0,r=er(a),c=Ee(t,s),d=Ft(t,s),l=dt(c.stars,d),h=Ie(this.lesson),{improved:u}=ra(t,s,a,r),p=Ie(this.lesson),m=I=>n.filter(z=>z.tier===I).length,f=m("golden"),b=n.length?f/n.length:0;r>=1&&$a(t,s,b);const C=dt(r,b),M=dt(Ee(t,s).stars,Ft(t,s)),x=Bn[M]>Bn[l];this._renderExTabs(),this._flushPractice();const w=r>=1&&ua(t,s);(r===3||x||!h&&p)&&this._confetti();const g=this._assistFor();let G=null;r===0?(g.fails++,g.fails>=2&&(g.fails=0,e.mode==="tempo"&&g.tempo>.6?(g.tempo=Math.max(.6,+(Math.min(1,g.tempo)-.15).toFixed(2)),G=`Let’s slow it down a little, to ${Math.round(g.tempo*100)}% speed. You’ve got this!`):g.tolAdd<16&&(g.tolAdd+=8,G="I’ll give you a little more room for tuning. Try again!"))):(g.fails=0,r===3&&(g.tempo<1||g.tolAdd>0)&&(g.tempo<1&&(g.tempo=Math.min(1,+(g.tempo+.15).toFixed(2))),g.tolAdd=Math.max(0,g.tolAdd-8),G="Super! Next time a little less help.")),G&&(this._renderExInfo(),this._updateTempoLabel());const v=e.centsAll,D=ns(v),S=n.filter(I=>I.result==="clean").length,_=this.resultEl;_.innerHTML="";const F=E("div","ls-result-box"),L=E("div",`ls-result-gem gem-${C}`);L.appendChild(ys(C,72));const k=E("div","ls-result-gem-t");k.append(E("div","ls-result-gem-name",C==="none"?"Keep going!":`${pt[C]} gem${C==="diamond"?"!!":"!"}`),E("div","ls-result-stars",is(r))),x&&M!=="none"&&k.appendChild(E("div","ls-result-new",`New ${pt[M].toLowerCase()} gem for this exercise!`)),L.appendChild(k),F.append(L,E("div","ls-result-acc",`${Math.round(a*100)}%`),E("div","ls-result-line",`${S} of ${n.length} notes in tune${u?" · new best!":""}`));const B=E("div","ls-tiers");for(const[I,z]of[["golden","Golden"],["great","Great"],["good","Good"]]){const X=E("span",`ls-tier ${I}`);X.append(E("b",null,String(m(I))),E("span",null,z)),B.appendChild(X)}F.appendChild(B),this.fx.bestCombo>=3&&F.appendChild(E("div","ls-result-line",`Best streak: ${this.fx.bestCombo} notes in a row`));const T=Math.ceil(oi*n.length),$=Math.round(d*n.length);let j;if(C==="diamond"?j="Diamond! Beautiful tuning and a beautiful bow.":f>$&&$>0?j=`New record: ${f} golden notes (was ${$})! ${T-f>0?`${T-f} more for a diamond.`:""}`:r>=3?j=`Diamond challenge: ${T} golden notes (you got ${f}). Centre each note and keep the bow smooth in the sweet spot.`:j=f>0?`You made ${f} golden note${f>1?"s":""}! Can you make ${f+1}?`:"Golden notes: in tune, a clean sound and a smooth bow. Can you make one?",F.appendChild(E("p","ls-result-goal",j)),v.length>4){const I=Math.round(D);F.appendChild(E("div","ls-result-line",Math.abs(I)<=3?"Tuning: right in the middle. Excellent.":`Tuning: you lean a little ${I>0?"sharp (high)":"flat (low)"}, about ${Math.abs(I)}¢.`))}let J;if(G?J=G:r===0?J=this.exercise.check==="bowzones"?"Good try! Keep the sound the same in every zone. Try again, you’re learning!":"Good try! Listen once more, then play it slowly. 60% earns a star.":r<3?J="Good work! Play it again for 3 stars.":J=C==="diamond"?"Perfect! Ready for a challenge?":"Perfect! Try a challenge below, or go for the diamond.",F.appendChild(E("p","ls-result-advice",J)),!h&&p){const I=he[this.lessonIndex+1];F.appendChild(E("p","ls-result-unlock",I?`Lesson complete! Unlocked: ${I.lesson.title}`:"You have completed the entire course. Bravo, maestro!"))}if(this.exercise.check==="bowzones"&&e.zoneStats){const I=e.zoneStats.map(X=>X.reduce((ie,me)=>ie+(me==="good"?1:me==="ok"?.5:0),0)/(X.length||1)),z=I.indexOf(Math.min(...I));F.appendChild(E("div","ls-result-line",Math.min(...I)>=.8?"Bow: even through all four zones. Beautiful whole bows!":`Bow: the ${Bs[z]} zone needs the most work (${Math.round(I[z]*100)}% even).`))}w&&F.appendChild(E("p","ls-result-unlock","✓ Ticked off today’s practice plan"));const q=pn();F.appendChild(E("p","ls-result-line",`Today: ${Math.floor(q.todayMin)} of ${q.goalMin} minutes${q.streak>1?` · 🔥 ${q.streak}-day streak`:""}`));const se=[];if(!h&&p&&An(`lesson:${t}`)&&se.push("You finished a whole lesson!"),w&&mn().every(I=>I.done)&&An("plan")&&se.push("You finished today’s practice!"),se.length){const I=E("button","ls-btn chest",se.length>1?`🎁 Open your ${se.length} treasure chests!`:"🎁 Open your treasure chest!");I.addEventListener("click",async()=>{I.remove();for(const z of se)await Qa({title:z,golden:this._sessionGolden,synth:this._getSynth(),onEquip:()=>this.fx.applyTreasures()});this.fx.applyTreasures()}),F.appendChild(I)}const pe=E("div","ls-tvn hidden");F.appendChild(pe),this._renderThenNow(pe,t,s,a,r);const ee=E("div","ls-result-btns"),$e=E("button","ls-btn","Play again");if($e.addEventListener("click",()=>{this._stopAudio(),this._prepareExercise(),this._startRun()}),ee.appendChild($e),r===3&&g.tempo<=1&&g.tolAdd===0){if(e.mode==="tempo"&&g.tempo<1.3){const I=E("button","ls-btn challenge","⚡ Challenge: faster!");I.addEventListener("click",()=>{g.tempo=+(Math.max(1,g.tempo)+.1).toFixed(2),this._stopAudio(),this._prepareExercise(),this._startRun()}),ee.appendChild(I)}if(this.settings.showNames&&!this.exercise.reading){const I=E("button","ls-btn challenge","👀 Challenge: no letter names");I.addEventListener("click",()=>{this.settings.showNames=!1,this._persist(),this.namesCb&&(this.namesCb.checked=!1),this._stopAudio(),this._prepareExercise(),this._startRun()}),ee.appendChild(I)}}if(this.exIndex+1<this.lesson.exercises.length){const I=E("button","ls-btn primary","Next exercise ›");I.addEventListener("click",()=>{this._stopAudio(),this.selectExercise(this.exIndex+1)}),ee.appendChild(I)}else{const I=he[this.lessonIndex+1];if(I&&It(I.lesson.id)){const z=E("button","ls-btn primary","Next lesson ›");z.addEventListener("click",()=>{this._stopAudio(),this.openLesson(I.lesson.id,0)}),ee.appendChild(z)}}const Q=E("button","ls-btn ghost","Close");Q.addEventListener("click",()=>{this._stopAudio(),_.classList.add("hidden")}),ee.appendChild(Q),F.appendChild(ee),_.appendChild(F),_.classList.remove("hidden"),this.msgEl.className="ls-msg",this.msgEl.textContent="Finished. Press Start to go again."}async _renderThenNow(e,t,s,n,o){const a=await this.recorder.stop();if(!a)return;const r=await di(t,s,"then");await Ua(t,s,a,{acc:n,stars:o});const c=new Date;c.setHours(0,0,0,0),e.innerHTML="";const d=E("div","ls-tvn-row");if(r&&r.at<c.getTime()){e.appendChild(E("div","ls-tvn-title","🎧 Then vs Now: hear how much you’ve grown!"));const l=new Date(r.at).toLocaleDateString(void 0,{month:"short",day:"numeric"});d.append(this._playBtn(`▶ Then (${l})`,r.blob),this._playBtn("▶ Now",a))}else{e.appendChild(E("div","ls-tvn-title","🎧 I saved your playing!")),d.appendChild(this._playBtn("▶ Hear yourself",a)),e.appendChild(d),e.appendChild(E("div","ls-tvn-sub","Come back another day to compare Then vs Now.")),e.classList.remove("hidden");return}e.appendChild(d),e.classList.remove("hidden")}_playBtn(e,t){const s=E("button","ls-btn tvn",e);return s.addEventListener("click",()=>{const n=s.classList.contains("playing");if(this._stopAudio(),n)return;const o=URL.createObjectURL(t),a=new Audio(o);a.volume=Math.min(1,.4+this.settings.volume),this._audio={a,url:o,b:s},s.classList.add("playing"),a.addEventListener("ended",()=>this._stopAudio()),a.play().catch(()=>this._stopAudio())}),s}_stopAudio(){if(!this._audio)return;const{a:e,url:t,b:s}=this._audio;this._audio=null,e.pause(),URL.revokeObjectURL(t),s.classList.remove("playing")}pause(){this._flushPractice(),this.active&&(this._stopRun(),this._prepareExercise()),this._stopDrone()}resume(){this.listening&&this.settings.drone&&this._startDrone()}}function Pt(i){const e=((i==null?void 0:i.label)||"").toLowerCase();return/bluetooth|airpods|buds|hands-?free|\bbt\b|hfp|sco/.test(e)?"bluetooth":/usb|interface|scarlett|focusrite|irig|behringer|presonus|audient|motu|zoom|tascam|roland|boss|steinberg|line in|line-in|instrument|guitar|xlr|ux1|um2|evo|ssl/.test(e)?"usb":/headset|wired|headphone|earphone|earpiece|jack|3\.5|trrs|external/.test(e)?"wired":"builtin"}const ir={usb:"USB audio",wired:"Wired headset",bluetooth:"Bluetooth (adds latency)",builtin:"Built-in mic"};function or(i,e){let t=i.label||`Input ${e+1}`;return t=t.replace(/^Default\s*[-–]\s*/i,"").replace(/^Communications\s*[-–]\s*/i,""),t}class ar{constructor(e){this.onDeviceChange=null,this.onChannelMode=null,this.onGainChange=null,this.el=document.createElement("div"),this.el.className="ip-root";const t=document.createElement("span");t.className="sb-label",t.textContent="Input",this.el.appendChild(t);const s=document.createElement("div");s.className="sb-dd ip-dd",this.dd=new ae(s,{placeholder:"Microphone…",title:"Audio input"}),this.dd.onChange=c=>{var d;return(d=this.onDeviceChange)==null?void 0:d.call(this,c)},this.el.appendChild(s);const n=document.createElement("div");n.className="sb-dd ip-ch",this.ch=new ae(n,{placeholder:"Channel",title:"Input channel"}),this.ch.setItems([{value:"mix",label:"Mix (L+R)"},{value:"left",label:"Left / In 1"},{value:"right",label:"Right / In 2"}]),this.ch.value="mix",this.ch.onChange=c=>{var d;return(d=this.onChannelMode)==null?void 0:d.call(this,c)},this.chWrap=n,this.el.appendChild(n);const o=document.createElement("label");o.className="ip-gain",o.title="Input boost (useful for quiet line/USB inputs)";const a=document.createElement("input");a.type="range",a.min="0.25",a.max="4",a.step="0.05",a.value="1",this.gainInput=a;const r=document.createElement("span");r.textContent="×1.0",a.addEventListener("input",()=>{var c;r.textContent=`×${Number(a.value).toFixed(1)}`,(c=this.onGainChange)==null||c.call(this,Number(a.value))}),o.append(a,r),this.el.appendChild(o),this.meter=document.createElement("div"),this.meter.className="ip-meter",this.meterFill=document.createElement("div"),this.meterFill.className="ip-meter-fill",this.meter.appendChild(this.meterFill),this.el.appendChild(this.meter),this.hint=document.createElement("div"),this.hint.className="ip-hint",this.el.appendChild(this.hint),e.appendChild(this.el)}setDevices(e,t){this._inputs=e;const s=e.map((n,o)=>({value:n.deviceId,label:`${or(n,o)}  ·  ${ir[Pt(n)]}`}));this.dd.setItems(s),t&&s.some(n=>n.value===t)&&(this.dd.value=t),this._updateHint(t)}setCurrent(e){this.dd.value=e,this._updateHint(e)}setChannelCount(e){this.chWrap.classList.toggle("hidden",e<2)}setGain(e){this.gainInput.value=String(e),this.gainInput.dispatchEvent(new Event("input"))}_updateHint(e){var n;const t=(n=this._inputs)==null?void 0:n.find(o=>o.deviceId===e),s=t?Pt(t):null;this.hint.textContent=s==="bluetooth"?"Bluetooth mics add a lot of delay. Use a wired or USB input for play-along.":s==="usb"?"USB input: pick the channel your instrument is plugged into.":""}updateLevel(e){const t=Math.max(0,Math.min(1,(e+60)/60));this.meterFill.style.width=`${t*100}%`,this.meterFill.classList.toggle("hot",e>-6)}}/*! Capacitor: https://capacitorjs.com/ - MIT License */var nt;(function(i){i.Unimplemented="UNIMPLEMENTED",i.Unavailable="UNAVAILABLE"})(nt||(nt={}));class as extends Error{constructor(e,t,s){super(e),this.message=e,this.code=t,this.data=s}}const rr=i=>{var e,t;return i!=null&&i.androidBridge?"android":!((t=(e=i==null?void 0:i.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||t===void 0)&&t.bridge?"ios":"web"},cr=i=>{const e=i.CapacitorCustomPlatform||null,t=i.Capacitor||{},s=t.Plugins=t.Plugins||{},n=()=>e!==null?e.name:rr(i),o=()=>n()!=="web",a=h=>{const u=d.get(h);return!!(u!=null&&u.platforms.has(n())||r(h))},r=h=>{var u;return(u=t.PluginHeaders)===null||u===void 0?void 0:u.find(p=>p.name===h)},c=h=>i.console.error(h),d=new Map,l=(h,u={})=>{const p=d.get(h);if(p)return console.warn(`Capacitor plugin "${h}" already registered. Cannot register plugins twice.`),p.proxy;const m=n(),f=r(h);let b;const C=async()=>(!b&&m in u?b=typeof u[m]=="function"?b=await u[m]():b=u[m]:e!==null&&!b&&"web"in u&&(b=typeof u.web=="function"?b=await u.web():b=u.web),b),M=(D,S)=>{var _,F;if(f){const L=f==null?void 0:f.methods.find(k=>S===k.name);if(L)return L.rtype==="promise"?k=>t.nativePromise(h,S.toString(),k):(k,B)=>t.nativeCallback(h,S.toString(),k,B);if(D)return(_=D[S])===null||_===void 0?void 0:_.bind(D)}else{if(D)return(F=D[S])===null||F===void 0?void 0:F.bind(D);throw new as(`"${h}" plugin is not implemented on ${m}`,nt.Unimplemented)}},x=D=>{let S;const _=(...F)=>{const L=C().then(k=>{const B=M(k,D);if(B){const T=B(...F);return S=T==null?void 0:T.remove,T}else throw new as(`"${h}.${D}()" is not implemented on ${m}`,nt.Unimplemented)});return D==="addListener"&&(L.remove=async()=>S()),L};return _.toString=()=>`${D.toString()}() { [capacitor code] }`,Object.defineProperty(_,"name",{value:D,writable:!1,configurable:!1}),_},w=x("addListener"),g=x("removeListener"),G=(D,S)=>{const _=w({eventName:D},S),F=async()=>{const k=await _;g({eventName:D,callbackId:k},S)},L=new Promise(k=>_.then(()=>k({remove:F})));return L.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await F()},L},v=new Proxy({},{get(D,S){switch(S){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return f?G:w;case"removeListener":return g;default:return x(S)}}});return s[h]=v,d.set(h,{name:h,proxy:v,platforms:new Set([...Object.keys(u),...f?[m]:[]])}),v};return t.convertFileSrc||(t.convertFileSrc=h=>h),t.getPlatform=n,t.handleError=c,t.isNativePlatform=o,t.isPluginAvailable=a,t.registerPlugin=l,t.Exception=as,t.DEBUG=!!t.DEBUG,t.isLoggingEnabled=!!t.isLoggingEnabled,t},lr=i=>i.Capacitor=cr(i),it=lr(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),Qt=it.registerPlugin;class Ps{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,t){let s=!1;this.listeners[e]||(this.listeners[e]=[],s=!0),this.listeners[e].push(t);const o=this.windowListeners[e];o&&!o.registered&&this.addWindowListener(o),s&&this.sendRetainedArgumentsForEvent(e);const a=async()=>this.removeListener(e,t);return Promise.resolve({remove:a})}async removeAllListeners(){this.listeners={};for(const e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,t,s){const n=this.listeners[e];if(!n){if(s){let o=this.retainedEventArguments[e];o||(o=[]),o.push(t),this.retainedEventArguments[e]=o}return}n.forEach(o=>o(t))}hasListeners(e){var t;return!!(!((t=this.listeners[e])===null||t===void 0)&&t.length)}registerWindowListener(e,t){this.windowListeners[t]={registered:!1,windowEventName:e,pluginEventName:t,handler:s=>{this.notifyListeners(t,s)}}}unimplemented(e="not implemented"){return new it.Exception(e,nt.Unimplemented)}unavailable(e="not available"){return new it.Exception(e,nt.Unavailable)}async removeListener(e,t){const s=this.listeners[e];if(!s)return;const n=s.indexOf(t);n!==-1&&this.listeners[e].splice(n,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){const t=this.retainedEventArguments[e];t&&(delete this.retainedEventArguments[e],t.forEach(s=>{this.notifyListeners(e,s)}))}}const yn=i=>encodeURIComponent(i).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),Cn=i=>i.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class dr extends Ps{async getCookies(){const e=document.cookie,t={};return e.split(";").forEach(s=>{if(s.length<=0)return;let[n,o]=s.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");n=Cn(n).trim(),o=Cn(o).trim(),t[n]=o}),t}async setCookie(e){try{const t=yn(e.key),s=yn(e.value),n=e.expires?`; expires=${e.expires.replace("expires=","")}`:"",o=(e.path||"/").replace("path=",""),a=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${t}=${s||""}${n}; path=${o}; ${a};`}catch(t){return Promise.reject(t)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(t){return Promise.reject(t)}}async clearCookies(){try{const e=document.cookie.split(";")||[];for(const t of e)document.cookie=t.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}}Qt("CapacitorCookies",{web:()=>new dr});const hr=async i=>new Promise((e,t)=>{const s=new FileReader;s.onload=()=>{const n=s.result;e(n.indexOf(",")>=0?n.split(",")[1]:n)},s.onerror=n=>t(n),s.readAsDataURL(i)}),ur=(i={})=>{const e=Object.keys(i);return Object.keys(i).map(n=>n.toLocaleLowerCase()).reduce((n,o,a)=>(n[o]=i[e[a]],n),{})},pr=(i,e=!0)=>i?Object.entries(i).reduce((s,n)=>{const[o,a]=n;let r,c;return Array.isArray(a)?(c="",a.forEach(d=>{r=e?encodeURIComponent(d):d,c+=`${o}=${r}&`}),c.slice(0,-1)):(r=e?encodeURIComponent(a):a,c=`${o}=${r}`),`${s}&${c}`},"").substr(1):null,mr=(i,e={})=>{const t=Object.assign({method:i.method||"GET",headers:i.headers},e),n=ur(i.headers)["content-type"]||"";if(typeof i.data=="string")t.body=i.data;else if(n.includes("application/x-www-form-urlencoded")){const o=new URLSearchParams;for(const[a,r]of Object.entries(i.data||{}))o.set(a,r);t.body=o.toString()}else if(n.includes("multipart/form-data")||i.data instanceof FormData){const o=new FormData;if(i.data instanceof FormData)i.data.forEach((r,c)=>{o.append(c,r)});else for(const r of Object.keys(i.data))o.append(r,i.data[r]);t.body=o;const a=new Headers(t.headers);a.delete("content-type"),t.headers=a}else(n.includes("application/json")||typeof i.data=="object")&&(t.body=JSON.stringify(i.data));return t};class fr extends Ps{async request(e){const t=mr(e,e.webFetchExtra),s=pr(e.params,e.shouldEncodeUrlParams),n=s?`${e.url}?${s}`:e.url,o=await fetch(n,t),a=o.headers.get("content-type")||"";let{responseType:r="text"}=o.ok?e:{};a.includes("application/json")&&(r="json");let c,d;switch(r){case"arraybuffer":case"blob":d=await o.blob(),c=await hr(d);break;case"json":c=await o.json();break;case"document":case"text":default:c=await o.text()}const l={};return o.headers.forEach((h,u)=>{l[u]=h}),{data:c,headers:l,status:o.status,url:o.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}}const gr=Qt("CapacitorHttp",{web:()=>new fr});var vn;(function(i){i.Dark="DARK",i.Light="LIGHT",i.Default="DEFAULT"})(vn||(vn={}));var Fn;(function(i){i.StatusBar="StatusBar",i.NavigationBar="NavigationBar"})(Fn||(Fn={}));class Ar extends Ps{async setStyle(){this.unavailable("not available for web")}async setAnimation(){this.unavailable("not available for web")}async show(){this.unavailable("not available for web")}async hide(){this.unavailable("not available for web")}}Qt("SystemBars",{web:()=>new Ar});const br="modulepreload",Dr=function(i,e){return new URL(i,e).href},wn={},Er=function(e,t,s){let n=Promise.resolve();if(t&&t.length>0){let a=function(l){return Promise.all(l.map(h=>Promise.resolve(h).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const r=document.getElementsByTagName("link"),c=document.querySelector("meta[property=csp-nonce]"),d=(c==null?void 0:c.nonce)||(c==null?void 0:c.getAttribute("nonce"));n=a(t.map(l=>{if(l=Dr(l,s),l in wn)return;wn[l]=!0;const h=l.endsWith(".css"),u=h?'[rel="stylesheet"]':"";if(!!s)for(let f=r.length-1;f>=0;f--){const b=r[f];if(b.href===l&&(!h||b.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${l}"]${u}`))return;const m=document.createElement("link");if(m.rel=h?"stylesheet":br,h||(m.as="script"),m.crossOrigin="",m.href=l,d&&m.setAttribute("nonce",d),document.head.appendChild(m),h)return new Promise((f,b)=>{m.addEventListener("load",f),m.addEventListener("error",()=>b(new Error(`Unable to preload CSS for ${l}`)))})}))}function o(a){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=a,window.dispatchEvent(r),!r.defaultPrevented)throw a}return n.then(a=>{for(const r of a||[])r.status==="rejected"&&o(r.reason);return e().catch(o)})},Br="__capgo_keep_url_path_after_reload",rs="__capgo_history_stack__",_n=100,Gr=typeof window<"u"&&typeof document<"u"&&typeof history<"u";if(Gr){const i=window;if(!i.__capgoHistoryPatched){i.__capgoHistoryPatched=!0;const e=()=>{try{if(i.__capgoKeepUrlPathAfterReload)return!0}catch{}try{return window.localStorage.getItem(Br)==="1"}catch{return!1}},t=()=>{try{const g=window.sessionStorage.getItem(rs);if(!g)return{stack:[],index:-1};const G=JSON.parse(g);return!G||!Array.isArray(G.stack)||typeof G.index!="number"?{stack:[],index:-1}:G}catch{return{stack:[],index:-1}}},s=(g,G)=>{try{window.sessionStorage.setItem(rs,JSON.stringify({stack:g,index:G}))}catch{}},n=()=>{try{window.sessionStorage.removeItem(rs)}catch{}},o=g=>{try{const G=g??window.location.href,v=new URL(G instanceof URL?G.toString():G,window.location.href);return`${v.pathname}${v.search}${v.hash}`}catch{return null}},a=(g,G)=>{if(g.length<=_n)return{stack:g,index:G};const v=g.length-_n,D=g.slice(v),S=Math.max(0,G-v);return{stack:D,index:S}},r=g=>{document.readyState==="complete"||document.readyState==="interactive"?g():window.addEventListener("DOMContentLoaded",g,{once:!0})};let c=!1,d=!1,l=!1;const h=()=>{if(!c)return;const g=t(),G=o();if(G){if(g.stack.length===0){g.stack.push(G),g.index=0,s(g.stack,g.index);return}(g.index<0||g.index>=g.stack.length)&&(g.index=g.stack.length-1),g.stack[g.index]!==G&&(g.stack[g.index]=G,s(g.stack,g.index))}},u=(g,G)=>{if(!c||d)return;const v=o(g);if(!v)return;let{stack:D,index:S}=t();D.length===0?(D.push(v),S=D.length-1):G?((S<0||S>=D.length)&&(S=D.length-1),D[S]=v):S>=D.length-1?(D.push(v),S=D.length-1):(D=D.slice(0,S+1),D.push(v),S=D.length-1),{stack:D,index:S}=a(D,S),s(D,S)},p=()=>{if(!c||d)return;const g=t();if(g.stack.length===0){h();return}const G=g.index>=0&&g.index<g.stack.length?g.index:g.stack.length-1,v=o();if(g.stack.length===1&&v===g.stack[0])return;const D=g.stack[0];if(!D)return;d=!0;try{history.replaceState(history.state,document.title,D);for(let F=1;F<g.stack.length;F+=1)history.pushState(history.state,document.title,g.stack[F])}catch{d=!1;return}d=!1;const S=g.stack.length-1,_=G-S;_!==0?history.go(_):(history.replaceState(history.state,document.title,g.stack[G]),window.dispatchEvent(new PopStateEvent("popstate")))},m=()=>{!c||l||(l=!0,r(()=>{l=!1,p()}))};let f=null,b=null;const C=()=>{if(!c||d)return;const g=o();if(!g)return;const G=t(),v=G.stack.lastIndexOf(g);v>=0?G.index=v:(G.stack.push(g),G.index=G.stack.length-1);const D=a(G.stack,G.index);s(D.stack,D.index)},M=()=>{f&&b||(f=history.pushState,b=history.replaceState,history.pushState=function(G,v,D){const S=f==null?void 0:f.call(history,G,v,D);return u(D,!1),S},history.replaceState=function(G,v,D){const S=b==null?void 0:b.call(history,G,v,D);return u(D,!0),S},window.addEventListener("popstate",C))},x=()=>{f&&(history.pushState=f,f=null),b&&(history.replaceState=b,b=null),window.removeEventListener("popstate",C)},w=g=>{if(c===g){c&&(h(),m());return}c=g,c?(M(),h(),m()):(x(),n())};window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload",g=>{var G;const v=g,D=(G=v==null?void 0:v.detail)===null||G===void 0?void 0:G.enabled;typeof D=="boolean"?(i.__capgoKeepUrlPathAfterReload=D,w(D)):(i.__capgoKeepUrlPathAfterReload=!0,w(!0))}),w(e())}}var xn;(function(i){i[i.UNKNOWN=0]="UNKNOWN",i[i.UPDATE_NOT_AVAILABLE=1]="UPDATE_NOT_AVAILABLE",i[i.UPDATE_AVAILABLE=2]="UPDATE_AVAILABLE",i[i.UPDATE_IN_PROGRESS=3]="UPDATE_IN_PROGRESS"})(xn||(xn={}));var Mn;(function(i){i[i.UNKNOWN=0]="UNKNOWN",i[i.PENDING=1]="PENDING",i[i.DOWNLOADING=2]="DOWNLOADING",i[i.INSTALLING=3]="INSTALLING",i[i.INSTALLED=4]="INSTALLED",i[i.FAILED=5]="FAILED",i[i.CANCELED=6]="CANCELED",i[i.DOWNLOADED=11]="DOWNLOADED"})(Mn||(Mn={}));var Sn;(function(i){i[i.OK=0]="OK",i[i.CANCELED=1]="CANCELED",i[i.FAILED=2]="FAILED",i[i.NOT_AVAILABLE=3]="NOT_AVAILABLE",i[i.NOT_ALLOWED=4]="NOT_ALLOWED",i[i.INFO_MISSING=5]="INFO_MISSING"})(Sn||(Sn={}));const Ke=Qt("CapacitorUpdater",{web:()=>Er(()=>import("./web-CU8eY1sr.js"),[],import.meta.url).then(i=>new i.CapacitorUpdaterWeb)}),yr="https://github.com/lgkeroack/violin/releases/download/web-latest/update.json",Cr=1800*1e3,kt="1.2.0";let cs=!1,ui=0,kn=null;function Ln(i,e){const t=String(i).split(/[.-]/).map(n=>parseInt(n,10)||0),s=String(e).split(/[.-]/).map(n=>parseInt(n,10)||0);for(let n=0;n<Math.max(t.length,s.length);n++){const o=(t[n]||0)-(s[n]||0);if(o)return o}return 0}async function vr(){const i=await gr.get({url:`${yr}?t=${Date.now()}`,headers:{Accept:"application/json","Cache-Control":"no-cache"},responseType:"json"});if(i.status<200||i.status>=300)throw new Error(`manifest HTTP ${i.status}`);return typeof i.data=="string"?JSON.parse(i.data):i.data}async function Tn(i){var e,t;if(!(cs||kn)){cs=!0,ui=Date.now();try{const s=await vr();if(!(s!=null&&s.version)||!(s!=null&&s.url))return;const n=await Ke.current(),o=((e=n.bundle)==null?void 0:e.version)==="builtin"?kt:(t=n.bundle)==null?void 0:t.version;if(Ln(s.version,o)<=0)return;if(s.minNative&&Ln(n.native,s.minNative)<0){i==null||i({needsApk:!0,version:s.version});return}const{bundles:a}=await Ke.list();let r=a.find(c=>c.version===s.version&&c.status!=="error");r||(r=await Ke.download({url:s.url,version:s.version,checksum:s.checksum||void 0})),await Ke.next({id:r.id}),kn=r,i==null||i({version:s.version,notes:s.notes||"",apply:()=>Ke.set({id:r.id})})}catch(s){console.warn("Live update check failed:",(s==null?void 0:s.message)||s)}finally{cs=!1}}}async function Fr({onReady:i}={}){if(it.isNativePlatform()){try{await Ke.notifyAppReady()}catch(e){console.warn("notifyAppReady failed:",(e==null?void 0:e.message)||e)}Tn(i),document.addEventListener("visibilitychange",()=>{!document.hidden&&Date.now()-ui>Cr&&Tn(i)})}}async function wr(){var i,e;if(!it.isNativePlatform())return{bundle:kt,native:"web"};try{const t=await Ke.current();return{bundle:((i=t.bundle)==null?void 0:i.version)==="builtin"?kt:(e=t.bundle)==null?void 0:e.version,native:t.native}}catch{return{bundle:kt,native:"?"}}}function _r({notify:i}={}){if(it.isNativePlatform())return;const e=document.getElementById("install-btn");let t=null;if(window.addEventListener("beforeinstallprompt",a=>{a.preventDefault(),t=a,e==null||e.classList.remove("hidden")}),e==null||e.addEventListener("click",async()=>{t&&(t.prompt(),await t.userChoice.catch(()=>{}),t=null,e.classList.add("hidden"))}),window.addEventListener("appinstalled",()=>e==null?void 0:e.classList.add("hidden")),!("serviceWorker"in navigator))return;const s=!!navigator.serviceWorker.controller;let n=!1;navigator.serviceWorker.addEventListener("controllerchange",()=>{n||!s||(n=!0,window.location.reload())});const o=a=>{i==null||i({text:"A new version is ready.",action:"Reload",onAction:()=>a.postMessage("SKIP_WAITING")})};navigator.serviceWorker.register("./sw.js").then(a=>{a.waiting&&navigator.serviceWorker.controller&&o(a.waiting),a.addEventListener("updatefound",()=>{const r=a.installing;r==null||r.addEventListener("statechange",()=>{r.state==="installed"&&navigator.serviceWorker.controller&&o(r)})}),document.addEventListener("visibilitychange",()=>{document.hidden||a.update().catch(()=>{})})}).catch(a=>console.warn("Service worker registration failed:",a))}function pi(i){var n;(n=document.querySelector(".app-update"))==null||n.remove();const e=document.createElement("div");e.className="app-update";const t=document.createElement("span");if(i.needsApk)t.textContent=`Version ${i.version} needs a newer app install. Download the latest APK from GitHub.`,e.appendChild(t);else{t.textContent=i.customText||`Update ${i.version} downloaded.`;const o=document.createElement("button");o.textContent=i.actionLabel||"Restart now",o.addEventListener("click",()=>{var a;return(a=i.apply)==null?void 0:a.call(i)}),e.append(t,o)}const s=document.createElement("button");s.className="secondary",s.textContent=i.needsApk?"OK":"Later",s.addEventListener("click",()=>e.remove()),e.appendChild(s),document.body.appendChild(e)}Fr({onReady:pi});_r({notify:({text:i,action:e,onAction:t})=>pi({version:"",customText:i,actionLabel:e,apply:t})});wr().then(({bundle:i,native:e})=>{const t=document.getElementById("app-version");t&&(t.textContent=e==="web"?`v${i}`:`v${i} · app ${e}`)});const K=new Gi,ve=new yi,xr=new vi,Mr=document.getElementById("pitch-section"),Sr=document.getElementById("tuning-section"),kr=document.getElementById("scale-section"),Lr=document.getElementById("trainer-section"),Tr=document.getElementById("metronome-section"),$r=document.getElementById("fingerboard-section"),Nr=document.getElementById("mixer-section"),zr=new Si(Mr),Rs=new ki(Sr),ws=new Ki(kr),Te=new ji(Lr),Be=new Hi(Tr),Je=new $i($r),te=new _i(Nr);Rs.onTuningChange=i=>{Je.setTuning(i),Bt.setTuning(i)};const mi=document.getElementById("song-browser-section"),fi=document.getElementById("song-player-section"),Bt=new Io(mi),Ve=new Qo(fi,{getCtx:()=>K.ctx});let Oe="workstation";const Xe=new nr(document.getElementById("lessons-section"),{getCtx:()=>K.ctx,getLatencyMs:()=>ms().latencyMs,getInputStream:()=>{var i;return((i=K.inputs.get(Pe()))==null?void 0:i.stream)??null}});Xe.onPlayingChange=i=>{i?(Gt(),gi()):Ai()};let Ce=null;async function gi(){try{"wakeLock"in navigator&&!Ce&&(Ce=await navigator.wakeLock.request("screen"),Ce.addEventListener("release",()=>{Ce=null}))}catch{}}function Ai(){var i;(i=Ce==null?void 0:Ce.release)==null||i.call(Ce),Ce=null}function bi(i){mi.classList.toggle("hidden",i),fi.classList.toggle("hidden",!i),document.body.classList.toggle("playing-song",i)}const be=new ar(Bt.inputSlot);let ge=null,st=new Set;function Pe(){return K.inputs.keys().next().value}function _s(i){const e=document.createElement("div");e.className="app-toast",e.textContent=i,document.body.appendChild(e),setTimeout(()=>e.classList.add("show"),10),setTimeout(()=>{e.classList.remove("show"),setTimeout(()=>e.remove(),400)},3200)}function Ks(i){var e,t,s;return((s=(t=(e=i==null?void 0:i.getAudioTracks)==null?void 0:e.call(i)[0])==null?void 0:t.getSettings)==null?void 0:s.call(t).deviceId)||null}async function Rt(i){const e=Pe();if(e==null)return!1;try{const t=await ve.getInputStream(i);return K.connectInputStream(e,t),Ue=!0,ge=i||Ks(t),te.setInputDevice(e,ge),be.setCurrent(ge),be.setChannelCount(K.getInputChannelCount(e)),bt(),!0}catch(t){return console.warn("Failed to open input:",t.message),_s("Could not open that input"),!1}}be.onDeviceChange=i=>{Gt(),Rt(i)};be.onChannelMode=i=>{const e=Pe();e!=null&&K.setInputChannelMode(e,i)};be.onGainChange=i=>{const e=Pe();e!=null&&K.setInputGain(e,i)};async function Or(i){te.updateDevices(i);const e=i.inputs.filter(o=>o.deviceId),t=e.filter(o=>!st.has(o.deviceId)&&o.deviceId!=="default"),s=st.size>0;st=new Set(e.map(o=>o.deviceId)),be.setDevices(e,ge);const n=t.find(o=>["usb","wired"].includes(Pt(o)));if(s&&n){await Rt(n.deviceId)&&_s(`Switched input to ${n.label||"external device"}`);return}ge&&!st.has(ge)&&await Rt(void 0)&&_s("Input unplugged, using the default microphone")}Bt.onPlay=(i,e,t)=>{Gt(),bi(!0),gi(),requestAnimationFrame(()=>Ve.start(i,e,t))};Ve.onExit=()=>{bi(!1),Ai(),Bt.updateProgress()};Ve.onRiffRequest=(i,e,t)=>{Bt.openRiff(i,e,t)};function Di(i){if(i!==Oe){Oe==="songplay"&&Ve.active&&Ve.pause(),Oe==="lessons"&&Xe.pause(),i==="lessons"&&Xe.resume(),Oe=i;for(const e of document.querySelectorAll(".app-tab")){const t=e.dataset.tab===i;e.classList.toggle("active",t),e.setAttribute("aria-selected",String(t))}for(const e of document.querySelectorAll("[data-tab-panel]"))e.classList.toggle("hidden",e.dataset.tabPanel!==i);document.body.classList.toggle("tab-songplay",i==="songplay");try{localStorage.setItem("vaw.activeTab",i)}catch{}}}for(const i of document.querySelectorAll(".app-tab"))i.addEventListener("click",()=>Di(i.dataset.tab));try{const i=localStorage.getItem("vaw.activeTab");(i==="songplay"||i==="lessons")&&Di(i)}catch{}ws.onScaleChange=i=>Je.setScale(i);Te.onStart=()=>{const i=ws.scaleKey,e=ws.rootPitchClass,t=Rs.currentTuning;if(!i)return;const s=Xi(t,e,i,{octaves:Te.octaves,direction:Te.direction});s.length!==0&&(Je.clearTrainerState(),Te.beginSession(s))};Te.onTargetChange=i=>{Je.setTrainerTarget(i.stringIndex,i.positionIndex)};Te.onHit=i=>{Je.markTrainerHit(i.stringIndex,i.positionIndex)};Te.onStop=()=>{Je.clearTrainerState()};let U=null;Be.onStart=()=>{!U&&K.ctx&&(U=new On(K.ctx),U.onBeat=i=>{Be.flashBeat(i)}),U&&(U.bpm=Be.bpm,U.beatsPerMeasure=Be.beats,U.start())};Be.onStop=()=>{U==null||U.stop()};Be.onBpmChange=i=>{U&&(U.bpm=i)};Be.onTimeSigChange=i=>{U&&(U.beatsPerMeasure=i)};Be.onVolumeChange=i=>{U&&U.setVolume(i)};const js=new Map,Xs=new Map;let $n=null,Nn=!1;async function Hs(){Nn||(await K.init(),Nn=!0,jr())}async function Qs(i){await Hs();const e=K.createInput(),t=te.addInputStrip(e,i);if(js.set(e,new In(t.meterCanvas)),i)try{const s=await ve.getInputStream(i);K.connectInputStream(e,s)}catch(s){console.warn("Input stream unavailable:",s.message)}return e}function Ir(i){K.inputs.size<=1||(K.removeInput(i),te.removeInputStrip(i),js.delete(i))}async function Pr(i,e){try{const t=await ve.getInputStream(e);K.switchInputDevice(i,t),i===Pe()&&(ge=e,be.setCurrent(e),be.setChannelCount(K.getInputChannelCount(i)))}catch(t){console.error("Failed to switch input device:",t)}}async function Ei(i){try{await Hs();const e=await K.addOutput(i);if(e===-1)return;const t=te.addOutputStrip(e,i);return Xs.set(e,new In(t.meterCanvas)),e}catch(e){console.error("Failed to add output:",e)}}function Rr(i){K.outputs.size<=1||(K.removeOutput(i),te.removeOutputStrip(i),Xs.delete(i))}async function Kr(i,e){try{await K.switchOutputDevice(i,e)}catch(t){console.error("Failed to switch output device:",t)}}function jr(){if($n)return;let i=0;function e(){const t=Oe==="workstation",s=Oe==="songplay"&&Ve.active,n=Oe==="lessons"&&Xe.listening,o=n&&(Xe.active||Xe.coaching);if(t){for(const[a,r]of js){const c=K.getInputLevel(a);r.draw(c.rmsDb,c.peakDb)}for(const[a,r]of Xs){const c=K.getOutputLevel(a);r.draw(c.rmsDb,c.peakDb)}}if(Oe==="songplay"&&!s&&i%3===0){const a=Pe();a!=null&&be.updateLevel(K.getInputLevel(a).rmsDb)}if(i++,s||o||(t||n)&&i%2===0){const{data:a,sampleRate:r}=K.getPitchData(),c=xr.detect(a,r);t&&(zr.update(c),Rs.update(c),Je.update(c),Te.active&&Te.update(c)),s&&Ve.update(c),n&&Xe.update(c,a,r)}t&&te.updateLatency(K.getLatency(),K.getBridgeLatency(),K.getLatencyBreakdown()),$n=requestAnimationFrame(e)}e()}te.onAddInput=()=>Qs();te.onRemoveInput=i=>Ir(i);te.onAddOutput=()=>Ei();te.onRemoveOutput=i=>Rr(i);te.onInputDeviceChange=(i,e)=>Pr(i,e);te.onOutputDeviceChange=(i,e)=>Kr(i,e);te.onInputGainChange=(i,e)=>K.setInputGain(i,e);te.onOutputGainChange=(i,e)=>K.setOutputGain(i,e);te.onInputMuteToggle=i=>{const e=K.toggleInputMute(i);te.setInputMuted(i,e)};te.onOutputMuteToggle=i=>{const e=K.toggleOutputMute(i);te.setOutputMuted(i,e)};te.onBufferSizeChange=async i=>{const e=U==null?void 0:U._playing;U&&(U.stop(),U=null);const t=await K.reinitWithBufferSize(i);t&&(U=new On(t),U.onBeat=s=>{Be.flashBeat(s)},e&&(U.bpm=Be.bpm,U.beatsPerMeasure=Be.beats,U.start()))};var zn;const Xr=((zn=window.matchMedia)==null?void 0:zn.call(window,"(pointer: coarse)").matches)??!1,Kt=document.getElementById("mic-btn");let Ue=!1;function Gt(){K.ctx&&K.ctx.state!=="running"&&K.ctx.resume().catch(()=>{}),bt()}for(const i of["pointerdown","touchend","keydown"])window.addEventListener(i,Gt,{passive:!0});function bt(){const i=K.ctx&&K.ctx.state!=="running",e=!Ue||i;Kt.classList.toggle("hidden",!e),Kt.textContent=Ue?"Tap to start audio":"Enable microphone"}Kt.addEventListener("click",async()=>{Gt(),Ue||await Bi(),bt()});async function Bi(){try{const i=await ve.getInputStream();let e=K.inputs.keys().next().value;e==null&&(e=await Qs()),K.connectInputStream(e,i),Ue=!0,ge=Ks(i);try{const t=await ve.enumerate();te.updateDevices(t),st=new Set(t.inputs.map(s=>s.deviceId).filter(Boolean)),be.setDevices(t.inputs.filter(s=>s.deviceId),ge),te.setInputDevice(e,ge)}catch{}}catch(i){console.warn("Microphone unavailable:",i.message),Kt.textContent="Microphone blocked: check permissions"}}async function Hr(){var a,r;await Hs();let i={inputs:[],outputs:[]};try{await ve.requestPermission(),i=await ve.enumerate()}catch(c){console.warn("Mic permission denied or unavailable:",c.message);try{i=await ve.enumerate()}catch{}}te.updateDevices(i),ve.listenForChanges(),ve.onDevicesChanged=c=>Or(c),st=new Set(i.inputs.map(c=>c.deviceId).filter(Boolean));const e=i.inputs.length>0?i.inputs[0].deviceId:void 0,t=i.outputs.length>0?i.outputs[0].deviceId:void 0;await Qs(e),Ue=[...K.inputs.values()].some(c=>c.stream),!Ue&&i.inputs.length>0&&await Bi();const s=K.inputs.get(Pe());ge=Ks(s==null?void 0:s.stream)||e||null;const n=i.inputs.find(c=>["usb","wired"].includes(Pt(c)));n&&n.deviceId!==ge&&await Rt(n.deviceId),be.setDevices(i.inputs.filter(c=>c.deviceId),ge),be.setChannelCount(K.getInputChannelCount(Pe()));const o=await Ei(t);if(Xr&&o!=null&&o!==-1){const c=K.toggleOutputMute(o);te.setOutputMuted(o,c)}bt(),(r=(a=K.ctx)==null?void 0:a.addEventListener)==null||r.call(a,"statechange",bt)}Hr();export{xn as A,Ps as W};
