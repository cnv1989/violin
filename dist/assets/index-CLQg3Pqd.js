(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const a of n)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&s(o)}).observe(document,{childList:!0,subtree:!0});function t(n){const a={};return n.integrity&&(a.integrity=n.integrity),n.referrerPolicy&&(a.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?a.credentials="include":n.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function s(n){if(n.ep)return;n.ep=!0;const a=t(n);fetch(n.href,a)}})();let Jt=1;class cn{constructor(){this.ctx=null,this.mixBus=null,this.pitchAnalyser=null,this.bridgeNode=null,this.inputs=new Map,this.outputs=new Map}async init(){return this.ctx=new AudioContext({latencyHint:"interactive"}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode),this.ctx}createInput(){const e=Jt++,t=this.ctx.createGain(),s=this.ctx.createAnalyser();return s.fftSize=2048,s.smoothingTimeConstant=.8,t.connect(s),t.connect(this.mixBus),this.inputs.set(e,{id:e,stream:null,source:null,gain:t,analyser:s,muted:!1,gainValue:1}),e}connectInputStream(e,t){const s=this.inputs.get(e);if(!s)return;s.source&&s.source.disconnect(),s.stream&&s.stream.getTracks().forEach(a=>a.stop());const n=this.ctx.createMediaStreamSource(t);s.source=n,s.stream=t,this._routeSource(s,s.gain)}_routeSource(e,t){if(!e.source)return;try{e.source.disconnect()}catch{}if(e.splitter)try{e.splitter.disconnect()}catch{}e.splitter=null;const s=e.channelMode||"mix";if(s==="left"||s==="right"){const n=this.ctx.createChannelSplitter(2);e.source.connect(n),n.connect(t,s==="left"?0:1),e.splitter=n}else e.source.connect(t)}setInputChannelMode(e,t){const s=this.inputs.get(e);s&&(s.channelMode=t,this._routeSource(s,s.gain))}getInputChannelCount(e){var s,n,a,o;const t=(a=(n=(s=this.inputs.get(e))==null?void 0:s.stream)==null?void 0:n.getAudioTracks)==null?void 0:a.call(n)[0];return((o=t==null?void 0:t.getSettings)==null?void 0:o.call(t).channelCount)||1}removeInput(e){var s,n,a;const t=this.inputs.get(e);t&&((s=t.source)==null||s.disconnect(),(n=t.splitter)==null||n.disconnect(),t.gain.disconnect(),(a=t.stream)==null||a.getTracks().forEach(o=>o.stop()),this.inputs.delete(e))}switchInputDevice(e,t){this.connectInputStream(e,t)}setInputGain(e,t){const s=this.inputs.get(e);s&&(s.gainValue=t,s.muted||s.gain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleInputMute(e){const t=this.inputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.gain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getInputLevel(e){const t=this.inputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}async addOutput(e){const t=Jt++;if(this.outputs.size===0){this.mixBus.connect(this.ctx.destination),this.ctx.setSinkId&&e&&await this.ctx.setSinkId(e);const n=this.ctx.createAnalyser();n.fftSize=2048,n.smoothingTimeConstant=.8,this.mixBus.connect(n),this.outputs.set(t,{id:t,deviceId:e,primary:!0,ctx:this.ctx,gain:null,analyser:n,outputGain:this.ctx.createGain(),muted:!1,gainValue:1}),this.mixBus.disconnect(this.ctx.destination);const a=this.outputs.get(t).outputGain;this.mixBus.connect(a),a.connect(this.ctx.destination),a.connect(n),this.mixBus.disconnect(n)}else{if(this.outputs.size>=4)return-1;const n=new AudioContext({latencyHint:"interactive"});n.setSinkId&&e&&await n.setSinkId(e);const a=n.createMediaStreamSource(this.bridgeNode.stream),o=n.createGain(),r=n.createAnalyser();r.fftSize=2048,r.smoothingTimeConstant=.8,a.connect(o),o.connect(r),o.connect(n.destination),this.outputs.set(t,{id:t,deviceId:e,primary:!1,ctx:n,bridgeSource:a,gain:o,analyser:r,outputGain:o,muted:!1,gainValue:1})}return t}removeOutput(e){const t=this.outputs.get(e);t&&(t.primary?(t.outputGain.disconnect(),this.mixBus.disconnect(t.outputGain),this.mixBus.disconnect(t.analyser)):(t.bridgeSource.disconnect(),t.outputGain.disconnect(),t.ctx.close()),this.outputs.delete(e))}async switchOutputDevice(e,t){const s=this.outputs.get(e);s&&(s.deviceId=t,s.ctx.setSinkId&&await s.ctx.setSinkId(t))}setOutputGain(e,t){const s=this.outputs.get(e);s&&(s.gainValue=t,s.muted||s.outputGain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleOutputMute(e){const t=this.outputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.outputGain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getOutputLevel(e){const t=this.outputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}_getLevel(e){const t=new Float32Array(e.fftSize);e.getFloatTimeDomainData(t);let s=0,n=0;for(let c=0;c<t.length;c++){const l=Math.abs(t[c]);s+=t[c]*t[c],l>n&&(n=l)}const a=Math.sqrt(s/t.length),o=a>0?20*Math.log10(a):-100,r=n>0?20*Math.log10(n):-100;return{rms:a,peak:n,rmsDb:o,peakDb:r}}getPitchData(){const e=this.pitchAnalyser.fftSize,t=new Float32Array(e);return this.pitchAnalyser.getFloatTimeDomainData(t),{data:t,sampleRate:this.ctx.sampleRate}}getLatency(){const e=this.ctx.baseLatency||0,t=this.ctx.outputLatency||0;return(e+t)*1e3}getLatencyBreakdown(){const e=(this.ctx.baseLatency||0)*1e3,t=(this.ctx.outputLatency||0)*1e3;return{baseMs:e,outputMs:t}}getBridgeLatency(){var e;return 128/(((e=this.ctx)==null?void 0:e.sampleRate)||48e3)*1e3}async reinitWithBufferSize(e){if(this._reinitInProgress)return this.ctx;this._reinitInProgress=!0;try{return await this._doReinit(e)}finally{this._reinitInProgress=!1}}async _doReinit(e){var a,o,r,c,l;const t=e!=null?e/(((a=this.ctx)==null?void 0:a.sampleRate)||48e3):"interactive",s=[];for(const[d,h]of this.inputs)s.push({id:d,stream:h.stream,gainValue:h.gainValue,muted:h.muted}),h.source&&h.source.disconnect(),h.gain.disconnect(),h.analyser.disconnect();const n=[];for(const[d,h]of this.outputs)n.push({id:d,deviceId:h.deviceId,primary:h.primary,gainValue:h.gainValue,muted:h.muted}),!h.primary&&h.ctx?((o=h.bridgeSource)==null||o.disconnect(),(r=h.outputGain)==null||r.disconnect(),h.ctx.close()):h.primary&&((c=h.outputGain)==null||c.disconnect(),(l=this.mixBus)==null||l.disconnect(h.outputGain));this.outputs.clear(),this.mixBus&&this.mixBus.disconnect(),this.ctx&&await this.ctx.close(),this.ctx=new AudioContext({latencyHint:t}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode);for(const d of s){const h=this.inputs.get(d.id);if(!h)continue;const u=this.ctx.createGain(),p=this.ctx.createAnalyser();if(p.fftSize=2048,p.smoothingTimeConstant=.8,u.connect(p),u.connect(this.mixBus),h.gain=u,h.analyser=p,h.gainValue=d.gainValue,h.muted=d.muted,d.muted?u.gain.value=0:u.gain.value=d.gainValue,h.stream=d.stream,d.stream&&d.stream.active)try{const m=this.ctx.createMediaStreamSource(d.stream);h.source=m,h.splitter=null,this._routeSource(h,u)}catch(m){console.warn("Failed to reconnect stream after reinit:",m),h.source=null}else h.source=null}for(const d of n)if(d.primary){const h=this.ctx.createGain(),u=this.ctx.createAnalyser();if(u.fftSize=2048,u.smoothingTimeConstant=.8,this.mixBus.connect(h),h.connect(this.ctx.destination),h.connect(u),d.muted?h.gain.value=0:h.gain.value=d.gainValue,this.ctx.setSinkId&&d.deviceId)try{await this.ctx.setSinkId(d.deviceId)}catch{}this.outputs.set(d.id,{id:d.id,deviceId:d.deviceId,primary:!0,ctx:this.ctx,gain:null,analyser:u,outputGain:h,muted:d.muted,gainValue:d.gainValue})}else{const h=new AudioContext({latencyHint:"interactive"});if(h.setSinkId&&d.deviceId)try{await h.setSinkId(d.deviceId)}catch{}const u=h.createMediaStreamSource(this.bridgeNode.stream),p=h.createGain(),m=h.createAnalyser();m.fftSize=2048,m.smoothingTimeConstant=.8,u.connect(p),p.connect(m),p.connect(h.destination),d.muted?p.gain.value=0:p.gain.value=d.gainValue,this.outputs.set(d.id,{id:d.id,deviceId:d.deviceId,primary:!1,ctx:h,bridgeSource:u,gain:p,analyser:m,outputGain:p,muted:d.muted,gainValue:d.gainValue})}return this.ctx}destroy(){for(const[e]of this.inputs)this.removeInput(e);for(const[e,t]of this.outputs)t.primary||t.ctx.close();this.outputs.clear(),this.ctx&&this.ctx.close()}}class ln{constructor(){this.devices={inputs:[],outputs:[]},this.onDevicesChanged=null}async enumerate(){const e=await navigator.mediaDevices.enumerateDevices();return this.devices.inputs=e.filter(t=>t.kind==="audioinput"),this.devices.outputs=e.filter(t=>t.kind==="audiooutput"),this.devices}listenForChanges(){navigator.mediaDevices.addEventListener("devicechange",async()=>{var e;await this.enumerate(),(e=this.onDevicesChanged)==null||e.call(this,this.devices)})}async requestPermission(){(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(t=>t.stop())}async getInputStream(e){const t={echoCancellation:{ideal:!1},noiseSuppression:{ideal:!1},autoGainControl:{ideal:!1},channelCount:{ideal:2},latency:{ideal:0}};return e&&(t.deviceId={exact:e}),navigator.mediaDevices.getUserMedia({audio:t})}}const dn=.15;class hn{constructor(){this._yinBuffer=null}detect(e,t){const s=Math.min(Math.floor(e.length/2),Math.ceil(t/50)),n=Math.min(e.length-s,Math.max(1024,s)),a=e.length-n-s,o=s;(!this._yinBuffer||this._yinBuffer.length!==o)&&(this._yinBuffer=new Float32Array(o));const r=this._yinBuffer;let c=0;for(let m=a;m<a+n+s;m++)c+=e[m]*e[m];if(c/(n+s)<1e-7)return null;r[0]=0;for(let m=1;m<o;m++){let A=0;for(let D=0;D<n;D++){const C=e[a+D]-e[a+D+m];A+=C*C}r[m]=A}r[0]=1;let l=0;for(let m=1;m<o;m++)l+=r[m],r[m]*=m/l;let d=-1;for(let m=2;m<o;m++)if(r[m]<dn){for(;m+1<o&&r[m+1]<r[m];)m++;d=m;break}if(d===-1)return null;const h=d;let u;if(h>0&&h<o-1){const m=r[h-1],A=r[h],D=r[h+1],C=(D-m)/(2*(2*A-D-m));u=h+(isFinite(C)?C:0)}else u=h;const p=t/u;return p<50||p>5e3?null:p}}class Ls{constructor(e){this.ctx=e,this.bpm=120,this.beatsPerMeasure=4,this.volume=.5,this._playing=!1,this._currentBeat=0,this._nextNoteTime=0,this._timerId=null,this._scheduleAheadTime=.1,this._lookaheadMs=25,this._gainNode=this.ctx.createGain(),this._gainNode.gain.value=this.volume,this._gainNode.connect(this.ctx.destination),this.onBeat=null}get playing(){return this._playing}start(){this._playing||(this._playing=!0,this._currentBeat=0,this._nextNoteTime=this.ctx.currentTime,this._schedule(),this._timerId=setInterval(()=>this._schedule(),this._lookaheadMs))}stop(){this._playing&&(this._playing=!1,this._timerId!==null&&(clearInterval(this._timerId),this._timerId=null))}setVolume(e){this.volume=e,this._gainNode.gain.setTargetAtTime(e,this.ctx.currentTime,.01)}_schedule(){for(;this._nextNoteTime<this.ctx.currentTime+this._scheduleAheadTime;)this._scheduleBeat(this._currentBeat,this._nextNoteTime),this._advanceBeat()}_scheduleBeat(e,t){var c;const s=e===0,n=s?1e3:800,a=.06,o=this.ctx.createOscillator();o.type="sine",o.frequency.value=n;const r=this.ctx.createGain();r.gain.setValueAtTime(s?1:.7,t),r.gain.exponentialRampToValueAtTime(.001,t+a),o.connect(r),r.connect(this._gainNode),o.start(t),o.stop(t+a),(c=this.onBeat)==null||c.call(this,e,t)}_advanceBeat(){const e=60/this.bpm;this._nextNoteTime+=e,this._currentBeat=(this._currentBeat+1)%this.beatsPerMeasure}destroy(){this.stop(),this._gainNode.disconnect()}}class H{constructor(e,t={}){this.onChange=null,this._value="",this._items=[],this._groups=[],this._isGrouped=!1,this._open=!1,this.el=document.createElement("div"),this.el.className="dropdown",t.title&&(this.el.title=t.title),this._trigger=document.createElement("button"),this._trigger.type="button",this._trigger.className="dropdown-trigger",this._trigger.setAttribute("aria-haspopup","listbox"),this._trigger.setAttribute("aria-expanded","false"),this._triggerText=document.createElement("span"),this._triggerText.className="dropdown-trigger-text",this._triggerText.textContent=t.placeholder||"Select...",this._trigger.appendChild(this._triggerText);const s=document.createElement("span");s.className="dropdown-arrow",this._trigger.appendChild(s),this.el.appendChild(this._trigger),this._listbox=document.createElement("div"),this._listbox.className="dropdown-listbox",this._listbox.setAttribute("role","listbox"),this.el.appendChild(this._listbox),this._trigger.addEventListener("click",n=>{n.stopPropagation(),this._toggle()}),this._trigger.addEventListener("keydown",n=>this._onKeydown(n)),this._listbox.addEventListener("keydown",n=>this._onKeydown(n)),this._outsideClickHandler=n=>{this.el.contains(n.target)||this.close()},e.appendChild(this.el)}get value(){return this._value}set value(e){this._value=e,this._updateDisplay(),this._updateSelection()}setItems(e){this._items=e,this._groups=[],this._isGrouped=!1,this._renderItems(),this._updateDisplay()}setGroupedItems(e){this._groups=e,this._items=[],this._isGrouped=!0,this._renderGrouped(),this._updateDisplay()}_hasOptions(){return this._isGrouped?this._groups.some(e=>e.items.length>0):this._items.length>0}_renderEmpty(){const e=document.createElement("div");e.className="dropdown-empty",e.textContent="No options available",this._listbox.appendChild(e)}_renderItems(){if(this._listbox.replaceChildren(),!this._items.length){this._renderEmpty();return}for(const e of this._items)this._listbox.appendChild(this._createOption(e))}_renderGrouped(){if(this._listbox.replaceChildren(),!this._groups.some(e=>e.items.length>0)){this._renderEmpty();return}for(const e of this._groups){const t=document.createElement("div");t.className="dropdown-group";const s=document.createElement("div");s.className="dropdown-group-label",s.textContent=e.label,t.appendChild(s);for(const n of e.items)t.appendChild(this._createOption(n));this._listbox.appendChild(t)}}_createOption(e){const t=document.createElement("div");t.className="dropdown-option",t.setAttribute("role","option"),t.dataset.value=e.value,e.value===this._value&&t.classList.add("selected");const s=document.createElement("span");s.className="dropdown-check",s.textContent="✓",t.appendChild(s);const n=document.createElement("span");return n.className="dropdown-option-text",n.textContent=e.label,t.appendChild(n),t.addEventListener("click",a=>{a.stopPropagation(),this._select(e.value),this.close()}),t}_select(e){var t;e!==this._value&&(this._value=e,this._updateDisplay(),this._updateSelection(),(t=this.onChange)==null||t.call(this,e))}_updateDisplay(){const t=(this._isGrouped?this._groups.flatMap(s=>s.items):this._items).find(s=>s.value===this._value);this._triggerText.textContent=t?t.label:this._value||"Select..."}_updateSelection(){const e=this._listbox.querySelectorAll(".dropdown-option");for(const t of e)t.classList.toggle("selected",t.dataset.value===this._value)}_toggle(){this._open?this.close():this.open()}open(){if(this._open)return;this._open=!0,this.el.classList.add("open"),this._trigger.setAttribute("aria-expanded","true"),this._positionListbox(),document.addEventListener("click",this._outsideClickHandler,!0);const e=this._listbox.querySelector(".dropdown-option.selected");e&&e.scrollIntoView({block:"nearest"})}close(){this._open&&(this._open=!1,this.el.classList.remove("open"),this._trigger.setAttribute("aria-expanded","false"),document.removeEventListener("click",this._outsideClickHandler,!0))}_positionListbox(){this._listbox.classList.remove("dropdown-listbox--above");const e=this._trigger.getBoundingClientRect();window.innerHeight-e.bottom<200&&this._listbox.classList.add("dropdown-listbox--above")}_onKeydown(e){switch(e.key){case"Escape":this.close(),this._trigger.focus(),e.preventDefault();break;case"Enter":case" ":this._open||(this.open(),e.preventDefault());break;case"ArrowDown":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(1);break;case"ArrowUp":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(-1);break}}_moveFocus(e){const t=[...this._listbox.querySelectorAll(".dropdown-option")];if(!t.length)return;const s=this._listbox.querySelector(".dropdown-option.focused");let n=s?t.indexOf(s)+e:e>0?0:t.length-1;n=Math.max(0,Math.min(t.length-1,n)),s&&s.classList.remove("focused"),t[n].classList.add("focused"),t[n].scrollIntoView({block:"nearest"});const a=t[n].dataset.value;this._select(a)}destroy(){this.close(),this.el.remove()}}class un{constructor(e,t,s){this.kind=s,this.onChange=null,this.el=document.createElement("div"),this.el.className="strip-device",this.dropdown=new H(this.el,{title:`Select ${s} device`,placeholder:s==="input"?"Mic...":"Speaker..."}),this.dropdown.onChange=n=>{var a;(a=this.onChange)==null||a.call(this,n)},e.appendChild(this.el)}update(e){const t=this.kind==="input"?e.inputs:e.outputs,s=this.dropdown.value,n=t.map(a=>({value:a.deviceId,label:pn(a.label,this.kind,a.deviceId)}));this.dropdown.setItems(n),n.some(a=>a.value===s)&&(this.dropdown.value=s)}get value(){return this.dropdown.value}set value(e){this.dropdown.value=e}}function pn(i,e,t){if(!i)return`${e==="input"?"Mic":"Speaker"} ${t.slice(0,6)}`;let s=i;s=s.replace(/^Default\s*[-\u2013]\s*/i,""),s=s.replace(/^Communications\s*[-\u2013]\s*/i,"");const n=s.match(/^(.{6,}?)\s*\([^)]{15,}\)$/);return n&&(s=n[1].trim()),s||i}class mn{constructor(e){this.container=e,this.onAddInput=null,this.onRemoveInput=null,this.onAddOutput=null,this.onRemoveOutput=null,this.onInputDeviceChange=null,this.onOutputDeviceChange=null,this.onInputGainChange=null,this.onOutputGainChange=null,this.onInputMuteToggle=null,this.onOutputMuteToggle=null,this.onBufferSizeChange=null,this.inputStrips=new Map,this.outputStrips=new Map,this.devices={inputs:[],outputs:[]},this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="mixer-panel";const t=document.createElement("div");t.className="mixer-section";const s=document.createElement("div");s.className="section-header";const n=document.createElement("span");n.className="section-title section-title--input",n.textContent="Inputs",s.appendChild(n),this.addInputBtn=document.createElement("button"),this.addInputBtn.className="add-strip-btn",this.addInputBtn.textContent="+ Add Input",this.addInputBtn.addEventListener("click",()=>{var m;return(m=this.onAddInput)==null?void 0:m.call(this)}),s.appendChild(this.addInputBtn),this.inputStripContainer=document.createElement("div"),this.inputStripContainer.className="strip-group",t.appendChild(s),t.appendChild(this.inputStripContainer);const a=document.createElement("div");a.className="routing-visual";const o=document.createElement("div");o.className="routing-line",a.appendChild(o);const r=document.createElement("div");r.className="routing-info";const c=document.createElement("span");c.className="routing-arrow",c.textContent="→",r.appendChild(c),this._latencyWrap=document.createElement("div"),this._latencyWrap.className="latency-wrap",this.latencyEl=document.createElement("span"),this.latencyEl.className="routing-latency",this._latencyWrap.appendChild(this.latencyEl),this._latencyTooltip=document.createElement("div"),this._latencyTooltip.className="latency-tooltip",this._latencyWrap.appendChild(this._latencyTooltip),r.appendChild(this._latencyWrap);const l=document.createElement("span");l.className="routing-arrow",l.textContent="→",r.appendChild(l),a.appendChild(r);const d=document.createElement("div");d.className="routing-line",a.appendChild(d);const h=document.createElement("div");h.className="mixer-section";const u=document.createElement("div");u.className="section-header";const p=document.createElement("span");p.className="section-title section-title--output",p.textContent="Outputs",u.appendChild(p),this.addOutputBtn=document.createElement("button"),this.addOutputBtn.className="add-strip-btn",this.addOutputBtn.textContent="+ Add Output",this.addOutputBtn.addEventListener("click",()=>{var m;return(m=this.onAddOutput)==null?void 0:m.call(this)}),u.appendChild(this.addOutputBtn),this.outputStripContainer=document.createElement("div"),this.outputStripContainer.className="strip-group",h.appendChild(u),h.appendChild(this.outputStripContainer),e.appendChild(t),e.appendChild(a),e.appendChild(h),this.container.appendChild(e),this.container.appendChild(this._buildBufferSizeRow())}_buildBufferSizeRow(){const e=document.createElement("div");e.className="buffer-size-row";const t=document.createElement("span");t.className="buffer-size-label",t.textContent="Buffer Size",e.appendChild(t);const s=document.createElement("div");return s.className="buffer-size-dropdown-wrap",this._bufferDropdown=new H(s,{placeholder:"Auto"}),this._bufferDropdown.setItems([{value:"",label:"Auto (default)"},{value:"64",label:"64 samples"},{value:"128",label:"128 samples"},{value:"256",label:"256 samples"},{value:"512",label:"512 samples"},{value:"1024",label:"1024 samples"}]),this._bufferDropdown.value="",this._bufferDropdown.onChange=n=>{var o;const a=n?parseInt(n,10):null;this._updateBufferEstimate(a),(o=this.onBufferSizeChange)==null||o.call(this,a)},e.appendChild(s),this._bufferEstimate=document.createElement("span"),this._bufferEstimate.className="buffer-size-estimate",e.appendChild(this._bufferEstimate),e}_updateBufferEstimate(e){if(!e){this._bufferEstimate.textContent="";return}const t=e/48e3*1e3;this._bufferEstimate.textContent=`~${t.toFixed(1)} ms at 48kHz`}addInputStrip(e,t){const s=this._createStrip("IN","input",e);return s.deviceSelector.onChange=n=>{var a;return(a=this.onInputDeviceChange)==null?void 0:a.call(this,e,n)},s.slider.addEventListener("input",()=>{var a;const n=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(n*100)}%`,(a=this.onInputGainChange)==null||a.call(this,e,n)}),s.muteBtn.addEventListener("click",()=>{var n;return(n=this.onInputMuteToggle)==null?void 0:n.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var n;return(n=this.onRemoveInput)==null?void 0:n.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.inputStripContainer.appendChild(s.el),this.inputStrips.set(e,s),this._updateRemoveButtons(),s}removeInputStrip(e){const t=this.inputStrips.get(e);t&&(t.el.remove(),this.inputStrips.delete(e),this._updateRemoveButtons())}addOutputStrip(e,t){const s=this._createStrip("OUT","output",e);return s.deviceSelector.onChange=n=>{var a;return(a=this.onOutputDeviceChange)==null?void 0:a.call(this,e,n)},s.slider.addEventListener("input",()=>{var a;const n=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(n*100)}%`,(a=this.onOutputGainChange)==null||a.call(this,e,n)}),s.muteBtn.addEventListener("click",()=>{var n;return(n=this.onOutputMuteToggle)==null?void 0:n.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var n;return(n=this.onRemoveOutput)==null?void 0:n.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.outputStripContainer.appendChild(s.el),this.outputStrips.set(e,s),this._updateRemoveButtons(),s}removeOutputStrip(e){const t=this.outputStrips.get(e);t&&(t.el.remove(),this.outputStrips.delete(e),this._updateRemoveButtons())}_createStrip(e,t,s){const n=document.createElement("div");n.className="mixer-strip",n.dataset.channelId=s,n.dataset.kind=t;const a=document.createElement("div");a.className="strip-label",a.textContent=e,n.appendChild(a);const o=new un(n,e,t),r=document.createElement("canvas");r.className="meter-canvas",r.width=12,r.height=40,n.appendChild(r);const c=document.createElement("input");c.type="range",c.className="gain-slider",c.min="0",c.max="2",c.step="0.01",c.value="1",n.appendChild(c);const l=document.createElement("div");l.className="gain-value",l.textContent="100%",n.appendChild(l);const d=document.createElement("button");d.className="mute-btn",d.textContent="M",n.appendChild(d);const h=document.createElement("button");return h.className="remove-btn",h.textContent="×",h.title="Remove",n.appendChild(h),{el:n,deviceSelector:o,meterCanvas:r,slider:c,gainLabel:l,muteBtn:d,removeBtn:h}}_updateRemoveButtons(){const e=this.inputStrips.size<=1;for(const s of this.inputStrips.values())s.removeBtn.style.display=e?"none":"";const t=this.outputStrips.size<=1;for(const s of this.outputStrips.values())s.removeBtn.style.display=t?"none":""}setInputMuted(e,t){const s=this.inputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}setInputDevice(e,t){const s=this.inputStrips.get(e);s&&t&&(s.deviceSelector.value=t)}setOutputMuted(e,t){const s=this.outputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}updateDevices(e){this.devices=e;for(const t of this.inputStrips.values())t.deviceSelector.update(e);for(const t of this.outputStrips.values())t.deviceSelector.update(e)}updateLatency(e,t,s){let n=`${e.toFixed(1)} ms`;const a=t!==void 0&&this.outputStrips.size>1;if(a&&(n+=` (+${t.toFixed(1)} ms bridge)`),this.latencyEl.textContent=n,s){let o=`Base latency: ${s.baseMs.toFixed(1)} ms
`;o+=`Output latency: ${s.outputMs.toFixed(1)} ms
`,a&&(o+=`Bridge latency: ${t.toFixed(1)} ms
`);const r=s.baseMs+s.outputMs+(a?t:0);o+=`Total: ${r.toFixed(1)} ms`,this._latencyTooltip.textContent=o}}}const xe=-60,Yt=0,Zt=1500,fn=20;class xs{constructor(e){this.canvas=e,this.canvasCtx=e.getContext("2d"),this.peakHoldDb=xe,this.peakHoldTime=0,this.lastPeakDb=xe}draw(e,t){const s=performance.now(),n=this.canvasCtx,a=this.canvas.width,o=this.canvas.height;if(t>=this.peakHoldDb)this.peakHoldDb=t,this.peakHoldTime=s;else if(s-this.peakHoldTime>Zt){const p=(s-this.peakHoldTime-Zt)/1e3;this.peakHoldDb=Math.max(t,this.peakHoldDb-fn*p)}n.fillStyle="#0f0f1a",n.fillRect(0,0,a,o);const c=this._dbToNorm(e)*o,l=o-c,d=n.createLinearGradient(0,o,0,0);d.addColorStop(0,"#00e676"),d.addColorStop(.6,"#00e676"),d.addColorStop(.8,"#ffea00"),d.addColorStop(.95,"#ff1744"),d.addColorStop(1,"#ff1744"),n.fillStyle=d,n.fillRect(2,l,a-4,c);const h=this._dbToNorm(this.peakHoldDb),u=o-h*o;n.fillStyle="#ffffff",n.fillRect(1,u-1,a-2,2),n.fillStyle="rgba(255,255,255,0.15)";for(const p of[-6,-12,-24,-48]){const m=this._dbToNorm(p),A=o-m*o;n.fillRect(0,A,a,1)}}_dbToNorm(e){return(Math.max(xe,Math.min(Yt,e))-xe)/(Yt-xe)}}const An=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],kt=440,Ot=69;function ot(i){return Math.round(12*Math.log2(i/kt)+Ot)}function re(i){return kt*Math.pow(2,(i-Ot)/12)}function Je(i){const e=An[i%12],t=Math.floor(i/12)-1;return{name:e,octave:t}}function ks(i){const e=12*Math.log2(i/kt)+Ot,t=Math.round(e);return(e-t)*100}function Gt(i){if(!i||i<20||i>1e4)return null;const e=ot(i),{name:t,octave:s}=Je(e),n=ks(i),a=re(e);return{name:t,octave:s,midi:e,cents:n,frequency:i,expectedFreq:a}}class gn{constructor(e){this.container=e,this._build(),this._lastNote=null}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="pitch-display";const t=document.createElement("div");t.className="pitch-left",this.noteEl=document.createElement("div"),this.noteEl.className="pitch-note inactive",this.noteEl.innerHTML="&mdash;",t.appendChild(this.noteEl),this.freqEl=document.createElement("div"),this.freqEl.className="pitch-frequency",this.freqEl.textContent="--- Hz",t.appendChild(this.freqEl),e.appendChild(t);const s=document.createElement("div");s.className="cents-gauge";const n=document.createElement("div");n.className="cents-bar-bg";const a=document.createElement("div");a.className="cents-center-line",n.appendChild(a),this.indicator=document.createElement("div"),this.indicator.className="cents-indicator",n.appendChild(this.indicator),s.appendChild(n);const o=document.createElement("div");o.className="cents-labels",o.innerHTML="<span>-50</span><span>0</span><span>+50</span>",s.appendChild(o),this.centsValueEl=document.createElement("div"),this.centsValueEl.className="cents-value",this.centsValueEl.textContent="",s.appendChild(this.centsValueEl),e.appendChild(s),this.container.appendChild(e)}update(e){if(!e){this.noteEl.classList.add("inactive");return}const t=Gt(e);if(!t){this.noteEl.classList.add("inactive");return}this.noteEl.classList.remove("inactive"),this.noteEl.innerHTML=`${t.name}<span class="octave">${t.octave}</span>`,this.freqEl.textContent=`${t.frequency.toFixed(1)} Hz`;const s=t.cents,a=50+Math.max(-50,Math.min(50,s))/50*50;this.indicator.style.left=`${a}%`;const o=Math.abs(s);let r;o<5?r="var(--green)":o<15?r="var(--yellow)":r="var(--red)",this.indicator.style.background=r;const c=s>=0?"+":"";this.centsValueEl.textContent=`${c}${s.toFixed(1)} cents`,this.centsValueEl.style.color=r}}const pe=440,N=i=>pe*Math.pow(2,i/12),ce={"violin-standard":{label:"Violin (GDAE)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:N(-14)},{name:"D",note:"D",octave:4,frequency:N(-7)},{name:"A",note:"A",octave:4,frequency:pe},{name:"E",note:"E",octave:5,frequency:N(7)}]},"violin-drop-g":{label:"Violin Drop G (GDGD)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:N(-14)},{name:"D",note:"D",octave:4,frequency:N(-7)},{name:"G",note:"G",octave:4,frequency:N(-2)},{name:"D",note:"D",octave:5,frequency:N(5)}]},"violin-cross":{label:"Violin Cross (AEAE)",family:"Violin",strings:[{name:"A",note:"A",octave:3,frequency:N(-12)},{name:"E",note:"E",octave:4,frequency:N(-5)},{name:"A",note:"A",octave:4,frequency:pe},{name:"E",note:"E",octave:5,frequency:N(7)}]},"5string-violin":{label:"5-String Violin (CGDAE)",family:"Violin",strings:[{name:"C",note:"C",octave:3,frequency:N(-21)},{name:"G",note:"G",octave:3,frequency:N(-14)},{name:"D",note:"D",octave:4,frequency:N(-7)},{name:"A",note:"A",octave:4,frequency:pe},{name:"E",note:"E",octave:5,frequency:N(7)}]},"viola-standard":{label:"Viola (CGDA)",family:"Viola",strings:[{name:"C",note:"C",octave:3,frequency:N(-21)},{name:"G",note:"G",octave:3,frequency:N(-14)},{name:"D",note:"D",octave:4,frequency:N(-7)},{name:"A",note:"A",octave:4,frequency:pe}]},"cello-standard":{label:"Cello (CGDA)",family:"Cello",strings:[{name:"C",note:"C",octave:2,frequency:N(-33)},{name:"G",note:"G",octave:2,frequency:N(-26)},{name:"D",note:"D",octave:3,frequency:N(-19)},{name:"A",note:"A",octave:3,frequency:N(-12)}]},"bass-standard":{label:"Double Bass (EADG)",family:"Double Bass",strings:[{name:"E",note:"E",octave:1,frequency:N(-41)},{name:"A",note:"A",octave:1,frequency:N(-36)},{name:"D",note:"D",octave:2,frequency:N(-31)},{name:"G",note:"G",octave:2,frequency:N(-26)}]},"bass-5string":{label:"5-String Bass (BEADG)",family:"Double Bass",strings:[{name:"B",note:"B",octave:0,frequency:N(-46)},{name:"E",note:"E",octave:1,frequency:N(-41)},{name:"A",note:"A",octave:1,frequency:N(-36)},{name:"D",note:"D",octave:2,frequency:N(-31)},{name:"G",note:"G",octave:2,frequency:N(-26)}]},"fiddle-open-g":{label:"Fiddle Open G (GDGB)",family:"Fiddle",strings:[{name:"G",note:"G",octave:3,frequency:N(-14)},{name:"D",note:"D",octave:4,frequency:N(-7)},{name:"G",note:"G",octave:4,frequency:N(-2)},{name:"B",note:"B",octave:4,frequency:N(2)}]},"fiddle-open-d":{label:"Fiddle Open D (DADF#)",family:"Fiddle",strings:[{name:"D",note:"D",octave:3,frequency:N(-19)},{name:"A",note:"A",octave:3,frequency:N(-12)},{name:"D",note:"D",octave:4,frequency:N(-7)},{name:"F#",note:"F#",octave:4,frequency:N(-3)}]},"fiddle-calico":{label:"Fiddle Calico (AEAC#)",family:"Fiddle",strings:[{name:"A",note:"A",octave:3,frequency:N(-12)},{name:"E",note:"E",octave:4,frequency:N(-5)},{name:"A",note:"A",octave:4,frequency:pe},{name:"C#",note:"C#",octave:5,frequency:N(4)}]},hardingfele:{label:"Hardingfele (ADAE)",family:"Hardanger",strings:[{name:"A",note:"A",octave:3,frequency:N(-12)},{name:"D",note:"D",octave:4,frequency:N(-7)},{name:"A",note:"A",octave:4,frequency:pe},{name:"E",note:"E",octave:5,frequency:N(7)}]},erhu:{label:"Erhu (DA)",family:"Erhu",strings:[{name:"D",note:"D",octave:4,frequency:N(-7)},{name:"A",note:"A",octave:4,frequency:pe}]}},Oe="violin-standard";class Dn{constructor(e){this.container=e,this.currentTuning=Oe,this.currentFrequency=null,this.onTuningChange=null,this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="tuning-panel";const t=document.createElement("div");t.className="tuning-header";const s=document.createElement("span");s.className="tuning-label",s.textContent="Tuning",t.appendChild(s);const n=document.createElement("div");n.className="tuning-select-wrap",this.presetDropdown=new H(n,{placeholder:"Select tuning..."});const a={};for(const[r,c]of Object.entries(ce))a[c.family]||(a[c.family]=[]),a[c.family].push({key:r,preset:c});const o=[];for(const[r,c]of Object.entries(a))o.push({label:r,items:c.map(({key:l,preset:d})=>({value:l,label:d.label}))});this.presetDropdown.setGroupedItems(o),this.presetDropdown.value=Oe,this.presetDropdown.onChange=r=>{this.currentTuning=r,this._renderStrings(),this.onTuningChange&&this.onTuningChange(this.currentTuning)},t.appendChild(n),e.appendChild(t),this.stringsContainer=document.createElement("div"),this.stringsContainer.className="tuning-strings",e.appendChild(this.stringsContainer),this.container.appendChild(e),this._renderStrings()}_renderStrings(){const e=ce[this.currentTuning];if(e){this.stringsContainer.innerHTML="",this.stringEls=[];for(const t of e.strings){const s=document.createElement("div");s.className="tuning-string";const n=document.createElement("div");n.className="tuning-string-note",n.textContent=t.name,s.appendChild(n);const a=document.createElement("div");a.className="tuning-string-octave",a.textContent=t.octave,s.appendChild(a);const o=document.createElement("div");o.className="tuning-string-freq",o.textContent=`${t.frequency.toFixed(1)} Hz`,s.appendChild(o);const r=document.createElement("div");r.className="tuning-string-indicator",s.appendChild(r),this.stringsContainer.appendChild(s),this.stringEls.push({el:s,indicator:r,frequency:t.frequency,note:t.name})}}}update(e){if(this.currentFrequency=e,!ce[this.currentTuning]||!this.stringEls)return;for(const o of this.stringEls)o.el.classList.remove("active","in-tune","close","off"),o.indicator.textContent="";if(!e)return;let s=null,n=1/0;for(const o of this.stringEls){const r=1200*Math.log2(e/o.frequency);Math.abs(r)<Math.abs(n)&&(n=r,s=o)}if(!s||Math.abs(n)>100)return;s.el.classList.add("active");const a=Math.abs(n);a<5?(s.el.classList.add("in-tune"),s.indicator.textContent="✓"):a<15?(s.el.classList.add("close"),s.indicator.textContent=n>0?"↑":"↓"):(s.el.classList.add("off"),s.indicator.textContent=n>0?"↑↑":"↓↓")}}const En=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],es=13;function Os(i){const e=12*Math.log2(i/440);return(Math.round(e)%12+12+9)%12}function Bn(i){return En[Os(i)]}class bn{constructor(e){this.container=e,this.currentTuning=Oe,this.rows=[],this._scaleData=null,this._build(),this.setTuning(Oe)}_build(){this.el=document.createElement("div"),this.el.className="fingerboard",this.container.appendChild(this.el)}setTuning(e){this.currentTuning=e;const t=ce[e];if(t){this.el.innerHTML="",this.rows=[];for(const s of t.strings){const n=document.createElement("div");n.className="fb-string-row";const a=document.createElement("span");a.className="fb-string-label",a.textContent=s.name,n.appendChild(a);const o=[];for(let r=0;r<es;r++){const c=document.createElement("span");c.className="fb-position",r===0&&c.classList.add("open");const l=s.frequency*Math.pow(2,r/12),d=Bn(l),h=Os(l);c.title=r===0?`${s.name} (open)`:d,c.setAttribute("data-note",r===0?s.name:d),c.dataset.pitchClass=h,n.appendChild(c),o.push(c)}this.el.appendChild(n),this.rows.push({el:n,positions:o,frequency:s.frequency})}this._applyScaleHighlights()}}setScale(e){this._scaleData=e,this._applyScaleHighlights()}_applyScaleHighlights(){for(const e of this.rows)for(const t of e.positions){if(t.classList.remove("scale-tone","scale-root"),!this._scaleData)continue;const s=parseInt(t.dataset.pitchClass,10);this._scaleData.pitchClasses.has(s)&&(t.classList.add("scale-tone"),s===this._scaleData.root&&t.classList.add("scale-root"))}}update(e){for(const a of this.rows){a.el.classList.remove("bowed");for(const o of a.positions)o.classList.remove("active")}if(!e)return;let t=null,s=-1,n=1/0;for(const a of this.rows){const o=12*Math.log2(e/a.frequency);if(o<-.5||o>12.5)continue;const r=Math.round(o);if(r<0||r>=es)continue;const c=Math.abs(o-r);c<n&&(n=c,t=a,s=r)}t&&s>=0&&(t.el.classList.add("bowed"),t.positions[s].classList.add("active"))}setTrainerTarget(e,t){for(const s of this.rows)for(const n of s.positions)n.classList.remove("trainer-target");if(e>=0&&e<this.rows.length){const s=this.rows[e].positions[t];s&&s.classList.add("trainer-target")}}markTrainerHit(e,t){if(e<0||e>=this.rows.length)return;const s=this.rows[e].positions[t];s&&(s.classList.remove("trainer-target"),s.classList.add("trainer-hit"),setTimeout(()=>{s.classList.remove("trainer-hit"),s.classList.add("trainer-done")},300))}clearTrainerState(){for(const e of this.rows)for(const t of e.positions)t.classList.remove("trainer-target","trainer-hit","trainer-done")}}const Gn=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Fn=["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"],Ft={major:{label:"Major (Ionian)",intervals:[0,2,4,5,7,9,11],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"natural-minor":{label:"Natural Minor (Aeolian)",intervals:[0,2,3,5,7,8,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"major-pentatonic":{label:"Major Pentatonic",intervals:[0,2,4,7,9],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"minor-pentatonic":{label:"Minor Pentatonic",intervals:[0,3,5,7,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"harmonic-minor":{label:"Harmonic Minor",intervals:[0,2,3,5,7,8,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"melodic-minor":{label:"Melodic Minor",intervals:[0,2,3,5,7,9,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass"]},dorian:{label:"Dorian",intervals:[0,2,3,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},mixolydian:{label:"Mixolydian",intervals:[0,2,4,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Fiddle"]},blues:{label:"Blues",intervals:[0,3,5,6,7,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},phrygian:{label:"Phrygian",intervals:[0,1,3,5,7,8,10],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},lydian:{label:"Lydian",intervals:[0,2,4,6,7,9,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass"]},locrian:{label:"Locrian",intervals:[0,1,3,5,6,8,10],difficulty:4,instruments:["Violin","Viola","Cello","Double Bass"]},"whole-tone":{label:"Whole Tone",intervals:[0,2,4,6,8,10],difficulty:3,instruments:["Violin","Viola","Cello"]},"diminished-hw":{label:"Diminished (H-W)",intervals:[0,1,3,4,6,7,9,10],difficulty:4,instruments:["Violin","Viola","Cello"]},"diminished-wh":{label:"Diminished (W-H)",intervals:[0,2,3,5,6,8,9,11],difficulty:4,instruments:["Violin","Viola","Cello"]},chromatic:{label:"Chromatic",intervals:[0,1,2,3,4,5,6,7,8,9,10,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]}},Cn=Gn.map((i,e)=>({value:String(e),label:i}));function Is(i,e){const t=Ft[e];return t?{pitchClasses:new Set(t.intervals.map(n=>(i+n)%12)),root:i}:null}const yn=["","Beginner","Easy","Intermediate","Advanced","Expert"];function vn(i){return yn[i]||""}const _n=["","●","●●","●●●","●●●●","●●●●●"];class wn{constructor(e){this.container=e,this.onScaleChange=null,this._rootPitchClass=0,this._scaleKey="",this._instrumentFilter="",this._build()}get scaleKey(){return this._scaleKey}get rootPitchClass(){return this._rootPitchClass}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="scale-panel";const t=document.createElement("div");t.className="scale-header";const s=document.createElement("span");s.className="scale-label",s.textContent="Scale",t.appendChild(s);const n=document.createElement("div");n.className="scale-root-wrap",this._rootDropdown=new H(n,{placeholder:"Root"}),this._rootDropdown.setItems(Cn),this._rootDropdown.value="0",this._rootDropdown.onChange=c=>{this._rootPitchClass=parseInt(c,10),this._emitChange()},t.appendChild(n);const a=document.createElement("div");a.className="scale-inst-wrap",this._instDropdown=new H(a,{placeholder:"All instruments"}),this._instDropdown.setItems([{value:"",label:"All instruments"},...Fn.map(c=>({value:c,label:c}))]),this._instDropdown.value="",this._instDropdown.onChange=c=>{this._instrumentFilter=c,this._rebuildScaleDropdown()},t.appendChild(a),e.appendChild(t);const o=document.createElement("div");o.className="scale-row";const r=document.createElement("div");r.className="scale-type-wrap",this._scaleDropdown=new H(r,{placeholder:"Off"}),o.appendChild(r),this._diffBadge=document.createElement("span"),this._diffBadge.className="scale-difficulty",o.appendChild(this._diffBadge),this._scaleDropdown.onChange=c=>{this._scaleKey=c,this._updateDiffBadge(),this._emitChange()},e.appendChild(o),this.container.appendChild(e),this._rebuildScaleDropdown()}_rebuildScaleDropdown(){const e=this._scaleKey,t=[{value:"",label:"Off"}];for(const[s,n]of Object.entries(Ft)){if(this._instrumentFilter&&!n.instruments.includes(this._instrumentFilter))continue;const a=_n[n.difficulty]||"";t.push({value:s,label:`${n.label}  ${a}`})}this._scaleDropdown.setItems(t),t.some(s=>s.value===e)?(this._scaleDropdown.value=e,this._scaleKey=e):(this._scaleDropdown.value="",this._scaleKey=""),this._updateDiffBadge(),this._emitChange()}_updateDiffBadge(){const e=Ft[this._scaleKey];if(!e){this._diffBadge.textContent="",this._diffBadge.className="scale-difficulty";return}const t=vn(e.difficulty);this._diffBadge.textContent=t,this._diffBadge.className="scale-difficulty",this._diffBadge.classList.add(`diff-${e.difficulty}`)}_emitChange(){var t,s;if(!this._scaleKey){(t=this.onScaleChange)==null||t.call(this,null);return}const e=Is(this._rootPitchClass,this._scaleKey);(s=this.onScaleChange)==null||s.call(this,e)}}class Sn{constructor(e){this.container=e,this.onStart=null,this.onTargetChange=null,this.onHit=null,this.onComplete=null,this.onStop=null,this._octaves=1,this._direction="asc",this._tolerance=20,this._state="idle",this._sequence=[],this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=0,this._build()}get active(){return this._state==="playing"}get octaves(){return this._octaves}get direction(){return this._direction}get tolerance(){return this._tolerance}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="trainer-panel";const t=document.createElement("div");t.className="trainer-header";const s=document.createElement("span");s.className="trainer-label",s.textContent="Scale Trainer",t.appendChild(s),e.appendChild(t);const n=document.createElement("div");n.className="trainer-config";const a=document.createElement("div");a.className="trainer-config-item";const o=document.createElement("span");o.className="trainer-config-label",o.textContent="Octaves",a.appendChild(o);const r=document.createElement("div");r.className="trainer-config-wrap trainer-config-wrap--small",this._octavesDropdown=new H(r,{placeholder:"1"}),this._octavesDropdown.setItems([{value:"1",label:"1"},{value:"2",label:"2"},{value:"3",label:"3"}]),this._octavesDropdown.value="1",this._octavesDropdown.onChange=D=>{this._octaves=parseInt(D,10)},a.appendChild(r),n.appendChild(a);const c=document.createElement("div");c.className="trainer-config-item";const l=document.createElement("span");l.className="trainer-config-label",l.textContent="Direction",c.appendChild(l);const d=document.createElement("div");d.className="trainer-config-wrap",this._directionDropdown=new H(d,{placeholder:"Ascending"}),this._directionDropdown.setItems([{value:"asc",label:"Ascending"},{value:"desc",label:"Descending"},{value:"both",label:"Both"}]),this._directionDropdown.value="asc",this._directionDropdown.onChange=D=>{this._direction=D},c.appendChild(d),n.appendChild(c);const h=document.createElement("div");h.className="trainer-config-item";const u=document.createElement("span");u.className="trainer-config-label",u.textContent="Tolerance",h.appendChild(u);const p=document.createElement("div");p.className="trainer-config-wrap",this._toleranceDropdown=new H(p,{placeholder:"20 cents"}),this._toleranceDropdown.setItems([{value:"10",label:"10 cents"},{value:"20",label:"20 cents"},{value:"30",label:"30 cents"},{value:"50",label:"50 cents"}]),this._toleranceDropdown.value="20",this._toleranceDropdown.onChange=D=>{this._tolerance=parseInt(D,10)},h.appendChild(p),n.appendChild(h),e.appendChild(n);const m=document.createElement("div");m.className="trainer-btn-row",this._startBtn=document.createElement("button"),this._startBtn.className="trainer-start-btn",this._startBtn.textContent="Start Practice",this._startBtn.addEventListener("click",()=>this._handleStart()),m.appendChild(this._startBtn),this._stopBtn=document.createElement("button"),this._stopBtn.className="trainer-stop-btn trainer-hidden",this._stopBtn.textContent="Stop",this._stopBtn.addEventListener("click",()=>this._handleStop()),m.appendChild(this._stopBtn),e.appendChild(m),this._progressRow=document.createElement("div"),this._progressRow.className="trainer-progress trainer-hidden";const A=document.createElement("div");A.className="trainer-progress-bar",this._progressFill=document.createElement("div"),this._progressFill.className="trainer-progress-fill",A.appendChild(this._progressFill),this._progressRow.appendChild(A),this._progressText=document.createElement("span"),this._progressText.className="trainer-progress-text",this._progressRow.appendChild(this._progressText),e.appendChild(this._progressRow),this._targetDisplay=document.createElement("div"),this._targetDisplay.className="trainer-target-display trainer-hidden",this._targetNote=document.createElement("div"),this._targetNote.className="trainer-target-note",this._targetDisplay.appendChild(this._targetNote),this._targetInstruction=document.createElement("div"),this._targetInstruction.className="trainer-target-instruction",this._targetInstruction.textContent="Play this note",this._targetDisplay.appendChild(this._targetInstruction),e.appendChild(this._targetDisplay),this._statsRow=document.createElement("div"),this._statsRow.className="trainer-stats trainer-hidden",this._hitsStat=this._createStat("0","Hits","hits"),this._missesStat=this._createStat("0","Misses","misses"),this._accuracyStat=this._createStat("-","Accuracy",""),this._centsStat=this._createStat("-","Avg Cents",""),this._statsRow.appendChild(this._hitsStat.el),this._statsRow.appendChild(this._missesStat.el),this._statsRow.appendChild(this._accuracyStat.el),this._statsRow.appendChild(this._centsStat.el),e.appendChild(this._statsRow),this._summaryEl=document.createElement("div"),this._summaryEl.className="trainer-summary trainer-hidden",e.appendChild(this._summaryEl),this.container.appendChild(e)}_createStat(e,t,s){const n=document.createElement("div");n.className="trainer-stat";const a=document.createElement("div");a.className="trainer-stat-value"+(s?` ${s}`:""),a.textContent=e,n.appendChild(a);const o=document.createElement("div");return o.className="trainer-stat-label",o.textContent=t,n.appendChild(o),{el:n,valEl:a}}_handleStart(){var e;this._state==="complete"&&this._summaryEl.classList.add("trainer-hidden"),(e=this.onStart)==null||e.call(this)}_handleStop(){var e;this._state="idle",this._updateUI(),(e=this.onStop)==null||e.call(this)}beginSession(e){!e||e.length===0||(this._sequence=e,this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=performance.now(),this._state="playing",this._updateUI(),this._emitTarget())}update(e){var a;if(this._state!=="playing")return;const t=this._sequence[this._currentIndex];if(!t)return;if(!e||e<20){this._consecutiveHits=0;return}const s=ot(e),n=ks(e);s===t.midi&&Math.abs(n)<=this._tolerance?(this._consecutiveHits++,this._consecutiveHits>=3&&(this._hits++,this._centsSum+=Math.abs(n),this._centsCount++,(a=this.onHit)==null||a.call(this,t),this._advance())):(this._consecutiveHits=0,s!==t.midi&&e>20&&(s===this._lastWrongMidi?(this._wrongNoteFrames++,this._wrongNoteFrames>=5&&(this._misses++,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._updateStats())):(this._lastWrongMidi=s,this._wrongNoteFrames=1)))}_advance(){var e,t;this._currentIndex++,this._consecutiveHits=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._currentIndex>=this._sequence.length?(this._state="complete",this._updateUI(),this._showSummary(),(e=this.onComplete)==null||e.call(this,{hits:this._hits,misses:this._misses,accuracy:this._getAccuracy(),avgCents:this._getAvgCents(),elapsed:performance.now()-this._startTime}),(t=this.onStop)==null||t.call(this)):(this._updateStats(),this._updateProgress(),this._emitTarget())}_emitTarget(){var t;if(this._currentIndex>=this._sequence.length)return;const e=this._sequence[this._currentIndex];if(e){this._targetNote.textContent="",this._targetNote.appendChild(document.createTextNode(e.noteName));const s=document.createElement("span");s.className="octave",s.textContent=e.octave,this._targetNote.appendChild(s),(t=this.onTargetChange)==null||t.call(this,e)}}_getAccuracy(){const e=this._hits+this._misses;return e===0?0:Math.round(this._hits/e*100)}_getAvgCents(){return this._centsCount===0?0:(this._centsSum/this._centsCount).toFixed(1)}_updateStats(){this._hitsStat.valEl.textContent=this._hits,this._missesStat.valEl.textContent=this._misses;const e=this._hits+this._misses;this._accuracyStat.valEl.textContent=e>0?`${this._getAccuracy()}%`:"-",this._centsStat.valEl.textContent=this._centsCount>0?`${this._getAvgCents()}c`:"-"}_updateProgress(){const e=this._sequence.length,t=this._currentIndex,s=e>0?t/e*100:0;this._progressFill.style.width=`${s}%`,this._progressText.textContent=`${t} / ${e}`}_updateUI(){const e=this._state==="idle",t=this._state==="playing",s=this._state==="complete";this._startBtn.textContent=s?"Restart":"Start Practice",this._startBtn.classList.toggle("trainer-hidden",t),this._stopBtn.classList.toggle("trainer-hidden",!t),this._progressRow.classList.toggle("trainer-hidden",e),t&&this._updateProgress(),s&&(this._progressFill.style.width="100%",this._progressText.textContent=`${this._sequence.length} / ${this._sequence.length}`),this._targetDisplay.classList.toggle("trainer-hidden",!t),this._statsRow.classList.toggle("trainer-hidden",e),(t||s)&&this._updateStats(),s||this._summaryEl.classList.add("trainer-hidden")}_showSummary(){const e=performance.now()-this._startTime,t=Math.round(e/1e3),s=Math.floor(t/60),n=t%60,a=s>0?`${s}m ${n}s`:`${n}s`;this._summaryEl.replaceChildren(),this._summaryEl.classList.remove("trainer-hidden");const o=document.createElement("div");o.className="trainer-summary-title",o.textContent="Practice Complete!",this._summaryEl.appendChild(o);const r=document.createElement("div");r.className="trainer-summary-stats";const c=[{value:`${this._getAccuracy()}%`,label:"Accuracy"},{value:`${this._getAvgCents()}c`,label:"Avg Deviation"},{value:`${this._hits}`,label:"Hits"},{value:`${this._misses}`,label:"Misses"},{value:a,label:"Time"}];for(const l of c){const d=document.createElement("div");d.className="trainer-summary-stat";const h=document.createElement("div");h.className="trainer-summary-stat-value",h.textContent=l.value,d.appendChild(h);const u=document.createElement("div");u.className="trainer-summary-stat-label",u.textContent=l.label,d.appendChild(u),r.appendChild(d)}this._summaryEl.appendChild(r)}}function Mn(i,e,t,s={}){const{octaves:n=1,direction:a="asc"}=s,o=ce[i];if(!o)return[];const r=Is(e,t);if(!r)return[];const{pitchClasses:c}=r,l=[];for(let D=0;D<o.strings.length;D++){const C=o.strings[D];for(let y=0;y<=12;y++){const x=C.frequency*Math.pow(2,y/12),v=ot(x),g=v%12;if(c.has(g)){const{name:G,octave:w}=Je(v);l.push({midi:v,freq:re(v),noteName:G,octave:w,pitchClass:g,stringIndex:D,positionIndex:y})}}}if(l.length===0)return[];l.sort((D,C)=>D.midi-C.midi);const d=[];let h=-1;for(const D of l)D.midi!==h&&(d.push(D),h=D.midi);const u=d.filter(D=>D.pitchClass===e);if(u.length===0)return d;const p=u[0].midi,m=p+n*12,A=d.filter(D=>D.midi>=p&&D.midi<=m);if(A.length===0)return[];if(a==="desc")return A.slice().reverse();if(a==="both"){const D=A.slice(),C=A.slice().reverse().slice(1);return D.concat(C)}return A.slice()}const ts=[{value:"2/4",label:"2/4",beats:2},{value:"3/4",label:"3/4",beats:3},{value:"4/4",label:"4/4",beats:4},{value:"5/4",label:"5/4",beats:5},{value:"6/8",label:"6/8",beats:6},{value:"7/8",label:"7/8",beats:7},{value:"9/8",label:"9/8",beats:9},{value:"12/8",label:"12/8",beats:12}];class Tn{constructor(e){this.container=e,this.onStart=null,this.onStop=null,this.onBpmChange=null,this.onTimeSigChange=null,this.onVolumeChange=null,this._bpm=120,this._beats=4,this._playing=!1,this._beatDots=[],this._build()}get bpm(){return this._bpm}get beats(){return this._beats}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="metronome-panel";const t=document.createElement("div");t.className="metronome-header";const s=document.createElement("span");s.className="metronome-label",s.textContent="Metronome",t.appendChild(s),this._playBtn=document.createElement("button"),this._playBtn.className="metronome-play-btn",this._playBtn.textContent="▶",this._playBtn.title="Start / Stop",this._playBtn.addEventListener("click",()=>{var u,p;this._playing?(this._playing=!1,this._playBtn.textContent="▶",this._playBtn.classList.remove("active"),this._clearBeatDots(),(u=this.onStop)==null||u.call(this)):(this._playing=!0,this._playBtn.textContent="■",this._playBtn.classList.add("active"),(p=this.onStart)==null||p.call(this))}),t.appendChild(this._playBtn),e.appendChild(t);const n=document.createElement("div");n.className="metronome-controls";const a=document.createElement("div");a.className="metronome-bpm-group";const o=document.createElement("button");o.className="metronome-bpm-btn",o.textContent="−",o.addEventListener("click",()=>this._setBpm(this._bpm-1)),a.appendChild(o),this._bpmSlider=document.createElement("input"),this._bpmSlider.type="range",this._bpmSlider.className="metronome-bpm-slider",this._bpmSlider.min="40",this._bpmSlider.max="220",this._bpmSlider.value=String(this._bpm),this._bpmSlider.addEventListener("input",()=>{this._setBpm(parseInt(this._bpmSlider.value,10))}),a.appendChild(this._bpmSlider),this._bpmDisplay=document.createElement("input"),this._bpmDisplay.type="text",this._bpmDisplay.className="metronome-bpm-display",this._bpmDisplay.value=String(this._bpm),this._bpmDisplay.addEventListener("change",()=>{const u=parseInt(this._bpmDisplay.value,10);isNaN(u)?this._bpmDisplay.value=String(this._bpm):this._setBpm(u)}),this._bpmDisplay.addEventListener("keydown",u=>{u.key==="Enter"&&this._bpmDisplay.blur()}),a.appendChild(this._bpmDisplay);const r=document.createElement("span");r.className="metronome-bpm-unit",r.textContent="BPM",a.appendChild(r);const c=document.createElement("button");c.className="metronome-bpm-btn",c.textContent="+",c.addEventListener("click",()=>this._setBpm(this._bpm+1)),a.appendChild(c),n.appendChild(a);const l=document.createElement("div");l.className="metronome-timesig-wrap",this._timeSigDropdown=new H(l,{placeholder:"4/4"}),this._timeSigDropdown.setItems(ts.map(u=>({value:u.value,label:u.label}))),this._timeSigDropdown.value="4/4",this._timeSigDropdown.onChange=u=>{var m;const p=ts.find(A=>A.value===u);p&&(this._beats=p.beats,this._buildBeatDots(),(m=this.onTimeSigChange)==null||m.call(this,p.beats))},n.appendChild(l);const d=document.createElement("div");d.className="metronome-vol-group";const h=document.createElement("span");h.className="metronome-vol-icon",h.textContent="🔊",d.appendChild(h),this._volSlider=document.createElement("input"),this._volSlider.type="range",this._volSlider.className="metronome-vol-slider",this._volSlider.min="0",this._volSlider.max="1",this._volSlider.step="0.01",this._volSlider.value="0.5",this._volSlider.addEventListener("input",()=>{var u;(u=this.onVolumeChange)==null||u.call(this,parseFloat(this._volSlider.value))}),d.appendChild(this._volSlider),n.appendChild(d),e.appendChild(n),this._beatContainer=document.createElement("div"),this._beatContainer.className="metronome-beats",e.appendChild(this._beatContainer),this.container.appendChild(e),this._buildBeatDots()}_setBpm(e){var t;this._bpm=Math.max(40,Math.min(220,e)),this._bpmSlider.value=String(this._bpm),this._bpmDisplay.value=String(this._bpm),(t=this.onBpmChange)==null||t.call(this,this._bpm)}_buildBeatDots(){this._beatContainer.replaceChildren(),this._beatDots=[];for(let e=0;e<this._beats;e++){const t=document.createElement("span");t.className="metronome-beat-dot",e===0&&t.classList.add("accent"),this._beatContainer.appendChild(t),this._beatDots.push(t)}}_clearBeatDots(){for(const e of this._beatDots)e.classList.remove("lit")}flashBeat(e){this._clearBeatDots(),e>=0&&e<this._beatDots.length&&this._beatDots[e].classList.add("lit")}}const Ln=[{id:"twinkle",genre:"Beginner",abc:`X:1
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
"D"A2A E2G|F A F D3|"G"B3 "A"E2G|"D"F3 D3|]`}],xn=[{id:"greensleeves",genre:"Folk",abc:`X:1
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
"D"D3 E F2 A2|"G"B2 d2 "D"A4|F2 D2 "A"E2 E2|"D"D6|]`}],kn=[{id:"soldiers-joy",genre:"Old-Time",abc:`X:1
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
"D"d4 d4|"A"c4 c4|"G"B2 B2 "A"A2 G2|"D"F2 E2 D2|]`}],On=[{id:"ode-to-joy",genre:"Classical",abc:`X:1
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
"Gm"E3 E G2 F2|E4 D4|"A"^C2 D2 E2 F2|"D"D8|]`}],In=[{id:"jingle-bells",genre:"Holiday",abc:`X:1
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
"D"F6 F3 A3|A2 G2 B2 G6|F3 A3 "A"E3 F2 E|"D"D12|]`}],Nn=[{id:"riff-power-e",genre:"Rock & Metal",abc:`X:1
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
"C7"z2 C2 E2 G2|B4 G4|"C7"z2 G2 F2 G2|"F"A8|]`}],zn=[{id:"tech-open-strings",genre:"Technique",abc:`X:1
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
AAAA BBBB cccc dddd|eeee dddd cccc BBBB|AcBd ceBd cAeA a4|]`}],Pn=[...Ln,...xn,...kn,...On,...In,...Nn,...zn].map(i=>({...i,source:"builtin"})),Kn=["Beginner","Folk","World","Celtic","Old-Time","Bluegrass","Classical","Rock & Metal","Blues & Jazz","Hymns","Holiday","Technique"],Ns={C:0,D:2,E:4,F:5,G:7,A:9,B:11},ss=["F","C","G","D","A","E","B"],ns=["B","E","A","D","G","C","F"],$n={C:0,G:1,D:2,A:3,E:4,B:5,"F#":6,"C#":7,F:-1,Bb:-2,Eb:-3,Ab:-4,Db:-5,Gb:-6,Cb:-7,"G#":8,"D#":9,"A#":10,"E#":11,"B#":12,Fb:-8},is={maj:0,ion:0,mix:-1,dor:-2,min:-3,aeo:-3,m:-3,phr:-4,loc:-5,lyd:1};function Ct(i){const e=(i||"").trim(),t={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(/^(HP|Hp)\b/.test(e))return t.tonic="A",t.mode="mix",t.tonicPc=9,t.accidentals={F:1,C:1},t.label="A Mix",t;if(/^none\b/i.test(e)||e==="")return t;const s=e.match(/^([A-Ga-g])([#b]?)\s*([A-Za-z]*)\s*(.*)$/);if(!s)return t;const n=s[1].toUpperCase()+s[2],a=s[3].toLowerCase();let o="maj";if(a==="m")o="min";else if(a.length>=3){const A=a.slice(0,3);A in is&&(o=A==="aeo"?"min":A==="ion"?"maj":A)}const c=($n[n]??0)+is[o],l={};if(c>0){for(let A=0;A<Math.min(c,7);A++)l[ss[A]]=1;for(let A=7;A<c;A++)l[ss[A-7]]=2}else if(c<0){for(let A=0;A<Math.min(-c,7);A++)l[ns[A]]=-1;for(let A=7;A<-c;A++)l[ns[A-7]]=-2}const d=s[4]||"",h=/(\^\^|\^|__|_|=)([A-Ga-g])/g;let u;for(;u=h.exec(d);){const A={"^^":2,"^":1,__:-2,_:-1,"=":0}[u[1]];l[u[2].toUpperCase()]=A}const p=(Ns[n[0]]+(n[1]==="#"?1:n[1]==="b"?-1:0)+12)%12,m={maj:"",min:"m",mix:" Mix",dor:" Dor",phr:" Phr",lyd:" Lyd",loc:" Loc"}[o];return t.tonic=n,t.mode=o,t.accidentals=l,t.tonicPc=p,t.label=n+m,t}function zs(i){const e=(i||"").trim();if(e==="C")return{num:4,den:4,text:"4/4"};if(e==="C|")return{num:2,den:2,text:"2/2"};const t=e.match(/^(\d+)(?:\+\d+)*\s*\/\s*(\d+)/);if(t){const n=e.split("/")[0].split("+").map(Number).reduce((a,o)=>a+o,0);return{num:n,den:Number(t[2]),text:`${n}/${t[2]}`}}return null}function It(i){const e=(i||"").trim().match(/^(\d+)\s*\/\s*(\d+)/);if(e)return Number(e[1])/Number(e[2]);const t=parseFloat(i);return isFinite(t)?t:null}function Rn(i){const e=(i||"").replace(/"[^"]*"/g,"").trim(),t=e.match(/((?:\d+\/\d+\s*)+)=\s*(\d+)/);if(t){const n=t[1].trim().split(/\s+/).reduce((a,o)=>a+(It(o)||0),0);return Number(t[2])*n*4}const s=e.match(/^(\d+)/);return s?Number(s[1]):null}const Xn={reel:150,jig:165,"slip jig":165,hornpipe:130,polka:140,waltz:120,march:110,strathspey:100,slide:180,mazurka:120,barndance:130,"three-two":120,air:80,hymn:90};function jn(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t=[];let s=null;for(const n of e)/^X:/.test(n)?(s&&t.push(s.join(`
`)),s=[n]):s?s.push(n):/^[TKM]:/.test(n)&&(s=["X:1",n]);return s&&t.push(s.join(`
`)),t}function yt(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t={title:"",titles:[],composer:"",origin:"",rhythm:""};let s={num:4,den:4,text:"4/4"},n=!1,a=null,o=null,r=Ct("C"),c=!1;const l=[];for(const p of e){const m=p.replace(/(^|[^\\])%.*$/,"$1");if(c)l.push(m);else{const A=m.match(/^([A-Za-z]):\s?(.*)$/);if(!A){if(m.trim()==="")continue;c=!0,l.push(m);continue}const[,D,C]=A;switch(D){case"T":t.titles.push(C.trim());break;case"C":t.composer=t.composer||C.trim();break;case"O":t.origin=t.origin||C.trim();break;case"R":t.rhythm=C.trim().toLowerCase();break;case"M":{const y=zs(C);y&&(s=y,n=!0);break}case"L":a=It(C);break;case"Q":o=Rn(C);break;case"K":r=Ct(C),c=!0;break}}}if(t.title=t.titles[0]||"Untitled",!a){const p=s.num/s.den;a=n&&p<.75?1/16:1/8}o||(o=Xn[t.rhythm]||120);const d={meter:s,unitLen:a,tempo:o,key:r},{bars:h}=Qn(l,d),u=Hn(h);return Vn(t,d,u)}function Qn(i,e){let{unitLen:t,key:s}=e,n=e.meter;const a=[];let o=D(),r={},c=null,l=null,d="",h=null,u=!1,p=0,m=1,A=1;function D(){return{events:[],startRepeat:!1,endRepeat:!1,ending:null,part:"",doubleBar:!1,meter:null}}function C(g={}){(o.events.length>0||g.force)&&(o.ending=c,o.part=d,o.meter=n,a.push(o)),o=D(),r={}}function y(){for(let g=o.events.length-1;g>=0;g--)if(o.events[g].type!=="marker")return o.events[g];for(let g=a.length-1;g>=0;g--){const G=a[g].events;for(let w=G.length-1;w>=0;w--)if(G[w].type!=="marker")return G[w]}return null}function x(g,G){switch(g){case"K":s=Ct(G);break;case"L":{const w=It(G);w&&(t=w);break}case"M":{const w=zs(G);w&&(n=w);break}case"P":d=G.trim();break}}for(const g of i){let G=g;const w=G.match(/^([A-Za-z]):\s?(.*)$/);if(w){const[,M,_]=w;if(M==="V"){const O=_.trim().split(/\s+/)[0];h===null&&(h=O),u=O!==h}else M==="w"||M==="W"||u||x(M,_);continue}if(u)continue;G=G.replace(/\\\s*$/,"");let B=0;const L=G.length;for(;B<L;){const M=G[B];if(M===" "||M==="	"||M==="y"||M==="`"){B++;continue}if(M==="["&&/[A-Za-z]/.test(G[B+1]||"")&&G[B+2]===":"){const E=G.indexOf("]",B);if(E>B){const T=G[B+1],k=G.slice(B+3,E);if(T==="V"){const $=k.trim().split(/\s+/)[0];h===null&&(h=$),u=$!==h}else x(T,k);if(B=E+1,u)break;continue}}if(M==='"'){const E=G.indexOf('"',B+1),T=E>B?G.slice(B+1,E):"";/^[A-G]/.test(T)&&(l=T.split(/[\s(/]/)[0]),B=E>B?E+1:L;continue}if(M==="!"||M==="+"){const E=G.indexOf(M,B+1);B=E>B?E+1:B+1;continue}if(M==="{"){const E=G.indexOf("}",B);B=E>B?E+1:L;continue}if(".~HLMOPSTuvJR".includes(M)){B++;continue}if(M===")"){B++;continue}if(M==="("){const E=G.slice(B).match(/^\((\d)(?::(\d)?)?(?::(\d)?)?/);if(E){const T=Number(E[1]);let k=E[2]?Number(E[2]):null;const $=E[3]?Number(E[3]):T;if(!k){const Q=n.num%3===0&&n.num>3;k={2:3,3:2,4:3,6:2,8:3}[T]??(Q?3:2)}m=k/T,p=$,B+=E[0].length;continue}B++;continue}if(M==="|"||M===":"||M==="["&&(G[B+1]==="|"||/\d/.test(G[B+1]||""))){const E=G.slice(B).match(/^(:*)(\|\]|\[\||\|\||\||\[(?=\d))?(:*)(\[?\d+(?:[-,]\d+)*)?/);if(E&&E[0].length>0){const T=E[1],k=E[2]||"";let $=E[3],Q=E[4]||"";const W=T.length>0;!k&&T.length>=2&&($=":");const ee=$.length>0,le=k==="||"||k==="|]"||k==="[|";if(k||W||ee){if(o.events.length===0){const U=a[a.length-1];U&&(W&&(U.endRepeat=!0),le&&(U.doubleBar=!0))}else W&&(o.endRepeat=!0),le&&(o.doubleBar=!0),C();(W||le)&&(c=null)}if(ee&&(o.startRepeat=!0,c=null),Q){Q=Q.replace("[","");const U=[];for(const Xe of Q.split(",")){const[Te,Le]=Xe.split("-").map(Number);if(Le)for(let Ge=Te;Ge<=Le;Ge++)U.push(Ge);else U.push(Te)}c=U}B+=E[0].length;continue}B++;continue}if(M===">"||M==="<"){let E=0;const T=M;for(;G[B]===T;)E++,B++;const k=1-Math.pow(.5,E),$=y();$&&(T===">"?($.dur*=1+k,A=1-k):($.dur*=1-k,A=1+k));continue}if(M==="-"){const E=y();E&&E.type==="note"&&(E.tie=!0),B++;continue}if(M==="["){const E=G.indexOf("]",B);if(E>B){const T=G.slice(B+1,E);let k=null,$=null;const Q=/(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/g;let W;for(;W=Q.exec(T);){const U=as(W[1],W[2],W[3],s,r);$===null&&($=je(W[4])),(k===null||U>k)&&(k=U)}B=E+1;const ee=G.slice(B).match(/^(\d*\/*\d*)/);let le=$??1;ee&&ee[1]&&(le=je(ee[1]),B+=ee[1].length),k!==null&&v({type:"note",midi:k},le);continue}B++;continue}const _=G.slice(B).match(/^(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/);if(_){const E=as(_[1],_[2],_[3],s,r);v({type:"note",midi:E},je(_[4])),B+=_[0].length;continue}const O=G.slice(B).match(/^([zx])(\d*\/*\d*)/);if(O){v({type:"rest"},je(O[2])),B+=O[0].length;continue}const I=G.slice(B).match(/^Z(\d*)/);if(I){const E=I[1]?Number(I[1]):1,T=n.num*(4/n.den);for(let k=0;k<E;k++)o.events.push({type:"rest",dur:T}),k<E-1&&C();B+=I[0].length;continue}B++}}C();function v(g,G){let w=G*t*4;p>0&&(w*=m,p--),A!==1&&(w*=A,A=1),g.dur=w,l&&(g.chord=l,l=null),o.events.push(g)}return{bars:a}}function je(i){if(!i)return 1;const e=i.match(/^(\d*)(\/*)(\d*)$/);if(!e)return 1;const t=e[1]?Number(e[1]):1;let s=1;return e[2].length>0&&(s=e[3]?Number(e[3]):Math.pow(2,e[2].length),e[3]&&e[2].length>1&&(s=Number(e[3])*Math.pow(2,e[2].length-1))),t/s}function as(i,e,t,s,n){const a=e.toUpperCase();let o=e===a?4:5;for(const l of t||"")l==="'"?o++:l===","&&o--;const r=a+o;let c;return i?(c={"^^":2,"^":1,__:-2,_:-1,"=":0}[i],n[r]=c):r in n?c=n[r]:c=s.accidentals[a]||0,(o+1)*12+Ns[a]+c}function Hn(i){const e=[];let t=0,s=1,n=-1,a=0,o=0,r=0;for(;o<i.length&&a++<1e4;){const d=i[o];if(d.startRepeat&&n!==o&&(t=o,s=1),n=-1,d.ending&&!d.ending.includes(s)){o++;continue}if(e.push({...d,pass:s,blockStart:t}),d.endRepeat){if(s<2){s++,o=t,n=t;continue}s=1,t=o+1}else d.doubleBar&&(t=o+1,s=1);o++}const c="ABCDEFGHIJKLMNOPQRSTUVWXYZ",l=new Map;for(const d of e){const h=d.part||d.blockStart;l.has(h)||l.set(h,d.part||c[r++%26]);const u=l.get(h),p=`${h}|${d.pass}`;d.section=d.pass>1?`${u} (repeat)`:u,d.sectionKey=p}return e}function Vn(i,e,t){const s=[],n=[],a=[];let o=0;for(const c of t){const l=o;for(const h of c.events){if(h.chord&&n.push({start:o,symbol:h.chord}),h.type==="note"){const u=s[s.length-1];u&&u.tie&&u.midi===h.midi&&Math.abs(u.start+u.dur-o)<1e-6?(u.dur+=h.dur,u.tie=!!h.tie):s.push({midi:h.midi,start:o,dur:h.dur,tie:!!h.tie,bar:a.length})}o+=h.dur}const d=c.meter||e.meter;a.push({start:l,dur:o-l,section:c.section,sectionKey:c.sectionKey,meter:d})}for(const c of s)delete c.tie;const r=[];for(let c=0;c<a.length;c++){const l=a[c],d=r[r.length-1];d&&d.key===l.sectionKey?(d.end=l.start+l.dur,d.barEnd=c+1):r.push({key:l.sectionKey,name:l.section,start:l.start,end:l.start+l.dur,barStart:c,barEnd:c+1})}return{title:i.title,composer:i.composer,origin:i.origin,rhythm:i.rhythm,meter:e.meter,key:e.key,tempo:e.tempo,notes:s,bars:a,sections:r,chords:n,totalBeats:o}}const J=5,qn=[.3,.45,.6,.75,.88,1],Wn=17,Un=12,Jn={1:1,2:1,3:2,4:2,5:3,6:3,7:4,8:4},Qe=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];function Yn(i){const e=["th","st","nd","rd"],t=i%100;return i+(e[(t-20)%10]||e[t]||e[0])}function Zn(i){return ce[i].strings.map(t=>ot(t.frequency))}function ei(i,e){if(i.length===0)return 0;const t=Math.min(...i.map(c=>c.midi)),s=Math.max(...i.map(c=>c.midi)),n=e[0],a=e[e.length-1]+12;let o=0,r=1/0;for(let c=-36;c<=36;c+=12){const l=t+c,d=s+c;let h=0;l<n&&(h+=(n-l)*10),d>a&&(h+=d-a),h+=Math.abs(c)*.01,h<r&&(r=h,o=c)}return o}function ti(i,e){var r;const t=e.length,s=i.map(c=>{const l=[];for(let d=0;d<t;d++){const h=c.midi-e[d],u=d===t-1?Wn:Un;if(h>=0&&h<=u){let p=h<=6?0:h===7?1:4+h;p+=h*.01,l.push({s:d,off:h,cost:p})}}if(l.length===0){const d=c.midi<e[0]?0:t-1;l.push({s:d,off:Math.max(0,c.midi-e[d]),cost:50})}return l}),n=s.map(c=>c.map(()=>({cost:1/0,prev:-1})));(r=s[0])==null||r.forEach((c,l)=>{n[0][l].cost=c.cost});for(let c=1;c<s.length;c++)for(let l=0;l<s[c].length;l++){const d=s[c][l];for(let h=0;h<s[c-1].length;h++){const u=s[c-1][h];let p=Math.abs(d.s-u.s)*.25;u.off>7&&d.off>7?p+=Math.abs(d.off-u.off)*.1:u.off>7!=d.off>7&&d.off!==0&&(p+=.5);const m=n[c-1][h].cost+d.cost+p;m<n[c][l].cost&&(n[c][l]={cost:m,prev:h})}}const a=n.length-1;if(a<0)return;let o=n[a].reduce((c,l,d,h)=>l.cost<h[c].cost?d:c,0);for(let c=a;c>=0;c--){const l=s[c][o];i[c].string=l.s,i[c].offset=l.off,o=n[c][o].prev}}function si(i){let e=0;for(let t=0;t<i.length;t++){const s=i[t],n=s.offset;if(n===0){s.finger=0,s.base=e,s.position=Qe[Math.min(e,Qe.length-1)];continue}const a=n-e;if(a<1||a>8){let o=Math.max(0,n-7),r=-1;for(let c=Math.max(0,n-8);c<=n-1;c++){let l=0;for(let d=t;d<Math.min(i.length,t+8);d++){const h=i[d].offset;if(h===0)continue;const u=h-c;if(u>=1&&u<=8)l++;else break}l+=[0,2,4,5,7,9,10,12].includes(c)?.3:0,l-=c*.01,l>r&&(r=l,o=c)}e=o}s.base=e,s.finger=Jn[n-e]??4,s.position=Qe[Math.min(e,Qe.length-1)]}}function ni(i){return i.num%3===0&&i.num>3?4/i.den*3:4/i.den}function ii(i,e){return Math.abs(i-e)<.001}function ht(i,e){const t=i/e;return Math.abs(t-Math.round(t))<.001}function ai(i){const e=[];for(const t of i.sections){const s=t.barEnd-t.barStart,n=s>8?Math.ceil(s/4):s>4?2:1,a=Math.ceil(s/n);for(let o=0;o<n;o++){const r=t.barStart+o*a,c=Math.min(t.barEnd,r+a);if(r>=c)continue;const l=i.bars[r],d=i.bars[c-1];e.push({name:n>1?`${t.name} · ${o+1}`:t.name,section:t.name,start:l.start,end:d.start+d.dur,barStart:r,barEnd:c})}}return e.length===0&&e.push({name:"A",section:"A",start:0,end:i.totalBeats,barStart:0,barEnd:i.bars.length}),e}function oi(i,e,t){for(let s=0;s<e.length;s++){const n=e[s],a=[];if(i.forEach((r,c)=>{r.phrase===s&&a.push(c)}),a.length===0)continue;const o=a.map((r,c)=>{const l=i[r],d=t.bars[l.bar]||{start:0,meter:t.meter},h=d.meter||t.meter,u=ni(h),p=l.start-d.start;let m=0;return ii(p,0)?m=4:ht(p,u*2)?m=3:ht(p,u)?m=2:ht(p,u/2)&&(m=1),l.dur>=u-.001&&(m+=1.5),c===0&&(m+=10),m-=c*1e-4,{i:r,w:m}});o.sort((r,c)=>c.w-r.w),o.forEach((r,c)=>{let l=J;for(let d=0;d<=J;d++)if(c<Math.ceil(a.length*qn[d])){l=d;break}i[r.i].minLevel=l}),n.noteCount=a.length}}function ri(i){const e=i.notes;if(e.length===0)return{score:1,label:"Beginner"};const t=i.totalBeats*60/i.tempo,s=e.length/Math.max(1,t),n=Math.max(...e.map(p=>p.position||1)),a=Math.max(...e.map(p=>p.midi))-Math.min(...e.map(p=>p.midi));new Set([0,2,4,5,7,9,11].map(p=>(p+i.key.tonicPc)%12));const o=new Set,r={C:0,D:2,E:4,F:5,G:7,A:9,B:11};for(const[p,m]of Object.entries(r))o.add((m+(i.key.accidentals[p]||0)+12)%12);const c=e.filter(p=>!o.has(p.midi%12)).length/e.length,l=e.reduce((p,m,A)=>p+(A>0&&m.offset!==0&&e[A-1].offset!==0&&m.base!==e[A-1].base?1:0),0),d=Math.min(...e.map(p=>p.dur))*60/i.tempo;let h=1+Math.min(4,s*.75)+(n-1)*.7+c*5+Math.min(1.5,l/Math.max(1,e.length)*15)+(a>19?.8:a>12?.4:0)+(d<.15?1:d<.25?.5:0)+(Object.keys(i.key.accidentals).length>=4?.5:0);h=Math.max(1,Math.min(10,h));const u=h<=2.5?"Beginner":h<=4.5?"Easy":h<=6.5?"Intermediate":h<=8?"Advanced":"Expert";return{score:Math.round(h*10)/10,label:u}}function ci(i,e){const t=Zn(e),s=ei(i.notes,t),n=i.notes.map(c=>({...c,midi:c.midi+s}));ti(n,t),si(n);const a=ai(i);let o=0;for(const c of n){for(;o<a.length-1&&c.start>=a[o].end-1e-6;)o++;c.phrase=o}oi(n,a,i);const r={title:i.title,tempo:i.tempo,meter:i.meter,key:i.key,totalBeats:i.totalBeats,bars:i.bars,chords:i.chords.map(c=>({...c})),transpose:s,tuningKey:e,openMidis:t,notes:n,phrases:a};return r.difficulty=ri(r),r.maxPosition=Math.max(1,...n.map(c=>c.position||1)),r.range=n.length?{lo:Math.min(...n.map(c=>c.midi)),hi:Math.max(...n.map(c=>c.midi))}:{lo:0,hi:0},r}const Nt="vaw.songplay.progress.v1",Ps="vaw.songplay.usersongs.v1",Ks="vaw.songplay.settings.v1";function zt(i,e){try{const t=localStorage.getItem(i);return t?JSON.parse(t):e}catch{return e}}function rt(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}let Ie=zt(Nt,{});function vt(i){return Ie[i]||{plays:0,lastPlayed:0,phraseLevels:{},phraseMastered:{},mastery:0,bestScore:{},bestAccuracy:0,bestStreak:0,medal:{}}}function os(i,e){Ie[i]=e,rt(Nt,Ie)}function li(i){delete Ie[i],rt(Nt,Ie)}function Pt(){return zt(Ps,[])}function $s(i){rt(Ps,i)}function _t(){const i={tolerance:35,latencyMs:80,guideVolume:.35,clickVolume:.5,backingVolume:.4,guide:!0,click:!0,backing:!0,showNoteNames:!0,tuningCheck:!0,masterMode:!0,...zt(Ks,{})};return i.guide=!0,i.click=!0,i.backing=!0,i.showNoteNames=!0,i}function ut(i){rt(Ks,i)}const wt=new Map;let di=0;const Ye=new Map;function rs(){return[...Pn,...Pt().map(i=>({...i,source:"user"}))]}function Kt(i){if(i.parsed)return i.parsed;let e=wt.get(i.id);return e||(e=yt(i.abc),wt.set(i.id,e)),e}function qe(i,e){const t=`${i.id}|${e}`;let s=Ye.get(t);return s||(s=ci(Kt(i),e),Ye.set(t,s)),s}function hi(i,e){const t=Kt(i),s=qe(i,e);return{title:t.title,composer:t.composer||t.origin||"",key:t.key.label,meter:t.meter.text,tempo:Math.round(t.tempo),notes:s.notes.length,duration:t.totalBeats*60/t.tempo,difficulty:s.difficulty,maxPosition:s.maxPosition,phrases:s.phrases.length,rhythm:t.rhythm}}function ui(i){return i.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)}function pt({title:i,abc:e,parsed:t,genre:s="My Songs",origin:n=""}){const a=Pt(),r={id:`user-${ui(i||"song")}-${Date.now().toString(36)}${(di++).toString(36)}`,title:i,genre:s,origin:n};return e&&(r.abc=e),t&&(r.parsed=t),a.push(r),$s(a),{...r,source:"user"}}function pi(i){$s(Pt().filter(e=>e.id!==i)),wt.delete(i);for(const e of[...Ye.keys()])e.startsWith(i+"|")&&Ye.delete(e)}const St="https://thesession.org",Rs={reel:"4/4",jig:"6/8","slip jig":"9/8",hornpipe:"4/4",polka:"2/4",slide:"12/8",waltz:"3/4",barndance:"4/4",strathspey:"4/4","three-two":"3/2",mazurka:"3/4",march:"4/4"},mi={reel:"1/4=140",jig:"3/8=110","slip jig":"3/8=110",hornpipe:"1/4=120",polka:"1/4=140",slide:"3/8=120",waltz:"1/4=120",barndance:"1/4=130",strathspey:"1/4=100","three-two":"1/2=80",mazurka:"1/4=120",march:"1/4=110"},fi=Object.keys(Rs);async function Xs(i){const e=await fetch(i,{headers:{Accept:"application/json"}});if(!e.ok)throw new Error(`The Session returned ${e.status}`);return e.json()}async function Ai(i,{type:e="",page:t=1}={}){const s=new URLSearchParams({format:"json",perpage:"50",page:String(t)});let n="/tunes/popular";i&&(n="/tunes/search",s.set("q",i)),e&&s.set("type",e);const a=await Xs(`${St}${n}?${s}`);return{tunes:(a.tunes||[]).map(o=>({id:o.id,name:o.name,type:o.type,url:o.url})),page:a.page||1,pages:a.pages||1,total:a.total||0}}function gi(i){const e=(i||"").match(/^([A-G][b#]?)(major|minor|dorian|mixolydian|lydian|phrygian|locrian)?/i);if(!e)return"C";const t=(e[2]||"major").toLowerCase(),s={major:"",minor:"m",dorian:"dor",mixolydian:"mix",lydian:"lyd",phrygian:"phr",locrian:"loc"}[t];return e[1]+s}async function Di(i){const e=await Xs(`${St}/tunes/${encodeURIComponent(i)}?format=json`),t=(e.type||"").toLowerCase(),s=Rs[t]||"4/4",n=mi[t]||"1/4=110",a=(e.settings||[]).map((o,r)=>{const c=String(o.abc||"").replace(/\\r\\n|\\n/g,`
`),l=[`X:${r+1}`,`T:${e.name}`,`R:${t}`,`M:${s}`,"L:1/8",`Q:${n}`,`O:The Session #${e.id} (setting ${r+1})`,`K:${gi(o.key)}`,c].join(`
`);return{settingId:o.id,key:o.key,abc:l}});return{id:e.id,name:e.name,type:t,url:e.url||`${St}/tunes/${e.id}`,settings:a}}function mt(i,e){let t=0,s;do s=i.getUint8(e.i++),t=t<<7|s&127;while(s&128);return t}function ft(i,e,t){let s="";for(let n=0;n<t;n++)s+=String.fromCharCode(i.getUint8(e+n));return s}function Ei(i){const e=new DataView(i);if(ft(e,0,4)!=="MThd")throw new Error("Not a MIDI file");const t=e.getUint32(4),s=e.getUint16(10),n=e.getUint16(12);if(n&32768)throw new Error("SMPTE-timed MIDI files are not supported");let a=8+t;const o=[],r={tempo:null,timeSig:null,keySig:null,title:""};for(let c=0;c<s&&a<e.byteLength;c++){const l=ft(e,a,4),d=e.getUint32(a+4),h=a+8,u=h+d;if(a=u,l!=="MTrk")continue;const p={i:h};let m=0,A=0;const D=new Map,C=[];let y="",x=null;const v=new Set;for(;p.i<u;){m+=mt(e,p);let g=e.getUint8(p.i);if(g&128)A=g,p.i++;else if(!A)break;const G=A&240,w=A&15;if(A===255){const B=e.getUint8(p.i++),L=mt(e,p);if(B===81&&r.tempo==null){const M=e.getUint8(p.i)<<16|e.getUint8(p.i+1)<<8|e.getUint8(p.i+2);r.tempo=6e7/M}else B===88&&!r.timeSig?r.timeSig={num:e.getUint8(p.i),den:Math.pow(2,e.getUint8(p.i+1))}:B===89&&!r.keySig?r.keySig={sf:e.getInt8(p.i),minor:e.getUint8(p.i+1)===1}:B===3&&(y=ft(e,p.i,L),c===0&&!r.title&&(r.title=y));p.i+=L,A=0;continue}if(A===240||A===247){const B=mt(e,p);p.i+=B,A=0;continue}if(G===144||G===128){const B=e.getUint8(p.i++),L=e.getUint8(p.i++),M=w*128+B;if(G===144&&L>0)D.has(M)||D.set(M,{start:m,vel:L});else{const _=D.get(M);_&&(C.push({midi:B,start:_.start,end:m,ch:w,vel:_.vel}),D.delete(M))}v.add(w)}else if(G===160||G===176||G===224)p.i+=2;else if(G===192)x=e.getUint8(p.i++);else if(G===208)p.i+=1;else break}if(C.length>0){C.sort((G,w)=>G.start-w.start||w.midi-G.midi);const g=v.has(9)&&v.size===1;o.push({index:c,name:y||`Track ${c+1}`,notes:C,program:x,isDrums:g})}}return{division:n,tracks:o,meta:r}}const Bi=["Piano","Chromatic Perc.","Organ","Guitar","Bass","Strings","Ensemble","Brass","Reed","Pipe","Synth Lead","Synth Pad","Synth FX","Ethnic","Percussive","SFX"];function bi(i){const e=i.tracks.filter(n=>!n.isDrums).map(n=>{const a=n.notes.reduce((r,c)=>r+c.midi,0)/n.notes.length,o=n.program!=null?Bi[Math.floor(n.program/8)]:"";return{index:n.index,name:n.name,family:o,count:n.notes.length,avgPitch:a}});let t=null,s=-1/0;for(const n of e){let a=Math.log(n.count+1)*2-Math.abs(n.avgPitch-72)*.15;/lead|melody|vocal|voice|violin|fiddle|solo/i.test(n.name)&&(a+=4),["Synth Lead","Strings","Reed","Pipe","Brass"].includes(n.family)&&(a+=1.5),n.family==="Bass"&&(a-=4),a>s&&(s=a,t=n.index)}return{tracks:e,suggested:t}}function Gi(i,e,t){const s=i.tracks.find(_=>_.index===e);if(!s)throw new Error("Track not found");const n=i.division,a=n/8,o=[];for(const _ of s.notes){if(_.end-_.start<a)continue;const O=o[o.length-1];if(O&&Math.abs(O.start-_.start)<n/16){_.midi>O.midi&&Object.assign(O,_);continue}o.push({..._})}for(let _=0;_<o.length-1;_++)o[_].end>o[_+1].start&&(o[_].end=o[_+1].start);const r=n/4,c=_=>Math.round(_/r)*r,l=[];for(const _ of o){const O=c(_.start),I=Math.max(O+r,c(_.end)),E=l[l.length-1];E&&E.startTick===O||(E&&E.endTick>O&&(E.endTick=O),l.push({midi:_.midi,startTick:O,endTick:I}))}const d=i.meta.timeSig||{num:4,den:4},h=n*d.num*(4/d.den),p=(l.length?Math.floor(l[0].startTick/h):0)*h,m=l.map((_,O)=>({midi:_.midi,start:(_.startTick-p)/n,dur:Math.max(.0625,(_.endTick-_.startTick)/n),i:O})),A=m.length?Math.ceil((m[m.length-1].start+m[m.length-1].dur)/(h/n))*(h/n):h/n,D=h/n,C={num:d.num,den:d.den,text:`${d.num}/${d.den}`},y=[],x=[],v=Math.round(A/D);for(let _=0;_<v;_++){const I=`Part ${Math.floor(_/8)+1}`;y.push({start:_*D,dur:D,section:I,sectionKey:I,meter:C})}for(let _=0;_*8<v;_++){const O=_*8,I=Math.min(v,O+8);x.push({key:`Part ${_+1}`,name:`Part ${_+1}`,start:O*D,end:I*D,barStart:O,barEnd:I})}for(const _ of m)_.bar=Math.min(v-1,Math.floor(_.start/D+1e-6));const g=i.meta.keySig,G=["Cb","Gb","Db","Ab","Eb","Bb","F","C","G","D","A","E","B","F#","C#"],w={C:0,"C#":1,Db:1,D:2,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,Ab:8,A:9,Bb:10,B:11,Cb:11},B=["F","C","G","D","A","E","B"],L=["B","E","A","D","G","C","F"];let M={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(g){const _=G[g.sf+7]||"C",O={};g.sf>0&&B.slice(0,g.sf).forEach(T=>{O[T]=1}),g.sf<0&&L.slice(0,-g.sf).forEach(T=>{O[T]=-1});const I=g.minor?(w[_]+9)%12:w[_],E=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];M={tonic:E[I],mode:g.minor?"min":"maj",accidentals:O,tonicPc:I,label:E[I]+(g.minor?"m":"")}}return{title:t||i.meta.title||s.name||"Imported MIDI",composer:"",origin:"Imported MIDI",rhythm:"",meter:C,key:M,tempo:Math.round(i.meta.tempo||120),notes:m,bars:y,sections:x,chords:[],totalBeats:A}}function b(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function cs(i){const e=Math.floor(i/60),t=Math.round(i%60);return`${e}:${String(t).padStart(2,"0")}`}const Fi=["Beginner","Easy","Intermediate","Advanced","Expert"];class Ci{constructor(e){this.container=e,this.onPlay=null,this.tuningKey=Oe,this._view="library",this._query="",this._genre="All",this._difficulty="All",this._sort="recommended",this._selected=null,this._metaCache=new Map,this._build(),this.refresh()}setTuning(e){!ce[e]||e===this.tuningKey||(this.tuningKey=e,this._metaCache.clear(),this.tuningDropdown&&(this.tuningDropdown.value=e),this.refresh())}_meta(e){const t=`${e.id}|${this.tuningKey}`;let s=this._metaCache.get(t);if(!s){try{s=hi(e,this.tuningKey)}catch(n){console.warn("Bad song",e.id,n),s=null}this._metaCache.set(t,s)}return s}_build(){const e=b("div","sb-root");this.root=e;const t=b("div","sb-top"),s=b("div","sb-brand");s.append(b("div","sb-brand-title","Song Play")),t.appendChild(s);const n=b("div","sb-tabs");this._tabBtns={};for(const[l,d]of[["library","Library"],["mine","My Songs"],["online","Find Online"],["import","Import"]]){const h=b("button","sb-tab",d);h.addEventListener("click",()=>this.showView(l)),n.appendChild(h),this._tabBtns[l]=h}t.appendChild(n);const a=b("div","sb-tuning");a.append(b("span","sb-label","Instrument"));const o=b("div","sb-dd");this.tuningDropdown=new H(o,{placeholder:"Tuning"});const r={};for(const[l,d]of Object.entries(ce))(r[d.family]=r[d.family]||[]).push({value:l,label:d.label});this.tuningDropdown.setGroupedItems(Object.entries(r).map(([l,d])=>({label:l,items:d}))),this.tuningDropdown.value=this.tuningKey,this.tuningDropdown.onChange=l=>this.setTuning(l),a.appendChild(o),t.appendChild(a),e.appendChild(t),this.inputSlot=b("div","sb-input-slot"),e.appendChild(this.inputSlot);const c=b("div","sb-body");this.listPane=b("div","sb-list-pane"),this.detailPane=b("div","sb-detail-pane"),c.append(this.listPane,this.detailPane),e.appendChild(c),this.container.appendChild(e)}showView(e){var t,s;this._view=e,this._query="",this._selected=null,this._onlineAutoRun=!0,this._onlineQuery="",this._onlineType="",this.root.classList.remove("detail-open"),this.refresh(),(s=(t=this.root).scrollIntoView)==null||s.call(t,{block:"start"})}refresh(){for(const[e,t]of Object.entries(this._tabBtns))t.classList.toggle("active",e===this._view);this.listPane.replaceChildren(),this._view==="library"||this._view==="mine"?this._renderList():this._view==="online"?this._renderOnline():this._renderImport(),this._renderDetail()}_renderList(){const e=this.listPane,t=this._view==="mine",s=b("div","sb-filters"),n=b("input","sb-search");n.type="search",n.placeholder=t?"Search my songs…":"Search songs, composers, origins…",n.value=this._query,n.addEventListener("input",()=>{this._query=n.value,this._renderCards(d,t)}),s.appendChild(n);const a=b("div","sb-filter-row"),o=b("div","sb-dd sb-dd--small"),r=new H(o,{placeholder:"Difficulty"});r.setItems([{value:"All",label:"All levels"},...Fi.map(h=>({value:h,label:h}))]),r.value=this._difficulty,r.onChange=h=>{this._difficulty=h,this._renderCards(d,t)};const c=b("div","sb-dd sb-dd--small"),l=new H(c,{placeholder:"Sort"});if(l.setItems([{value:"recommended",label:"Recommended"},{value:"title",label:"Title A–Z"},{value:"easy",label:"Easiest first"},{value:"hard",label:"Hardest first"},{value:"mastery",label:"Mastery"},{value:"recent",label:"Recently played"},{value:"short",label:"Shortest"}]),l.value=this._sort,l.onChange=h=>{this._sort=h,this._renderCards(d,t)},a.append(o,c),s.appendChild(a),!t){const h=b("div","sb-chips");for(const u of["All",...Kn]){const p=b("button","sb-chip",u);p.classList.toggle("active",this._genre===u),p.addEventListener("click",()=>{this._genre=u,h.querySelectorAll(".sb-chip").forEach(m=>m.classList.toggle("active",m===p)),this._renderCards(d,t)}),h.appendChild(p)}s.appendChild(h)}e.appendChild(s),this._countEl=b("div","sb-count"),e.appendChild(this._countEl);const d=b("div","sb-cards");e.appendChild(d),this._renderCards(d,t)}_filteredSongs(e){const t=this._query.trim().toLowerCase();let s=rs().filter(o=>e?o.source==="user":o.source==="builtin");const n=[];for(const o of s){const r=this._meta(o);if(r&&!(!e&&this._genre!=="All"&&o.genre!==this._genre)&&!(this._difficulty!=="All"&&r.difficulty.label!==this._difficulty)){if(t){const c=`${r.title} ${r.composer} ${o.genre} ${r.key} ${r.rhythm}`.toLowerCase();if(!t.split(/\s+/).every(l=>c.includes(l)))continue}n.push({song:o,meta:r,progress:vt(o.id)})}}const a={recommended:(o,r)=>(r.progress.lastPlayed?1:0)-(o.progress.lastPlayed?1:0)||o.meta.difficulty.score-r.meta.difficulty.score,title:(o,r)=>o.meta.title.localeCompare(r.meta.title),easy:(o,r)=>o.meta.difficulty.score-r.meta.difficulty.score,hard:(o,r)=>r.meta.difficulty.score-o.meta.difficulty.score,mastery:(o,r)=>(r.progress.mastery||0)-(o.progress.mastery||0),recent:(o,r)=>(r.progress.lastPlayed||0)-(o.progress.lastPlayed||0),short:(o,r)=>o.meta.duration-r.meta.duration}[this._sort];return n.sort(a),n}_renderCards(e,t){var a;e.replaceChildren();const s=this._filteredSongs(t);if(this._countEl.textContent=`${s.length} song${s.length===1?"":"s"}`,s.length===0){e.appendChild(b("div","sb-empty",t?'No songs yet. Use "Find Online" or "Import" to add tunes, or load a MIDI file of any song you own.':"No songs match these filters."));return}const n=document.createDocumentFragment();for(const{song:o,meta:r,progress:c}of s){const l=b("button","sb-card");((a=this._selected)==null?void 0:a.id)===o.id&&l.classList.add("selected"),l.addEventListener("click",()=>{this._selected=o,e.querySelectorAll(".sb-card").forEach(y=>y.classList.toggle("selected",y===l)),this._renderDetail(),this.root.classList.add("detail-open")});const d=b("div","sb-ring"),h=Math.min(110,c.mastery||0);d.style.setProperty("--pct",String(Math.min(100,h))),d.appendChild(b("span",null,`${h}%`)),h>=100&&d.classList.add("mastered");const u=b("div","sb-card-info");u.append(b("div","sb-card-title",r.title)),u.append(b("div","sb-card-sub",r.composer||o.genre));const p=b("div","sb-card-tags");p.append(b("span","sb-pill sb-pill--genre",o.genre)),p.append(b("span","sb-pill",`${r.key} · ${r.meter}`)),p.append(b("span","sb-pill",cs(r.duration))),u.appendChild(p);const m=b("div","sb-diff"),A=b("div","sb-diff-bars"),D=Math.ceil(r.difficulty.score/2);for(let y=1;y<=5;y++)A.appendChild(b("span",y<=D?"on":""));m.append(A,b("div","sb-diff-label",r.difficulty.label));const C=Object.values(c.medal||{});if(C.length){const y=["platinum","gold","silver","bronze"].find(x=>C.includes(x));m.appendChild(b("div",`sb-medal-dot sb-medal-dot--${y}`,"●"))}l.append(d,u,m),n.appendChild(l)}e.appendChild(n)}_renderDetail(){var Te,Le,Ge,Ut;const e=this.detailPane;e.replaceChildren();const t=this._selected;if(!t){const K=b("div","sb-detail-empty");K.append(b("div","sb-detail-empty-title","Choose a song")),e.appendChild(K);return}let s,n;try{s=qe(t,this.tuningKey),n=this._meta(t)}catch(K){e.appendChild(b("div","sb-error",`This song could not be loaded: ${K.message}`));return}const a=vt(t.id),o=b("button","sb-detail-close","←  Songs");o.addEventListener("click",()=>this.root.classList.remove("detail-open")),e.appendChild(o),e.append(b("h2","sb-detail-title",n.title)),e.append(b("div","sb-detail-sub",[n.composer,t.genre].filter(Boolean).join(" · ")));const r=b("div","sb-stats"),c=(K,X)=>{const Y=b("div","sb-stat");Y.append(b("div","sb-stat-v",X),b("div","sb-stat-l",K)),r.appendChild(Y)};c("Difficulty",`${n.difficulty.score}/10`),c("Notes",String(n.notes)),c("Length",cs(n.duration)),c("Tempo (bpm)",String(n.tempo)),c("Key",n.key),c("Positions",n.maxPosition>1?`1st–${n.maxPosition}${["","st","nd","rd"][n.maxPosition]||"th"}`:"1st"),e.appendChild(r),s.transpose&&e.appendChild(b("div","sb-note",`Transposed ${s.transpose>0?"up":"down"} ${Math.abs(s.transpose/12)} octave${Math.abs(s.transpose)>12?"s":""} to fit ${ce[this.tuningKey].label}.`));const l=b("div","sb-progress"),d=b("div","sb-mastery");d.append(b("div","sb-mastery-label","Mastery"));const h=b("div","sb-mastery-bar"),u=b("div","sb-mastery-fill");u.style.width=`${Math.min(100,a.mastery||0)/1.1}%`,(a.mastery||0)>100&&u.classList.add("over"),h.appendChild(u),d.append(h,b("div","sb-mastery-val",`${a.mastery||0}%`)),l.appendChild(d);const p=b("div","sb-levels");for(const K of s.phrases){const X=K.name.replace(" (repeat)",""),Y=((Te=a.phraseLevels)==null?void 0:Te[X])??0,ue=(Le=a.phraseMastered)==null?void 0:Le[X],lt=b("div","sb-level");lt.title=`${K.name}: level ${Y}/${J}${ue?" (mastered)":""}`;const dt=b("div","sb-level-fill");dt.style.height=`${20+Y/J*80}%`,ue&&dt.classList.add("mastered"),lt.appendChild(dt),p.appendChild(lt)}l.appendChild(p);const m=b("div","sb-best"),A=a.bestScore||{},D=["easy","medium","hard","master"].filter(K=>A[K]).map(K=>{var X;return`${K[0].toUpperCase()+K.slice(1)} ${A[K].toLocaleString()}${(X=a.medal)!=null&&X[K]?` (${a.medal[K]})`:""}`}).join(" · ");m.textContent=`Plays: ${a.plays||0} · Best accuracy: ${a.bestAccuracy||0}% · Best streak: ${a.bestStreak||0}${D?` · ${D}`:""}`,l.appendChild(m),e.appendChild(l);const C=b("div","sb-modes"),y=b("div","sb-mode");y.append(b("div","sb-mode-title","Learn a Song"));const x=b("button","sb-btn sb-btn-primary","Play");x.addEventListener("click",()=>{var K;return(K=this.onPlay)==null?void 0:K.call(this,t,s,{mode:"learn"})}),y.appendChild(x),C.appendChild(y);const v=b("div","sb-mode");v.append(b("div","sb-mode-title","Score Attack"));const g=b("div","sb-btn-row");for(const[K,X]of[["easy","Easy"],["medium","Medium"],["hard","Hard"],["master","Master"]]){const Y=b("button","sb-btn",X);K==="master"&&!(((Ge=a.medal)==null?void 0:Ge.hard)==="gold"||((Ut=a.medal)==null?void 0:Ut.hard)==="platinum")&&(Y.title="Tip: earn Gold on Hard first. Master hides the notes as they approach."),Y.addEventListener("click",()=>{var ue;return(ue=this.onPlay)==null?void 0:ue.call(this,t,s,{mode:"score",difficulty:K})}),g.appendChild(Y)}v.appendChild(g),C.appendChild(v);const G=b("div","sb-mode");G.append(b("div","sb-mode-title","Riff Repeater"));const w=b("div","sb-riff-grid"),B=s.phrases.map((K,X)=>({value:String(X),label:`${X+1}. ${K.name}`})),L=b("div","sb-dd sb-dd--small"),M=new H(L,{placeholder:"From"});M.setItems(B),M.value="0";const _=b("div","sb-dd sb-dd--small"),O=new H(_,{placeholder:"To"});O.setItems(B),O.value=String(Math.min(s.phrases.length-1,1));const I=b("div","sb-dd sb-dd--small"),E=new H(I,{placeholder:"Level"});E.setItems([{value:"dynamic",label:"Dynamic"},...Array.from({length:J+1},(K,X)=>({value:String(X),label:X===J?`Level ${X} (all notes)`:`Level ${X}`}))]),E.value=String(J);const T=(K,X)=>{const Y=b("label","sb-field");return Y.append(b("span","sb-label",K),X),Y};w.append(T("From",L),T("To",_),T("Level",I));const k=b("label","sb-field sb-field--wide");k.append(b("span","sb-label","Speed"));const $=b("input");$.type="range",$.min="25",$.max="125",$.step="5",$.value="70";const Q=b("span","sb-speed-val","70%");$.addEventListener("input",()=>{Q.textContent=`${$.value}%`}),k.append($,Q),w.appendChild(k);const W=b("label","sb-check"),ee=b("input");ee.type="checkbox",ee.checked=!0,W.append(ee,b("span",null,"Speed Trainer")),w.appendChild(W),G.appendChild(w);const le=b("button","sb-btn sb-btn-primary","Start loop");le.addEventListener("click",()=>{var ue;let K=Number(M.value||0),X=Number(O.value||0);X<K&&([K,X]=[X,K]);const Y=E.value==="dynamic"?"dynamic":Number(E.value);(ue=this.onPlay)==null||ue.call(this,t,s,{mode:"riff",riff:{from:K,to:X,level:Y,speed:Number($.value),trainer:ee.checked}})}),G.appendChild(le),C.appendChild(G),e.appendChild(C);const U=b("div","sb-detail-foot"),Xe=b("button","sb-link","Reset progress");if(Xe.addEventListener("click",()=>{confirm(`Reset all progress for "${n.title}"?`)&&(li(t.id),this.refresh())}),U.appendChild(Xe),t.source==="user"){const K=b("button","sb-link sb-link--danger","Remove from My Songs");K.addEventListener("click",()=>{confirm(`Remove "${n.title}"?`)&&(pi(t.id),this._selected=null,this.refresh())}),U.appendChild(K)}if(t.abc){const K=b("button","sb-link","View ABC");K.addEventListener("click",()=>{const X=b("pre","sb-abc",t.abc);K.replaceWith(X)}),U.appendChild(K)}e.appendChild(U)}openRiff(e,t,s){var a;const n=qe(e,this.tuningKey);(a=this.onPlay)==null||a.call(this,e,n,{mode:"riff",riff:{from:t,to:s,level:J,speed:70,trainer:!0}})}_renderOnline(){const e=this.listPane,t=b("div","sb-online");t.append(b("div","sb-online-title","Search The Session")),t.append(b("p","sb-muted","Tens of thousands of traditional Irish, Scottish and other folk tunes, transcribed by the community at thesession.org. Search by name, or leave the box empty to browse the most popular tunes."));const s=b("div","sb-online-row"),n=b("input","sb-search");n.type="search",n.placeholder="e.g. Drowsy Maggie, Kesh, Butterfly…",n.value=this._onlineQuery||"";const a=b("div","sb-dd sb-dd--small"),o=new H(a,{placeholder:"Any type"});o.setItems([{value:"",label:"Any type"},...fi.map(h=>({value:h,label:h[0].toUpperCase()+h.slice(1)}))]),o.value=this._onlineType||"";const r=b("button","sb-btn sb-btn-primary","Search");s.append(n,a,r),t.appendChild(s);const c=b("div","sb-online-results");t.appendChild(c);const l=b("div","sb-credit");l.innerHTML='Contains information from <a href="https://thesession.org" target="_blank" rel="noopener">The Session</a>, made available under the <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">Open Database License (ODbL)</a>.',t.appendChild(l),e.appendChild(t);const d=async(h=1)=>{this._onlineQuery=n.value.trim(),this._onlineType=o.value,c.replaceChildren(b("div","sb-muted","Searching…"));try{const u=await Ai(this._onlineQuery,{type:this._onlineType,page:h});c.replaceChildren(),c.appendChild(b("div","sb-count",`${u.total.toLocaleString()} tunes · page ${u.page} of ${u.pages}`));for(const m of u.tunes){const A=b("div","sb-online-item");A.append(b("div","sb-online-name",m.name),b("span","sb-pill",m.type));const D=b("button","sb-btn","Open");D.addEventListener("click",()=>this._openSessionTune(m.id,A)),A.appendChild(D),c.appendChild(A)}const p=b("div","sb-btn-row");if(u.page>1){const m=b("button","sb-btn","← Prev");m.addEventListener("click",()=>d(u.page-1)),p.appendChild(m)}if(u.page<u.pages){const m=b("button","sb-btn","Next →");m.addEventListener("click",()=>d(u.page+1)),p.appendChild(m)}c.appendChild(p)}catch(u){c.replaceChildren(b("div","sb-error",`Could not reach The Session (${u.message}). Check your internet connection.`))}};r.addEventListener("click",()=>d(1)),n.addEventListener("keydown",h=>{h.key==="Enter"&&d(1)}),this._onlineAutoRun!==!1&&(this._onlineAutoRun=!1,d(1))}async _openSessionTune(e,t){const s=b("div","sb-online-settings");s.textContent="Loading…",t.after(s);try{const n=await Di(e);s.replaceChildren(),s.appendChild(b("div","sb-muted",`${n.settings.length} setting${n.settings.length===1?"":"s"}. Each one is a different transcription:`)),n.settings.slice(0,12).forEach((o,r)=>{const c=b("div","sb-online-setting");let l="";try{const h=yt(o.abc),u=qe({id:`session-${e}-${o.settingId}`,abc:o.abc},this.tuningKey);l=`${h.key.label} · ${u.notes.length} notes · ${u.difficulty.label}`}catch{l="unparseable"}c.append(b("span",null,`Setting ${r+1}`),b("span","sb-muted",l));const d=b("button","sb-btn sb-btn-primary","Add to My Songs");d.addEventListener("click",()=>{const h=pt({title:n.name,abc:o.abc,origin:`The Session #${n.id}`});this._selected=h,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),c.appendChild(d),s.appendChild(c)});const a=b("a","sb-link","View on thesession.org ↗");a.href=n.url,a.target="_blank",a.rel="noopener",s.appendChild(a)}catch(n){s.textContent=`Failed to load tune: ${n.message}`}}_renderImport(){const e=this.listPane,t=b("div","sb-import");t.append(b("div","sb-online-title","Import songs")),t.append(b("p","sb-muted","Bring your own music. Load a MIDI file (any song you own: rock, pop, film, games…) and pick the melody track. Or paste or load ABC notation from sites like abcnotation.com. Imported songs stay in this browser under My Songs."));const s=b("div","sb-file-row"),n=b("input");n.type="file",n.accept=".mid,.midi,.abc,.txt,audio/midi,audio/x-midi",n.id="sb-file-input";const a=b("label","sb-btn sb-btn-primary","Choose MIDI / ABC file…");a.htmlFor="sb-file-input",s.append(a,n),t.appendChild(s);const o=b("div","sb-import-out");t.appendChild(o),n.addEventListener("change",async()=>{var h;const d=(h=n.files)==null?void 0:h[0];if(d){o.replaceChildren();try{if(/\.(mid|midi)$/i.test(d.name)){const u=await d.arrayBuffer(),p=Ei(u),{tracks:m,suggested:A}=bi(p);if(m.length===0)throw new Error("No melodic tracks found");o.appendChild(b("div","sb-muted","Pick the track to play (the likely melody is highlighted):"));const D=d.name.replace(/\.(mid|midi)$/i,"");for(const C of m){const y=b("div","sb-online-setting");C.index===A&&y.classList.add("suggested"),y.append(b("span",null,C.name),b("span","sb-muted",`${C.family||"Instrument"} · ${C.count} notes`));const x=b("button","sb-btn sb-btn-primary","Add");x.addEventListener("click",()=>{const v=Gi(p,C.index,`${D}${m.length>1?` (${C.name})`:""}`),g=pt({title:v.title,parsed:v,origin:"MIDI import"});this._selected=g,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),y.appendChild(x),o.appendChild(y)}}else{const u=await d.text();this._importAbcText(u,o)}}catch(u){o.appendChild(b("div","sb-error",`Import failed: ${u.message}`))}n.value=""}}),t.appendChild(b("div","sb-label sb-label--block","Paste ABC notation"));const r=b("textarea","sb-abc-input");r.placeholder=`X:1
T:My Tune
M:4/4
L:1/8
Q:1/4=100
K:D
|:DEFG A2 FA|...`,r.rows=9,t.appendChild(r);const c=b("div","sb-import-out"),l=b("button","sb-btn sb-btn-primary","Add tune(s)");l.addEventListener("click",()=>this._importAbcText(r.value,c)),t.append(l,c),e.appendChild(t)}_importAbcText(e,t){t.replaceChildren();const s=jn(e);if(s.length===0){t.appendChild(b("div","sb-error","No ABC tunes found. A tune needs at least a K: (key) line."));return}let n=0,a=null;for(const o of s)try{const r=yt(o);if(r.notes.length<2)throw new Error("no notes");a=pt({title:r.title,abc:o,origin:"ABC import"}),n++}catch(r){t.appendChild(b("div","sb-error",`Skipped a tune: ${r.message}`))}n&&(t.appendChild(b("div","sb-ok",`Added ${n} tune${n===1?"":"s"} to My Songs.`)),this._selected=a,this._view="mine",this.refresh(),this.root.classList.add("detail-open"))}findSong(e){return rs().find(t=>t.id===e)||null}updateProgress(){this._view==="library"||this._view==="mine"?this.refresh():this._renderDetail()}static parsedFor(e){return Kt(e)}}const yi=[[/^(maj7|M7)/,[0,4,7,11]],[/^(m7|min7|-7)/,[0,3,7,10]],[/^(dim|°)/,[0,3,6]],[/^(aug|\+)/,[0,4,8]],[/^(sus4|sus)/,[0,5,7]],[/^sus2/,[0,2,7]],[/^(m|min|-)/,[0,3,7]],[/^7/,[0,4,7,10]],[/^6/,[0,4,7,9]],[/^/,[0,4,7]]],vi={C:0,D:2,E:4,F:5,G:7,A:9,B:11};function _i(i){const e=(i||"").match(/^([A-G])([#b]?)(.*)$/);if(!e)return null;const t=(vi[e[1]]+(e[2]==="#"?1:e[2]==="b"?-1:0)+12)%12,s=e[3];for(const[n,a]of yi)if(n.test(s))return{root:t,intervals:a};return{root:t,intervals:[0,4,7]}}class Mt{constructor(e){this.ctx=e,this.master=e.createGain(),this.master.gain.value=.8,this.master.connect(e.destination),this.guideBus=e.createGain(),this.backingBus=e.createGain(),this.clickBus=e.createGain();for(const t of[this.guideBus,this.backingBus,this.clickBus])t.connect(this.master);this._active=new Set}setVolumes({guide:e,backing:t,click:s}){const n=this.ctx.currentTime;e!=null&&this.guideBus.gain.setTargetAtTime(e,n,.02),t!=null&&this.backingBus.gain.setTargetAtTime(t,n,.02),s!=null&&this.clickBus.gain.setTargetAtTime(s,n,.02)}_track(e,t){this._active.add(e),e.onended=()=>this._active.delete(e),e.stop(t)}note(e,t,s,n=.25){const a=this.ctx,o=re(e),r=a.createOscillator();r.type="sawtooth",r.frequency.value=o;const c=a.createOscillator(),l=a.createGain();c.frequency.value=5.5,l.gain.setValueAtTime(0,t),l.gain.linearRampToValueAtTime(o*.006,t+Math.min(.35,s)),c.connect(l).connect(r.frequency);const d=a.createBiquadFilter();d.type="lowpass",d.frequency.value=Math.min(5e3,o*5),d.Q.value=.8;const h=a.createGain(),u=Math.max(.06,s*.95);h.gain.setValueAtTime(1e-4,t),h.gain.linearRampToValueAtTime(n,t+.04),h.gain.setTargetAtTime(n*.75,t+.05,.1),h.gain.setTargetAtTime(1e-4,t+u,.04),r.connect(d).connect(h).connect(this.guideBus),r.start(t),c.start(t),this._track(r,t+u+.3),this._track(c,t+u+.3)}chord(e,t,s){const n=_i(e);if(!n)return;const a=this.ctx,o=Math.max(.2,s);for(const l of n.intervals){const d=55+(n.root+l-7+12)%12+0,h=a.createOscillator();h.type="triangle",h.frequency.value=re(d);const u=a.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.linearRampToValueAtTime(.07,t+.08),u.gain.setTargetAtTime(1e-4,t+o-.05,.08),h.connect(u).connect(this.backingBus),h.start(t),this._track(h,t+o+.4)}const r=a.createOscillator();r.type="sine",r.frequency.value=re(36+n.root);const c=a.createGain();c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(.35,t+.01),c.gain.setTargetAtTime(1e-4,t+.05,Math.min(.5,o/2)),r.connect(c).connect(this.backingBus),r.start(t),this._track(r,t+o+.4)}drone(e,t,s){const n=this.ctx;for(const a of[43+(e-7+12)%12,50+(e-2+12)%12]){const o=n.createOscillator();o.type="triangle",o.frequency.value=re(a);const r=n.createGain();r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.06,t+.3),r.gain.setTargetAtTime(1e-4,t+s,.2),o.connect(r).connect(this.backingBus),o.start(t),this._track(o,t+s+1)}}click(e,t=!1,s=null){const n=this.ctx,a=n.createOscillator();a.type="square",a.frequency.value=t?1600:1100;const o=n.createGain();if(o.gain.setValueAtTime(t?.35:.2,e),o.gain.exponentialRampToValueAtTime(1e-4,e+.04),s!=null){const r=n.createGain();r.gain.value=s,a.connect(o).connect(r).connect(this.master)}else a.connect(o).connect(this.clickBus);a.start(e),this._track(a,e+.05)}stopAll(){for(const e of this._active)try{e.stop()}catch{}this._active.clear()}dispose(){this.stopAll(),this.master.disconnect()}}const wi={C:"#5fae6a",G:"#d9894a",D:"#5b93d6",A:"#d8b04a",E:"#cf5c5c",B:"#9b7fcf","F#":"#c97aa8","C#":"#5fb0a8",F:"#c97aa8"},ls=["#d9894a","#5b93d6","#d8b04a","#cf5c5c","#9b7fcf","#5fae6a"],te="Georgia, 'Palatino Linotype', Palatino, serif",At=2.6,Si=.16,ds=.14,ke={easy:{label:"Easy",level:1,strikes:5},medium:{label:"Medium",level:3,strikes:4},hard:{label:"Hard",level:J,strikes:3},master:{label:"Master",level:J,strikes:3,fade:!0}};function Mi(i,e){return wi[i==null?void 0:i.name]||ls[e%ls.length]}function S(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function hs(i){i=Math.max(0,i);const e=Math.floor(i/60),t=Math.floor(i%60);return`${e}:${String(t).padStart(2,"0")}`}function Fe(i){return i.name.replace(" (repeat)","")}class Ti{constructor(e,t){this.container=e,this.deps=t,this.onExit=null,this.onRiffRequest=null,this.settings=_t(),this._state="idle",this._freq=null,this._freqTime=0,this._raf=null,this._particles=[],this._popups=[],this._synth=null,this._cam=0,this._build(),this._onKey=s=>this._handleKey(s),this._onVisibility=()=>{document.hidden&&this._state==="playing"&&this.pause()},document.addEventListener("visibilitychange",this._onVisibility)}get active(){return this._state==="playing"||this._state==="tuning"||this._state==="paused"}_build(){const e=S("div","sp-root");this.root=e;const t=S("div","sp-hud"),s=S("div","sp-hud-left");this.hudTitle=S("div","sp-title"),this.hudSub=S("div","sp-sub"),s.append(this.hudTitle,this.hudSub);const n=S("div","sp-hud-stats"),a=l=>{const d=S("div","sp-stat"),h=S("div","sp-stat-value","0");return d.append(h,S("div","sp-stat-label",l)),n.appendChild(d),{box:d,v:h}};this.stScore=a("Score"),this.stMult=a("Multiplier"),this.stStreak=a("Streak"),this.stAcc=a("Accuracy"),this.stStrikes=a("Strikes"),t.append(s,n),this.timeline=S("canvas","sp-timeline");const o=S("div","sp-stage");this.canvas=S("canvas","sp-canvas"),o.appendChild(this.canvas),this.stage=o,this.overlay=S("div","sp-overlay hidden"),o.appendChild(this.overlay);const r=S("div","sp-controls");this.btnPause=S("button","sp-btn sp-btn-primary","Pause"),this.btnPause.addEventListener("click",()=>this._state==="paused"?this.resume():this.pause()),this.btnRestart=S("button","sp-btn","Restart"),this.btnRestart.addEventListener("click",()=>this.restart()),this.btnExit=S("button","sp-btn sp-exit","Library"),this.btnExit.addEventListener("click",()=>this.exit());const c=S("label","sp-speed");c.append(S("span",null,"Speed")),this.speedInput=S("input"),this.speedInput.type="range",this.speedInput.min="25",this.speedInput.max="125",this.speedInput.step="5",this.speedInput.value="100",this.speedVal=S("span","sp-speed-val","100%"),this.speedInput.addEventListener("input",()=>this._setSpeed(Number(this.speedInput.value)/100)),c.append(this.speedInput,this.speedVal),r.append(this.btnPause,this.btnRestart,c,this.btnExit),e.append(t,this.timeline,o,r),this.container.appendChild(e),this._ro=new ResizeObserver(()=>this._resize()),this._ro.observe(o),this._ro.observe(this.timeline)}_resize(){const e=window.devicePixelRatio||1,t=this.stage.getBoundingClientRect();this._w=Math.max(200,t.width),this._h=Math.max(160,t.height),this.canvas.width=Math.round(this._w*e),this.canvas.height=Math.round(this._h*e),this.canvas.style.width=this._w+"px",this.canvas.style.height=this._h+"px",this._dpr=e;const s=this.timeline.getBoundingClientRect();this.timeline.width=Math.round(Math.max(100,s.width)*e),this.timeline.height=Math.round(Math.max(10,s.height)*e)}start(e,t,s){var c,l;this.song=e,this.chart=t,this.opts={mode:"learn",difficulty:"hard",...s},this.settings=_t(),this.progress=vt(e.id),this.preset=ce[t.tuningKey],this.beatSec=60/t.tempo,this.notes=t.notes.map((d,h)=>({...d,i:h,sec:d.start*this.beatSec,durSec:d.dur*this.beatSec})),this.phrases=t.phrases.map(d=>({...d,sec:d.start*this.beatSec,endSec:d.end*this.beatSec})),this.endSec=t.totalBeats*this.beatSec;{const d=t.meter,h=d.num%3===0&&d.num>3;this._clickSec=(h?3*(4/d.den):4/d.den)*this.beatSec;const u=d.num*(4/d.den)*this.beatSec,p=Math.round(u/this._clickSec);this._countInSec=p>=3?u:u*2}this._barStartSecs=new Set(t.bars.map(d=>Math.round(d.start*this.beatSec*1e3)));const n=this.opts.mode;let a=1;n==="riff"&&(a=(((c=this.opts.riff)==null?void 0:c.speed)??100)/100),this.speedInput.value=String(Math.round(a*100)),this.speedVal.textContent=`${Math.round(a*100)}%`,this.speed=a,this.title=e.title||t.title,this.hudTitle.textContent=this.title;const o=n==="learn"?"Learn a Song":n==="score"?`Score Attack · ${ke[this.opts.difficulty].label}`:"Riff Repeater";this.hudSub.textContent=`${o} · ${t.key.label} · ${t.meter.text} · ${Math.round(t.tempo)} bpm`,this.stMult.box.style.display=n==="score"?"":"none",this.stStrikes.box.style.display=n==="score"?"":"none",this.stScore.box.style.display=n==="learn"?"none":"",document.addEventListener("keydown",this._onKey),this._resize();const r=this.deps.getCtx();(l=r==null?void 0:r.resume)==null||l.call(r),this._resetRun(),this._pausedAt=null,this._anchorSong=0,this.settings.tuningCheck&&n!=="riff"?this._showTuningCheck():this._beginPlay(),this._loop()}_resetRun(){const e=this.opts.mode;this.score=0,this.streak=0,this.bestStreak=0,this.multiplier=1,this.hits=0,this.misses=0,this.perfects=0,this.strikes=0,this.consecMiss=0,this.failed=!1,this._particles=[],this._popups=[];for(const t of this.notes)t.state="pending",t.frames=0,t.firstMatch=null,t.cents=null,t.holdFrames=0;for(const t of this.phrases)t.level=null,t.evaluated=!1,t.hits=0,t.total=0,t.faded=!1;if(e==="riff"){const t=this.opts.riff;this.rangeStart=this.phrases[t.from].sec,this.rangeEnd=this.phrases[t.to].endSec,this.loopCount=0,this.loopStats=[]}else this.rangeStart=0,this.rangeEnd=this.endSec;this._levelByKey={};for(let t=0;t<this.phrases.length;t++){const s=Fe(this.phrases[t]);s in this._levelByKey||(this._levelByKey[s]=this.progress.phraseLevels[s]??0)}}_levelFor(e){const t=this.opts.mode;if(t==="score")return ke[this.opts.difficulty].level;if(t==="riff"){const s=this.opts.riff.level;return s==="dynamic"?this._levelByKey[Fe(this.phrases[e])]:s}return this._levelByKey[Fe(this.phrases[e])]}_isMasterFade(e){const t=this.opts.mode;return t==="score"?!!ke[this.opts.difficulty].fade:t==="learn"&&this.settings.masterMode?!!this.progress.phraseMastered[Fe(this.phrases[e])]:!1}_beginPlay(){this._hideOverlay(),this._resetRun();const e=this.deps.getCtx();e&&!this._synth?this._synth=new Mt(e):e&&this._synth&&this._synth.ctx!==e&&(this._synth.dispose(),this._synth=new Mt(e)),this._applyVolumes(),this._seek(this.rangeStart-this._countInSec),this._state="playing",this.btnPause.textContent="Pause",this.btnPause.disabled=!1}_applyVolumes(){if(!this._synth)return;const e=this.settings;this._synth.setVolumes({guide:e.guide?e.guideVolume:0,backing:e.backing?e.backingVolume:0,click:e.click?e.clickVolume:0})}_now(){const e=this.deps.getCtx();return e&&e.state==="running"?e.currentTime:performance.now()/1e3}_clockIsCtx(){const e=this.deps.getCtx();return!!(e&&e.state==="running")}_seek(e){var t;this._anchorSong=e,this._anchorClock=this._now(),this._anchorIsCtx=this._clockIsCtx(),this._scheduledUntil=e,(t=this._synth)==null||t.stopAll(),this._nextBeat=Math.ceil(e/this._clickSec-1e-6)}get songSec(){if(this._state==="paused"||this._state!=="playing")return this._pausedAt??this._anchorSong??0;if(this._anchorIsCtx!==this._clockIsCtx()){const e=this._anchorSong;this._seek(e)}return this._anchorSong+(this._now()-this._anchorClock)*this.speed}_setSpeed(e){const t=this.songSec;this.speed=e,this.speedVal.textContent=`${Math.round(e*100)}%`,this._state==="playing"&&this._seek(t)}pause(){var e;this._state==="playing"&&(this._pausedAt=this.songSec,this._state="paused",(e=this._synth)==null||e.stopAll(),this.btnPause.textContent="Resume",this._showPauseMenu())}resume(){if(this._state!=="paused")return;this._hideOverlay();const e=this._pausedAt-2*this.beatSec;this._state="playing",this._pausedAt=null,this._seek(Math.max(this.rangeStart-this._countInSec,e)),this.btnPause.textContent="Pause"}restart(){this.chart&&(this._pausedAt=null,this._beginPlay())}exit(){var e;this.stop(),(e=this.onExit)==null||e.call(this)}stop(){var e;this._state="idle",(e=this._synth)==null||e.stopAll(),this._hideOverlay(),document.removeEventListener("keydown",this._onKey),this._raf&&cancelAnimationFrame(this._raf),this._raf=null}_handleKey(e){e.target&&(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")||(e.code==="Space"?(e.preventDefault(),this._state==="playing"?this.pause():this._state==="paused"&&this.resume()):e.key==="Escape"?this._state==="playing"?this.pause():this.exit():(e.key==="r"||e.key==="R")&&this.restart())}update(e){this._freq=e,this._freqTime=performance.now(),this._state==="tuning"?this._updateTuning(e):this._state==="playing"&&this._judge(e)}_evalSec(){return this.songSec-this.settings.latencyMs/1e3*this.speed}_visible(e){const s=this.phrases[e.phrase].level??this._levelFor(e.phrase);return e.minLevel<=s}_judge(e){const t=this._evalSec(),s=Si*this.speed,n=ds*this.speed,a=this.settings.tolerance;let o=null;e&&(o=69+12*Math.log2(e/440));for(const r of this.notes){if(r.state!=="pending"||r.sec<this.rangeStart-1e-6||r.sec>=this.rangeEnd-1e-6)continue;if(r.sec-s>t)break;if(!this._visible(r))continue;const c=r.sec+Math.max(Math.min(r.durSec,.6*this.speed),.12*this.speed)+n;if(t>c){this._registerMiss(r);continue}if(o==null)continue;const l=(o-r.midi)*100;if(Math.abs(l)<=a){r.firstMatch==null&&(r.firstMatch=t),r.frames++,r.cents=r.cents==null?l:r.cents*.6+l*.4;const d=r.durSec/this.speed<.18?1:2;r.frames>=d&&this._registerHit(r);break}}for(const r of this.notes)if(r.state==="hit"&&!(r.sec+r.durSec<t)){if(r.sec-s>t)break;r.holding=o!=null&&Math.abs((o-r.midi)*100)<=a}this._evaluatePhrases(t)}_registerHit(e){e.state="hit";const t=(e.firstMatch-e.sec)/this.speed,s=Math.abs(t)<.08&&Math.abs(e.cents??0)<20;e.grade=s?"perfect":"good",this.hits++,s&&this.perfects++,this.streak++,this.consecMiss=0,this.bestStreak=Math.max(this.bestStreak,this.streak),this.multiplier=Math.min(4,1+Math.floor(this.streak/10)),this.score+=(s?150:100)*this.multiplier;const n=this.phrases[e.phrase];n.hits++,n.total++;const a=this._notePos(e,0);this._burst(a.x,a.y,this._colorOf(e.string),s?22:12);let o=s?"Perfect":t<0?"Early":"Late";!s&&Math.abs(e.cents??0)>=20&&Math.abs(t)<.08&&(o=e.cents>0?"Sharp":"Flat"),this._popup(a.x,a.y-30,o,s?"#9fd8a4":"#f0d58a"),this.streak>0&&this.streak%25===0&&this._popup(this._w/2,this._h*.3,`${this.streak} note streak!`,"#f5f0e8",1.6)}_registerMiss(e){e.state="miss",this.misses++,this.streak=0,this.multiplier=1,this.consecMiss++;const t=this.phrases[e.phrase];t.total++;const s=this._notePos(e,0);this._popup(s.x,s.y-30,"Miss","#e48a8a"),this.opts.mode==="score"&&this.consecMiss>=3&&(this.consecMiss=0,this.strikes++,this._popup(this._w/2,this._h*.35,`STRIKE ${this.strikes}`,"#e06b6b",2),this.strikes>=ke[this.opts.difficulty].strikes&&(this.failed=!0,this._finish()))}_evaluatePhrases(e){const t=this.opts.mode;for(let s=0;s<this.phrases.length;s++){const n=this.phrases[s];if(n.level==null&&n.sec-At*this.speed<=this.songSec&&(n.level=this._levelFor(s),n.faded=this._isMasterFade(s)),n.evaluated||e<n.endSec+ds*this.speed+.05)continue;if(n.sec<this.rangeStart-1e-6||n.endSec>this.rangeEnd+1e-6){n.evaluated=!0;continue}if(n.evaluated=!0,n.total===0)continue;const a=n.hits/n.total;if(n.acc=a,t==="learn"||t==="riff"&&this.opts.riff.level==="dynamic"){const o=Fe(n),r=this._levelByKey[o];a>=.85&&r<J?(this._levelByKey[o]=r+1,this._popup(this._w/2,this._h*.22,"LEVEL UP","#a9c8ee",1.8)):a>=.9&&r===J?this.progress.phraseMastered[o]?n.faded&&(this.progress.phraseMasterCleared=this.progress.phraseMasterCleared||{},this.progress.phraseMasterCleared[o]=!0):(this.progress.phraseMastered[o]=!0,this._popup(this._w/2,this._h*.22,"PHRASE MASTERED","#c9b6ec",2)):a<.4&&r>0&&(this._levelByKey[o]=r-1,this._popup(this._w/2,this._h*.22,"Level down","#e8b98a",1.4))}}}_schedule(){var c;if(!this._synth||!this._clockIsCtx()||this._state!=="playing")return;const e=.3*this.speed,t=this._scheduledUntil,s=this.songSec+e;if(s<=t)return;const n=l=>this._anchorClock+(l-this._anchorSong)/this.speed,a=this._now(),o=this._clickSec;for(;this._nextBeat*o<s;){const l=this._nextBeat*o;if(l>=t-1e-6&&l<=this.rangeEnd+1e-6){const d=l<this.rangeStart-1e-6;if(this.settings.click||d){const h=d?!1:this._barStartSecs.has(Math.round(l*1e3)),u=n(l);u>=a-.01&&this._synth.click(u,h,d&&!this.settings.click?this.settings.clickVolume:null)}}this._nextBeat++}for(const l of this.notes){if(l.sec<t||l.sec>=s||l.sec<this.rangeStart-1e-6||l.sec>=this.rangeEnd-1e-6||!this._visible(l))continue;const d=n(l.sec);d>=a-.01&&this._synth.note(l.midi,d,l.durSec/this.speed)}const r=this.chart.chords;if(r.length>0)for(let l=0;l<r.length;l++){const d=r[l],h=d.start*this.beatSec;if(h<t||h>=s||h<this.rangeStart-1e-6||h>=this.rangeEnd-1e-6)continue;const u=(((c=r[l+1])==null?void 0:c.start)??this.chart.totalBeats)*this.beatSec,p=n(h);p>=a-.01&&this._synth.chord(d.symbol,p,Math.min(u,this.rangeEnd)/this.speed-h/this.speed)}else for(const l of this.chart.bars){const d=l.start*this.beatSec;if(d<t||d>=s||d<this.rangeStart-1e-6||d>=this.rangeEnd-1e-6)continue;const h=n(d);h>=a-.01&&this._synth.drone(this.chart.key.tonicPc,h,l.dur*this.beatSec/this.speed)}this._scheduledUntil=s}_loop(){this._raf&&cancelAnimationFrame(this._raf);const e=()=>{this._raf=requestAnimationFrame(e),this._state==="playing"&&(performance.now()-this._freqTime>100&&this._judge(null),this._schedule(),this._checkEnd()),this._render(),this._renderTimeline(),this._updateHud()};e()}_checkEnd(){const e=this.songSec;if(this.opts.mode==="riff"){e>=this.rangeEnd+.4*this.speed&&this._riffLoop();return}e>=this.endSec+1.2*this.speed&&this._finish()}_riffLoop(){const e=this.opts.riff;let t=0,s=0;for(const a of this.notes)a.sec<this.rangeStart-1e-6||a.sec>=this.rangeEnd-1e-6||(a.state==="hit"&&s++,(a.state==="hit"||a.state==="miss")&&t++);const n=t?s/t:0;if(this.loopCount++,this.loopStats.push({acc:n,speed:this.speed}),e.trainer&&n>=.9&&this.speed<1){const a=Math.min(1,Math.round((this.speed+.05)*100)/100);this.speed=a,this.speedInput.value=String(Math.round(a*100)),this.speedVal.textContent=`${Math.round(a*100)}%`,this._popup(this._w/2,this._h*.25,`Speed up → ${Math.round(a*100)}%`,"#a9c8ee",1.8)}this._popup(this._w/2,this._h*.4,`Loop ${this.loopCount}: ${Math.round(n*100)}%`,"#f5f0e8",1.6);for(const a of this.notes)a.sec<this.rangeStart-1e-6||a.sec>=this.rangeEnd-1e-6||(a.state="pending",a.frames=0,a.firstMatch=null,a.cents=null);for(const a of this.phrases)a.evaluated=!1,a.hits=0,a.total=0,a.level=null;this._saveDynamicLevels(),this._seek(this.rangeStart-2*this.beatSec)}_saveDynamicLevels(){(this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic")&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery(),os(this.song.id,this.progress))}_recomputeMastery(){var s;const e=Object.keys(this._levelByKey);if(e.length===0)return;let t=0;for(const n of e){let o=(this._levelByKey[n]??0)/J*100;this.progress.phraseMastered[n]&&(o=100),(s=this.progress.phraseMasterCleared)!=null&&s[n]&&(o=110),t+=o}this.progress.mastery=Math.round(t/e.length)}_finish(){var o;if(this._state==="results")return;this._pausedAt=this.songSec,this._state="results",this.btnPause.disabled=!0,(o=this._synth)==null||o.stopAll();const e=this.hits+this.misses,t=e?this.hits/e:0,s=this.progress;s.plays=(s.plays||0)+1,s.lastPlayed=Date.now(),s.bestAccuracy=Math.max(s.bestAccuracy||0,Math.round(t*100)),s.bestStreak=Math.max(s.bestStreak||0,this.bestStreak);let n=null,a=!1;if(this.opts.mode==="score"){const r=this.opts.difficulty;this.failed||(n=t>=.98?"platinum":t>=.9?"gold":t>=.75?"silver":t>=.5?"bronze":null),(s.bestScore[r]||0)<this.score&&(s.bestScore[r]=this.score,a=!0);const c={bronze:1,silver:2,gold:3,platinum:4};n&&c[n]>(c[s.medal[r]]||0)&&(s.medal[r]=n)}this.opts.mode==="learn"&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery()),os(this.song.id,s),this._showResults({acc:t,medal:n,newBest:a})}_colorOf(e){var t;return Mi((t=this.preset)==null?void 0:t.strings[e],e)}_geometry(){const e=this._w,t=this._h,s=this.preset?this.preset.strings.length:4,n=t<360,a=t*(n?.56:.6),o=t*.86,r=(o-a)/Math.max(1,s-1||1),c=o+r*.55,l={x:e/2,y:t*.04},d=e<520?7:9,h=Math.max(26,e*.08),u=(e-h-Math.max(12,e*.08))/d,p=(1/.1-1)/(At*this.speed);return{W:e,H:t,nStr:s,nearTop:a,nearBottom:o,rowH:r,floorY:c,vp:l,span:d,left:h,colW:u,k:p}}_project(e,t,s,n){const a=1/(1+Math.max(-.4/n.k,s)*n.k);return{x:n.vp.x+(e-n.vp.x)*a,y:n.vp.y+(t-n.vp.y)*a,f:a}}_rowY(e,t){return t.nearTop+e*t.rowH}_colX(e,t){return t.left+(e-this._cam+.5)*t.colW}_notePos(e,t){const s=this._geometry();return this._project(this._colX(e.offset,s),this._rowY(e.string,s),t,s)}_render(){const e=this.canvas.getContext("2d");if(!e||!this._w)return;const t=this._dpr||1;e.setTransform(t,0,0,t,0,0);const s=this._geometry(),{W:n,H:a}=s,o=e.createLinearGradient(0,0,0,a);if(o.addColorStop(0,"#111a2e"),o.addColorStop(.6,"#1a2744"),o.addColorStop(1,"#1e3a6e"),e.fillStyle=o,e.fillRect(0,0,n,a),!this.chart)return;const r=this.songSec,c=this._state==="playing"?this._evalSec():r,l=At*this.speed;let d=1/0,h=-1/0,u=null;for(const E of this.notes)if(!(E.sec+E.durSec<r-.2)){if(E.sec>r+l*.8)break;this._visible(E)&&(u===null&&E.offset>0&&(u=E.base),E.offset>0&&(d=Math.min(d,E.offset),h=Math.max(h,E.offset)))}let p=this._cam;d!==1/0&&(d-1<this._cam&&(p=Math.max(0,d-1)),h+1>this._cam+s.span&&(p=Math.max(0,h+1-s.span)),h<=s.span-1&&(p=0)),this._cam+=(p-this._cam)*.08,this._anchorBase=u??this._anchorBase??0;const m=E=>E-r,A=Math.floor(this._cam),D=Math.ceil(this._cam+s.span),C=this._project(this._colX(A-.5,s),s.floorY,0,s),y=this._project(this._colX(D+.5,s),s.floorY,0,s),x=this._project(this._colX(A-.5,s),s.floorY,l,s),v=this._project(this._colX(D+.5,s),s.floorY,l,s),g=e.createLinearGradient(0,x.y,0,C.y);g.addColorStop(0,"rgba(236,229,216,0)"),g.addColorStop(1,"rgba(236,229,216,0.07)"),e.fillStyle=g,e.beginPath(),e.moveTo(C.x,C.y),e.lineTo(y.x,y.y),e.lineTo(v.x,v.y),e.lineTo(x.x,x.y),e.closePath(),e.fill();const G=this._anchorBase;{const E=this._project(this._colX(G+.5,s),s.floorY,0,s),T=this._project(this._colX(G+8.5,s),s.floorY,0,s),k=this._project(this._colX(G+8.5,s),s.floorY,l*.6,s),$=this._project(this._colX(G+.5,s),s.floorY,l*.6,s),Q=e.createLinearGradient(0,$.y,0,E.y);Q.addColorStop(0,"rgba(196,154,42,0)"),Q.addColorStop(1,"rgba(196,154,42,0.14)"),e.fillStyle=Q,e.beginPath(),e.moveTo(E.x,E.y),e.lineTo(T.x,T.y),e.lineTo(k.x,k.y),e.lineTo($.x,$.y),e.closePath(),e.fill()}for(let E=A;E<=D+1;E++){const T=this._project(this._colX(E-.5,s),s.floorY,0,s),k=this._project(this._colX(E-.5,s),s.floorY,l,s),$=E-G===2||E-G===4||E-G===5||E-G===7;e.strokeStyle=$?"rgba(236,229,216,0.25)":"rgba(236,229,216,0.1)",e.lineWidth=1,e.beginPath(),e.moveTo(T.x,T.y),e.lineTo(k.x,k.y),e.stroke()}const w=Math.floor(r/this.beatSec),B=Math.ceil((r+l)/this.beatSec),L=this.chart.bars,M=new Set(L.map(E=>Math.round(E.start*1e3)));for(let E=w;E<=B;E++){const T=E*this.beatSec,k=m(T);if(k<-.05||k>l)continue;const $=M.has(Math.round(E*1e3)),Q=this._project(this._colX(A-.5,s),s.floorY,k,s),W=this._project(this._colX(D+.5,s),s.floorY,k,s);e.strokeStyle=$?"rgba(236,229,216,0.38)":"rgba(236,229,216,0.12)",e.lineWidth=$?2*Q.f+.5:1,e.beginPath(),e.moveTo(Q.x,Q.y),e.lineTo(W.x,W.y),e.stroke()}e.textAlign="left";for(const E of this.phrases){const T=m(E.sec);if(T<0||T>l)continue;const k=this._project(this._colX(D+.6,s),s.floorY,T,s);e.fillStyle="rgba(236,229,216,0.65)",e.font=`600 ${Math.max(9,14*k.f)}px ${te}`,e.fillText(E.name,Math.min(n-60,k.x+4),k.y-4)}const _=s.nStr;for(let E=0;E<_;E++){const T=this._rowY(E,s),k=this._project(this._colX(A-.5,s),T,0,s),$=this._project(this._colX(D+.5,s),T,0,s);e.strokeStyle=this._colorOf(E),e.globalAlpha=.85,e.lineWidth=2.5+(_-E)*.5,e.beginPath(),e.moveTo(k.x,T),e.lineTo($.x,T),e.stroke(),e.globalAlpha=1,e.fillStyle=this._colorOf(E),e.font=`700 13px ${te}`,e.textAlign="left",e.fillText(this.preset.strings[E].name,6,T+4)}e.textAlign="center",e.font=`600 11px ${te}`;for(let E=Math.max(0,A);E<=D;E++){const T=this._colX(E,s),k=E-G;e.fillStyle=k>=1&&k<=8?"rgba(232,206,140,0.9)":"rgba(236,229,216,0.4)",e.fillText(String(E),T,s.floorY+14)}e.fillStyle="rgba(232,206,140,0.9)",e.font=`600 11px ${te}`,e.textAlign="left",e.fillText(`${Yn(this._positionOfBase(G))} position`,10,38);const O=[];for(const E of this.notes)if(!(E.sec+E.durSec<r-.4*this.speed)){if(E.sec>r+l)break;E.sec<this.rangeStart-1e-6||E.sec>=this.rangeEnd-1e-6||this._visible(E)&&O.push(E)}for(let E=O.length-1;E>=0;E--)this._drawNote(e,O[E],r,s,l);if(this._drawPitchCursor(e,s,c),this._drawFx(e),this._state==="playing"&&r<this.rangeStart){const E=Math.ceil((this.rangeStart-r)/this._clickSec-1e-6);E>0&&(e.fillStyle="rgba(245,240,232,0.92)",e.font=`700 ${Math.min(96,a*.22)}px ${te}`,e.textAlign="center",e.fillText(String(E),n/2,a*.4))}const I=this.phrases.find(E=>r>=E.sec&&r<E.endSec);if(e.textAlign="left",e.fillStyle="rgba(236,229,216,0.85)",e.font=`600 13px ${te}`,I){const E=I.level??this._levelFor(this.phrases.indexOf(I)),T=this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic"?` · Level ${E}/${J}`:"";e.fillText(`${I.name}${T}${I.faded?" · MASTER MODE":""}`,10,20)}e.textAlign="right",e.fillText(`${hs(Math.max(0,r)/this.speed)} / ${hs(this.endSec/this.speed)}`,n-10,20)}_positionOfBase(e){const t=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];return t[Math.max(0,Math.min(t.length-1,Math.round(e)))]}_drawNote(e,t,s,n,a){const o=t.sec-s,r=t.sec+t.durSec-s,c=this._colorOf(t.string),l=this._rowY(t.string,n),d=t.offset===0,h=Math.floor(this._cam),u=Math.ceil(this._cam+n.span);let p=1;if(this.phrases[t.phrase].faded&&(p=Math.max(0,Math.min(1,(o/a-.35)/.25))),t.state==="miss"&&(p*=.35),p<=.01&&t.state!=="hit")return;if(e.save(),e.globalAlpha=p,t.durSec>.3*this.beatSec*2||t.durSec/this.speed>.35){const g=Math.max(0,o),G=Math.min(a,r);if(G>g){const w=d?null:this._colX(t.offset,n),B=d?null:n.colW*.22,L=d?null:this._project(w-B,l,g,n),M=d?null:this._project(w+B,l,g,n),_=d?null:this._project(w+B,l,G,n),O=d?null:this._project(w-B,l,G,n);if(e.fillStyle=c,e.globalAlpha=p*(t.state==="hit"?t.holding?.85:.45:.4),!d)e.beginPath(),e.moveTo(L.x,L.y),e.lineTo(M.x,M.y),e.lineTo(_.x,_.y),e.lineTo(O.x,O.y),e.closePath(),e.fill();else{const I=this._project(this._colX(h,n),l,g,n),E=this._project(this._colX(u,n),l,g,n),T=this._project(this._colX(h,n),l,G,n),k=this._project(this._colX(u,n),l,G,n);e.globalAlpha=p*.18,e.beginPath(),e.moveTo(I.x,I.y),e.lineTo(E.x,E.y),e.lineTo(k.x,k.y),e.lineTo(T.x,T.y),e.closePath(),e.fill()}e.globalAlpha=p}}if(t.state==="hit"){e.restore();return}o<-.02&&t.state;const A=Math.max(0,o);if(d){const g=this._project(this._colX(h+.1,n),l,A,n),G=this._project(this._colX(u-.1,n),l,A,n),w=n.rowH*.32*g.f+3;if(e.fillStyle=c,e.globalAlpha=p*.85,this._roundRect(e,g.x,g.y-w/2,G.x-g.x,w,w/2),e.fill(),e.globalAlpha=p,e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,18*g.f)}px ${te}`,e.textAlign="center",e.fillText("0",(g.x+G.x)/2,g.y+6*g.f),this.settings.showNoteNames&&g.f>.35){const B=Je(t.midi);e.fillStyle="rgba(255,255,255,0.85)",e.font=`600 ${Math.max(8,12*g.f)}px ${te}`,e.fillText(`${B.name}${B.octave}`,(g.x+G.x)/2+40*g.f,g.y-w)}e.restore();return}const D=this._project(this._colX(t.offset,n),l,A,n),C=this._project(this._colX(t.offset,n),n.floorY,A,n),y=n.colW*.78*D.f,x=Math.min(n.rowH*.8,n.colW*.6)*D.f+4;e.strokeStyle=c,e.globalAlpha=p*.35,e.lineWidth=Math.max(1,3*D.f),e.beginPath(),e.moveTo(D.x,D.y),e.lineTo(C.x,C.y),e.stroke(),e.fillStyle=c,e.globalAlpha=p*.25,e.beginPath(),e.ellipse(C.x,C.y,y*.45,3*D.f+1,0,0,Math.PI*2),e.fill(),e.globalAlpha=p;const v=e.createLinearGradient(0,D.y-x/2,0,D.y+x/2);if(v.addColorStop(0,"#f5f0e8"),v.addColorStop(.25,c),v.addColorStop(1,c),e.fillStyle=v,this._roundRect(e,D.x-y/2,D.y-x/2,y,x,Math.min(8,x/3)),e.fill(),e.strokeStyle=t.state==="miss"?"#e06b6b":"rgba(245,240,232,0.9)",e.lineWidth=Math.max(1,2*D.f),e.stroke(),e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,x*.62)}px ${te}`,e.textAlign="center",e.fillText(String(t.finger),D.x,D.y+x*.22),this.settings.showNoteNames&&D.f>.3){const g=Je(t.midi);e.fillStyle="rgba(255,255,255,0.9)",e.font=`600 ${Math.max(8,12*D.f)}px ${te}`,e.fillText(`${g.name}${g.octave}`,D.x,D.y-x/2-4*D.f)}e.restore()}_drawPitchCursor(e,t,s){if(!(this._freq&&performance.now()-this._freqTime<150))return;const a=69+12*Math.log2(this._freq/440);let o=null;for(const p of this.notes)if(!(p.state!=="pending"||!this._visible(p))&&!(p.sec+p.durSec<s-.2)){o=p;break}let r;if(o&&Math.abs(o.sec-s)<1.2*this.speed)r=o.string;else{r=0;const p=this.chart.openMidis;for(let m=p.length-1;m>=0;m--)if(a>=p[m]-.5){r=m;break}}const c=a-this.chart.openMidis[r];if(c<-1||c>20)return;const l=this._colX(c,t),d=this._rowY(r,t);let h="#c9d3e6",u="";if(o&&o.string===r){const p=(a-o.midi)*100;Math.abs(p)<=this.settings.tolerance?h="#8fd19a":h="#e8b25f",Math.abs(p)<150&&(u=`${p>0?"+":""}${Math.round(p)}¢`)}e.save(),e.shadowColor=h,e.shadowBlur=16,e.strokeStyle=h,e.lineWidth=3,e.beginPath(),e.arc(l,d,11,0,Math.PI*2),e.stroke(),e.restore(),u&&(e.fillStyle=h,e.font=`700 11px ${te}`,e.textAlign="center",e.fillText(u,l,d+26))}_roundRect(e,t,s,n,a,o){e.beginPath(),e.moveTo(t+o,s),e.arcTo(t+n,s,t+n,s+a,o),e.arcTo(t+n,s+a,t,s+a,o),e.arcTo(t,s+a,t,s,o),e.arcTo(t,s,t+n,s,o),e.closePath()}_burst(e,t,s,n){for(let a=0;a<n;a++){const o=Math.random()*Math.PI*2,r=1.5+Math.random()*4;this._particles.push({x:e,y:t,vx:Math.cos(o)*r,vy:Math.sin(o)*r-2,life:1,color:s})}}_popup(e,t,s,n,a=1){this._popups.push({x:e,y:t,text:s,color:n,life:1,scale:a})}_drawFx(e){for(const t of this._particles)t.x+=t.vx,t.y+=t.vy,t.vy+=.15,t.life-=.03,e.globalAlpha=Math.max(0,t.life),e.fillStyle=t.color,e.fillRect(t.x-2,t.y-2,4,4);this._particles=this._particles.filter(t=>t.life>0),e.textAlign="center";for(const t of this._popups)t.y-=.6,t.life-=.018,e.globalAlpha=Math.max(0,Math.min(1,t.life*1.5)),e.fillStyle=t.color,e.font=`800 ${Math.round(15*t.scale)}px ${te}`,e.fillText(t.text,t.x,t.y);this._popups=this._popups.filter(t=>t.life>0).slice(-14),e.globalAlpha=1}_renderTimeline(){const e=this.timeline,t=e.getContext("2d");if(!t||!this.chart)return;const s=this._dpr||1,n=e.width/s,a=e.height/s;t.setTransform(s,0,0,s,0,0),t.clearRect(0,0,n,a),t.fillStyle="#e2dace",t.fillRect(0,0,n,a);const o=this.endSec||1;for(let c=0;c<this.phrases.length;c++){const l=this.phrases[c],d=l.sec/o*n,h=l.endSec/o*n,u=l.level??this._levelFor(c),p=Fe(l),m=this.opts.mode==="learn"&&this.progress.phraseMastered[p],A=l.sec>=this.rangeStart-1e-6&&l.endSec<=this.rangeEnd+1e-6,D=.25+.75*(u/J);t.fillStyle=A?m?"#6b4c9a":l.evaluated&&l.acc!=null?l.acc>=.85?"#228b22":l.acc>=.5?"#c49a2a":"#b83a3a":"#5a6a88":"rgba(90,106,136,0.25)",t.fillRect(d+1,a-a*D,Math.max(1,h-d-2),a*D)}const r=Math.max(0,this.songSec)/o*n;t.fillStyle="#1a2744",t.fillRect(r-1,0,2,a)}_updateHud(){if(!this.chart||this._state==="idle")return;const e=(this.hits||0)+(this.misses||0);this.stScore.v.textContent=(this.score||0).toLocaleString(),this.stMult.v.textContent=`×${this.multiplier||1}`,this.stStreak.v.textContent=String(this.streak||0),this.stAcc.v.textContent=e?`${Math.round(this.hits/e*100)}%`:"—";const t=this.opts.mode==="score"?ke[this.opts.difficulty].strikes:0;this.stStrikes.v.textContent=t?`${"✕".repeat(this.strikes||0)}${"·".repeat(Math.max(0,t-(this.strikes||0)))}`:""}_hideOverlay(){this.overlay.classList.add("hidden"),this.overlay.replaceChildren()}_showOverlay(...e){this.overlay.replaceChildren(...e),this.overlay.classList.remove("hidden")}_showTuningCheck(){this._state="tuning";const e=S("div","sp-card");e.append(S("h3",null,"Tune Up")),e.append(S("p","sp-muted",`Play each open string. This song is arranged for ${this.preset.label}.`));const t=S("div","sp-tune-list");this._tuneRows=this.preset.strings.map((o,r)=>{const c=S("div","sp-tune-row"),l=S("span","sp-tune-name",`${o.name}${o.octave}`);l.style.color=this._colorOf(r);const d=S("div","sp-tune-meter"),h=S("div","sp-tune-needle");d.appendChild(h);const u=S("span","sp-tune-val","—");return c.append(l,d,u),t.appendChild(c),{row:c,needle:h,val:u,freq:o.frequency,okFrames:0,done:!1}}),e.appendChild(t);const s=S("div","sp-card-btns"),n=S("button","sp-btn sp-btn-primary","Start song");n.addEventListener("click",()=>this._beginPlay());const a=S("button","sp-btn","Always skip tuning");a.addEventListener("click",()=>{this.settings.tuningCheck=!1,ut(this.settings),this._beginPlay()}),s.append(n,a),e.appendChild(s),this._showOverlay(e)}_updateTuning(e){if(this._tuneRows){for(const t of this._tuneRows){if(!e)continue;const s=1200*Math.log2(e/t.freq);if(Math.abs(s)>80)continue;const n=Math.max(-50,Math.min(50,s));t.needle.style.left=`${50+n}%`,t.val.textContent=`${s>0?"+":""}${Math.round(s)}¢`,Math.abs(s)<8?t.okFrames++:t.okFrames=Math.max(0,t.okFrames-1),t.okFrames>12&&!t.done&&(t.done=!0,t.row.classList.add("ok"),t.val.textContent="✓ in tune")}this._tuneRows.every(t=>t.done)&&(this._tuneRows=null,setTimeout(()=>{this._state==="tuning"&&this._beginPlay()},600))}}_showPauseMenu(){const e=S("div","sp-card");e.append(S("h3",null,"Paused"));const t=S("div","sp-card-btns sp-card-btns--col"),s=S("button","sp-btn sp-btn-primary","Resume");s.addEventListener("click",()=>this.resume());const n=S("button","sp-btn","Restart");n.addEventListener("click",()=>this.restart());const a=S("button","sp-btn","Riff Repeater this phrase");a.addEventListener("click",()=>{var A;const p=this._pausedAt??0;let m=this.phrases.findIndex(D=>p>=D.sec&&p<D.endSec);m<0&&(m=0),this.stop(),(A=this.onRiffRequest)==null||A.call(this,this.song,m,m)});const o=S("button","sp-btn","Back to library");o.addEventListener("click",()=>this.exit()),t.append(s,n,a,o),e.appendChild(t);const r=S("label","sp-setting");r.append(S("span",null,"Latency offset"));const c=S("input");c.type="range",c.min="0",c.max="300",c.step="10",c.value=String(this.settings.latencyMs);const l=S("span",null,`${this.settings.latencyMs} ms`);c.addEventListener("input",()=>{this.settings.latencyMs=Number(c.value),l.textContent=`${c.value} ms`,ut(this.settings)}),r.append(c,l);const d=S("label","sp-setting");d.append(S("span",null,"Pitch tolerance"));const h=S("input");h.type="range",h.min="10",h.max="60",h.step="5",h.value=String(this.settings.tolerance);const u=S("span",null,`±${this.settings.tolerance}¢`);h.addEventListener("input",()=>{this.settings.tolerance=Number(h.value),u.textContent=`±${h.value}¢`,ut(this.settings)}),d.append(h,u),e.append(r,d),this._showOverlay(e)}_showResults({acc:e,medal:t,newBest:s}){const n=S("div","sp-card sp-results"),a=this.failed?"Song Failed":"Song Complete";n.append(S("h3",null,a)),n.append(S("div","sp-muted",this.title));const o=S("div","sp-res-grid"),r=(p,m)=>{const A=S("div","sp-res-item");A.append(S("div","sp-res-value",m),S("div","sp-res-label",p)),o.appendChild(A)};if(r("Accuracy",`${Math.round(e*100)}%`),r("Notes hit",`${this.hits}/${this.hits+this.misses}`),r("Best streak",String(this.bestStreak)),r("Perfect",String(this.perfects)),this.opts.mode==="score"&&r("Score",this.score.toLocaleString()),this.opts.mode==="learn"&&r("Mastery",`${this.progress.mastery}%`),n.appendChild(o),t){const p=S("div",`sp-medal sp-medal--${t}`,`${t.toUpperCase()} MEDAL`);n.appendChild(p)}s&&n.appendChild(S("div","sp-newbest","New high score!"));const c=S("div","sp-res-phrases");let l=null;this.phrases.forEach((p,m)=>{if(p.total===0)return;const A=p.hits/p.total;(!l||A<l.a)&&(l={i:m,a:A});const D=S("div","sp-res-phrase");D.title=`${p.name}: ${Math.round(A*100)}%`;const C=S("div","sp-res-phrase-fill");C.style.height=`${Math.max(6,A*100)}%`,C.style.background=A>=.85?"var(--green)":A>=.5?"var(--yellow)":"var(--red)",D.appendChild(C),c.appendChild(D)}),n.appendChild(c);const d=S("div","sp-card-btns"),h=S("button","sp-btn sp-btn-primary","Play again");if(h.addEventListener("click",()=>this.restart()),d.appendChild(h),l&&l.a<.9){const p=S("button","sp-btn",`Practice "${this.phrases[l.i].name}"`);p.addEventListener("click",()=>{var m;this.stop(),(m=this.onRiffRequest)==null||m.call(this,this.song,l.i,l.i)}),d.appendChild(p)}const u=S("button","sp-btn","Library");u.addEventListener("click",()=>this.exit()),d.appendChild(u),n.appendChild(d),this._showOverlay(n)}static noteFreq(e){return re(e)}}const Li={C:0,D:2,E:4,F:5,G:7,A:9,B:11},xi=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"],ki=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"],ve=[{name:"G",midi:55},{name:"D",midi:62},{name:"A",midi:69},{name:"E",midi:76}],Oi={G:0,D:1,A:2,E:3};function ge(i){const e=/^([A-Ga-g])([#b♯♭]?)(-?\d)$/.exec(i);if(!e)throw new Error(`Bad note "${i}"`);const t=e[2]==="#"||e[2]==="♯"?1:e[2]==="b"||e[2]==="♭"?-1:0;return(Number(e[3])+1)*12+Li[e[1].toUpperCase()]+t}function js(i,e=!1){return`${(e?ki:xi)[(i%12+12)%12]}${Math.floor(i/12)-1}`}function Ii(i,e=1){const t=[];for(const s of i.trim().split(/\s+/)){if(!s||s==="|")continue;let n=s,a=e,o=null;const r=n.indexOf(":");r>=0&&(a=Number(n.slice(r+1)),n=n.slice(0,r));let c=null;const l=n.indexOf("^");l>=0&&(c=Number(n.slice(l+1)),n=n.slice(0,l));const d=n.indexOf("@");if(d>=0&&(o=Oi[n.slice(d+1).toUpperCase()],n=n.slice(0,d)),n==="r"){t.push({midi:null,midis:[],beats:a,string:null,pos:null,flat:!1,rest:!0});continue}const h=n.split("+"),u=h.map(ge);t.push({midi:u[0],midis:u,beats:a,string:o,pos:c,flat:h.some(p=>/b|♭/.test(p.slice(1))),rest:!1})}return t}const us=19,ps=[1,1,1,2,2,3,3,4,5,5,6,6,7,8,8,9,9,10,10,11];function Ni(i){return i===-1||i===0?1:i===1||i===2?2:i===3||i===4?3:i===5||i===6?4:null}function gt(i){return ps[Math.max(0,Math.min(ps.length-1,i))]}function zi(i,e={}){const t=e.minPos??1,s=e.maxPos??11,n=i.filter(l=>!l.rest);if(n.length===0)return i;const a=n.map(l=>{const d=[],h=l.midis.length>1?Math.min(...l.midis):l.midi;for(let u=0;u<4;u++){if(l.string!=null&&l.string!==u)continue;const p=h-ve[u].midi;if(!(p<0)){if(p===0&&!e.noOpen){for(let m=1;m<=us;m++){const A=gt(m);A<t||A>s||l.pos!=null&&A!==l.pos||d.push({s:u,h:m,finger:0,cost:m>=5?.8:0,open:!0})}continue}for(let m=1;m<=us;m++){const A=gt(m);if(l.pos!=null?A!==l.pos:A<t||A>s)continue;const D=Ni(p-m);if(D==null)continue;let C=.04*m;const y=p-m;y===6&&(C+=1.2),y===-1&&(C+=.25),m===1&&(C+=.2),(m===6||m===9||m===11)&&(C+=.3),d.push({s:u,h:m,finger:D,cost:C,open:!1})}}}return d.length===0&&d.push({s:3,h:2,finger:4,cost:99,open:!1}),d}),o=a.map(l=>l.map(()=>({cost:1/0,prev:-1})));a[0].forEach((l,d)=>{o[0][d].cost=l.cost});for(let l=1;l<a.length;l++)for(let d=0;d<a[l].length;d++){const h=a[l][d];for(let u=0;u<a[l-1].length;u++){const p=o[l-1][u].cost;if(p===1/0)continue;const m=a[l-1][u];let A=Math.abs(h.s-m.s)*.3;if(h.h!==m.h){if(h.open)continue;A+=2+.08*Math.abs(h.h-m.h),h.s!==m.s&&(A+=1)}const D=p+h.cost+A;D<o[l][d].cost&&(o[l][d]={cost:D,prev:u})}}const r=a.length-1;let c=0;for(let l=1;l<o[r].length;l++)o[r][l].cost<o[r][c].cost&&(c=l);for(let l=r;l>=0;l--){const d=a[l][c],h=n[l];h.string=d.s,h.finger=d.finger,h.position=d.open?null:gt(d.h),h.offset=(h.midis.length>1?Math.min(...h.midis):h.midi)-ve[d.s].midi,c=o[l][c].prev}return i}const Pi=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Ki=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"],Ze={major:[2,2,1,2,2,2,1],minor:[2,1,2,2,1,2,2],harmonic:[2,1,2,2,1,3,1],melodic:[2,1,2,2,2,2,1]},$i={major:[4,3,5],minor:[3,4,5],dom7:[4,3,3,2],dim7:[3,3,3,3]};function Ke(i,e=!1,t=null){const s=`${(e?Ki:Pi)[i%12]}${Math.floor(i/12)-1}`;return t==null?s:`${s}:${t}`}function Ne(i,e,t){const s=[i];let n=i;for(let a=0;a<t;a++)n+=e[a%e.length],s.push(n);return s}function z(i,e="major",t=1,{flat:s=!1,beats:n=null,up:a=!0,down:o=!0}={}){const r=ge(i),c=7*t,l=Ne(r,Ze[e],c);let d=l.slice().reverse();if(e==="melodic"){const u=l[l.length-1];d=Ne(u,Ze.minor.slice().reverse().map(p=>-p),c)}return[...a?l:[],...o?d.slice(a?1:0):[]].map(u=>Ke(u,s,n)).join(" ")}function q(i,e="major",t=1,{flat:s=!1,beats:n=null}={}){const a=ge(i),o=$i[e],r=Ne(a,o,o.length*t);return[...r,...r.slice(0,-1).reverse()].map(l=>Ke(l,s,n)).join(" ")}function We(i,e="major",t=1,{flat:s=!1,beats:n=null}={}){const a=ge(i),o=7*t,r=Ne(a,Ze[e],o+2),c=[];for(let d=0;d<o-1;d++)c.push(r[d],r[d+2]);c.push(r[o]);const l=[];for(let d=o;d>=2;d--)l.push(r[d],r[d-2]);return[...c,...l.slice(1)].map(d=>Ke(d,s,n)).join(" ")}function ms(i,e="major",{flat:t=!1,beats:s=null}={}){const n=ge(i),a=Ne(n,Ze[e],7),o=[];for(const r of a)o.push(r,r+12);return o.map(r=>Ke(r,t,s)).join(" ")}function et(i,e,{beats:t=null}={}){const s=ge(i),n=ge(e),a=[];for(let r=s;r<=n;r++)a.push(r);return[...a,...a.slice(0,-1).reverse()].map(r=>Ke(r,!1,t)).join(" ")}function V(i,e){return Array.from({length:e},()=>i).join(" ")}function tt(i,e,t=null){return i.trim().split(/\s+/).map(s=>{const n=t==null?s:`${s.split(":")[0]}:${t}`;return V(n,e)}).join(" ")}const f=(i,e,t={})=>({title:i,notes:e,reps:4,bpm:60,mode:"hold",...t}),Ri={id:"beginner",title:"Beginner",subtitle:"Open strings, first fingers and first songs",tolerance:40,lessons:[{id:"b-a-string",title:"The A String",summary:"Your first sound. Bow the open A string with long, even strokes.",tips:["Hold the bow loosely, with a bent thumb opposite your middle finger.","Keep the bow halfway between the bridge and the fingerboard, parallel to the bridge.","Let the weight of your arm sink into the string. Don't press."],exercises:[f("Long open A","A4:4",{reps:8,holdSec:2}),f("A-string rhythm","A4 A4 A4 A4 A4:2 A4:2 A4:4",{mode:"tempo",reps:4,bpm:60})]},{id:"b-e-string",title:"The E String",summary:"The highest, brightest string. Lower your bow arm slightly to reach it.",tips:["Your bow arm sits at a different height for each string: highest for E, lowest for G.","The E string is thin, so use a little less weight than on A."],exercises:[f("Long open E","E5:4",{reps:8,holdSec:2}),f("E-string rhythm","E5 E5 E5 E5 E5:2 E5:2 E5:4",{mode:"tempo",reps:4}),f("A and E","A4:2 E5:2",{reps:6})]},{id:"b-d-string",title:"The D String",summary:"Move your bow arm up a level to the warm D string.",tips:["Raise the elbow together with the hand when you move to a lower string."],exercises:[f("Long open D","D4:4",{reps:8,holdSec:2}),f("D-string rhythm","D4 D4 D4 D4 D4:2 D4:2 D4:4",{mode:"tempo",reps:4}),f("D and A","D4:2 A4:2",{reps:6})]},{id:"b-g-string",title:"The G String",summary:"The lowest, darkest string. It needs the most arm weight and the slowest bow.",tips:["Raise your arm the most for the G string. Avoid touching the D string by accident."],exercises:[f("Long open G","G3:4",{reps:8,holdSec:2}),f("G-string rhythm","G3 G3 G3 G3 G3:2 G3:2 G3:4",{mode:"tempo",reps:4}),f("G and D","G3:2 D4:2",{reps:6})]},{id:"b-crossings",title:"Open String Crossings",summary:"Move smoothly between neighbouring strings using only your arm level.",tips:["Prepare the new arm level just before the string change.","Keep the bow speed steady through the crossing."],exercises:[f("Open string ladder","G3 D4 A4 E5 E5 A4 D4 G3",{reps:6,beats:2}),f("Pairs in time","G3 G3 D4 D4 A4 A4 E5 E5 | E5 E5 A4 A4 D4 D4 G3 G3",{mode:"tempo",reps:4,bpm:66}),f("Skipping strings","G3 A4 D4 E5 | E5 D4 A4 G3",{reps:4,beats:2})]},{id:"b-long-tones",title:"Long Tones & Bow Control",summary:"A beautiful tone comes from a steady bow. Hold each open string for a full bow.",tips:["Divide the bow evenly: reach the middle exactly halfway through the note.","Listen for a clear sound with no scratch or whistle."],exercises:[f("Four slow bows","G3:4 D4:4 A4:4 E5:4",{reps:3,holdSec:4}),f("Whole-bow rhythm","G3:4 D4:4 A4:4 E5:4 E5:4 A4:4 D4:4 G3:4",{mode:"tempo",reps:2,bpm:60})]},{id:"b-first-finger",title:"First Finger",summary:"Place your first finger a whole step above each open string.",tips:["Keep your left wrist straight and your fingertips curved.","Press with the fingertip just enough to stop the string.","On the A string, first finger plays B. On E it plays F♯, on D it plays E, on G it plays A."],exercises:[f("A string: A–B","A4 B4 A4 B4",{reps:6,beats:2}),f("E string: E–F♯","E5 F#5 E5 F#5",{reps:6,beats:2}),f("D string: D–E","D4 E4@D D4 E4@D",{reps:6,beats:2}),f("G string: G–A","G3 A3 G3 A3",{reps:6,beats:2})]},{id:"b-second-finger",title:"Second Finger (High 2)",summary:"Second finger goes right next to third finger’s spot, a whole step above first finger.",tips:['In D and A major, second finger is "high": C♯ on A, F♯ on D, B on G, G♯ on E.',"Leave first finger down while you add second finger."],exercises:[f("A string: A B C♯","A4 B4 C#5 B4",{reps:6,beats:2}),f("D string: D E F♯","D4 E4@D F#4 E4@D",{reps:6,beats:2}),f("E string: E F♯ G♯","E5 F#5 G#5 F#5",{reps:4,beats:2}),f("G string: G A B","G3 A3 B3 A3",{reps:4,beats:2})]},{id:"b-hot-cross-buns",title:"First Song: Hot Cross Buns",summary:"Your first melody, on the A string with fingers 0–1–2.",tips:["Count steadily. Each short note gets half a beat."],exercises:[f("Slowly, note by note","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{reps:3}),f("In time","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{mode:"tempo",reps:3,bpm:72})]},{id:"b-third-finger",title:"Third Finger",summary:"Third finger sits a half step above high second finger: D on A, G on D, C on G, A on E.",tips:["Third finger on A (D) should match the open D string an octave higher. Listen for that ring.","Keep fingers 1 and 2 down while you place 3."],exercises:[f("A string: up to D","A4 B4 C#5 D5 C#5 B4",{reps:4,beats:2}),f("D string: up to G","D4 E4@D F#4 G4 F#4 E4@D",{reps:4,beats:2}),f("Ringing D: open D, then 3rd finger D","D4:2 D5:2",{reps:6})]},{id:"b-mary-lamb",title:"Mary Had a Little Lamb",summary:"A classic tune for practising fingers 1, 2 and 3 on the A string.",tips:["Let each finger fall from above onto the string, like a hammer."],exercises:[f("Slowly","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{reps:2}),f("In time","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{mode:"tempo",reps:2,bpm:80})]},{id:"b-d-major",title:"D Major Scale",summary:"Your first scale: D string and A string, fingers 0-1-2-3.",tips:["The half steps are between 2 and 3 on each string: F♯–G and C♯–D. Keep those fingers touching.","Practise slowly with a drone in your ear. Play each note four times to settle the hand."],exercises:[f("Four on each note",tt(z("D4","major",1,{up:!0,down:!1}),4),{reps:1,bpm:80}),f("Up and down",z("D4"),{reps:4,beats:2}),f("In time",z("D4"),{mode:"tempo",reps:4,bpm:72})]},{id:"b-twinkle",title:"Twinkle, Twinkle, Little Star",summary:"A tune that uses the A and E strings with fingers up to 2.",tips:["Watch the string crossing between A and E: move the arm, not the wrist."],exercises:[f("Slowly","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{reps:2}),f("In time","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{mode:"tempo",reps:2,bpm:80})]},{id:"b-a-major",title:"A Major Scale",summary:"The same finger pattern, moved over to the A and E strings.",tips:["Half steps fall between 2 and 3 again: C♯–D and G♯–A."],exercises:[f("Up and down",z("A4"),{reps:4,beats:2}),f("In time",z("A4"),{mode:"tempo",reps:4,bpm:76})]},{id:"b-fourth-finger",title:"Fourth Finger",summary:"Your little finger plays the same note as the next open string.",tips:["Keep the 4th finger curved. Let the hand lean towards it rather than stretching.","Check it against the open string: the two should sound identical."],exercises:[f("A string 4 = open E","E5@A:2 E5:2",{reps:6}),f("D string 4 = open A","A4@D:2 A4:2",{reps:6}),f("G string 4 = open D","D4@G:2 D4:2",{reps:6}),f("Walk up with 4","A4 B4 C#5 D5 E5@A D5 C#5 B4",{reps:4,beats:2})]},{id:"b-ode-to-joy",title:"Ode to Joy",summary:"Beethoven’s famous theme in D major. The graduation piece for Level 1.",tips:["Notice the dotted rhythm at the end of each phrase: long–short–long."],exercises:[f("Slowly","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{reps:2}),f("In time","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{mode:"tempo",reps:3,bpm:84})]}]},Xi={id:"elementary",title:"Elementary",subtitle:"Finger patterns, all four strings, rhythm and new keys",tolerance:30,lessons:[{id:"e-g-major",title:"G Major Scale, Two Octaves",summary:"Use all four strings in one scale: from open G up to G on the E string.",tips:["On the E string, second finger is LOW (G natural), touching first finger."],exercises:[f("One octave",z("G3"),{reps:4,beats:2}),f("Two octaves",z("G3","major",2),{reps:3}),f("Two octaves in time",z("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-two",title:"Low Second Finger",summary:"Second finger slides back to touch first finger: C on A, F on D, B♭ on G, G on E.",tips:["Practise high and low 2 back to back. Feel the half-step difference.","Low 2 should touch the side of first finger."],exercises:[f("A string: C♯ vs C","B4 C#5 B4 C5",{reps:6,beats:2}),f("D string: F♯ vs F","E4@D F#4 E4@D F4",{reps:6,beats:2}),f("E string: G♯ vs G","F#5 G#5 F#5 G5",{reps:6,beats:2}),f("G string: B vs B♭","A3 B3 A3 Bb3",{reps:6,beats:2})]},{id:"e-c-major",title:"C Major Scale",summary:"Low 2 on the D and A strings, starting with third finger on the G string.",tips:["C major has no sharps: every 2nd finger is low except on the G string."],exercises:[f("Up and down",z("C4"),{reps:4,beats:2}),f("In time",z("C4"),{mode:"tempo",reps:4,bpm:84})]},{id:"e-lightly-row",title:"Lightly Row",summary:"A cheerful folk tune that crosses between the A and E strings.",tips:["Keep the bow close to the next string to make crossings easy."],exercises:[f("Slowly","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{reps:2}),f("In time","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{mode:"tempo",reps:3,bpm:92})]},{id:"e-eighths",title:"Rhythm: Eighth Notes",summary:"Two notes per beat. Use shorter bow strokes in the middle of the bow.",tips:['Count "1-and-2-and". Keep the bow strokes the same length.'],exercises:[f("Open strings in eighths",V("A4:0.5",8)+" "+V("E5:0.5",8)+" "+V("D4:0.5",8)+" "+V("G3:0.5",8),{mode:"tempo",reps:2,bpm:72}),f("D major in eighths",tt(z("D4"),2,.5),{mode:"tempo",reps:2,bpm:72})]},{id:"e-dotted",title:"Rhythm: Dotted & Long Notes",summary:"Dotted quarter + eighth, half notes and whole notes. Save bow on the short notes.",tips:["A dotted note lasts one and a half beats. Use more bow for it, less for the short note after it."],exercises:[f("Dotted A major","A4:1.5 B4:0.5 C#5:1.5 D5:0.5 E5:1.5 F#5:0.5 G#5:1.5 A5:0.5 | A5:2 E5:2 C#5:2 A4:2",{mode:"tempo",reps:3,bpm:72}),f("Long and short","G3:4 D4:2 D4 D4 A4:3 A4 E5:4",{mode:"tempo",reps:3,bpm:72})]},{id:"e-arpeggios",title:"First Arpeggios",summary:"Arpeggios outline a chord: root, third, fifth, octave.",tips:["Tune each note against the open strings: the root and fifth often match an open string."],exercises:[f("D major",q("D4"),{reps:4,beats:2}),f("A major",q("A4"),{reps:4,beats:2}),f("G major, two octaves",q("G3","major",2),{reps:3}),f("In time",q("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-one",title:"Low First Finger & F Major",summary:"First finger moves back a half step: B♭ on A, F on E, E♭ on D.",tips:["Low 1 sits close to the nut. Keep the rest of the hand in place."],exercises:[f("A string: B vs B♭","A4 B4 A4 Bb4",{reps:6,beats:2}),f("E string: F♯ vs F","E5 F#5 E5 F5",{reps:6,beats:2}),f("F major scale",z("F4","major",1,{flat:!0}),{reps:4,beats:2}),f("B♭ major scale",z("Bb3","major",1,{flat:!0}),{reps:4,beats:2})]},{id:"e-minor",title:"Minor Scales",summary:"Natural minor scales in A, E and D. They sound darker than major.",tips:["A minor uses the same notes as C major, but starts on A."],exercises:[f("A minor",z("A4","minor"),{reps:4,beats:2}),f("E minor",z("E4","minor"),{reps:4,beats:2}),f("D minor",z("D4","minor",1,{flat:!0}),{reps:4,beats:2}),f("A minor in time",z("A3","minor",2),{mode:"tempo",reps:2,bpm:84})]},{id:"e-crossing-patterns",title:"String Crossing Patterns",summary:"Alternate a fingered note with the neighbouring open string. Smooth, small arm motions.",tips:["Stay close to both strings. The motion comes from the arm, with a relaxed wrist."],exercises:[f("Rocking A–E","C#5 E5 B4 E5 A4 E5 B4 E5",{mode:"tempo",reps:4,bpm:76,beats:.5}),f("Rocking D–A","F#4 A4 E4@D A4 D4 A4 E4@D A4",{mode:"tempo",reps:4,bpm:76,beats:.5}),f("Across all four","G3 D4 A4 E5 A4 D4 | B3 D4 A4 E5 A4 D4",{mode:"tempo",reps:3,bpm:72,beats:.5})]},{id:"e-minuet",title:"Minuet in G",summary:"From the Notebook for Anna Magdalena Bach. Your first classical piece.",tips:["A minuet is a dance in 3: lean into beat one of every bar."],exercises:[f("Slowly","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{reps:2}),f("In time","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{mode:"tempo",reps:3,bpm:96})]},{id:"e-amazing-grace",title:"Amazing Grace",summary:"A slow hymn in 3/4 that sings on the D and G strings.",tips:["Connect the notes with a smooth bow change. Imagine singing it."],exercises:[f("In time","D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4@D | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | D5:3 | D5:2 B4 | D5:1.5 B4:0.5 D5:0.5 B4:0.5 | G4:2 D4 | E4@D:1.5 G4:0.5 G4:0.5 E4@D:0.5 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:3",{mode:"tempo",reps:2,bpm:80})]},{id:"e-speed",title:"Speed Builder",summary:"Play the same scale faster in three steps. Accuracy first, speed second.",tips:["Only move to the next tempo when you get 3 stars at the current one."],exercises:[f("G major 2 oct · ♩=72",z("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72}),f("G major 2 oct · ♩=88",z("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:88}),f("G major 2 oct · ♩=104",z("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:104})]}]},ji={id:"intermediate",title:"Intermediate",subtitle:"Third position, shifting, vibrato and double stops",tolerance:25,lessons:[{id:"i-third-position",title:"Third Position",summary:"Move the whole hand up so first finger plays where third finger used to be.",tips:["Your palm touches the edge of the violin body in third position: use it as a landmark.","The thumb moves with the hand. Keep it relaxed and opposite first/second finger."],exercises:[f("A string in 3rd","D5@A^3 E5@A^3 F#5@A^3 G5@A^3 F#5@A^3 E5@A^3",{reps:4,beats:2}),f("E string in 3rd","A5@E^3 B5@E^3 C#6@E^3 D6@E^3 C#6@E^3 B5@E^3",{reps:4,beats:2}),f("D string in 3rd","G4@D^3 A4@D^3 B4@D^3 C5@D^3 B4@D^3 A4@D^3",{reps:4,beats:2}),f("G string in 3rd","C4@G^3 D4@G^3 E4@G^3 F4@G^3 E4@G^3 D4@G^3",{reps:4,beats:2})]},{id:"i-shifting",title:"Shifting 1st ↔ 3rd",summary:"Slide the hand between positions on one finger, releasing pressure while you travel.",tips:["Lighten the finger during the shift, then press again on arrival.","Shift with the whole arm, thumb included. Don't stretch."],exercises:[f("Same-finger shift on A","B4@A^1:2 D5@A^3:2",{reps:8}),f("Same-finger shift on E","F#5@E^1:2 A5@E^3:2",{reps:8}),f("Shift on 2nd finger","C#5@A^1:2 E5@A^3:2",{reps:6}),f("Scale with a shift","A4 B4@A^1 C#5@A^1 D5@A^1 E5@A^3 F#5@A^3 G#5@A^3 A5@A^3 G#5@A^3 F#5@A^3 E5@A^3 D5@A^1 C#5@A^1 B4@A^1 A4",{reps:3})]},{id:"i-second-position",title:"Second Position",summary:"The in-between position: first finger plays C on the A string.",tips:["Second position has no landmark. Tune the first note carefully against an open string."],exercises:[f("C major in 2nd","C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2",{reps:4,beats:2}),f("Across strings in 2nd","F4@D^2 G4@D^2 A4@D^2 Bb4@D^2 C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2 C5@A^2 Bb4@D^2 A4@D^2 G4@D^2 F4@D^2",{reps:3})]},{id:"i-two-octave-scales",title:"Two-Octave Scales With Shifts",summary:"C, D and B♭ major across two octaves, shifting up for the top notes.",tips:["Plan the shift: it usually happens on the A or E string, from first to third position."],exercises:[f("C major, 2 octaves",z("C4","major",2),{reps:3}),f("D major, 2 octaves",z("D4","major",2),{reps:3}),f("B♭ major, 2 octaves",z("Bb3","major",2,{flat:!0}),{reps:3}),f("D major in time",z("D4","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:80})]},{id:"i-vibrato",title:"Vibrato Basics",summary:"A gentle rocking of the finger that warms the tone. The app checks the pitch wobble.",tips:["Start slowly: rock the finger back from the note (flat) and return to it.","Keep the thumb soft. The motion comes from the wrist or forearm, not from squeezing.","The app looks for a pitch wave of at least ±10 cents, centred on the note."],exercises:[f("Vibrato on 3rd finger","D5:4 G4:4 A5:4",{reps:2,holdSec:3,check:"vibrato"}),f("Vibrato on 2nd finger","C#5:4 F#4:4 G#5:4",{reps:2,holdSec:3,check:"vibrato"}),f("Vibrato in 3rd position","E5@A^3:4 F#5@A^3:4 G5@A^3:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"i-chromatic",title:"Chromatic Scale",summary:"Every half step from G to A on the E string. Trains fine finger placement.",tips:["Slide the same finger for sharps (1–1, 2–2…), keeping the fingers close to the string."],exercises:[f("G string",et("G3","D4"),{reps:2}),f("Full first position",et("G3","B5"),{reps:2})]},{id:"i-double-stops",title:"Double Stops",summary:"Play two strings at once. Balance the bow weight evenly between them.",tips:["Find the bow level where both strings sound equally.","Pitch detection can only follow one voice, so the app accepts either note. Listen for a ringing, beat-free sound."],exercises:[f("Open fifths","G3+D4:4 D4+A4:4 A4+E5:4",{reps:3,check:"double",holdSec:2}),f("Fingered + open","B4+E5:2 C#5+E5:2 D5+E5:2 E5+E5@A:2",{reps:3,check:"double",holdSec:1.5}),f("Sixths on D and A","F#4+D5:2 G4+E5:2 A4+F#5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"i-sixteenths",title:"Sixteenth Notes",summary:"Four notes per beat. Small, even strokes in the upper half of the bow.",tips:["Lock the left fingers to the bow. Both hands must change at exactly the same time."],exercises:[f("Each note four times",tt(z("D4","major",1),4,.25),{mode:"tempo",reps:2,bpm:66}),f("Running scale",z("G3","major",2,{beats:.25}),{mode:"tempo",reps:3,bpm:72})]},{id:"i-triplets",title:"Triplets & Syncopation",summary:"Three notes per beat, and accents off the beat.",tips:["For syncopation, place the long note between the clicks and feel the click underneath it."],exercises:[f("Triplet scale",tt(z("A4","major",1),3,1/3),{mode:"tempo",reps:2,bpm:72}),f("Syncopation","A4:0.5 B4 C#5 D5:0.5 | E5:0.5 F#5 G#5 A5:0.5 | A5:0.5 G#5 F#5 E5:0.5 | D5:0.5 C#5 B4 A4:0.5",{mode:"tempo",reps:3,bpm:72})]},{id:"i-arpeggios",title:"Two-Octave Arpeggios",summary:"Major and minor arpeggios across two octaves, with a shift at the top.",tips:["Each arpeggio note is a chord tone: listen for the open strings ringing in sympathy."],exercises:[f("G major",q("G3","major",2),{reps:3}),f("A major",q("A3","major",2),{reps:3}),f("D minor",q("D4","minor",2,{flat:!0}),{reps:3}),f("B♭ major",q("Bb3","major",2,{flat:!0}),{reps:3})]},{id:"i-minor-forms",title:"Harmonic & Melodic Minor",summary:"The raised 7th (harmonic) and raised 6th and 7th going up (melodic).",tips:["Harmonic minor has an augmented second: an extra-wide step between 6 and 7."],exercises:[f("A harmonic minor",z("A3","harmonic",2),{reps:2}),f("A melodic minor",z("A3","melodic",2),{reps:2}),f("G melodic minor",z("G3","melodic",2,{flat:!0}),{reps:2}),f("D harmonic minor",z("D4","harmonic",2,{flat:!0}),{reps:2})]},{id:"i-canon",title:"Canon Theme (Pachelbel)",summary:"Long, singing notes in D major. Ideal for tone, bow distribution and vibrato.",tips:["Use the whole bow on every half note. Add vibrato on the long notes once it feels natural."],exercises:[f("Bass-line melody","F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2",{mode:"tempo",reps:3,bpm:66}),f("Canon-style variation","D5 C#5 D5 D4 C#4 A4 E4@D F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4@D G4 F#4 E4@D",{mode:"tempo",reps:2,bpm:72})]},{id:"i-greensleeves",title:"Greensleeves",summary:"A haunting English tune in A minor. Shape each phrase like a sentence.",tips:["Use a little more bow on the high E and slightly less on the following notes."],exercises:[f("In time","A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4@D:2 A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3",{mode:"tempo",reps:2,bpm:96})]},{id:"i-ode-third",title:"Ode to Joy in Third Position",summary:"A familiar tune in a new place: the whole melody stays in third position.",tips:["Avoid open strings so the tone stays even. Your hand never leaves third position."],exercises:[f("In 3rd position","C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | C#5^3:1.5 B4^3:0.5 B4^3:2 | C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | B4^3:1.5 A4^3:0.5 A4^3:2",{mode:"tempo",reps:3,bpm:84})]}]},Qi={id:"advanced",title:"Advanced",subtitle:"High positions, three octaves, thirds, harmonics and speed",tolerance:18,lessons:[{id:"a-fifth-position",title:"Fourth & Fifth Positions",summary:"Climb higher on the E and A strings. The fingers get closer together as you go up.",tips:["Bring the thumb under the neck and let the elbow swing to the right as you go higher."],exercises:[f("E string, 4th position","B5@E^4 C#6@E^4 D6@E^4 E6@E^4 D6@E^4 C#6@E^4",{reps:4,beats:2}),f("E string, 5th position","C6@E^5 D6@E^5 E6@E^5 F6@E^5 E6@E^5 D6@E^5",{reps:4,beats:2}),f("A string, 5th position","F5@A^5 G5@A^5 A5@A^5 Bb5@A^5 A5@A^5 G5@A^5",{reps:4,beats:2})]},{id:"a-shift-ladder",title:"Shifting Ladder",summary:"Shift 1 → 3 → 5 and back on one string, with the same finger.",tips:["Shifts get shorter as you go higher. Hear the target note before you move."],exercises:[f("First finger ladder (A string)","B4@A^1:2 D5@A^3:2 F#5@A^5:2 D5@A^3:2",{reps:6}),f("Second finger ladder (E string)","G#5@E^1:2 B5@E^3:2 D6@E^5:2 B5@E^3:2",{reps:6}),f("Third finger ladder (D string)","G4@D^1:2 B4@D^3:2 D5@D^5:2 B4@D^3:2",{reps:6})]},{id:"a-three-octave-g",title:"Three-Octave G Major",summary:"The essential three-octave scale, from the open G to the very top of the E string.",tips:["Standard fingering: shift to 3rd on A, then 5th and 7th position on E. Keep the hand frame steady."],exercises:[f("Slowly",z("G3","major",3),{reps:2}),f("In time",z("G3","major",3,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-arps",title:"Three-Octave Arpeggios",summary:"Major and minor arpeggios through three octaves.",tips:["Shift on the note before the string change so the arrival note is secure."],exercises:[f("G major",q("G3","major",3),{reps:2}),f("G minor",q("G3","minor",3,{flat:!0}),{reps:2}),f("A major",q("A3","major",3),{reps:2})]},{id:"a-thirds",title:"Broken Thirds",summary:"Scales in broken thirds develop the hand frame and the ear.",tips:["Think of finger pairs: 1–3, 2–4. Keep the lower finger down while you play the upper one."],exercises:[f("G major thirds",We("G3","major",2),{reps:2}),f("D major thirds",We("D4","major",2),{reps:2}),f("Thirds in time",We("A3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-harmonics",title:"Natural Harmonics",summary:"Touch the string lightly at its midpoint, without pressing, for a flute-like tone.",tips:["The octave harmonic is exactly halfway along the string, where 4th position 3rd finger would be.","Use a fast, light bow near the fingerboard."],exercises:[f("Octave harmonics","G4@G:4 D5@D:4 A5@A:4 E6@E:4",{reps:3,check:"harmonic",holdSec:1.5}),f("Open string, then harmonic","A4:2 A5@A:2 E5:2 E6@E:2",{reps:4,check:"harmonic",holdSec:1})]},{id:"a-double-thirds",title:"Double Stops: Thirds & Sixths",summary:"Two fingered notes at once. Tune the lower note first, then fit the upper note to it.",tips:["Thirds are fingered 1–3 or 2–4. Sixths are 1–2, 2–3 or 3–4 on neighbouring strings."],exercises:[f("D major thirds","D4+F#4:2 E4+G4:2 F#4+A4:2 G4+B4:2 A4+C#5:2 B4+D5:2",{reps:3,check:"double",holdSec:1.5}),f("G major sixths","B3+G4:2 C4+A4:2 D4+B4:2 E4+C5:2 F#4+D5:2 G4+E5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"a-detache-etude",title:"Détaché Étude",summary:"An original study in even sixteenths, mixing scale runs and string crossings.",tips:["Play at the balance point of the bow. Every note should be the same length and volume."],exercises:[f("Étude · ♩=72","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:72,beats:.25}),f("Étude · ♩=96","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:96,beats:.25})]},{id:"a-vibrato-scale",title:"Vibrato on Every Note",summary:"Continuous vibrato through a slow scale, without stopping between notes.",tips:["Keep the vibrato going through the finger change: the next finger starts vibrating as it lands."],exercises:[f("D major with vibrato",z("D4","major",2),{reps:1,holdSec:1.8,check:"vibrato"}),f("Wider, slower vibrato","A4@D^3:4 B4@D^3:4 C#5@A^3:4 D5@A^3:4",{reps:2,holdSec:2.5,check:"vibrato"})]},{id:"a-bariolage",title:"Bariolage",summary:"Rapid alternation between a stopped note and an open string, like a Baroque prelude.",tips:["A small circular arm motion drives the crossing. The left hand only changes every few notes."],exercises:[f("A against open E",V("C#5 E5 A4 E5",2)+" "+V("D5 E5 B4 E5",2)+" "+V("C#5 E5 A4 E5",2)+" "+V("B4 E5 G#4 E5",2),{mode:"tempo",reps:2,bpm:76,beats:.25}),f("D against open A",V("F#4 A4 D4 A4",2)+" "+V("G4 A4 E4@D A4",2)+" "+V("F#4 A4 D4 A4",2)+" "+V("E4@D A4 C#4 A4",2),{mode:"tempo",reps:2,bpm:84,beats:.25})]},{id:"a-chromatic-shifts",title:"Two-Octave Chromatic Scale",summary:"Chromatic scale from D to D two octaves up, with shifts on the E string.",tips:["Keep half steps narrow. Upper half steps are smaller than you think."],exercises:[f("D to D",et("D4","D6"),{reps:2}),f("In time",et("D4","D6",{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-minor",title:"Three-Octave Melodic Minor",summary:"A melodic minor over three octaves: the scale that tests everything.",tips:["Remember: raised 6 and 7 on the way up, natural on the way down."],exercises:[f("A melodic minor",z("A3","melodic",3),{reps:2}),f("G melodic minor",z("G3","melodic",3,{flat:!0}),{reps:2})]},{id:"a-caprice",title:"Arpeggio Caprice",summary:"An original étude of broken chords through a chord progression.",tips:["Prepare the chord shape in the left hand before the bow arrives."],exercises:[f("Chord progression","G3 D4 B4 G5 B4 D4 | A3 E4 C5 A5 C5 E4 | A3 D4 A4 D5 A4 D4 | G3 D4 B4 G5 D5 B4 | C4 E4 C5 G5 E5 C5 | D4 F#4 C5 A5 F#5 D5 | G3 G4 D5 B5 G5 D5 | G3:2",{mode:"tempo",reps:2,bpm:80,beats:.5})]}]},Hi={id:"master",title:"Master",subtitle:"The top of the fingerboard, precision intonation and virtuosity",tolerance:12,lessons:[{id:"m-seventh-position",title:"Seventh Position & Beyond",summary:"The highest register of the E string, up to two octaves above open E.",tips:["Notes are very close together up here: let the fingers overlap slightly.","Bow closer to the bridge so the short string speaks clearly."],exercises:[f("7th position","E6@E^7 F#6@E^7 G6@E^7 A6@E^7 G6@E^7 F#6@E^7",{reps:4}),f("Up to E7","E6@E G#6@E B6@E E7@E B6@E G#6@E E6@E",{reps:3,beats:2})]},{id:"m-three-octave-scales",title:"Three-Octave Scales in Every Key",summary:"Major scales from A, B♭, C and D through three octaves, with a single fingering system.",tips:["Use the same shifting pattern for every key: change position on the same scale degrees."],exercises:[f("A major",z("A3","major",3),{reps:1}),f("B♭ major",z("Bb3","major",3,{flat:!0}),{reps:1}),f("C major",z("C4","major",3),{reps:1}),f("D major",z("D4","major",3),{reps:1}),f("A major in time",z("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-precision",title:"Precision Intonation",summary:"Pure intervals at a ±8 cent tolerance: fifths, fourths and octaves.",tips:["Play with a drone or against the open strings. Pure intervals have no beating."],exercises:[f("Octaves against open strings","G3:2 G4@D:2 D4:2 D5@A:2 A4:2 A5@E:2",{reps:3,tol:8}),f("Fifths and fourths","D4:2 A4@D:2 A4:2 E5@A:2 E5:2 B5:2 B5:2 E6:2",{reps:3,tol:8}),f("Leading notes","C#5:2 D5:2 G#5:2 A5:2 F#4:2 G4:2 B3:2 C4:2",{reps:3,tol:8})]},{id:"m-octaves",title:"Broken Octaves",summary:"Octaves with 1st and 4th fingers, keeping the frame of the hand fixed as it shifts.",tips:["Don't release the hand shape while shifting: the 1–4 frame travels as one unit."],exercises:[f("G major octaves",ms("G3","major"),{reps:2}),f("D major octaves",ms("D4","major"),{reps:2}),f("Double-stop octaves","G3+G4:2 A3+A4:2 B3+B4:2 C4+C5:2 D4+D5:2",{reps:2,check:"double",holdSec:1.5})]},{id:"m-arps-advanced",title:"Dominant & Diminished Arpeggios",summary:"Four-note arpeggios: dominant 7th and diminished 7th through three octaves.",tips:["Diminished 7ths are all minor thirds: the same finger spacing repeats all the way up."],exercises:[f("D dominant 7th",q("D4","dom7",2),{reps:2}),f("G diminished 7th",q("G3","dim7",3,{flat:!0}),{reps:2}),f("G major in time",q("G3","major",3,{beats:1/3}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-vibrato-high",title:"Expressive Vibrato up High",summary:"Narrow, fast vibrato on long notes in high positions.",tips:["Up high, use a narrower vibrato: the string is shorter, so small motions move the pitch more."],exercises:[f("Long notes, 5th–7th position","D6@E^5:4 E6@E^5:4 F#6@E^7:4 G6@E^7:4 A6@E^7:4",{reps:2,holdSec:3,check:"vibrato"}),f("Singing on the G string","D4@G:4 G4@G:4 B4@G:4 D5@G:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"m-velocity",title:"Velocity Étude",summary:"Original moto-perpetuo study: continuous sixteenths across the full range.",tips:["Practise in rhythms (long–short, short–long) away from the app, then return for a clean run."],exercises:[f("♩=96",z("G3","major",3,{beats:.25})+" "+q("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:96}),f("♩=120",z("G3","major",3,{beats:.25})+" "+q("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:120}),f("♩=132",z("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:132})]},{id:"m-lullaby",title:"Brahms Lullaby up High",summary:"A simple melody played entirely in high positions on the E string. Pure, sweet tone.",tips:["Stay on the E string. Shift slowly, with an expressive slide where the phrase allows."],exercises:[f("On the E string","B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 D6@E:0.5 G6@E F#6@E:1.5 E6@E:0.5 E6@E D6@E | A5@E:0.5 B5@E:0.5 C6@E A5@E A5@E:0.5 B5@E:0.5 C6@E:2 | A5@E:0.5 C6@E:0.5 F#6@E:0.5 E6@E:0.5 D6@E F#6@E G6@E:3",{mode:"tempo",reps:2,bpm:72})]},{id:"m-prelude",title:"Prelude in E (original)",summary:"A bariolage prelude in the Baroque style, crossing three strings at speed.",tips:["The open E rings throughout. Keep the bow arm relaxed and let the strings do the work."],exercises:[f("Prelude",V("E5 B4 G#4 B4",2)+" "+V("E5 C#5 A4 C#5",2)+" "+V("E5 D5@A B4 D5@A",2)+" "+V("E5 B4 G#4 B4",2)+" "+V("F#5 D#5 B4 D#5",2)+" E5:4",{mode:"tempo",reps:2,bpm:100,beats:.25})]},{id:"m-recital",title:"Master’s Recital",summary:"The final exam: a three-octave scale, arpeggio, thirds and a high-position melody at ±12 cents.",tips:["Warm up first. Treat it like a performance: one clean run counts."],exercises:[f("Three-octave D major",z("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),f("Three-octave D arpeggio",q("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),f("Thirds in D",We("D4","major",2,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),f("Cantabile","F#6@E^7:2 E6@E:1 D6@E:1 C#6@E:2 B5@E:2 A5@E:2 B5@E:2 C#6@E:4",{mode:"tempo",reps:2,bpm:60})]}]},st=[Ri,Xi,ji,Qi,Hi],ne=st.flatMap(i=>i.lessons.map(e=>({level:i,lesson:e}))),$t="vaw.lessons.progress.v1",Qs="vaw.lessons.settings.v1";function Hs(i,e){try{const t=localStorage.getItem(i);return t?JSON.parse(t):e}catch{return e}}function Rt(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}let ze=Hs($t,{});const Vs=(i,e)=>`${i}#${e}`;function _e(i,e){return ze[Vs(i,e)]||{stars:0,best:0,plays:0,last:0}}function Vi(i,e,t,s){const n=_e(i,e),a={stars:Math.max(n.stars,s),best:Math.max(n.best,t),plays:n.plays+1,last:Date.now()};return ze[Vs(i,e)]=a,Rt($t,ze),{improved:s>n.stars||t>n.best,record:a}}function qs(i){let e=0;return i.exercises.forEach((t,s)=>{e+=_e(i.id,s).stars}),{got:e,max:i.exercises.length*3}}function Ae(i){return i.exercises.every((e,t)=>_e(i.id,t).stars>=1)}function Tt(i){if(Ws().unlockAll)return!0;const e=ne.findIndex(t=>t.lesson.id===i);return e<=0?!0:Ae(ne[e-1].lesson)}function qi(){for(const i of ne)if(!Ae(i.lesson))return Tt(i.lesson.id)?i:null;return ne[ne.length-1]}function Wi(i){return{done:i.lessons.filter(Ae).length,total:i.lessons.length}}function Ui(){let i=0,e=0,t=0;for(const s of st)for(const n of s.lessons){Ae(n)&&i++;const a=qs(n);e+=a.got,t+=a.max}return{done:i,total:ne.length,stars:e,maxStars:t}}function Ji(){ze={},Rt($t,ze)}function Ws(){return{unlockAll:!1,waitMode:!1,tempoPct:100,drone:!1,click:!0,volume:.5,...Hs(Qs,{})}}function fs(i){Rt(Qs,i)}function F(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Yi=["open","1st","2nd","3rd","4th"],Zi=i=>`${i}${i===1?"st":i===2?"nd":i===3?"rd":"th"} position`,ea=[.6,.8,.95];function ta(i){return ea.filter(e=>i>=e-1e-9).length}function Dt(i,e=3){return"★".repeat(i)+"☆".repeat(Math.max(0,e-i))}function As(i){return i.rest?"Rest":i.midis.map(e=>js(e,i.flat)).join(" + ")}function sa(i,e){if(i.rest)return"Rest";const t=ve[i.string].name;return e==="harmonic"&&i.offset===12?`Harmonic on the ${t} string: touch lightly at the midpoint`:i.finger===0?`Open ${t} string`:`${t} string · ${Yi[i.finger]} finger · ${Zi(i.position)}`}const na=150,de=36,Us=330,He=300,Ce=i=>30+i*30,Ve=i=>de+Us*(1-Math.pow(2,-i/12));class ia{constructor(e){const t="http://www.w3.org/2000/svg";this.ns=t,this.svg=document.createElementNS(t,"svg"),this.svg.setAttribute("viewBox",`0 0 ${na} ${He+4}`),this.svg.classList.add("ls-fb"),this._add("path",{d:`M18 ${de} L132 ${de} L138 ${He} L12 ${He} Z`,class:"ls-fb-board"});for(const[s,n]of[[2,"I"],[5,"III"],[8,"V"],[12,"VII"]]){const a=Ve(s);this._add("line",{x1:16,x2:134,y1:a,y2:a,class:"ls-fb-pos"});const o=this._add("text",{x:4,y:a+3,class:"ls-fb-posname"});o.textContent=n}this._add("line",{x1:16,x2:134,y1:de,y2:de,class:"ls-fb-nut"}),ve.forEach((s,n)=>{this._add("line",{x1:Ce(n),x2:Ce(n),y1:de,y2:He,class:"ls-fb-string","stroke-width":2.4-n*.45});const a=this._add("text",{x:Ce(n),y:12,class:"ls-fb-strname"});a.textContent=s.name}),this.targetG=this._add("g",{}),this.ghost=this._add("circle",{r:7,class:"ls-fb-ghost",cx:-50,cy:-50}),e.appendChild(this.svg)}_add(e,t){const s=document.createElementNS(this.ns,e);for(const[n,a]of Object.entries(t))s.setAttribute(n,a);return this.svg.appendChild(s),s}_dotY(e){return e===0?de-11:(Ve(e-1)+Ve(e))/2}setTarget(e,t){if(this.targetG.innerHTML="",this._target=e&&!e.rest?e:null,!this._target)return;const s=Ce(e.string),n=t==="harmonic"&&e.offset===12,a=n?Ve(12):this._dotY(e.offset),o=document.createElementNS(this.ns,"circle");o.setAttribute("cx",s),o.setAttribute("cy",a),o.setAttribute("r",10),o.setAttribute("class",e.finger===0?"ls-fb-target open":n?"ls-fb-target harmonic":"ls-fb-target");const r=document.createElementNS(this.ns,"text");if(r.setAttribute("x",s),r.setAttribute("y",a+4),r.setAttribute("class","ls-fb-finger"),r.textContent=n?"◦":String(e.finger),this.targetG.append(o,r),e.midis.length>1){const c=Math.max(...e.midis);for(let l=e.string+1;l<4;l++){const d=c-ve[l].midi;if(d>=0&&d<=24){const h=o.cloneNode();h.setAttribute("cx",Ce(l)),h.setAttribute("cy",this._dotY(d)),h.setAttribute("class",d===0?"ls-fb-target open":"ls-fb-target"),this.targetG.appendChild(h);break}}}}setDetected(e,t){const s=this._target;if(!s||!e){this.ghost.setAttribute("cx",-50);return}const n=12*Math.log2(e/re(ve[s.string].midi));if(n<-.6||n>25){this.ghost.setAttribute("cx",-50);return}const a=n<=.5?de-11:de+Us*(1-Math.pow(2,-(n-.5)/12));this.ghost.setAttribute("cx",Ce(s.string)),this.ghost.setAttribute("cy",a),this.ghost.setAttribute("class",t?"ls-fb-ghost good":"ls-fb-ghost")}}class aa{constructor(e,t){this.container=e,this.deps=t,this.settings=Ws(),this.onPlayingChange=null,this.root=F("div","ls-root"),this.browserEl=F("div","ls-browser"),this.playerEl=F("div","ls-player hidden"),this.root.append(this.browserEl,this.playerEl),e.appendChild(this.root),this._run=null,this._synth=null,this._drone=null,this._demoUntil=0,this._renderBrowser()}get active(){return!!this._run&&this._run.state!=="done"}get listening(){return!this.playerEl.classList.contains("hidden")}_renderBrowser(){const e=this.browserEl;e.innerHTML="";const t=F("div","ls-top"),s=F("div","ls-top-title");s.append(F("div","ls-eyebrow","Violin Lessons"),F("h2","ls-h2","From open strings to mastery"));const n=Ui(),a=F("div","ls-stats");a.append(this._stat(`${n.done}/${n.total}`,"lessons"),this._stat(`${n.stars}/${n.maxStars}`,"stars"));const o=F("div","ls-top-actions"),r=qi(),c=F("button","ls-btn primary",n.done===0?"Start first lesson":"Continue");c.disabled=!r,c.addEventListener("click",()=>r&&this.openLesson(r.lesson.id));const l=F("label","ls-check"),d=F("input");d.type="checkbox",d.checked=this.settings.unlockAll,d.addEventListener("change",()=>{this.settings.unlockAll=d.checked,fs(this.settings),this._renderBrowser()}),l.append(d,document.createTextNode(" Unlock all lessons")),o.append(c,l),t.append(s,a,o),e.appendChild(t),st.forEach((p,m)=>{const A=F("section","ls-level"),D=F("div","ls-level-head"),C=Wi(p),y=F("div","ls-level-title");y.append(F("span","ls-level-num",`Level ${m+1}`),F("span","ls-level-name",p.title));const x=F("div","ls-level-sub",`${p.subtitle} · intonation target ±${p.tolerance}¢`),v=F("div","ls-bar"),g=F("div","ls-bar-fill");g.style.width=`${C.done/C.total*100}%`,v.appendChild(g);const G=F("div","ls-level-count",`${C.done}/${C.total}`);D.append(y,x,v,G),A.appendChild(D);const w=F("div","ls-grid");p.lessons.forEach(B=>{const L=ne.findIndex(T=>T.lesson.id===B.id),M=Tt(B.id),_=Ae(B),O=F("button",`ls-card${_?" done":""}${M?"":" locked"}${(r==null?void 0:r.lesson.id)===B.id?" current":""}`);O.disabled=!M;const I=qs(B),E=F("div","ls-card-top");E.append(F("span","ls-card-num",String(L+1)),F("span","ls-card-stars",M?Dt(Math.round(I.got/I.max*3)):"🔒")),O.append(E,F("div","ls-card-title",B.title),F("div","ls-card-sum",B.summary),F("div","ls-card-meta",`${B.exercises.length} exercises · ${I.got}/${I.max} ★`)),O.addEventListener("click",()=>this.openLesson(B.id)),w.appendChild(O)}),A.appendChild(w),e.appendChild(A)});const h=F("div","ls-foot"),u=F("button","ls-btn ghost","Reset lesson progress");u.addEventListener("click",()=>{confirm("Erase all lesson stars and progress?")&&(Ji(),this._renderBrowser())}),h.append(F("p","ls-foot-text","Tip: tune your violin in the Workstation tab before each session. Pitch detection works best in a quiet room with the microphone close to the violin."),u),e.appendChild(h)}_stat(e,t){const s=F("div","ls-stat");return s.append(F("div","ls-stat-v",e),F("div","ls-stat-n",t)),s}openLesson(e,t=null){const s=ne.find(n=>n.lesson.id===e);s&&(this._stopRun(),this.level=s.level,this.lesson=s.lesson,this.lessonIndex=ne.indexOf(s),t==null&&(t=s.lesson.exercises.findIndex((n,a)=>_e(e,a).stars<1),t<0&&(t=0)),this.browserEl.classList.add("hidden"),this.playerEl.classList.remove("hidden"),this._buildPlayer(),this.selectExercise(t),window.scrollTo({top:0}))}closeLesson(){var e;this._stopRun(),this._stopDrone(),(e=this._synth)==null||e.stopAll(),this.playerEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),this._renderBrowser()}_buildPlayer(){var x;const e=this.playerEl;e.innerHTML="";const t=this.lesson,s=F("div","ls-phead"),n=F("button","ls-btn ghost","‹ All lessons");n.addEventListener("click",()=>this.closeLesson());const a=F("div","ls-ptitles");if(a.append(F("div","ls-eyebrow",`Level ${st.indexOf(this.level)+1} · ${this.level.title} · Lesson ${this.lessonIndex+1}`),F("h2","ls-h2",t.title),F("p","ls-psum",t.summary)),s.append(n,a),e.appendChild(s),(x=t.tips)!=null&&x.length){const v=F("details","ls-tips");v.open=!0,v.appendChild(F("summary",null,"Teacher’s tips"));const g=F("ul");for(const G of t.tips)g.appendChild(F("li",null,G));v.appendChild(g),e.appendChild(v)}this.exTabs=F("div","ls-extabs"),e.appendChild(this.exTabs);const o=F("div","ls-main"),r=F("div","ls-stage");this.exTitle=F("div","ls-extitle"),this.exInfo=F("div","ls-exinfo");const c=F("div","ls-target");this.repEl=F("div","ls-rep"),this.noteEl=F("div","ls-note","–"),this.descEl=F("div","ls-desc",""),this.msgEl=F("div","ls-msg","Press Start, then play the note shown."),this.holdBar=F("div","ls-hold"),this.holdFill=F("div","ls-hold-fill"),this.holdBar.appendChild(this.holdFill),c.append(this.repEl,this.noteEl,this.descEl,this.holdBar,this.msgEl);const l=F("div","ls-meter");this.meterZone=F("div","ls-meter-zone"),this.meterNeedle=F("div","ls-meter-needle");const d=F("div","ls-meter-ticks");d.append(F("span",null,"♭ flat"),F("span",null,"in tune"),F("span",null,"sharp ♯")),l.append(this.meterZone,F("div","ls-meter-center"),this.meterNeedle),this.detEl=F("div","ls-detected","Listening…"),this.strip=F("div","ls-strip"),r.append(this.exTitle,this.exInfo,c,l,d,this.detEl,this.strip);const h=F("div","ls-side");this.fb=new ia(h);const u=F("div","ls-controls");this.btnStart=F("button","ls-btn primary big","Start"),this.btnStart.addEventListener("click",()=>this._toggleRun()),this.btnListen=F("button","ls-btn","▶ Listen"),this.btnListen.addEventListener("click",()=>this._listen()),this.btnTone=F("button","ls-btn","♪ Play note"),this.btnTone.addEventListener("click",()=>this._playCurrentNote()),this.btnSkip=F("button","ls-btn","Skip note"),this.btnSkip.addEventListener("click",()=>this._skipNote());const p=F("div","ls-ctl-row");p.append(this.btnListen,this.btnTone,this.btnSkip);const m=F("div","ls-opts");this.waitCb=this._checkbox(m,"Wait for me (no tempo)",this.settings.waitMode,v=>{this.settings.waitMode=v,this._persist(),this._prepareExercise()}),this._checkbox(m,"Drone on the key note",this.settings.drone,v=>{this.settings.drone=v,this._persist(),v?this._startDrone():this._stopDrone()}),this._checkbox(m,"Metronome click",this.settings.click,v=>{this.settings.click=v,this._persist()});const A=F("label","ls-range");this.tempoVal=F("span","ls-range-v");const D=F("input");D.type="range",D.min=50,D.max=150,D.step=5,D.value=this.settings.tempoPct,D.addEventListener("input",()=>{this.settings.tempoPct=Number(D.value),this._persist(),this._updateTempoLabel()}),A.append(F("span",null,"Tempo"),D,this.tempoVal),m.appendChild(A);const C=F("label","ls-range"),y=F("input");y.type="range",y.min=0,y.max=1,y.step=.05,y.value=this.settings.volume,y.addEventListener("input",()=>{this.settings.volume=Number(y.value),this._persist(),this._applyVolume()}),C.append(F("span",null,"Volume"),y,F("span","ls-range-v","")),m.appendChild(C),u.append(this.btnStart,p,m),h.appendChild(u),o.append(r,h),e.appendChild(o),this.resultEl=F("div","ls-result hidden"),e.appendChild(this.resultEl)}_checkbox(e,t,s,n){const a=F("label","ls-check"),o=F("input");return o.type="checkbox",o.checked=s,o.addEventListener("change",()=>n(o.checked)),a.append(o,document.createTextNode(` ${t}`)),e.appendChild(a),o}_persist(){fs(this.settings)}_renderExTabs(){this.exTabs.innerHTML="",this.lesson.exercises.forEach((e,t)=>{const s=_e(this.lesson.id,t),n=F("button",`ls-extab${t===this.exIndex?" active":""}${s.stars?" done":""}`);n.append(F("span","ls-extab-n",`${t+1}. ${e.title}`),F("span","ls-extab-s",Dt(s.stars))),n.addEventListener("click",()=>this.selectExercise(t)),this.exTabs.appendChild(n)})}selectExercise(e){this._stopRun(),this.exIndex=e,this.exercise=this.lesson.exercises[e],this._renderExTabs(),this._prepareExercise()}_tolerance(){return this.exercise.tol??this.level.tolerance}_mode(){return this.exercise.mode==="tempo"&&!this.settings.waitMode?"tempo":"hold"}_bpm(){return(this.exercise.bpm||60)*this.settings.tempoPct/100}_updateTempoLabel(){if(!this.tempoVal)return;const e=Math.round(this._bpm());this.tempoVal.textContent=`${this.settings.tempoPct}% · ♩=${e}`}_prepareExercise(){var o;this._stopRun();const e=this.exercise;this.notes=zi(Ii(e.notes,e.beats??1),e);const t=_e(this.lesson.id,this.exIndex);this.exTitle.textContent=e.title;const s=this._mode(),n=[s==="tempo"?`In tempo · ♩=${e.bpm}`:"Wait mode: hold each note in tune",`${e.reps} × through`,`±${this._tolerance()}¢`];e.check==="vibrato"&&n.push("vibrato required"),e.check==="double"&&n.push("double stops"),t.plays&&n.push(`best ${Math.round(t.best*100)}%`),this.exInfo.textContent=n.join(" · "),this._updateTempoLabel(),this.btnSkip.classList.toggle("hidden",s==="tempo"),this.seq=[];for(let r=0;r<e.reps;r++)this.notes.forEach((c,l)=>{s==="hold"&&c.rest||this.seq.push({note:c,rep:r,ni:l,result:null})});this._renderStrip(0);const a=(o=this.seq[0])==null?void 0:o.note;this._showTarget(a,0),this.msgEl.textContent=s==="tempo"?"Press Start. You get a one-bar count-in, then play along with the click.":"Press Start, then play each note. Hold it in tune until the bar fills.",this.msgEl.className="ls-msg",this.holdFill.style.width="0%",this.btnStart.textContent="Start",this.resultEl.classList.add("hidden"),this.settings.drone&&this._startDrone()}_renderStrip(e){var a;const t=this.seq[e],s=t?t.rep:0;this.strip.innerHTML="",this._chips=[],this.seq.forEach((o,r)=>{if(o.rep!==s)return;const c=F("span","ls-chip",o.note.rest?"𝄽":o.note.midis.map(l=>js(l,o.note.flat).replace(/\d$/,"")).join("+"));if(!o.note.rest&&o.note.finger!=null){const l=F("sub",null,o.note.finger===0?"0":String(o.note.finger));c.appendChild(l)}o.result==="clean"?c.classList.add("good"):o.result==="late"?c.classList.add("ok"):o.result==="miss"&&c.classList.add("bad"),r===e&&c.classList.add("current"),c.dataset.idx=r,this.strip.appendChild(c),this._chips[r]=c}),this._chipRep=s;const n=this._chips[e];n&&((a=n.scrollIntoView)==null||a.call(n,{block:"nearest",inline:"center"}))}_setCurrentChip(e){var n;const t=this.seq[e];if(!t)return;if(t.rep!==this._chipRep){this._renderStrip(e);return}for(const a of this.strip.querySelectorAll(".current"))a.classList.remove("current");const s=this._chips[e];s&&(s.classList.add("current"),(n=s.scrollIntoView)==null||n.call(s,{block:"nearest",inline:"center"}))}_colorChip(e){const t=this.seq[e],s=this._chips[e];!(t!=null&&t.result)||!s||t.rep!==this._chipRep||s.classList.add(t.result==="clean"?"good":t.result==="late"?"ok":"bad")}_showTarget(e,t){const s=this.seq[t];this.repEl.textContent=s?`Rep ${s.rep+1} of ${this.exercise.reps} · note ${s.ni+1} of ${this.notes.length}`:"",this.noteEl.textContent=e?As(e):"–",this.descEl.textContent=e?sa(e,this.exercise.check):"",this.fb.setTarget(e,this.exercise.check);const n=this._tolerance();this.meterZone.style.left=`${50-n}%`,this.meterZone.style.width=`${n*2}%`}_getSynth(){var t;const e=this.deps.getCtx();return e?(e.state!=="running"&&e.resume().catch(()=>{}),(!this._synth||this._synth.ctx!==e)&&((t=this._synth)==null||t.dispose(),this._synth=new Mt(e)),this._applyVolume(),this._synth):null}_applyVolume(){var t;const e=this.settings.volume;(t=this._synth)==null||t.setVolumes({guide:e,click:e,backing:e}),this._drone&&this._drone.gain.gain.setTargetAtTime(.09*e,this._drone.ctx.currentTime,.1)}_listen(){const e=this._getSynth();if(!e)return;this.active&&this._stopRun(),e.stopAll();const t=60/this._bpm();let s=e.ctx.currentTime+.15;for(const n of this.notes){const a=n.beats*t;if(!n.rest)for(const o of n.midis)e.note(o,s,a*.95,.22);s+=a}this._demoUntil=performance.now()+(s-e.ctx.currentTime)*1e3+300,this.msgEl.textContent="Listen to how it should sound…",this.msgEl.className="ls-msg"}_playCurrentNote(){var a;const e=this._getSynth();if(!e)return;const t=this.seq[((a=this._run)==null?void 0:a.idx)??0],s=t==null?void 0:t.note;if(!s||s.rest)return;const n=e.ctx.currentTime+.05;for(const o of s.midis)e.note(o,n,1.2,.25);this._demoUntil=performance.now()+1500}_startDrone(){var r;this._stopDrone();const e=this.deps.getCtx(),t=(r=this.notes)==null?void 0:r.find(c=>!c.rest);if(!e||!t)return;const n=43+(t.midi%12-7+12)%12,a=e.createGain();a.gain.value=1e-4,a.connect(e.destination);const o=[n,n-12].map(c=>{const l=e.createOscillator();return l.type="triangle",l.frequency.value=re(c),l.connect(a),l.start(),l});a.gain.setTargetAtTime(.09*this.settings.volume,e.currentTime,.3),this._drone={ctx:e,gain:a,oscs:o}}_stopDrone(){const e=this._drone;e&&(this._drone=null,e.gain.gain.setTargetAtTime(1e-4,e.ctx.currentTime,.1),setTimeout(()=>{for(const t of e.oscs)try{t.stop()}catch{}e.gain.disconnect()},500))}_toggleRun(){if(this._run&&this._run.state!=="done"){this._stopRun(),this._prepareExercise();return}this._startRun()}_startRun(){var s,n,a;this.resultEl.classList.add("hidden"),(s=this._synth)==null||s.stopAll(),this._demoUntil=0;for(const o of this.seq)o.result=null;const e=this._mode();this._renderStrip(0);const t={mode:e,idx:0,state:"playing",lastFrame:performance.now(),centsAll:[]};if(e==="tempo"){this._getSynth();const o=60/this._bpm();t.spb=o,t.countIn=4,t.t0=performance.now()/1e3+.3+t.countIn*o;let r=0;for(const c of this.seq)c.start=r*o,r+=c.note.beats,c.end=r*o,c.inTune=0,c.heard=0,c.frames=0,c.cents=[];t.totalBeats=r,t.clickBeat=-t.countIn}else this._resetHold(t);this._run=t,this.btnStart.textContent="Stop",this._showTarget((n=this.seq[0])==null?void 0:n.note,0),this.msgEl.textContent=e==="tempo"?"Count-in…":"Play the note shown.",this.msgEl.className="ls-msg",(a=this.onPlayingChange)==null||a.call(this,!0)}_resetHold(e){e.inTuneMs=0,e.wrongMs=0,e.silentMs=0,e.missed=!1,e.noteStart=performance.now(),e.window=[]}_stopRun(){var t,s;if(!this._run)return;const e=this._run.state!=="done";this._run=null,(t=this._synth)==null||t.stopAll(),this.btnStart&&(this.btnStart.textContent="Start"),e&&((s=this.onPlayingChange)==null||s.call(this,!1))}_skipNote(){const e=this._run;!e||e.mode!=="hold"||e.state!=="playing"||(this.seq[e.idx].result="miss",this._colorChip(e.idx),this._advanceHold())}_centsFrom(e,t){let s=null;for(const n of t.midis){const a=1200*Math.log2(e/re(n));(s==null||Math.abs(a)<Math.abs(s))&&(s=a)}return s}_showMeter(e,t,s){if(e==null||t==null){this.meterNeedle.classList.add("idle"),this.detEl.textContent="Listening…",this.fb.setDetected(null);return}const n=Math.max(-50,Math.min(50,t));this.meterNeedle.classList.remove("idle"),this.meterNeedle.style.left=`${50+n}%`,this.meterNeedle.classList.toggle("good",s);const a=Gt(e),o=Math.round(t);this.detEl.textContent=a?`You: ${a.name}${a.octave} · ${Math.abs(o)>99?"wrong note":`${o>0?"+":""}${o}¢`}`:"Listening…",this.fb.setDetected(e,s)}update(e){var a,o;const t=this._run,s=performance.now();if(s<this._demoUntil){this._showMeter(null,null,!1),t&&(t.lastFrame=s);return}if(!t||t.state!=="playing"){const r=(o=(a=this.seq)==null?void 0:a[(t==null?void 0:t.idx)??0])==null?void 0:o.note;if(r&&!r.rest&&e){const c=this._centsFrom(e,r);this._showMeter(e,c,Math.abs(c)<=this._tolerance())}else this._showMeter(null,null,!1);return}const n=Math.min(100,s-t.lastFrame);t.lastFrame=s,t.mode==="hold"?this._updateHold(e,n,s):this._updateTempo(e)}_updateHold(e,t,s){var m;const n=this._run,a=this.seq[n.idx],o=a.note,r=this.exercise,c=this._tolerance(),l=r.check==="vibrato",d=1e3*(r.holdSec??Math.max(.35,Math.min(1.2,o.beats*.5)));let h=null,u=!1;if(e&&(h=this._centsFrom(e,o),u=Math.abs(h)<=(l?c+30:c)),this._showMeter(e,h,u),!e)n.silentMs+=t,n.silentMs>250&&(n.inTuneMs=0,n.window=[]),n.wrongMs=Math.max(0,n.wrongMs-t);else if(u)for(n.silentMs=0,n.inTuneMs+=t,n.wrongMs=Math.max(0,n.wrongMs-t),n.window.push({t:s,cents:h});n.window.length&&s-n.window[0].t>d;)n.window.shift();else if(n.silentMs=0,n.wrongMs+=t,n.inTuneMs=Math.max(0,n.inTuneMs-t*2),n.wrongMs>350&&!n.missed&&(n.missed=!0),n.wrongMs>200){const A=Math.round(h);this.msgEl.className="ls-msg warn";let D;Math.abs(A)>=100?D=`That’s ${((m=Gt(e))==null?void 0:m.name)??"?"}. Aim for ${As(o)}.`:o.finger===0?D=`Open string is ${A>0?"sharp":"flat"} (${A>0?"+":""}${A}¢): retune it in the Workstation tab.`:A>0?D=`Sharp (+${A}¢): move the finger back towards the scroll.`:D=`Flat (${A}¢): move the finger forward towards the bridge.`,this.msgEl.textContent=D}const p=Math.min(1,n.inTuneMs/d);if(this.holdFill.style.width=`${p*100}%`,this.holdFill.classList.toggle("good",p>0),n.inTuneMs>=d){if(l){const C=n.window.map(v=>v.cents),y=C.reduce((v,g)=>v+g,0)/(C.length||1),x=C.length?Math.max(...C)-Math.min(...C):0;if(x<20){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Good pitch. Now add vibrato (wobble ${Math.round(x)}¢, aim for 20¢+)`;return}if(Math.abs(y)>c){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Vibrato is off-centre (${Math.round(y)}¢). Rock back from the note, not past it.`;return}}const D=s-n.noteStart>d+5e3;for(const C of n.window)n.centsAll.push(C.cents);a.result=n.missed||D?"late":"clean",this.msgEl.className="ls-msg good",this.msgEl.textContent=a.result==="clean"?"Nice!":"Got it. Try to find it faster next time.",this._colorChip(n.idx),this._advanceHold()}}_advanceHold(){const e=this._run;if(e.idx++,this.holdFill.style.width="0%",e.idx>=this.seq.length){this._finish();return}this._resetHold(e),this._setCurrentChip(e.idx),this._showTarget(this.seq[e.idx].note,e.idx)}_updateTempo(e){var m,A,D;const t=this._run,s=(((A=(m=this.deps).getLatencyMs)==null?void 0:A.call(m))??80)/1e3,n=performance.now()/1e3,a=this._synth,o=a&&a.ctx.state==="running";for(;t.t0+t.clickBeat*t.spb<=n+.15&&t.clickBeat<=t.totalBeats;){const C=t.t0+t.clickBeat*t.spb,y=t.clickBeat<0;if(o&&C>=n-.02&&(this.settings.click||y)){const x=a.ctx.currentTime+(C-n);a.click(x,(t.clickBeat%4+4)%4===0,y?this.settings.volume:null)}t.clickBeat++}const r=n-t.t0;if(r<0){const C=Math.ceil(-r/t.spb);this.msgEl.textContent=`Count-in… ${C}`,this.msgEl.className="ls-msg";const y=(D=this.seq[0])==null?void 0:D.note;if(e&&y&&!y.rest){const x=this._centsFrom(e,y);this._showMeter(e,x,Math.abs(x)<=this._tolerance())}else this._showMeter(null,null,!1);return}let c=t.idx;for(;c<this.seq.length&&this.seq[c].end<=r;)c++;c!==t.idx&&c<this.seq.length&&(t.idx=c,this._showTarget(this.seq[c].note,c),this._setCurrentChip(c));const l=r-s,d=this._tolerance();let h=null,u=!1;const p=this.seq.find(C=>l>=C.start&&l<C.end);if(p&&!p.note.rest){const C=p.end-p.start,y=Math.min(.08,C*.25);e&&(h=this._centsFrom(e,p.note),u=Math.abs(h)<=d),l-p.start>=y&&(p.frames++,e&&p.heard++,u&&(p.inTune++,p.cents.push(h)))}for(this._showMeter(e,h,u),p&&!p.note.rest&&(this.holdFill.style.width=`${Math.min(100,(l-p.start)/(p.end-p.start)*100)}%`,this.holdFill.classList.toggle("good",u));t.scored==null||t.scored<this.seq.length;){const C=t.scored??0,y=this.seq[C];if(!y||l<y.end)break;if(y.note.rest)y.result="clean";else{const x=y.frames?y.inTune/y.frames:0,v=y.end-y.start<.2?.25:.4;y.result=x>=v?"clean":x>=v/2?"late":"miss",t.centsAll.push(...y.cents),this.msgEl.className=`ls-msg ${y.result==="clean"?"good":y.result==="miss"?"warn":""}`,this.msgEl.textContent=y.result==="clean"?"On it!":y.result==="late"?"Almost: hold it in tune for longer.":"Missed. Keep going!"}t.scored=C+1,this._colorChip(C)}(t.scored??0)>=this.seq.length&&this._finish()}_finish(){var x;const e=this._run;if(!e)return;e.state="done",(x=this.onPlayingChange)==null||x.call(this,!1),this.btnStart.textContent="Start";const t=this.seq.filter(v=>!v.note.rest),s=t.reduce((v,g)=>v+(g.result==="clean"?1:g.result==="late"?.5:0),0),n=t.length?s/t.length:0,a=ta(n),o=Ae(this.lesson),{improved:r}=Vi(this.lesson.id,this.exIndex,n,a),c=Ae(this.lesson);this._renderExTabs();const l=e.centsAll,d=l.length?l.reduce((v,g)=>v+g,0)/l.length:0,h=t.filter(v=>v.result==="clean").length,u=this.resultEl;u.innerHTML="";const p=F("div","ls-result-box");if(p.append(F("div","ls-result-stars",Dt(a)),F("div","ls-result-acc",`${Math.round(n*100)}%`),F("div","ls-result-line",`${h} of ${t.length} notes clean${r?" · new best!":""}`)),l.length>4){const v=Math.round(d);p.appendChild(F("div","ls-result-line",Math.abs(v)<=3?"Intonation: centred. Excellent.":`Intonation: you lean ${v>0?"sharp":"flat"} by about ${Math.abs(v)}¢.`))}let m;if(a===0?m='Keep going! Slow down, or use "Wait for me", and aim for 60% to earn a star.':a<3?m="Good work. Practise again for 3 stars: 95% clean notes.":m="Perfect! Try a faster tempo for extra challenge.",p.appendChild(F("p","ls-result-advice",m)),!o&&c){const v=ne[this.lessonIndex+1];p.appendChild(F("p","ls-result-unlock",v?`Lesson complete! Unlocked: ${v.lesson.title}`:"You have completed the entire course. Bravo, maestro!"))}const A=F("div","ls-result-btns"),D=F("button","ls-btn","Practise again");if(D.addEventListener("click",()=>{u.classList.add("hidden"),this._startRun()}),A.appendChild(D),this.exIndex+1<this.lesson.exercises.length){const v=F("button","ls-btn primary","Next exercise ›");v.addEventListener("click",()=>this.selectExercise(this.exIndex+1)),A.appendChild(v)}else{const v=ne[this.lessonIndex+1];if(v&&Tt(v.lesson.id)){const g=F("button","ls-btn primary","Next lesson ›");g.addEventListener("click",()=>this.openLesson(v.lesson.id,0)),A.appendChild(g)}}const y=F("button","ls-btn ghost","Close");y.addEventListener("click",()=>u.classList.add("hidden")),A.appendChild(y),p.appendChild(A),u.appendChild(p),u.classList.remove("hidden"),this.msgEl.className="ls-msg",this.msgEl.textContent="Finished. Press Start to go again."}pause(){this.active&&(this._stopRun(),this._prepareExercise()),this._stopDrone()}resume(){this.listening&&this.settings.drone&&this._startDrone()}}function nt(i){const e=((i==null?void 0:i.label)||"").toLowerCase();return/bluetooth|airpods|buds|hands-?free|\bbt\b|hfp|sco/.test(e)?"bluetooth":/usb|interface|scarlett|focusrite|irig|behringer|presonus|audient|motu|zoom|tascam|roland|boss|steinberg|line in|line-in|instrument|guitar|xlr|ux1|um2|evo|ssl/.test(e)?"usb":/headset|wired|headphone|earphone|earpiece|jack|3\.5|trrs|external/.test(e)?"wired":"builtin"}const oa={usb:"USB audio",wired:"Wired headset",bluetooth:"Bluetooth (adds latency)",builtin:"Built-in mic"};function ra(i,e){let t=i.label||`Input ${e+1}`;return t=t.replace(/^Default\s*[-–]\s*/i,"").replace(/^Communications\s*[-–]\s*/i,""),t}class ca{constructor(e){this.onDeviceChange=null,this.onChannelMode=null,this.onGainChange=null,this.el=document.createElement("div"),this.el.className="ip-root";const t=document.createElement("span");t.className="sb-label",t.textContent="Input",this.el.appendChild(t);const s=document.createElement("div");s.className="sb-dd ip-dd",this.dd=new H(s,{placeholder:"Microphone…",title:"Audio input"}),this.dd.onChange=c=>{var l;return(l=this.onDeviceChange)==null?void 0:l.call(this,c)},this.el.appendChild(s);const n=document.createElement("div");n.className="sb-dd ip-ch",this.ch=new H(n,{placeholder:"Channel",title:"Input channel"}),this.ch.setItems([{value:"mix",label:"Mix (L+R)"},{value:"left",label:"Left / In 1"},{value:"right",label:"Right / In 2"}]),this.ch.value="mix",this.ch.onChange=c=>{var l;return(l=this.onChannelMode)==null?void 0:l.call(this,c)},this.chWrap=n,this.el.appendChild(n);const a=document.createElement("label");a.className="ip-gain",a.title="Input boost (useful for quiet line/USB inputs)";const o=document.createElement("input");o.type="range",o.min="0.25",o.max="4",o.step="0.05",o.value="1",this.gainInput=o;const r=document.createElement("span");r.textContent="×1.0",o.addEventListener("input",()=>{var c;r.textContent=`×${Number(o.value).toFixed(1)}`,(c=this.onGainChange)==null||c.call(this,Number(o.value))}),a.append(o,r),this.el.appendChild(a),this.meter=document.createElement("div"),this.meter.className="ip-meter",this.meterFill=document.createElement("div"),this.meterFill.className="ip-meter-fill",this.meter.appendChild(this.meterFill),this.el.appendChild(this.meter),this.hint=document.createElement("div"),this.hint.className="ip-hint",this.el.appendChild(this.hint),e.appendChild(this.el)}setDevices(e,t){this._inputs=e;const s=e.map((n,a)=>({value:n.deviceId,label:`${ra(n,a)}  ·  ${oa[nt(n)]}`}));this.dd.setItems(s),t&&s.some(n=>n.value===t)&&(this.dd.value=t),this._updateHint(t)}setCurrent(e){this.dd.value=e,this._updateHint(e)}setChannelCount(e){this.chWrap.classList.toggle("hidden",e<2)}setGain(e){this.gainInput.value=String(e),this.gainInput.dispatchEvent(new Event("input"))}_updateHint(e){var n;const t=(n=this._inputs)==null?void 0:n.find(a=>a.deviceId===e),s=t?nt(t):null;this.hint.textContent=s==="bluetooth"?"Bluetooth mics add a lot of delay. Use a wired or USB input for play-along.":s==="usb"?"USB input: pick the channel your instrument is plugged into.":""}updateLevel(e){const t=Math.max(0,Math.min(1,(e+60)/60));this.meterFill.style.width=`${t*100}%`,this.meterFill.classList.toggle("hot",e>-6)}}/*! Capacitor: https://capacitorjs.com/ - MIT License */var Se;(function(i){i.Unimplemented="UNIMPLEMENTED",i.Unavailable="UNAVAILABLE"})(Se||(Se={}));class Et extends Error{constructor(e,t,s){super(e),this.message=e,this.code=t,this.data=s}}const la=i=>{var e,t;return i!=null&&i.androidBridge?"android":!((t=(e=i==null?void 0:i.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||t===void 0)&&t.bridge?"ios":"web"},da=i=>{const e=i.CapacitorCustomPlatform||null,t=i.Capacitor||{},s=t.Plugins=t.Plugins||{},n=()=>e!==null?e.name:la(i),a=()=>n()!=="web",o=h=>{const u=l.get(h);return!!(u!=null&&u.platforms.has(n())||r(h))},r=h=>{var u;return(u=t.PluginHeaders)===null||u===void 0?void 0:u.find(p=>p.name===h)},c=h=>i.console.error(h),l=new Map,d=(h,u={})=>{const p=l.get(h);if(p)return console.warn(`Capacitor plugin "${h}" already registered. Cannot register plugins twice.`),p.proxy;const m=n(),A=r(h);let D;const C=async()=>(!D&&m in u?D=typeof u[m]=="function"?D=await u[m]():D=u[m]:e!==null&&!D&&"web"in u&&(D=typeof u.web=="function"?D=await u.web():D=u.web),D),y=(B,L)=>{var M,_;if(A){const O=A==null?void 0:A.methods.find(I=>L===I.name);if(O)return O.rtype==="promise"?I=>t.nativePromise(h,L.toString(),I):(I,E)=>t.nativeCallback(h,L.toString(),I,E);if(B)return(M=B[L])===null||M===void 0?void 0:M.bind(B)}else{if(B)return(_=B[L])===null||_===void 0?void 0:_.bind(B);throw new Et(`"${h}" plugin is not implemented on ${m}`,Se.Unimplemented)}},x=B=>{let L;const M=(..._)=>{const O=C().then(I=>{const E=y(I,B);if(E){const T=E(..._);return L=T==null?void 0:T.remove,T}else throw new Et(`"${h}.${B}()" is not implemented on ${m}`,Se.Unimplemented)});return B==="addListener"&&(O.remove=async()=>L()),O};return M.toString=()=>`${B.toString()}() { [capacitor code] }`,Object.defineProperty(M,"name",{value:B,writable:!1,configurable:!1}),M},v=x("addListener"),g=x("removeListener"),G=(B,L)=>{const M=v({eventName:B},L),_=async()=>{const I=await M;g({eventName:B,callbackId:I},L)},O=new Promise(I=>M.then(()=>I({remove:_})));return O.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await _()},O},w=new Proxy({},{get(B,L){switch(L){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return A?G:v;case"removeListener":return g;default:return x(L)}}});return s[h]=w,l.set(h,{name:h,proxy:w,platforms:new Set([...Object.keys(u),...A?[m]:[]])}),w};return t.convertFileSrc||(t.convertFileSrc=h=>h),t.getPlatform=n,t.handleError=c,t.isNativePlatform=a,t.isPluginAvailable=o,t.registerPlugin=d,t.Exception=Et,t.DEBUG=!!t.DEBUG,t.isLoggingEnabled=!!t.isLoggingEnabled,t},ha=i=>i.Capacitor=da(i),Me=ha(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),ct=Me.registerPlugin;class Xt{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,t){let s=!1;this.listeners[e]||(this.listeners[e]=[],s=!0),this.listeners[e].push(t);const a=this.windowListeners[e];a&&!a.registered&&this.addWindowListener(a),s&&this.sendRetainedArgumentsForEvent(e);const o=async()=>this.removeListener(e,t);return Promise.resolve({remove:o})}async removeAllListeners(){this.listeners={};for(const e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,t,s){const n=this.listeners[e];if(!n){if(s){let a=this.retainedEventArguments[e];a||(a=[]),a.push(t),this.retainedEventArguments[e]=a}return}n.forEach(a=>a(t))}hasListeners(e){var t;return!!(!((t=this.listeners[e])===null||t===void 0)&&t.length)}registerWindowListener(e,t){this.windowListeners[t]={registered:!1,windowEventName:e,pluginEventName:t,handler:s=>{this.notifyListeners(t,s)}}}unimplemented(e="not implemented"){return new Me.Exception(e,Se.Unimplemented)}unavailable(e="not available"){return new Me.Exception(e,Se.Unavailable)}async removeListener(e,t){const s=this.listeners[e];if(!s)return;const n=s.indexOf(t);n!==-1&&this.listeners[e].splice(n,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){const t=this.retainedEventArguments[e];t&&(delete this.retainedEventArguments[e],t.forEach(s=>{this.notifyListeners(e,s)}))}}const gs=i=>encodeURIComponent(i).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),Ds=i=>i.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class ua extends Xt{async getCookies(){const e=document.cookie,t={};return e.split(";").forEach(s=>{if(s.length<=0)return;let[n,a]=s.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");n=Ds(n).trim(),a=Ds(a).trim(),t[n]=a}),t}async setCookie(e){try{const t=gs(e.key),s=gs(e.value),n=e.expires?`; expires=${e.expires.replace("expires=","")}`:"",a=(e.path||"/").replace("path=",""),o=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${t}=${s||""}${n}; path=${a}; ${o};`}catch(t){return Promise.reject(t)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(t){return Promise.reject(t)}}async clearCookies(){try{const e=document.cookie.split(";")||[];for(const t of e)document.cookie=t.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}}ct("CapacitorCookies",{web:()=>new ua});const pa=async i=>new Promise((e,t)=>{const s=new FileReader;s.onload=()=>{const n=s.result;e(n.indexOf(",")>=0?n.split(",")[1]:n)},s.onerror=n=>t(n),s.readAsDataURL(i)}),ma=(i={})=>{const e=Object.keys(i);return Object.keys(i).map(n=>n.toLocaleLowerCase()).reduce((n,a,o)=>(n[a]=i[e[o]],n),{})},fa=(i,e=!0)=>i?Object.entries(i).reduce((s,n)=>{const[a,o]=n;let r,c;return Array.isArray(o)?(c="",o.forEach(l=>{r=e?encodeURIComponent(l):l,c+=`${a}=${r}&`}),c.slice(0,-1)):(r=e?encodeURIComponent(o):o,c=`${a}=${r}`),`${s}&${c}`},"").substr(1):null,Aa=(i,e={})=>{const t=Object.assign({method:i.method||"GET",headers:i.headers},e),n=ma(i.headers)["content-type"]||"";if(typeof i.data=="string")t.body=i.data;else if(n.includes("application/x-www-form-urlencoded")){const a=new URLSearchParams;for(const[o,r]of Object.entries(i.data||{}))a.set(o,r);t.body=a.toString()}else if(n.includes("multipart/form-data")||i.data instanceof FormData){const a=new FormData;if(i.data instanceof FormData)i.data.forEach((r,c)=>{a.append(c,r)});else for(const r of Object.keys(i.data))a.append(r,i.data[r]);t.body=a;const o=new Headers(t.headers);o.delete("content-type"),t.headers=o}else(n.includes("application/json")||typeof i.data=="object")&&(t.body=JSON.stringify(i.data));return t};class ga extends Xt{async request(e){const t=Aa(e,e.webFetchExtra),s=fa(e.params,e.shouldEncodeUrlParams),n=s?`${e.url}?${s}`:e.url,a=await fetch(n,t),o=a.headers.get("content-type")||"";let{responseType:r="text"}=a.ok?e:{};o.includes("application/json")&&(r="json");let c,l;switch(r){case"arraybuffer":case"blob":l=await a.blob(),c=await pa(l);break;case"json":c=await a.json();break;case"document":case"text":default:c=await a.text()}const d={};return a.headers.forEach((h,u)=>{d[u]=h}),{data:c,headers:d,status:a.status,url:a.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}}const Da=ct("CapacitorHttp",{web:()=>new ga});var Es;(function(i){i.Dark="DARK",i.Light="LIGHT",i.Default="DEFAULT"})(Es||(Es={}));var Bs;(function(i){i.StatusBar="StatusBar",i.NavigationBar="NavigationBar"})(Bs||(Bs={}));class Ea extends Xt{async setStyle(){this.unavailable("not available for web")}async setAnimation(){this.unavailable("not available for web")}async show(){this.unavailable("not available for web")}async hide(){this.unavailable("not available for web")}}ct("SystemBars",{web:()=>new Ea});const Ba="modulepreload",ba=function(i,e){return new URL(i,e).href},bs={},Ga=function(e,t,s){let n=Promise.resolve();if(t&&t.length>0){let o=function(d){return Promise.all(d.map(h=>Promise.resolve(h).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const r=document.getElementsByTagName("link"),c=document.querySelector("meta[property=csp-nonce]"),l=(c==null?void 0:c.nonce)||(c==null?void 0:c.getAttribute("nonce"));n=o(t.map(d=>{if(d=ba(d,s),d in bs)return;bs[d]=!0;const h=d.endsWith(".css"),u=h?'[rel="stylesheet"]':"";if(!!s)for(let A=r.length-1;A>=0;A--){const D=r[A];if(D.href===d&&(!h||D.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${d}"]${u}`))return;const m=document.createElement("link");if(m.rel=h?"stylesheet":Ba,h||(m.as="script"),m.crossOrigin="",m.href=d,l&&m.setAttribute("nonce",l),document.head.appendChild(m),h)return new Promise((A,D)=>{m.addEventListener("load",A),m.addEventListener("error",()=>D(new Error(`Unable to preload CSS for ${d}`)))})}))}function a(o){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=o,window.dispatchEvent(r),!r.defaultPrevented)throw o}return n.then(o=>{for(const r of o||[])r.status==="rejected"&&a(r.reason);return e().catch(a)})},Fa="__capgo_keep_url_path_after_reload",Bt="__capgo_history_stack__",Gs=100,Ca=typeof window<"u"&&typeof document<"u"&&typeof history<"u";if(Ca){const i=window;if(!i.__capgoHistoryPatched){i.__capgoHistoryPatched=!0;const e=()=>{try{if(i.__capgoKeepUrlPathAfterReload)return!0}catch{}try{return window.localStorage.getItem(Fa)==="1"}catch{return!1}},t=()=>{try{const g=window.sessionStorage.getItem(Bt);if(!g)return{stack:[],index:-1};const G=JSON.parse(g);return!G||!Array.isArray(G.stack)||typeof G.index!="number"?{stack:[],index:-1}:G}catch{return{stack:[],index:-1}}},s=(g,G)=>{try{window.sessionStorage.setItem(Bt,JSON.stringify({stack:g,index:G}))}catch{}},n=()=>{try{window.sessionStorage.removeItem(Bt)}catch{}},a=g=>{try{const G=g??window.location.href,w=new URL(G instanceof URL?G.toString():G,window.location.href);return`${w.pathname}${w.search}${w.hash}`}catch{return null}},o=(g,G)=>{if(g.length<=Gs)return{stack:g,index:G};const w=g.length-Gs,B=g.slice(w),L=Math.max(0,G-w);return{stack:B,index:L}},r=g=>{document.readyState==="complete"||document.readyState==="interactive"?g():window.addEventListener("DOMContentLoaded",g,{once:!0})};let c=!1,l=!1,d=!1;const h=()=>{if(!c)return;const g=t(),G=a();if(G){if(g.stack.length===0){g.stack.push(G),g.index=0,s(g.stack,g.index);return}(g.index<0||g.index>=g.stack.length)&&(g.index=g.stack.length-1),g.stack[g.index]!==G&&(g.stack[g.index]=G,s(g.stack,g.index))}},u=(g,G)=>{if(!c||l)return;const w=a(g);if(!w)return;let{stack:B,index:L}=t();B.length===0?(B.push(w),L=B.length-1):G?((L<0||L>=B.length)&&(L=B.length-1),B[L]=w):L>=B.length-1?(B.push(w),L=B.length-1):(B=B.slice(0,L+1),B.push(w),L=B.length-1),{stack:B,index:L}=o(B,L),s(B,L)},p=()=>{if(!c||l)return;const g=t();if(g.stack.length===0){h();return}const G=g.index>=0&&g.index<g.stack.length?g.index:g.stack.length-1,w=a();if(g.stack.length===1&&w===g.stack[0])return;const B=g.stack[0];if(!B)return;l=!0;try{history.replaceState(history.state,document.title,B);for(let _=1;_<g.stack.length;_+=1)history.pushState(history.state,document.title,g.stack[_])}catch{l=!1;return}l=!1;const L=g.stack.length-1,M=G-L;M!==0?history.go(M):(history.replaceState(history.state,document.title,g.stack[G]),window.dispatchEvent(new PopStateEvent("popstate")))},m=()=>{!c||d||(d=!0,r(()=>{d=!1,p()}))};let A=null,D=null;const C=()=>{if(!c||l)return;const g=a();if(!g)return;const G=t(),w=G.stack.lastIndexOf(g);w>=0?G.index=w:(G.stack.push(g),G.index=G.stack.length-1);const B=o(G.stack,G.index);s(B.stack,B.index)},y=()=>{A&&D||(A=history.pushState,D=history.replaceState,history.pushState=function(G,w,B){const L=A==null?void 0:A.call(history,G,w,B);return u(B,!1),L},history.replaceState=function(G,w,B){const L=D==null?void 0:D.call(history,G,w,B);return u(B,!0),L},window.addEventListener("popstate",C))},x=()=>{A&&(history.pushState=A,A=null),D&&(history.replaceState=D,D=null),window.removeEventListener("popstate",C)},v=g=>{if(c===g){c&&(h(),m());return}c=g,c?(y(),h(),m()):(x(),n())};window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload",g=>{var G;const w=g,B=(G=w==null?void 0:w.detail)===null||G===void 0?void 0:G.enabled;typeof B=="boolean"?(i.__capgoKeepUrlPathAfterReload=B,v(B)):(i.__capgoKeepUrlPathAfterReload=!0,v(!0))}),v(e())}}var Fs;(function(i){i[i.UNKNOWN=0]="UNKNOWN",i[i.UPDATE_NOT_AVAILABLE=1]="UPDATE_NOT_AVAILABLE",i[i.UPDATE_AVAILABLE=2]="UPDATE_AVAILABLE",i[i.UPDATE_IN_PROGRESS=3]="UPDATE_IN_PROGRESS"})(Fs||(Fs={}));var Cs;(function(i){i[i.UNKNOWN=0]="UNKNOWN",i[i.PENDING=1]="PENDING",i[i.DOWNLOADING=2]="DOWNLOADING",i[i.INSTALLING=3]="INSTALLING",i[i.INSTALLED=4]="INSTALLED",i[i.FAILED=5]="FAILED",i[i.CANCELED=6]="CANCELED",i[i.DOWNLOADED=11]="DOWNLOADED"})(Cs||(Cs={}));var ys;(function(i){i[i.OK=0]="OK",i[i.CANCELED=1]="CANCELED",i[i.FAILED=2]="FAILED",i[i.NOT_AVAILABLE=3]="NOT_AVAILABLE",i[i.NOT_ALLOWED=4]="NOT_ALLOWED",i[i.INFO_MISSING=5]="INFO_MISSING"})(ys||(ys={}));const fe=ct("CapacitorUpdater",{web:()=>Ga(()=>import("./web-DE2HDQtc.js"),[],import.meta.url).then(i=>new i.CapacitorUpdaterWeb)}),ya="https://github.com/lgkeroack/violin/releases/download/web-latest/update.json",va=1800*1e3,Ue="1.2.0";let bt=!1,Js=0,vs=null;function _s(i,e){const t=String(i).split(/[.-]/).map(n=>parseInt(n,10)||0),s=String(e).split(/[.-]/).map(n=>parseInt(n,10)||0);for(let n=0;n<Math.max(t.length,s.length);n++){const a=(t[n]||0)-(s[n]||0);if(a)return a}return 0}async function _a(){const i=await Da.get({url:`${ya}?t=${Date.now()}`,headers:{Accept:"application/json","Cache-Control":"no-cache"},responseType:"json"});if(i.status<200||i.status>=300)throw new Error(`manifest HTTP ${i.status}`);return typeof i.data=="string"?JSON.parse(i.data):i.data}async function ws(i){var e,t;if(!(bt||vs)){bt=!0,Js=Date.now();try{const s=await _a();if(!(s!=null&&s.version)||!(s!=null&&s.url))return;const n=await fe.current(),a=((e=n.bundle)==null?void 0:e.version)==="builtin"?Ue:(t=n.bundle)==null?void 0:t.version;if(_s(s.version,a)<=0)return;if(s.minNative&&_s(n.native,s.minNative)<0){i==null||i({needsApk:!0,version:s.version});return}const{bundles:o}=await fe.list();let r=o.find(c=>c.version===s.version&&c.status!=="error");r||(r=await fe.download({url:s.url,version:s.version,checksum:s.checksum||void 0})),await fe.next({id:r.id}),vs=r,i==null||i({version:s.version,notes:s.notes||"",apply:()=>fe.set({id:r.id})})}catch(s){console.warn("Live update check failed:",(s==null?void 0:s.message)||s)}finally{bt=!1}}}async function wa({onReady:i}={}){if(Me.isNativePlatform()){try{await fe.notifyAppReady()}catch(e){console.warn("notifyAppReady failed:",(e==null?void 0:e.message)||e)}ws(i),document.addEventListener("visibilitychange",()=>{!document.hidden&&Date.now()-Js>va&&ws(i)})}}async function Sa(){var i,e;if(!Me.isNativePlatform())return{bundle:Ue,native:"web"};try{const t=await fe.current();return{bundle:((i=t.bundle)==null?void 0:i.version)==="builtin"?Ue:(e=t.bundle)==null?void 0:e.version,native:t.native}}catch{return{bundle:Ue,native:"?"}}}function Ma({notify:i}={}){if(Me.isNativePlatform())return;const e=document.getElementById("install-btn");let t=null;if(window.addEventListener("beforeinstallprompt",o=>{o.preventDefault(),t=o,e==null||e.classList.remove("hidden")}),e==null||e.addEventListener("click",async()=>{t&&(t.prompt(),await t.userChoice.catch(()=>{}),t=null,e.classList.add("hidden"))}),window.addEventListener("appinstalled",()=>e==null?void 0:e.classList.add("hidden")),!("serviceWorker"in navigator))return;const s=!!navigator.serviceWorker.controller;let n=!1;navigator.serviceWorker.addEventListener("controllerchange",()=>{n||!s||(n=!0,window.location.reload())});const a=o=>{i==null||i({text:"A new version is ready.",action:"Reload",onAction:()=>o.postMessage("SKIP_WAITING")})};navigator.serviceWorker.register("./sw.js").then(o=>{o.waiting&&navigator.serviceWorker.controller&&a(o.waiting),o.addEventListener("updatefound",()=>{const r=o.installing;r==null||r.addEventListener("statechange",()=>{r.state==="installed"&&navigator.serviceWorker.controller&&a(r)})}),document.addEventListener("visibilitychange",()=>{document.hidden||o.update().catch(()=>{})})}).catch(o=>console.warn("Service worker registration failed:",o))}function Ys(i){var n;(n=document.querySelector(".app-update"))==null||n.remove();const e=document.createElement("div");e.className="app-update";const t=document.createElement("span");if(i.needsApk)t.textContent=`Version ${i.version} needs a newer app install. Download the latest APK from GitHub.`,e.appendChild(t);else{t.textContent=i.customText||`Update ${i.version} downloaded.`;const a=document.createElement("button");a.textContent=i.actionLabel||"Restart now",a.addEventListener("click",()=>{var o;return(o=i.apply)==null?void 0:o.call(i)}),e.append(t,a)}const s=document.createElement("button");s.className="secondary",s.textContent=i.needsApk?"OK":"Later",s.addEventListener("click",()=>e.remove()),e.appendChild(s),document.body.appendChild(e)}wa({onReady:Ys});Ma({notify:({text:i,action:e,onAction:t})=>Ys({version:"",customText:i,actionLabel:e,apply:t})});Sa().then(({bundle:i,native:e})=>{const t=document.getElementById("app-version");t&&(t.textContent=e==="web"?`v${i}`:`v${i} · app ${e}`)});const P=new cn,oe=new ln,Ta=new hn,La=document.getElementById("pitch-section"),xa=document.getElementById("tuning-section"),ka=document.getElementById("scale-section"),Oa=document.getElementById("trainer-section"),Ia=document.getElementById("metronome-section"),Na=document.getElementById("fingerboard-section"),za=document.getElementById("mixer-section"),Pa=new gn(La),jt=new Dn(xa),Lt=new wn(ka),he=new Sn(Oa),ie=new Tn(Ia),be=new bn(Na),j=new mn(za);jt.onTuningChange=i=>{be.setTuning(i),$e.setTuning(i)};const Zs=document.getElementById("song-browser-section"),en=document.getElementById("song-player-section"),$e=new Ci(Zs),De=new Ti(en,{getCtx:()=>P.ctx});let me="workstation";const we=new aa(document.getElementById("lessons-section"),{getCtx:()=>P.ctx,getLatencyMs:()=>_t().latencyMs});we.onPlayingChange=i=>{i?(Re(),tn()):sn()};let ae=null;async function tn(){try{"wakeLock"in navigator&&!ae&&(ae=await navigator.wakeLock.request("screen"),ae.addEventListener("release",()=>{ae=null}))}catch{}}function sn(){var i;(i=ae==null?void 0:ae.release)==null||i.call(ae),ae=null}function nn(i){Zs.classList.toggle("hidden",i),en.classList.toggle("hidden",!i),document.body.classList.toggle("playing-song",i)}const se=new ca($e.inputSlot);let Z=null,ye=new Set;function Ee(){return P.inputs.keys().next().value}function xt(i){const e=document.createElement("div");e.className="app-toast",e.textContent=i,document.body.appendChild(e),setTimeout(()=>e.classList.add("show"),10),setTimeout(()=>{e.classList.remove("show"),setTimeout(()=>e.remove(),400)},3200)}function Qt(i){var e,t,s;return((s=(t=(e=i==null?void 0:i.getAudioTracks)==null?void 0:e.call(i)[0])==null?void 0:t.getSettings)==null?void 0:s.call(t).deviceId)||null}async function it(i){const e=Ee();if(e==null)return!1;try{const t=await oe.getInputStream(i);return P.connectInputStream(e,t),Be=!0,Z=i||Qt(t),j.setInputDevice(e,Z),se.setCurrent(Z),se.setChannelCount(P.getInputChannelCount(e)),Pe(),!0}catch(t){return console.warn("Failed to open input:",t.message),xt("Could not open that input"),!1}}se.onDeviceChange=i=>{Re(),it(i)};se.onChannelMode=i=>{const e=Ee();e!=null&&P.setInputChannelMode(e,i)};se.onGainChange=i=>{const e=Ee();e!=null&&P.setInputGain(e,i)};async function Ka(i){j.updateDevices(i);const e=i.inputs.filter(a=>a.deviceId),t=e.filter(a=>!ye.has(a.deviceId)&&a.deviceId!=="default"),s=ye.size>0;ye=new Set(e.map(a=>a.deviceId)),se.setDevices(e,Z);const n=t.find(a=>["usb","wired"].includes(nt(a)));if(s&&n){await it(n.deviceId)&&xt(`Switched input to ${n.label||"external device"}`);return}Z&&!ye.has(Z)&&await it(void 0)&&xt("Input unplugged, using the default microphone")}$e.onPlay=(i,e,t)=>{Re(),nn(!0),tn(),requestAnimationFrame(()=>De.start(i,e,t))};De.onExit=()=>{nn(!1),sn(),$e.updateProgress()};De.onRiffRequest=(i,e,t)=>{$e.openRiff(i,e,t)};function an(i){if(i!==me){me==="songplay"&&De.active&&De.pause(),me==="lessons"&&we.pause(),i==="lessons"&&we.resume(),me=i;for(const e of document.querySelectorAll(".app-tab")){const t=e.dataset.tab===i;e.classList.toggle("active",t),e.setAttribute("aria-selected",String(t))}for(const e of document.querySelectorAll("[data-tab-panel]"))e.classList.toggle("hidden",e.dataset.tabPanel!==i);document.body.classList.toggle("tab-songplay",i==="songplay");try{localStorage.setItem("vaw.activeTab",i)}catch{}}}for(const i of document.querySelectorAll(".app-tab"))i.addEventListener("click",()=>an(i.dataset.tab));try{const i=localStorage.getItem("vaw.activeTab");(i==="songplay"||i==="lessons")&&an(i)}catch{}Lt.onScaleChange=i=>be.setScale(i);he.onStart=()=>{const i=Lt.scaleKey,e=Lt.rootPitchClass,t=jt.currentTuning;if(!i)return;const s=Mn(t,e,i,{octaves:he.octaves,direction:he.direction});s.length!==0&&(be.clearTrainerState(),he.beginSession(s))};he.onTargetChange=i=>{be.setTrainerTarget(i.stringIndex,i.positionIndex)};he.onHit=i=>{be.markTrainerHit(i.stringIndex,i.positionIndex)};he.onStop=()=>{be.clearTrainerState()};let R=null;ie.onStart=()=>{!R&&P.ctx&&(R=new Ls(P.ctx),R.onBeat=i=>{ie.flashBeat(i)}),R&&(R.bpm=ie.bpm,R.beatsPerMeasure=ie.beats,R.start())};ie.onStop=()=>{R==null||R.stop()};ie.onBpmChange=i=>{R&&(R.bpm=i)};ie.onTimeSigChange=i=>{R&&(R.beatsPerMeasure=i)};ie.onVolumeChange=i=>{R&&R.setVolume(i)};const Ht=new Map,Vt=new Map;let Ss=null,Ms=!1;async function qt(){Ms||(await P.init(),Ms=!0,Qa())}async function Wt(i){await qt();const e=P.createInput(),t=j.addInputStrip(e,i);if(Ht.set(e,new xs(t.meterCanvas)),i)try{const s=await oe.getInputStream(i);P.connectInputStream(e,s)}catch(s){console.warn("Input stream unavailable:",s.message)}return e}function $a(i){P.inputs.size<=1||(P.removeInput(i),j.removeInputStrip(i),Ht.delete(i))}async function Ra(i,e){try{const t=await oe.getInputStream(e);P.switchInputDevice(i,t),i===Ee()&&(Z=e,se.setCurrent(e),se.setChannelCount(P.getInputChannelCount(i)))}catch(t){console.error("Failed to switch input device:",t)}}async function on(i){try{await qt();const e=await P.addOutput(i);if(e===-1)return;const t=j.addOutputStrip(e,i);return Vt.set(e,new xs(t.meterCanvas)),e}catch(e){console.error("Failed to add output:",e)}}function Xa(i){P.outputs.size<=1||(P.removeOutput(i),j.removeOutputStrip(i),Vt.delete(i))}async function ja(i,e){try{await P.switchOutputDevice(i,e)}catch(t){console.error("Failed to switch output device:",t)}}function Qa(){if(Ss)return;let i=0;function e(){const t=me==="workstation",s=me==="songplay"&&De.active,n=me==="lessons"&&we.listening,a=n&&we.active;if(t){for(const[o,r]of Ht){const c=P.getInputLevel(o);r.draw(c.rmsDb,c.peakDb)}for(const[o,r]of Vt){const c=P.getOutputLevel(o);r.draw(c.rmsDb,c.peakDb)}}if(me==="songplay"&&!s&&i%3===0){const o=Ee();o!=null&&se.updateLevel(P.getInputLevel(o).rmsDb)}if(i++,s||a||(t||n)&&i%2===0){const{data:o,sampleRate:r}=P.getPitchData(),c=Ta.detect(o,r);t&&(Pa.update(c),jt.update(c),be.update(c),he.active&&he.update(c)),s&&De.update(c),n&&we.update(c)}t&&j.updateLatency(P.getLatency(),P.getBridgeLatency(),P.getLatencyBreakdown()),Ss=requestAnimationFrame(e)}e()}j.onAddInput=()=>Wt();j.onRemoveInput=i=>$a(i);j.onAddOutput=()=>on();j.onRemoveOutput=i=>Xa(i);j.onInputDeviceChange=(i,e)=>Ra(i,e);j.onOutputDeviceChange=(i,e)=>ja(i,e);j.onInputGainChange=(i,e)=>P.setInputGain(i,e);j.onOutputGainChange=(i,e)=>P.setOutputGain(i,e);j.onInputMuteToggle=i=>{const e=P.toggleInputMute(i);j.setInputMuted(i,e)};j.onOutputMuteToggle=i=>{const e=P.toggleOutputMute(i);j.setOutputMuted(i,e)};j.onBufferSizeChange=async i=>{const e=R==null?void 0:R._playing;R&&(R.stop(),R=null);const t=await P.reinitWithBufferSize(i);t&&(R=new Ls(t),R.onBeat=s=>{ie.flashBeat(s)},e&&(R.bpm=ie.bpm,R.beatsPerMeasure=ie.beats,R.start()))};var Ts;const Ha=((Ts=window.matchMedia)==null?void 0:Ts.call(window,"(pointer: coarse)").matches)??!1,at=document.getElementById("mic-btn");let Be=!1;function Re(){P.ctx&&P.ctx.state!=="running"&&P.ctx.resume().catch(()=>{}),Pe()}for(const i of["pointerdown","touchend","keydown"])window.addEventListener(i,Re,{passive:!0});function Pe(){const i=P.ctx&&P.ctx.state!=="running",e=!Be||i;at.classList.toggle("hidden",!e),at.textContent=Be?"Tap to start audio":"Enable microphone"}at.addEventListener("click",async()=>{Re(),Be||await rn(),Pe()});async function rn(){try{const i=await oe.getInputStream();let e=P.inputs.keys().next().value;e==null&&(e=await Wt()),P.connectInputStream(e,i),Be=!0,Z=Qt(i);try{const t=await oe.enumerate();j.updateDevices(t),ye=new Set(t.inputs.map(s=>s.deviceId).filter(Boolean)),se.setDevices(t.inputs.filter(s=>s.deviceId),Z),j.setInputDevice(e,Z)}catch{}}catch(i){console.warn("Microphone unavailable:",i.message),at.textContent="Microphone blocked: check permissions"}}async function Va(){var o,r;await qt();let i={inputs:[],outputs:[]};try{await oe.requestPermission(),i=await oe.enumerate()}catch(c){console.warn("Mic permission denied or unavailable:",c.message);try{i=await oe.enumerate()}catch{}}j.updateDevices(i),oe.listenForChanges(),oe.onDevicesChanged=c=>Ka(c),ye=new Set(i.inputs.map(c=>c.deviceId).filter(Boolean));const e=i.inputs.length>0?i.inputs[0].deviceId:void 0,t=i.outputs.length>0?i.outputs[0].deviceId:void 0;await Wt(e),Be=[...P.inputs.values()].some(c=>c.stream),!Be&&i.inputs.length>0&&await rn();const s=P.inputs.get(Ee());Z=Qt(s==null?void 0:s.stream)||e||null;const n=i.inputs.find(c=>["usb","wired"].includes(nt(c)));n&&n.deviceId!==Z&&await it(n.deviceId),se.setDevices(i.inputs.filter(c=>c.deviceId),Z),se.setChannelCount(P.getInputChannelCount(Ee()));const a=await on(t);if(Ha&&a!=null&&a!==-1){const c=P.toggleOutputMute(a);j.setOutputMuted(a,c)}Pe(),(r=(o=P.ctx)==null?void 0:o.addEventListener)==null||r.call(o,"statechange",Pe)}Va();export{Fs as A,Xt as W};
