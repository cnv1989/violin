(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const o of n)if(o.type==="childList")for(const a of o.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function t(n){const o={};return n.integrity&&(o.integrity=n.integrity),n.referrerPolicy&&(o.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?o.credentials="include":n.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(n){if(n.ep)return;n.ep=!0;const o=t(n);fetch(n.href,o)}})();let Zs=1;class xi{constructor(){this.ctx=null,this.mixBus=null,this.pitchAnalyser=null,this.bridgeNode=null,this.inputs=new Map,this.outputs=new Map}async init(){return this.ctx=new AudioContext({latencyHint:"interactive"}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode),this.ctx}createInput(){const e=Zs++,t=this.ctx.createGain(),s=this.ctx.createAnalyser();return s.fftSize=2048,s.smoothingTimeConstant=.8,t.connect(s),t.connect(this.mixBus),this.inputs.set(e,{id:e,stream:null,source:null,gain:t,analyser:s,muted:!1,gainValue:1}),e}connectInputStream(e,t){const s=this.inputs.get(e);if(!s)return;s.source&&s.source.disconnect(),s.stream&&s.stream.getTracks().forEach(o=>o.stop());const n=this.ctx.createMediaStreamSource(t);s.source=n,s.stream=t,this._routeSource(s,s.gain)}_routeSource(e,t){if(!e.source)return;try{e.source.disconnect()}catch{}if(e.splitter)try{e.splitter.disconnect()}catch{}e.splitter=null;const s=e.channelMode||"mix";if(s==="left"||s==="right"){const n=this.ctx.createChannelSplitter(2);e.source.connect(n),n.connect(t,s==="left"?0:1),e.splitter=n}else e.source.connect(t)}setInputChannelMode(e,t){const s=this.inputs.get(e);s&&(s.channelMode=t,this._routeSource(s,s.gain))}getInputChannelCount(e){var s,n,o,a;const t=(o=(n=(s=this.inputs.get(e))==null?void 0:s.stream)==null?void 0:n.getAudioTracks)==null?void 0:o.call(n)[0];return((a=t==null?void 0:t.getSettings)==null?void 0:a.call(t).channelCount)||1}removeInput(e){var s,n,o;const t=this.inputs.get(e);t&&((s=t.source)==null||s.disconnect(),(n=t.splitter)==null||n.disconnect(),t.gain.disconnect(),(o=t.stream)==null||o.getTracks().forEach(a=>a.stop()),this.inputs.delete(e))}switchInputDevice(e,t){this.connectInputStream(e,t)}setInputGain(e,t){const s=this.inputs.get(e);s&&(s.gainValue=t,s.muted||s.gain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleInputMute(e){const t=this.inputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.gain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getInputLevel(e){const t=this.inputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}async addOutput(e){const t=Zs++;if(this.outputs.size===0){this.mixBus.connect(this.ctx.destination),this.ctx.setSinkId&&e&&await this.ctx.setSinkId(e);const n=this.ctx.createAnalyser();n.fftSize=2048,n.smoothingTimeConstant=.8,this.mixBus.connect(n),this.outputs.set(t,{id:t,deviceId:e,primary:!0,ctx:this.ctx,gain:null,analyser:n,outputGain:this.ctx.createGain(),muted:!1,gainValue:1}),this.mixBus.disconnect(this.ctx.destination);const o=this.outputs.get(t).outputGain;this.mixBus.connect(o),o.connect(this.ctx.destination),o.connect(n),this.mixBus.disconnect(n)}else{if(this.outputs.size>=4)return-1;const n=new AudioContext({latencyHint:"interactive"});n.setSinkId&&e&&await n.setSinkId(e);const o=n.createMediaStreamSource(this.bridgeNode.stream),a=n.createGain(),r=n.createAnalyser();r.fftSize=2048,r.smoothingTimeConstant=.8,o.connect(a),a.connect(r),a.connect(n.destination),this.outputs.set(t,{id:t,deviceId:e,primary:!1,ctx:n,bridgeSource:o,gain:a,analyser:r,outputGain:a,muted:!1,gainValue:1})}return t}removeOutput(e){const t=this.outputs.get(e);t&&(t.primary?(t.outputGain.disconnect(),this.mixBus.disconnect(t.outputGain),this.mixBus.disconnect(t.analyser)):(t.bridgeSource.disconnect(),t.outputGain.disconnect(),t.ctx.close()),this.outputs.delete(e))}async switchOutputDevice(e,t){const s=this.outputs.get(e);s&&(s.deviceId=t,s.ctx.setSinkId&&await s.ctx.setSinkId(t))}setOutputGain(e,t){const s=this.outputs.get(e);s&&(s.gainValue=t,s.muted||s.outputGain.gain.setTargetAtTime(t,this.ctx.currentTime,.01))}toggleOutputMute(e){const t=this.outputs.get(e);if(!t)return!1;t.muted=!t.muted;const s=t.muted?0:t.gainValue;return t.outputGain.gain.setTargetAtTime(s,this.ctx.currentTime,.01),t.muted}getOutputLevel(e){const t=this.outputs.get(e);return t?this._getLevel(t.analyser):{rms:0,peak:0,rmsDb:-100,peakDb:-100}}_getLevel(e){const t=new Float32Array(e.fftSize);e.getFloatTimeDomainData(t);let s=0,n=0;for(let l=0;l<t.length;l++){const c=Math.abs(t[l]);s+=t[l]*t[l],c>n&&(n=c)}const o=Math.sqrt(s/t.length),a=o>0?20*Math.log10(o):-100,r=n>0?20*Math.log10(n):-100;return{rms:o,peak:n,rmsDb:a,peakDb:r}}getPitchData(){const e=this.pitchAnalyser.fftSize,t=new Float32Array(e);return this.pitchAnalyser.getFloatTimeDomainData(t),{data:t,sampleRate:this.ctx.sampleRate}}getLatency(){const e=this.ctx.baseLatency||0,t=this.ctx.outputLatency||0;return(e+t)*1e3}getLatencyBreakdown(){const e=(this.ctx.baseLatency||0)*1e3,t=(this.ctx.outputLatency||0)*1e3;return{baseMs:e,outputMs:t}}getBridgeLatency(){var e;return 128/(((e=this.ctx)==null?void 0:e.sampleRate)||48e3)*1e3}async reinitWithBufferSize(e){if(this._reinitInProgress)return this.ctx;this._reinitInProgress=!0;try{return await this._doReinit(e)}finally{this._reinitInProgress=!1}}async _doReinit(e){var o,a,r,l,c;const t=e!=null?e/(((o=this.ctx)==null?void 0:o.sampleRate)||48e3):"interactive",s=[];for(const[d,h]of this.inputs)s.push({id:d,stream:h.stream,gainValue:h.gainValue,muted:h.muted}),h.source&&h.source.disconnect(),h.gain.disconnect(),h.analyser.disconnect();const n=[];for(const[d,h]of this.outputs)n.push({id:d,deviceId:h.deviceId,primary:h.primary,gainValue:h.gainValue,muted:h.muted}),!h.primary&&h.ctx?((a=h.bridgeSource)==null||a.disconnect(),(r=h.outputGain)==null||r.disconnect(),h.ctx.close()):h.primary&&((l=h.outputGain)==null||l.disconnect(),(c=this.mixBus)==null||c.disconnect(h.outputGain));this.outputs.clear(),this.mixBus&&this.mixBus.disconnect(),this.ctx&&await this.ctx.close(),this.ctx=new AudioContext({latencyHint:t}),this.mixBus=this.ctx.createGain(),this.pitchAnalyser=this.ctx.createAnalyser(),this.pitchAnalyser.fftSize=4096,this.pitchAnalyser.smoothingTimeConstant=0,this.mixBus.connect(this.pitchAnalyser),this.bridgeNode=this.ctx.createMediaStreamDestination(),this.mixBus.connect(this.bridgeNode);for(const d of s){const h=this.inputs.get(d.id);if(!h)continue;const u=this.ctx.createGain(),p=this.ctx.createAnalyser();if(p.fftSize=2048,p.smoothingTimeConstant=.8,u.connect(p),u.connect(this.mixBus),h.gain=u,h.analyser=p,h.gainValue=d.gainValue,h.muted=d.muted,d.muted?u.gain.value=0:u.gain.value=d.gainValue,h.stream=d.stream,d.stream&&d.stream.active)try{const m=this.ctx.createMediaStreamSource(d.stream);h.source=m,h.splitter=null,this._routeSource(h,u)}catch(m){console.warn("Failed to reconnect stream after reinit:",m),h.source=null}else h.source=null}for(const d of n)if(d.primary){const h=this.ctx.createGain(),u=this.ctx.createAnalyser();if(u.fftSize=2048,u.smoothingTimeConstant=.8,this.mixBus.connect(h),h.connect(this.ctx.destination),h.connect(u),d.muted?h.gain.value=0:h.gain.value=d.gainValue,this.ctx.setSinkId&&d.deviceId)try{await this.ctx.setSinkId(d.deviceId)}catch{}this.outputs.set(d.id,{id:d.id,deviceId:d.deviceId,primary:!0,ctx:this.ctx,gain:null,analyser:u,outputGain:h,muted:d.muted,gainValue:d.gainValue})}else{const h=new AudioContext({latencyHint:"interactive"});if(h.setSinkId&&d.deviceId)try{await h.setSinkId(d.deviceId)}catch{}const u=h.createMediaStreamSource(this.bridgeNode.stream),p=h.createGain(),m=h.createAnalyser();m.fftSize=2048,m.smoothingTimeConstant=.8,u.connect(p),p.connect(m),p.connect(h.destination),d.muted?p.gain.value=0:p.gain.value=d.gainValue,this.outputs.set(d.id,{id:d.id,deviceId:d.deviceId,primary:!1,ctx:h,bridgeSource:u,gain:p,analyser:m,outputGain:p,muted:d.muted,gainValue:d.gainValue})}return this.ctx}destroy(){for(const[e]of this.inputs)this.removeInput(e);for(const[e,t]of this.outputs)t.primary||t.ctx.close();this.outputs.clear(),this.ctx&&this.ctx.close()}}class ki{constructor(){this.devices={inputs:[],outputs:[]},this.onDevicesChanged=null}async enumerate(){const e=await navigator.mediaDevices.enumerateDevices();return this.devices.inputs=e.filter(t=>t.kind==="audioinput"),this.devices.outputs=e.filter(t=>t.kind==="audiooutput"),this.devices}listenForChanges(){navigator.mediaDevices.addEventListener("devicechange",async()=>{var e;await this.enumerate(),(e=this.onDevicesChanged)==null||e.call(this,this.devices)})}async requestPermission(){(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(t=>t.stop())}async getInputStream(e){const t={echoCancellation:{ideal:!1},noiseSuppression:{ideal:!1},autoGainControl:{ideal:!1},channelCount:{ideal:2},latency:{ideal:0}};return e&&(t.deviceId={exact:e}),navigator.mediaDevices.getUserMedia({audio:t})}}const Si=.15;class Mi{constructor(){this._yinBuffer=null}detect(e,t){const s=Math.min(Math.floor(e.length/2),Math.ceil(t/50)),n=Math.min(e.length-s,Math.max(1024,s)),o=e.length-n-s,a=s;(!this._yinBuffer||this._yinBuffer.length!==a)&&(this._yinBuffer=new Float32Array(a));const r=this._yinBuffer;let l=0;for(let m=o;m<o+n+s;m++)l+=e[m]*e[m];if(l/(n+s)<1e-7)return null;r[0]=0;for(let m=1;m<a;m++){let f=0;for(let b=0;b<n;b++){const C=e[o+b]-e[o+b+m];f+=C*C}r[m]=f}r[0]=1;let c=0;for(let m=1;m<a;m++)c+=r[m],r[m]*=m/c;let d=-1;for(let m=2;m<a;m++)if(r[m]<Si){for(;m+1<a&&r[m+1]<r[m];)m++;d=m;break}if(d===-1)return null;const h=d;let u;if(h>0&&h<a-1){const m=r[h-1],f=r[h],b=r[h+1],C=(b-m)/(2*(2*f-b-m));u=h+(isFinite(C)?C:0)}else u=h;const p=t/u;return p<50||p>5e3?null:p}}class Kn{constructor(e){this.ctx=e,this.bpm=120,this.beatsPerMeasure=4,this.volume=.5,this._playing=!1,this._currentBeat=0,this._nextNoteTime=0,this._timerId=null,this._scheduleAheadTime=.1,this._lookaheadMs=25,this._gainNode=this.ctx.createGain(),this._gainNode.gain.value=this.volume,this._gainNode.connect(this.ctx.destination),this.onBeat=null}get playing(){return this._playing}start(){this._playing||(this._playing=!0,this._currentBeat=0,this._nextNoteTime=this.ctx.currentTime,this._schedule(),this._timerId=setInterval(()=>this._schedule(),this._lookaheadMs))}stop(){this._playing&&(this._playing=!1,this._timerId!==null&&(clearInterval(this._timerId),this._timerId=null))}setVolume(e){this.volume=e,this._gainNode.gain.setTargetAtTime(e,this.ctx.currentTime,.01)}_schedule(){for(;this._nextNoteTime<this.ctx.currentTime+this._scheduleAheadTime;)this._scheduleBeat(this._currentBeat,this._nextNoteTime),this._advanceBeat()}_scheduleBeat(e,t){var l;const s=e===0,n=s?1e3:800,o=.06,a=this.ctx.createOscillator();a.type="sine",a.frequency.value=n;const r=this.ctx.createGain();r.gain.setValueAtTime(s?1:.7,t),r.gain.exponentialRampToValueAtTime(.001,t+o),a.connect(r),r.connect(this._gainNode),a.start(t),a.stop(t+o),(l=this.onBeat)==null||l.call(this,e,t)}_advanceBeat(){const e=60/this.bpm;this._nextNoteTime+=e,this._currentBeat=(this._currentBeat+1)%this.beatsPerMeasure}destroy(){this.stop(),this._gainNode.disconnect()}}class ae{constructor(e,t={}){this.onChange=null,this._value="",this._items=[],this._groups=[],this._isGrouped=!1,this._open=!1,this.el=document.createElement("div"),this.el.className="dropdown",t.title&&(this.el.title=t.title),this._trigger=document.createElement("button"),this._trigger.type="button",this._trigger.className="dropdown-trigger",this._trigger.setAttribute("aria-haspopup","listbox"),this._trigger.setAttribute("aria-expanded","false"),this._triggerText=document.createElement("span"),this._triggerText.className="dropdown-trigger-text",this._triggerText.textContent=t.placeholder||"Select...",this._trigger.appendChild(this._triggerText);const s=document.createElement("span");s.className="dropdown-arrow",this._trigger.appendChild(s),this.el.appendChild(this._trigger),this._listbox=document.createElement("div"),this._listbox.className="dropdown-listbox",this._listbox.setAttribute("role","listbox"),this.el.appendChild(this._listbox),this._trigger.addEventListener("click",n=>{n.stopPropagation(),this._toggle()}),this._trigger.addEventListener("keydown",n=>this._onKeydown(n)),this._listbox.addEventListener("keydown",n=>this._onKeydown(n)),this._outsideClickHandler=n=>{this.el.contains(n.target)||this.close()},e.appendChild(this.el)}get value(){return this._value}set value(e){this._value=e,this._updateDisplay(),this._updateSelection()}setItems(e){this._items=e,this._groups=[],this._isGrouped=!1,this._renderItems(),this._updateDisplay()}setGroupedItems(e){this._groups=e,this._items=[],this._isGrouped=!0,this._renderGrouped(),this._updateDisplay()}_hasOptions(){return this._isGrouped?this._groups.some(e=>e.items.length>0):this._items.length>0}_renderEmpty(){const e=document.createElement("div");e.className="dropdown-empty",e.textContent="No options available",this._listbox.appendChild(e)}_renderItems(){if(this._listbox.replaceChildren(),!this._items.length){this._renderEmpty();return}for(const e of this._items)this._listbox.appendChild(this._createOption(e))}_renderGrouped(){if(this._listbox.replaceChildren(),!this._groups.some(e=>e.items.length>0)){this._renderEmpty();return}for(const e of this._groups){const t=document.createElement("div");t.className="dropdown-group";const s=document.createElement("div");s.className="dropdown-group-label",s.textContent=e.label,t.appendChild(s);for(const n of e.items)t.appendChild(this._createOption(n));this._listbox.appendChild(t)}}_createOption(e){const t=document.createElement("div");t.className="dropdown-option",t.setAttribute("role","option"),t.dataset.value=e.value,e.value===this._value&&t.classList.add("selected");const s=document.createElement("span");s.className="dropdown-check",s.textContent="✓",t.appendChild(s);const n=document.createElement("span");return n.className="dropdown-option-text",n.textContent=e.label,t.appendChild(n),t.addEventListener("click",o=>{o.stopPropagation(),this._select(e.value),this.close()}),t}_select(e){var t;e!==this._value&&(this._value=e,this._updateDisplay(),this._updateSelection(),(t=this.onChange)==null||t.call(this,e))}_updateDisplay(){const t=(this._isGrouped?this._groups.flatMap(s=>s.items):this._items).find(s=>s.value===this._value);this._triggerText.textContent=t?t.label:this._value||"Select..."}_updateSelection(){const e=this._listbox.querySelectorAll(".dropdown-option");for(const t of e)t.classList.toggle("selected",t.dataset.value===this._value)}_toggle(){this._open?this.close():this.open()}open(){if(this._open)return;this._open=!0,this.el.classList.add("open"),this._trigger.setAttribute("aria-expanded","true"),this._positionListbox(),document.addEventListener("click",this._outsideClickHandler,!0);const e=this._listbox.querySelector(".dropdown-option.selected");e&&e.scrollIntoView({block:"nearest"})}close(){this._open&&(this._open=!1,this.el.classList.remove("open"),this._trigger.setAttribute("aria-expanded","false"),document.removeEventListener("click",this._outsideClickHandler,!0))}_positionListbox(){this._listbox.classList.remove("dropdown-listbox--above");const e=this._trigger.getBoundingClientRect();window.innerHeight-e.bottom<200&&this._listbox.classList.add("dropdown-listbox--above")}_onKeydown(e){switch(e.key){case"Escape":this.close(),this._trigger.focus(),e.preventDefault();break;case"Enter":case" ":this._open||(this.open(),e.preventDefault());break;case"ArrowDown":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(1);break;case"ArrowUp":if(e.preventDefault(),!this._open){this.open();return}this._moveFocus(-1);break}}_moveFocus(e){const t=[...this._listbox.querySelectorAll(".dropdown-option")];if(!t.length)return;const s=this._listbox.querySelector(".dropdown-option.focused");let n=s?t.indexOf(s)+e:e>0?0:t.length-1;n=Math.max(0,Math.min(t.length-1,n)),s&&s.classList.remove("focused"),t[n].classList.add("focused"),t[n].scrollIntoView({block:"nearest"});const o=t[n].dataset.value;this._select(o)}destroy(){this.close(),this.el.remove()}}class Li{constructor(e,t,s){this.kind=s,this.onChange=null,this.el=document.createElement("div"),this.el.className="strip-device",this.dropdown=new ae(this.el,{title:`Select ${s} device`,placeholder:s==="input"?"Mic...":"Speaker..."}),this.dropdown.onChange=n=>{var o;(o=this.onChange)==null||o.call(this,n)},e.appendChild(this.el)}update(e){const t=this.kind==="input"?e.inputs:e.outputs,s=this.dropdown.value,n=t.map(o=>({value:o.deviceId,label:Ti(o.label,this.kind,o.deviceId)}));this.dropdown.setItems(n),n.some(o=>o.value===s)&&(this.dropdown.value=s)}get value(){return this.dropdown.value}set value(e){this.dropdown.value=e}}function Ti(i,e,t){if(!i)return`${e==="input"?"Mic":"Speaker"} ${t.slice(0,6)}`;let s=i;s=s.replace(/^Default\s*[-\u2013]\s*/i,""),s=s.replace(/^Communications\s*[-\u2013]\s*/i,"");const n=s.match(/^(.{6,}?)\s*\([^)]{15,}\)$/);return n&&(s=n[1].trim()),s||i}class $i{constructor(e){this.container=e,this.onAddInput=null,this.onRemoveInput=null,this.onAddOutput=null,this.onRemoveOutput=null,this.onInputDeviceChange=null,this.onOutputDeviceChange=null,this.onInputGainChange=null,this.onOutputGainChange=null,this.onInputMuteToggle=null,this.onOutputMuteToggle=null,this.onBufferSizeChange=null,this.inputStrips=new Map,this.outputStrips=new Map,this.devices={inputs:[],outputs:[]},this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="mixer-panel";const t=document.createElement("div");t.className="mixer-section";const s=document.createElement("div");s.className="section-header";const n=document.createElement("span");n.className="section-title section-title--input",n.textContent="Inputs",s.appendChild(n),this.addInputBtn=document.createElement("button"),this.addInputBtn.className="add-strip-btn",this.addInputBtn.textContent="+ Add Input",this.addInputBtn.addEventListener("click",()=>{var m;return(m=this.onAddInput)==null?void 0:m.call(this)}),s.appendChild(this.addInputBtn),this.inputStripContainer=document.createElement("div"),this.inputStripContainer.className="strip-group",t.appendChild(s),t.appendChild(this.inputStripContainer);const o=document.createElement("div");o.className="routing-visual";const a=document.createElement("div");a.className="routing-line",o.appendChild(a);const r=document.createElement("div");r.className="routing-info";const l=document.createElement("span");l.className="routing-arrow",l.textContent="→",r.appendChild(l),this._latencyWrap=document.createElement("div"),this._latencyWrap.className="latency-wrap",this.latencyEl=document.createElement("span"),this.latencyEl.className="routing-latency",this._latencyWrap.appendChild(this.latencyEl),this._latencyTooltip=document.createElement("div"),this._latencyTooltip.className="latency-tooltip",this._latencyWrap.appendChild(this._latencyTooltip),r.appendChild(this._latencyWrap);const c=document.createElement("span");c.className="routing-arrow",c.textContent="→",r.appendChild(c),o.appendChild(r);const d=document.createElement("div");d.className="routing-line",o.appendChild(d);const h=document.createElement("div");h.className="mixer-section";const u=document.createElement("div");u.className="section-header";const p=document.createElement("span");p.className="section-title section-title--output",p.textContent="Outputs",u.appendChild(p),this.addOutputBtn=document.createElement("button"),this.addOutputBtn.className="add-strip-btn",this.addOutputBtn.textContent="+ Add Output",this.addOutputBtn.addEventListener("click",()=>{var m;return(m=this.onAddOutput)==null?void 0:m.call(this)}),u.appendChild(this.addOutputBtn),this.outputStripContainer=document.createElement("div"),this.outputStripContainer.className="strip-group",h.appendChild(u),h.appendChild(this.outputStripContainer),e.appendChild(t),e.appendChild(o),e.appendChild(h),this.container.appendChild(e),this.container.appendChild(this._buildBufferSizeRow())}_buildBufferSizeRow(){const e=document.createElement("div");e.className="buffer-size-row";const t=document.createElement("span");t.className="buffer-size-label",t.textContent="Buffer Size",e.appendChild(t);const s=document.createElement("div");return s.className="buffer-size-dropdown-wrap",this._bufferDropdown=new ae(s,{placeholder:"Auto"}),this._bufferDropdown.setItems([{value:"",label:"Auto (default)"},{value:"64",label:"64 samples"},{value:"128",label:"128 samples"},{value:"256",label:"256 samples"},{value:"512",label:"512 samples"},{value:"1024",label:"1024 samples"}]),this._bufferDropdown.value="",this._bufferDropdown.onChange=n=>{var a;const o=n?parseInt(n,10):null;this._updateBufferEstimate(o),(a=this.onBufferSizeChange)==null||a.call(this,o)},e.appendChild(s),this._bufferEstimate=document.createElement("span"),this._bufferEstimate.className="buffer-size-estimate",e.appendChild(this._bufferEstimate),e}_updateBufferEstimate(e){if(!e){this._bufferEstimate.textContent="";return}const t=e/48e3*1e3;this._bufferEstimate.textContent=`~${t.toFixed(1)} ms at 48kHz`}addInputStrip(e,t){const s=this._createStrip("IN","input",e);return s.deviceSelector.onChange=n=>{var o;return(o=this.onInputDeviceChange)==null?void 0:o.call(this,e,n)},s.slider.addEventListener("input",()=>{var o;const n=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(n*100)}%`,(o=this.onInputGainChange)==null||o.call(this,e,n)}),s.muteBtn.addEventListener("click",()=>{var n;return(n=this.onInputMuteToggle)==null?void 0:n.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var n;return(n=this.onRemoveInput)==null?void 0:n.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.inputStripContainer.appendChild(s.el),this.inputStrips.set(e,s),this._updateRemoveButtons(),s}removeInputStrip(e){const t=this.inputStrips.get(e);t&&(t.el.remove(),this.inputStrips.delete(e),this._updateRemoveButtons())}addOutputStrip(e,t){const s=this._createStrip("OUT","output",e);return s.deviceSelector.onChange=n=>{var o;return(o=this.onOutputDeviceChange)==null?void 0:o.call(this,e,n)},s.slider.addEventListener("input",()=>{var o;const n=parseFloat(s.slider.value);s.gainLabel.textContent=`${Math.round(n*100)}%`,(o=this.onOutputGainChange)==null||o.call(this,e,n)}),s.muteBtn.addEventListener("click",()=>{var n;return(n=this.onOutputMuteToggle)==null?void 0:n.call(this,e)}),s.removeBtn.addEventListener("click",()=>{var n;return(n=this.onRemoveOutput)==null?void 0:n.call(this,e)}),s.deviceSelector.update(this.devices),t&&(s.deviceSelector.value=t),this.outputStripContainer.appendChild(s.el),this.outputStrips.set(e,s),this._updateRemoveButtons(),s}removeOutputStrip(e){const t=this.outputStrips.get(e);t&&(t.el.remove(),this.outputStrips.delete(e),this._updateRemoveButtons())}_createStrip(e,t,s){const n=document.createElement("div");n.className="mixer-strip",n.dataset.channelId=s,n.dataset.kind=t;const o=document.createElement("div");o.className="strip-label",o.textContent=e,n.appendChild(o);const a=new Li(n,e,t),r=document.createElement("canvas");r.className="meter-canvas",r.width=12,r.height=40,n.appendChild(r);const l=document.createElement("input");l.type="range",l.className="gain-slider",l.min="0",l.max="2",l.step="0.01",l.value="1",n.appendChild(l);const c=document.createElement("div");c.className="gain-value",c.textContent="100%",n.appendChild(c);const d=document.createElement("button");d.className="mute-btn",d.textContent="M",n.appendChild(d);const h=document.createElement("button");return h.className="remove-btn",h.textContent="×",h.title="Remove",n.appendChild(h),{el:n,deviceSelector:a,meterCanvas:r,slider:l,gainLabel:c,muteBtn:d,removeBtn:h}}_updateRemoveButtons(){const e=this.inputStrips.size<=1;for(const s of this.inputStrips.values())s.removeBtn.style.display=e?"none":"";const t=this.outputStrips.size<=1;for(const s of this.outputStrips.values())s.removeBtn.style.display=t?"none":""}setInputMuted(e,t){const s=this.inputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}setInputDevice(e,t){const s=this.inputStrips.get(e);s&&t&&(s.deviceSelector.value=t)}setOutputMuted(e,t){const s=this.outputStrips.get(e);s&&s.muteBtn.classList.toggle("muted",t)}updateDevices(e){this.devices=e;for(const t of this.inputStrips.values())t.deviceSelector.update(e);for(const t of this.outputStrips.values())t.deviceSelector.update(e)}updateLatency(e,t,s){let n=`${e.toFixed(1)} ms`;const o=t!==void 0&&this.outputStrips.size>1;if(o&&(n+=` (+${t.toFixed(1)} ms bridge)`),this.latencyEl.textContent=n,s){let a=`Base latency: ${s.baseMs.toFixed(1)} ms
`;a+=`Output latency: ${s.outputMs.toFixed(1)} ms
`,o&&(a+=`Bridge latency: ${t.toFixed(1)} ms
`);const r=s.baseMs+s.outputMs+(o?t:0);a+=`Total: ${r.toFixed(1)} ms`,this._latencyTooltip.textContent=a}}}const lt=-60,en=0,tn=1500,Ni=20;class jn{constructor(e){this.canvas=e,this.canvasCtx=e.getContext("2d"),this.peakHoldDb=lt,this.peakHoldTime=0,this.lastPeakDb=lt}draw(e,t){const s=performance.now(),n=this.canvasCtx,o=this.canvas.width,a=this.canvas.height;if(t>=this.peakHoldDb)this.peakHoldDb=t,this.peakHoldTime=s;else if(s-this.peakHoldTime>tn){const p=(s-this.peakHoldTime-tn)/1e3;this.peakHoldDb=Math.max(t,this.peakHoldDb-Ni*p)}n.fillStyle="#0f0f1a",n.fillRect(0,0,o,a);const l=this._dbToNorm(e)*a,c=a-l,d=n.createLinearGradient(0,a,0,0);d.addColorStop(0,"#00e676"),d.addColorStop(.6,"#00e676"),d.addColorStop(.8,"#ffea00"),d.addColorStop(.95,"#ff1744"),d.addColorStop(1,"#ff1744"),n.fillStyle=d,n.fillRect(2,c,o-4,l);const h=this._dbToNorm(this.peakHoldDb),u=a-h*a;n.fillStyle="#ffffff",n.fillRect(1,u-1,o-2,2),n.fillStyle="rgba(255,255,255,0.15)";for(const p of[-6,-12,-24,-48]){const m=this._dbToNorm(p),f=a-m*a;n.fillRect(0,f,o,1)}}_dbToNorm(e){return(Math.max(lt,Math.min(en,e))-lt)/(en-lt)}}const zi=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],$s=440,Ns=69;function Xt(i){return Math.round(12*Math.log2(i/$s)+Ns)}function we(i){return $s*Math.pow(2,(i-Ns)/12)}function $t(i){const e=zi[i%12],t=Math.floor(i/12)-1;return{name:e,octave:t}}function Hn(i){const e=12*Math.log2(i/$s)+Ns,t=Math.round(e);return(e-t)*100}function ps(i){if(!i||i<20||i>1e4)return null;const e=Xt(i),{name:t,octave:s}=$t(e),n=Hn(i),o=we(e);return{name:t,octave:s,midi:e,cents:n,frequency:i,expectedFreq:o}}class Ii{constructor(e){this.container=e,this._build(),this._lastNote=null}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="pitch-display";const t=document.createElement("div");t.className="pitch-left",this.noteEl=document.createElement("div"),this.noteEl.className="pitch-note inactive",this.noteEl.innerHTML="&mdash;",t.appendChild(this.noteEl),this.freqEl=document.createElement("div"),this.freqEl.className="pitch-frequency",this.freqEl.textContent="--- Hz",t.appendChild(this.freqEl),e.appendChild(t);const s=document.createElement("div");s.className="cents-gauge";const n=document.createElement("div");n.className="cents-bar-bg";const o=document.createElement("div");o.className="cents-center-line",n.appendChild(o),this.indicator=document.createElement("div"),this.indicator.className="cents-indicator",n.appendChild(this.indicator),s.appendChild(n);const a=document.createElement("div");a.className="cents-labels",a.innerHTML="<span>-50</span><span>0</span><span>+50</span>",s.appendChild(a),this.centsValueEl=document.createElement("div"),this.centsValueEl.className="cents-value",this.centsValueEl.textContent="",s.appendChild(this.centsValueEl),e.appendChild(s),this.container.appendChild(e)}update(e){if(!e){this.noteEl.classList.add("inactive");return}const t=ps(e);if(!t){this.noteEl.classList.add("inactive");return}this.noteEl.classList.remove("inactive"),this.noteEl.innerHTML=`${t.name}<span class="octave">${t.octave}</span>`,this.freqEl.textContent=`${t.frequency.toFixed(1)} Hz`;const s=t.cents,o=50+Math.max(-50,Math.min(50,s))/50*50;this.indicator.style.left=`${o}%`;const a=Math.abs(s);let r;a<5?r="var(--green)":a<15?r="var(--yellow)":r="var(--red)",this.indicator.style.background=r;const l=s>=0?"+":"";this.centsValueEl.textContent=`${l}${s.toFixed(1)} cents`,this.centsValueEl.style.color=r}}const Oe=440,P=i=>Oe*Math.pow(2,i/12),xe={"violin-standard":{label:"Violin (GDAE)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:Oe},{name:"E",note:"E",octave:5,frequency:P(7)}]},"violin-drop-g":{label:"Violin Drop G (GDGD)",family:"Violin",strings:[{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"G",note:"G",octave:4,frequency:P(-2)},{name:"D",note:"D",octave:5,frequency:P(5)}]},"violin-cross":{label:"Violin Cross (AEAE)",family:"Violin",strings:[{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"E",note:"E",octave:4,frequency:P(-5)},{name:"A",note:"A",octave:4,frequency:Oe},{name:"E",note:"E",octave:5,frequency:P(7)}]},"5string-violin":{label:"5-String Violin (CGDAE)",family:"Violin",strings:[{name:"C",note:"C",octave:3,frequency:P(-21)},{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:Oe},{name:"E",note:"E",octave:5,frequency:P(7)}]},"viola-standard":{label:"Viola (CGDA)",family:"Viola",strings:[{name:"C",note:"C",octave:3,frequency:P(-21)},{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:Oe}]},"cello-standard":{label:"Cello (CGDA)",family:"Cello",strings:[{name:"C",note:"C",octave:2,frequency:P(-33)},{name:"G",note:"G",octave:2,frequency:P(-26)},{name:"D",note:"D",octave:3,frequency:P(-19)},{name:"A",note:"A",octave:3,frequency:P(-12)}]},"bass-standard":{label:"Double Bass (EADG)",family:"Double Bass",strings:[{name:"E",note:"E",octave:1,frequency:P(-41)},{name:"A",note:"A",octave:1,frequency:P(-36)},{name:"D",note:"D",octave:2,frequency:P(-31)},{name:"G",note:"G",octave:2,frequency:P(-26)}]},"bass-5string":{label:"5-String Bass (BEADG)",family:"Double Bass",strings:[{name:"B",note:"B",octave:0,frequency:P(-46)},{name:"E",note:"E",octave:1,frequency:P(-41)},{name:"A",note:"A",octave:1,frequency:P(-36)},{name:"D",note:"D",octave:2,frequency:P(-31)},{name:"G",note:"G",octave:2,frequency:P(-26)}]},"fiddle-open-g":{label:"Fiddle Open G (GDGB)",family:"Fiddle",strings:[{name:"G",note:"G",octave:3,frequency:P(-14)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"G",note:"G",octave:4,frequency:P(-2)},{name:"B",note:"B",octave:4,frequency:P(2)}]},"fiddle-open-d":{label:"Fiddle Open D (DADF#)",family:"Fiddle",strings:[{name:"D",note:"D",octave:3,frequency:P(-19)},{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"F#",note:"F#",octave:4,frequency:P(-3)}]},"fiddle-calico":{label:"Fiddle Calico (AEAC#)",family:"Fiddle",strings:[{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"E",note:"E",octave:4,frequency:P(-5)},{name:"A",note:"A",octave:4,frequency:Oe},{name:"C#",note:"C#",octave:5,frequency:P(4)}]},hardingfele:{label:"Hardingfele (ADAE)",family:"Hardanger",strings:[{name:"A",note:"A",octave:3,frequency:P(-12)},{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:Oe},{name:"E",note:"E",octave:5,frequency:P(7)}]},erhu:{label:"Erhu (DA)",family:"Erhu",strings:[{name:"D",note:"D",octave:4,frequency:P(-7)},{name:"A",note:"A",octave:4,frequency:Oe}]}},At="violin-standard";class Oi{constructor(e){this.container=e,this.currentTuning=At,this.currentFrequency=null,this.onTuningChange=null,this._build()}_build(){this.container.innerHTML="";const e=document.createElement("div");e.className="tuning-panel";const t=document.createElement("div");t.className="tuning-header";const s=document.createElement("span");s.className="tuning-label",s.textContent="Tuning",t.appendChild(s);const n=document.createElement("div");n.className="tuning-select-wrap",this.presetDropdown=new ae(n,{placeholder:"Select tuning..."});const o={};for(const[r,l]of Object.entries(xe))o[l.family]||(o[l.family]=[]),o[l.family].push({key:r,preset:l});const a=[];for(const[r,l]of Object.entries(o))a.push({label:r,items:l.map(({key:c,preset:d})=>({value:c,label:d.label}))});this.presetDropdown.setGroupedItems(a),this.presetDropdown.value=At,this.presetDropdown.onChange=r=>{this.currentTuning=r,this._renderStrings(),this.onTuningChange&&this.onTuningChange(this.currentTuning)},t.appendChild(n),e.appendChild(t),this.stringsContainer=document.createElement("div"),this.stringsContainer.className="tuning-strings",e.appendChild(this.stringsContainer),this.container.appendChild(e),this._renderStrings()}_renderStrings(){const e=xe[this.currentTuning];if(e){this.stringsContainer.innerHTML="",this.stringEls=[];for(const t of e.strings){const s=document.createElement("div");s.className="tuning-string";const n=document.createElement("div");n.className="tuning-string-note",n.textContent=t.name,s.appendChild(n);const o=document.createElement("div");o.className="tuning-string-octave",o.textContent=t.octave,s.appendChild(o);const a=document.createElement("div");a.className="tuning-string-freq",a.textContent=`${t.frequency.toFixed(1)} Hz`,s.appendChild(a);const r=document.createElement("div");r.className="tuning-string-indicator",s.appendChild(r),this.stringsContainer.appendChild(s),this.stringEls.push({el:s,indicator:r,frequency:t.frequency,note:t.name})}}}update(e){if(this.currentFrequency=e,!xe[this.currentTuning]||!this.stringEls)return;for(const a of this.stringEls)a.el.classList.remove("active","in-tune","close","off"),a.indicator.textContent="";if(!e)return;let s=null,n=1/0;for(const a of this.stringEls){const r=1200*Math.log2(e/a.frequency);Math.abs(r)<Math.abs(n)&&(n=r,s=a)}if(!s||Math.abs(n)>100)return;s.el.classList.add("active");const o=Math.abs(n);o<5?(s.el.classList.add("in-tune"),s.indicator.textContent="✓"):o<15?(s.el.classList.add("close"),s.indicator.textContent=n>0?"↑":"↓"):(s.el.classList.add("off"),s.indicator.textContent=n>0?"↑↑":"↓↓")}}const Pi=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],sn=13;function Xn(i){const e=12*Math.log2(i/440);return(Math.round(e)%12+12+9)%12}function Ri(i){return Pi[Xn(i)]}class Ki{constructor(e){this.container=e,this.currentTuning=At,this.rows=[],this._scaleData=null,this._build(),this.setTuning(At)}_build(){this.el=document.createElement("div"),this.el.className="fingerboard",this.container.appendChild(this.el)}setTuning(e){this.currentTuning=e;const t=xe[e];if(t){this.el.innerHTML="",this.rows=[];for(const s of t.strings){const n=document.createElement("div");n.className="fb-string-row";const o=document.createElement("span");o.className="fb-string-label",o.textContent=s.name,n.appendChild(o);const a=[];for(let r=0;r<sn;r++){const l=document.createElement("span");l.className="fb-position",r===0&&l.classList.add("open");const c=s.frequency*Math.pow(2,r/12),d=Ri(c),h=Xn(c);l.title=r===0?`${s.name} (open)`:d,l.setAttribute("data-note",r===0?s.name:d),l.dataset.pitchClass=h,n.appendChild(l),a.push(l)}this.el.appendChild(n),this.rows.push({el:n,positions:a,frequency:s.frequency})}this._applyScaleHighlights()}}setScale(e){this._scaleData=e,this._applyScaleHighlights()}_applyScaleHighlights(){for(const e of this.rows)for(const t of e.positions){if(t.classList.remove("scale-tone","scale-root"),!this._scaleData)continue;const s=parseInt(t.dataset.pitchClass,10);this._scaleData.pitchClasses.has(s)&&(t.classList.add("scale-tone"),s===this._scaleData.root&&t.classList.add("scale-root"))}}update(e){for(const o of this.rows){o.el.classList.remove("bowed");for(const a of o.positions)a.classList.remove("active")}if(!e)return;let t=null,s=-1,n=1/0;for(const o of this.rows){const a=12*Math.log2(e/o.frequency);if(a<-.5||a>12.5)continue;const r=Math.round(a);if(r<0||r>=sn)continue;const l=Math.abs(a-r);l<n&&(n=l,t=o,s=r)}t&&s>=0&&(t.el.classList.add("bowed"),t.positions[s].classList.add("active"))}setTrainerTarget(e,t){for(const s of this.rows)for(const n of s.positions)n.classList.remove("trainer-target");if(e>=0&&e<this.rows.length){const s=this.rows[e].positions[t];s&&s.classList.add("trainer-target")}}markTrainerHit(e,t){if(e<0||e>=this.rows.length)return;const s=this.rows[e].positions[t];s&&(s.classList.remove("trainer-target"),s.classList.add("trainer-hit"),setTimeout(()=>{s.classList.remove("trainer-hit"),s.classList.add("trainer-done")},300))}clearTrainerState(){for(const e of this.rows)for(const t of e.positions)t.classList.remove("trainer-target","trainer-hit","trainer-done")}}const ji=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],Hi=["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"],ms={major:{label:"Major (Ionian)",intervals:[0,2,4,5,7,9,11],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"natural-minor":{label:"Natural Minor (Aeolian)",intervals:[0,2,3,5,7,8,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"major-pentatonic":{label:"Major Pentatonic",intervals:[0,2,4,7,9],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"minor-pentatonic":{label:"Minor Pentatonic",intervals:[0,3,5,7,10],difficulty:1,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},"harmonic-minor":{label:"Harmonic Minor",intervals:[0,2,3,5,7,8,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]},"melodic-minor":{label:"Melodic Minor",intervals:[0,2,3,5,7,9,11],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass"]},dorian:{label:"Dorian",intervals:[0,2,3,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},mixolydian:{label:"Mixolydian",intervals:[0,2,4,5,7,9,10],difficulty:2,instruments:["Violin","Viola","Cello","Fiddle"]},blues:{label:"Blues",intervals:[0,3,5,6,7,10],difficulty:2,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Erhu"]},phrygian:{label:"Phrygian",intervals:[0,1,3,5,7,8,10],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle"]},lydian:{label:"Lydian",intervals:[0,2,4,6,7,9,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass"]},locrian:{label:"Locrian",intervals:[0,1,3,5,6,8,10],difficulty:4,instruments:["Violin","Viola","Cello","Double Bass"]},"whole-tone":{label:"Whole Tone",intervals:[0,2,4,6,8,10],difficulty:3,instruments:["Violin","Viola","Cello"]},"diminished-hw":{label:"Diminished (H-W)",intervals:[0,1,3,4,6,7,9,10],difficulty:4,instruments:["Violin","Viola","Cello"]},"diminished-wh":{label:"Diminished (W-H)",intervals:[0,2,3,5,6,8,9,11],difficulty:4,instruments:["Violin","Viola","Cello"]},chromatic:{label:"Chromatic",intervals:[0,1,2,3,4,5,6,7,8,9,10,11],difficulty:3,instruments:["Violin","Viola","Cello","Double Bass","Fiddle","Hardanger","Erhu"]}},Xi=ji.map((i,e)=>({value:String(e),label:i}));function Qn(i,e){const t=ms[e];return t?{pitchClasses:new Set(t.intervals.map(n=>(i+n)%12)),root:i}:null}const Qi=["","Beginner","Easy","Intermediate","Advanced","Expert"];function qi(i){return Qi[i]||""}const Wi=["","●","●●","●●●","●●●●","●●●●●"];class Vi{constructor(e){this.container=e,this.onScaleChange=null,this._rootPitchClass=0,this._scaleKey="",this._instrumentFilter="",this._build()}get scaleKey(){return this._scaleKey}get rootPitchClass(){return this._rootPitchClass}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="scale-panel";const t=document.createElement("div");t.className="scale-header";const s=document.createElement("span");s.className="scale-label",s.textContent="Scale",t.appendChild(s);const n=document.createElement("div");n.className="scale-root-wrap",this._rootDropdown=new ae(n,{placeholder:"Root"}),this._rootDropdown.setItems(Xi),this._rootDropdown.value="0",this._rootDropdown.onChange=l=>{this._rootPitchClass=parseInt(l,10),this._emitChange()},t.appendChild(n);const o=document.createElement("div");o.className="scale-inst-wrap",this._instDropdown=new ae(o,{placeholder:"All instruments"}),this._instDropdown.setItems([{value:"",label:"All instruments"},...Hi.map(l=>({value:l,label:l}))]),this._instDropdown.value="",this._instDropdown.onChange=l=>{this._instrumentFilter=l,this._rebuildScaleDropdown()},t.appendChild(o),e.appendChild(t);const a=document.createElement("div");a.className="scale-row";const r=document.createElement("div");r.className="scale-type-wrap",this._scaleDropdown=new ae(r,{placeholder:"Off"}),a.appendChild(r),this._diffBadge=document.createElement("span"),this._diffBadge.className="scale-difficulty",a.appendChild(this._diffBadge),this._scaleDropdown.onChange=l=>{this._scaleKey=l,this._updateDiffBadge(),this._emitChange()},e.appendChild(a),this.container.appendChild(e),this._rebuildScaleDropdown()}_rebuildScaleDropdown(){const e=this._scaleKey,t=[{value:"",label:"Off"}];for(const[s,n]of Object.entries(ms)){if(this._instrumentFilter&&!n.instruments.includes(this._instrumentFilter))continue;const o=Wi[n.difficulty]||"";t.push({value:s,label:`${n.label}  ${o}`})}this._scaleDropdown.setItems(t),t.some(s=>s.value===e)?(this._scaleDropdown.value=e,this._scaleKey=e):(this._scaleDropdown.value="",this._scaleKey=""),this._updateDiffBadge(),this._emitChange()}_updateDiffBadge(){const e=ms[this._scaleKey];if(!e){this._diffBadge.textContent="",this._diffBadge.className="scale-difficulty";return}const t=qi(e.difficulty);this._diffBadge.textContent=t,this._diffBadge.className="scale-difficulty",this._diffBadge.classList.add(`diff-${e.difficulty}`)}_emitChange(){var t,s;if(!this._scaleKey){(t=this.onScaleChange)==null||t.call(this,null);return}const e=Qn(this._rootPitchClass,this._scaleKey);(s=this.onScaleChange)==null||s.call(this,e)}}class Ui{constructor(e){this.container=e,this.onStart=null,this.onTargetChange=null,this.onHit=null,this.onComplete=null,this.onStop=null,this._octaves=1,this._direction="asc",this._tolerance=20,this._state="idle",this._sequence=[],this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=0,this._build()}get active(){return this._state==="playing"}get octaves(){return this._octaves}get direction(){return this._direction}get tolerance(){return this._tolerance}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="trainer-panel";const t=document.createElement("div");t.className="trainer-header";const s=document.createElement("span");s.className="trainer-label",s.textContent="Scale Trainer",t.appendChild(s),e.appendChild(t);const n=document.createElement("div");n.className="trainer-config";const o=document.createElement("div");o.className="trainer-config-item";const a=document.createElement("span");a.className="trainer-config-label",a.textContent="Octaves",o.appendChild(a);const r=document.createElement("div");r.className="trainer-config-wrap trainer-config-wrap--small",this._octavesDropdown=new ae(r,{placeholder:"1"}),this._octavesDropdown.setItems([{value:"1",label:"1"},{value:"2",label:"2"},{value:"3",label:"3"}]),this._octavesDropdown.value="1",this._octavesDropdown.onChange=b=>{this._octaves=parseInt(b,10)},o.appendChild(r),n.appendChild(o);const l=document.createElement("div");l.className="trainer-config-item";const c=document.createElement("span");c.className="trainer-config-label",c.textContent="Direction",l.appendChild(c);const d=document.createElement("div");d.className="trainer-config-wrap",this._directionDropdown=new ae(d,{placeholder:"Ascending"}),this._directionDropdown.setItems([{value:"asc",label:"Ascending"},{value:"desc",label:"Descending"},{value:"both",label:"Both"}]),this._directionDropdown.value="asc",this._directionDropdown.onChange=b=>{this._direction=b},l.appendChild(d),n.appendChild(l);const h=document.createElement("div");h.className="trainer-config-item";const u=document.createElement("span");u.className="trainer-config-label",u.textContent="Tolerance",h.appendChild(u);const p=document.createElement("div");p.className="trainer-config-wrap",this._toleranceDropdown=new ae(p,{placeholder:"20 cents"}),this._toleranceDropdown.setItems([{value:"10",label:"10 cents"},{value:"20",label:"20 cents"},{value:"30",label:"30 cents"},{value:"50",label:"50 cents"}]),this._toleranceDropdown.value="20",this._toleranceDropdown.onChange=b=>{this._tolerance=parseInt(b,10)},h.appendChild(p),n.appendChild(h),e.appendChild(n);const m=document.createElement("div");m.className="trainer-btn-row",this._startBtn=document.createElement("button"),this._startBtn.className="trainer-start-btn",this._startBtn.textContent="Start Practice",this._startBtn.addEventListener("click",()=>this._handleStart()),m.appendChild(this._startBtn),this._stopBtn=document.createElement("button"),this._stopBtn.className="trainer-stop-btn trainer-hidden",this._stopBtn.textContent="Stop",this._stopBtn.addEventListener("click",()=>this._handleStop()),m.appendChild(this._stopBtn),e.appendChild(m),this._progressRow=document.createElement("div"),this._progressRow.className="trainer-progress trainer-hidden";const f=document.createElement("div");f.className="trainer-progress-bar",this._progressFill=document.createElement("div"),this._progressFill.className="trainer-progress-fill",f.appendChild(this._progressFill),this._progressRow.appendChild(f),this._progressText=document.createElement("span"),this._progressText.className="trainer-progress-text",this._progressRow.appendChild(this._progressText),e.appendChild(this._progressRow),this._targetDisplay=document.createElement("div"),this._targetDisplay.className="trainer-target-display trainer-hidden",this._targetNote=document.createElement("div"),this._targetNote.className="trainer-target-note",this._targetDisplay.appendChild(this._targetNote),this._targetInstruction=document.createElement("div"),this._targetInstruction.className="trainer-target-instruction",this._targetInstruction.textContent="Play this note",this._targetDisplay.appendChild(this._targetInstruction),e.appendChild(this._targetDisplay),this._statsRow=document.createElement("div"),this._statsRow.className="trainer-stats trainer-hidden",this._hitsStat=this._createStat("0","Hits","hits"),this._missesStat=this._createStat("0","Misses","misses"),this._accuracyStat=this._createStat("-","Accuracy",""),this._centsStat=this._createStat("-","Avg Cents",""),this._statsRow.appendChild(this._hitsStat.el),this._statsRow.appendChild(this._missesStat.el),this._statsRow.appendChild(this._accuracyStat.el),this._statsRow.appendChild(this._centsStat.el),e.appendChild(this._statsRow),this._summaryEl=document.createElement("div"),this._summaryEl.className="trainer-summary trainer-hidden",e.appendChild(this._summaryEl),this.container.appendChild(e)}_createStat(e,t,s){const n=document.createElement("div");n.className="trainer-stat";const o=document.createElement("div");o.className="trainer-stat-value"+(s?` ${s}`:""),o.textContent=e,n.appendChild(o);const a=document.createElement("div");return a.className="trainer-stat-label",a.textContent=t,n.appendChild(a),{el:n,valEl:o}}_handleStart(){var e;this._state==="complete"&&this._summaryEl.classList.add("trainer-hidden"),(e=this.onStart)==null||e.call(this)}_handleStop(){var e;this._state="idle",this._updateUI(),(e=this.onStop)==null||e.call(this)}beginSession(e){!e||e.length===0||(this._sequence=e,this._currentIndex=0,this._consecutiveHits=0,this._hits=0,this._misses=0,this._centsSum=0,this._centsCount=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._startTime=performance.now(),this._state="playing",this._updateUI(),this._emitTarget())}update(e){var o;if(this._state!=="playing")return;const t=this._sequence[this._currentIndex];if(!t)return;if(!e||e<20){this._consecutiveHits=0;return}const s=Xt(e),n=Hn(e);s===t.midi&&Math.abs(n)<=this._tolerance?(this._consecutiveHits++,this._consecutiveHits>=3&&(this._hits++,this._centsSum+=Math.abs(n),this._centsCount++,(o=this.onHit)==null||o.call(this,t),this._advance())):(this._consecutiveHits=0,s!==t.midi&&e>20&&(s===this._lastWrongMidi?(this._wrongNoteFrames++,this._wrongNoteFrames>=5&&(this._misses++,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._updateStats())):(this._lastWrongMidi=s,this._wrongNoteFrames=1)))}_advance(){var e,t;this._currentIndex++,this._consecutiveHits=0,this._wrongNoteFrames=0,this._lastWrongMidi=-1,this._currentIndex>=this._sequence.length?(this._state="complete",this._updateUI(),this._showSummary(),(e=this.onComplete)==null||e.call(this,{hits:this._hits,misses:this._misses,accuracy:this._getAccuracy(),avgCents:this._getAvgCents(),elapsed:performance.now()-this._startTime}),(t=this.onStop)==null||t.call(this)):(this._updateStats(),this._updateProgress(),this._emitTarget())}_emitTarget(){var t;if(this._currentIndex>=this._sequence.length)return;const e=this._sequence[this._currentIndex];if(e){this._targetNote.textContent="",this._targetNote.appendChild(document.createTextNode(e.noteName));const s=document.createElement("span");s.className="octave",s.textContent=e.octave,this._targetNote.appendChild(s),(t=this.onTargetChange)==null||t.call(this,e)}}_getAccuracy(){const e=this._hits+this._misses;return e===0?0:Math.round(this._hits/e*100)}_getAvgCents(){return this._centsCount===0?0:(this._centsSum/this._centsCount).toFixed(1)}_updateStats(){this._hitsStat.valEl.textContent=this._hits,this._missesStat.valEl.textContent=this._misses;const e=this._hits+this._misses;this._accuracyStat.valEl.textContent=e>0?`${this._getAccuracy()}%`:"-",this._centsStat.valEl.textContent=this._centsCount>0?`${this._getAvgCents()}c`:"-"}_updateProgress(){const e=this._sequence.length,t=this._currentIndex,s=e>0?t/e*100:0;this._progressFill.style.width=`${s}%`,this._progressText.textContent=`${t} / ${e}`}_updateUI(){const e=this._state==="idle",t=this._state==="playing",s=this._state==="complete";this._startBtn.textContent=s?"Restart":"Start Practice",this._startBtn.classList.toggle("trainer-hidden",t),this._stopBtn.classList.toggle("trainer-hidden",!t),this._progressRow.classList.toggle("trainer-hidden",e),t&&this._updateProgress(),s&&(this._progressFill.style.width="100%",this._progressText.textContent=`${this._sequence.length} / ${this._sequence.length}`),this._targetDisplay.classList.toggle("trainer-hidden",!t),this._statsRow.classList.toggle("trainer-hidden",e),(t||s)&&this._updateStats(),s||this._summaryEl.classList.add("trainer-hidden")}_showSummary(){const e=performance.now()-this._startTime,t=Math.round(e/1e3),s=Math.floor(t/60),n=t%60,o=s>0?`${s}m ${n}s`:`${n}s`;this._summaryEl.replaceChildren(),this._summaryEl.classList.remove("trainer-hidden");const a=document.createElement("div");a.className="trainer-summary-title",a.textContent="Practice Complete!",this._summaryEl.appendChild(a);const r=document.createElement("div");r.className="trainer-summary-stats";const l=[{value:`${this._getAccuracy()}%`,label:"Accuracy"},{value:`${this._getAvgCents()}c`,label:"Avg Deviation"},{value:`${this._hits}`,label:"Hits"},{value:`${this._misses}`,label:"Misses"},{value:o,label:"Time"}];for(const c of l){const d=document.createElement("div");d.className="trainer-summary-stat";const h=document.createElement("div");h.className="trainer-summary-stat-value",h.textContent=c.value,d.appendChild(h);const u=document.createElement("div");u.className="trainer-summary-stat-label",u.textContent=c.label,d.appendChild(u),r.appendChild(d)}this._summaryEl.appendChild(r)}}function Ji(i,e,t,s={}){const{octaves:n=1,direction:o="asc"}=s,a=xe[i];if(!a)return[];const r=Qn(e,t);if(!r)return[];const{pitchClasses:l}=r,c=[];for(let b=0;b<a.strings.length;b++){const C=a.strings[b];for(let x=0;x<=12;x++){const k=C.frequency*Math.pow(2,x/12),w=Xt(k),g=w%12;if(l.has(g)){const{name:B,octave:y}=$t(w);c.push({midi:w,freq:we(w),noteName:B,octave:y,pitchClass:g,stringIndex:b,positionIndex:x})}}}if(c.length===0)return[];c.sort((b,C)=>b.midi-C.midi);const d=[];let h=-1;for(const b of c)b.midi!==h&&(d.push(b),h=b.midi);const u=d.filter(b=>b.pitchClass===e);if(u.length===0)return d;const p=u[0].midi,m=p+n*12,f=d.filter(b=>b.midi>=p&&b.midi<=m);if(f.length===0)return[];if(o==="desc")return f.slice().reverse();if(o==="both"){const b=f.slice(),C=f.slice().reverse().slice(1);return b.concat(C)}return f.slice()}const nn=[{value:"2/4",label:"2/4",beats:2},{value:"3/4",label:"3/4",beats:3},{value:"4/4",label:"4/4",beats:4},{value:"5/4",label:"5/4",beats:5},{value:"6/8",label:"6/8",beats:6},{value:"7/8",label:"7/8",beats:7},{value:"9/8",label:"9/8",beats:9},{value:"12/8",label:"12/8",beats:12}];class Yi{constructor(e){this.container=e,this.onStart=null,this.onStop=null,this.onBpmChange=null,this.onTimeSigChange=null,this.onVolumeChange=null,this._bpm=120,this._beats=4,this._playing=!1,this._beatDots=[],this._build()}get bpm(){return this._bpm}get beats(){return this._beats}_build(){this.container.replaceChildren();const e=document.createElement("div");e.className="metronome-panel";const t=document.createElement("div");t.className="metronome-header";const s=document.createElement("span");s.className="metronome-label",s.textContent="Metronome",t.appendChild(s),this._playBtn=document.createElement("button"),this._playBtn.className="metronome-play-btn",this._playBtn.textContent="▶",this._playBtn.title="Start / Stop",this._playBtn.addEventListener("click",()=>{var u,p;this._playing?(this._playing=!1,this._playBtn.textContent="▶",this._playBtn.classList.remove("active"),this._clearBeatDots(),(u=this.onStop)==null||u.call(this)):(this._playing=!0,this._playBtn.textContent="■",this._playBtn.classList.add("active"),(p=this.onStart)==null||p.call(this))}),t.appendChild(this._playBtn),e.appendChild(t);const n=document.createElement("div");n.className="metronome-controls";const o=document.createElement("div");o.className="metronome-bpm-group";const a=document.createElement("button");a.className="metronome-bpm-btn",a.textContent="−",a.addEventListener("click",()=>this._setBpm(this._bpm-1)),o.appendChild(a),this._bpmSlider=document.createElement("input"),this._bpmSlider.type="range",this._bpmSlider.className="metronome-bpm-slider",this._bpmSlider.min="40",this._bpmSlider.max="220",this._bpmSlider.value=String(this._bpm),this._bpmSlider.addEventListener("input",()=>{this._setBpm(parseInt(this._bpmSlider.value,10))}),o.appendChild(this._bpmSlider),this._bpmDisplay=document.createElement("input"),this._bpmDisplay.type="text",this._bpmDisplay.className="metronome-bpm-display",this._bpmDisplay.value=String(this._bpm),this._bpmDisplay.addEventListener("change",()=>{const u=parseInt(this._bpmDisplay.value,10);isNaN(u)?this._bpmDisplay.value=String(this._bpm):this._setBpm(u)}),this._bpmDisplay.addEventListener("keydown",u=>{u.key==="Enter"&&this._bpmDisplay.blur()}),o.appendChild(this._bpmDisplay);const r=document.createElement("span");r.className="metronome-bpm-unit",r.textContent="BPM",o.appendChild(r);const l=document.createElement("button");l.className="metronome-bpm-btn",l.textContent="+",l.addEventListener("click",()=>this._setBpm(this._bpm+1)),o.appendChild(l),n.appendChild(o);const c=document.createElement("div");c.className="metronome-timesig-wrap",this._timeSigDropdown=new ae(c,{placeholder:"4/4"}),this._timeSigDropdown.setItems(nn.map(u=>({value:u.value,label:u.label}))),this._timeSigDropdown.value="4/4",this._timeSigDropdown.onChange=u=>{var m;const p=nn.find(f=>f.value===u);p&&(this._beats=p.beats,this._buildBeatDots(),(m=this.onTimeSigChange)==null||m.call(this,p.beats))},n.appendChild(c);const d=document.createElement("div");d.className="metronome-vol-group";const h=document.createElement("span");h.className="metronome-vol-icon",h.textContent="🔊",d.appendChild(h),this._volSlider=document.createElement("input"),this._volSlider.type="range",this._volSlider.className="metronome-vol-slider",this._volSlider.min="0",this._volSlider.max="1",this._volSlider.step="0.01",this._volSlider.value="0.5",this._volSlider.addEventListener("input",()=>{var u;(u=this.onVolumeChange)==null||u.call(this,parseFloat(this._volSlider.value))}),d.appendChild(this._volSlider),n.appendChild(d),e.appendChild(n),this._beatContainer=document.createElement("div"),this._beatContainer.className="metronome-beats",e.appendChild(this._beatContainer),this.container.appendChild(e),this._buildBeatDots()}_setBpm(e){var t;this._bpm=Math.max(40,Math.min(220,e)),this._bpmSlider.value=String(this._bpm),this._bpmDisplay.value=String(this._bpm),(t=this.onBpmChange)==null||t.call(this,this._bpm)}_buildBeatDots(){this._beatContainer.replaceChildren(),this._beatDots=[];for(let e=0;e<this._beats;e++){const t=document.createElement("span");t.className="metronome-beat-dot",e===0&&t.classList.add("accent"),this._beatContainer.appendChild(t),this._beatDots.push(t)}}_clearBeatDots(){for(const e of this._beatDots)e.classList.remove("lit")}flashBeat(e){this._clearBeatDots(),e>=0&&e<this._beatDots.length&&this._beatDots[e].classList.add("lit")}}const Zi=[{id:"twinkle",genre:"Beginner",abc:`X:1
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
"D"A2A E2G|F A F D3|"G"B3 "A"E2G|"D"F3 D3|]`}],eo=[{id:"greensleeves",genre:"Folk",abc:`X:1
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
"D"D3 E F2 A2|"G"B2 d2 "D"A4|F2 D2 "A"E2 E2|"D"D6|]`}],to=[{id:"soldiers-joy",genre:"Old-Time",abc:`X:1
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
"D"d4 d4|"A"c4 c4|"G"B2 B2 "A"A2 G2|"D"F2 E2 D2|]`}],so=[{id:"ode-to-joy",genre:"Classical",abc:`X:1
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
"Gm"E3 E G2 F2|E4 D4|"A"^C2 D2 E2 F2|"D"D8|]`}],no=[{id:"jingle-bells",genre:"Holiday",abc:`X:1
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
"D"F6 F3 A3|A2 G2 B2 G6|F3 A3 "A"E3 F2 E|"D"D12|]`}],io=[{id:"riff-power-e",genre:"Rock & Metal",abc:`X:1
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
"C7"z2 C2 E2 G2|B4 G4|"C7"z2 G2 F2 G2|"F"A8|]`}],oo=[{id:"tech-open-strings",genre:"Technique",abc:`X:1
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
AAAA BBBB cccc dddd|eeee dddd cccc BBBB|AcBd ceBd cAeA a4|]`}],ao=[...Zi,...eo,...to,...so,...no,...io,...oo].map(i=>({...i,source:"builtin"})),ro=["Beginner","Folk","World","Celtic","Old-Time","Bluegrass","Classical","Rock & Metal","Blues & Jazz","Hymns","Holiday","Technique"],qn={C:0,D:2,E:4,F:5,G:7,A:9,B:11},on=["F","C","G","D","A","E","B"],an=["B","E","A","D","G","C","F"],lo={C:0,G:1,D:2,A:3,E:4,B:5,"F#":6,"C#":7,F:-1,Bb:-2,Eb:-3,Ab:-4,Db:-5,Gb:-6,Cb:-7,"G#":8,"D#":9,"A#":10,"E#":11,"B#":12,Fb:-8},rn={maj:0,ion:0,mix:-1,dor:-2,min:-3,aeo:-3,m:-3,phr:-4,loc:-5,lyd:1};function fs(i){const e=(i||"").trim(),t={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(/^(HP|Hp)\b/.test(e))return t.tonic="A",t.mode="mix",t.tonicPc=9,t.accidentals={F:1,C:1},t.label="A Mix",t;if(/^none\b/i.test(e)||e==="")return t;const s=e.match(/^([A-Ga-g])([#b]?)\s*([A-Za-z]*)\s*(.*)$/);if(!s)return t;const n=s[1].toUpperCase()+s[2],o=s[3].toLowerCase();let a="maj";if(o==="m")a="min";else if(o.length>=3){const f=o.slice(0,3);f in rn&&(a=f==="aeo"?"min":f==="ion"?"maj":f)}const l=(lo[n]??0)+rn[a],c={};if(l>0){for(let f=0;f<Math.min(l,7);f++)c[on[f]]=1;for(let f=7;f<l;f++)c[on[f-7]]=2}else if(l<0){for(let f=0;f<Math.min(-l,7);f++)c[an[f]]=-1;for(let f=7;f<-l;f++)c[an[f-7]]=-2}const d=s[4]||"",h=/(\^\^|\^|__|_|=)([A-Ga-g])/g;let u;for(;u=h.exec(d);){const f={"^^":2,"^":1,__:-2,_:-1,"=":0}[u[1]];c[u[2].toUpperCase()]=f}const p=(qn[n[0]]+(n[1]==="#"?1:n[1]==="b"?-1:0)+12)%12,m={maj:"",min:"m",mix:" Mix",dor:" Dor",phr:" Phr",lyd:" Lyd",loc:" Loc"}[a];return t.tonic=n,t.mode=a,t.accidentals=c,t.tonicPc=p,t.label=n+m,t}function Wn(i){const e=(i||"").trim();if(e==="C")return{num:4,den:4,text:"4/4"};if(e==="C|")return{num:2,den:2,text:"2/2"};const t=e.match(/^(\d+)(?:\+\d+)*\s*\/\s*(\d+)/);if(t){const n=e.split("/")[0].split("+").map(Number).reduce((o,a)=>o+a,0);return{num:n,den:Number(t[2]),text:`${n}/${t[2]}`}}return null}function zs(i){const e=(i||"").trim().match(/^(\d+)\s*\/\s*(\d+)/);if(e)return Number(e[1])/Number(e[2]);const t=parseFloat(i);return isFinite(t)?t:null}function co(i){const e=(i||"").replace(/"[^"]*"/g,"").trim(),t=e.match(/((?:\d+\/\d+\s*)+)=\s*(\d+)/);if(t){const n=t[1].trim().split(/\s+/).reduce((o,a)=>o+(zs(a)||0),0);return Number(t[2])*n*4}const s=e.match(/^(\d+)/);return s?Number(s[1]):null}const ho={reel:150,jig:165,"slip jig":165,hornpipe:130,polka:140,waltz:120,march:110,strathspey:100,slide:180,mazurka:120,barndance:130,"three-two":120,air:80,hymn:90};function uo(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t=[];let s=null;for(const n of e)/^X:/.test(n)?(s&&t.push(s.join(`
`)),s=[n]):s?s.push(n):/^[TKM]:/.test(n)&&(s=["X:1",n]);return s&&t.push(s.join(`
`)),t}function gs(i){const e=i.replace(/\r\n?/g,`
`).split(`
`),t={title:"",titles:[],composer:"",origin:"",rhythm:""};let s={num:4,den:4,text:"4/4"},n=!1,o=null,a=null,r=fs("C"),l=!1;const c=[];for(const p of e){const m=p.replace(/(^|[^\\])%.*$/,"$1");if(l)c.push(m);else{const f=m.match(/^([A-Za-z]):\s?(.*)$/);if(!f){if(m.trim()==="")continue;l=!0,c.push(m);continue}const[,b,C]=f;switch(b){case"T":t.titles.push(C.trim());break;case"C":t.composer=t.composer||C.trim();break;case"O":t.origin=t.origin||C.trim();break;case"R":t.rhythm=C.trim().toLowerCase();break;case"M":{const x=Wn(C);x&&(s=x,n=!0);break}case"L":o=zs(C);break;case"Q":a=co(C);break;case"K":r=fs(C),l=!0;break}}}if(t.title=t.titles[0]||"Untitled",!o){const p=s.num/s.den;o=n&&p<.75?1/16:1/8}a||(a=ho[t.rhythm]||120);const d={meter:s,unitLen:o,tempo:a,key:r},{bars:h}=po(c,d),u=mo(h);return fo(t,d,u)}function po(i,e){let{unitLen:t,key:s}=e,n=e.meter;const o=[];let a=b(),r={},l=null,c=null,d="",h=null,u=!1,p=0,m=1,f=1;function b(){return{events:[],startRepeat:!1,endRepeat:!1,ending:null,part:"",doubleBar:!1,meter:null}}function C(g={}){(a.events.length>0||g.force)&&(a.ending=l,a.part=d,a.meter=n,o.push(a)),a=b(),r={}}function x(){for(let g=a.events.length-1;g>=0;g--)if(a.events[g].type!=="marker")return a.events[g];for(let g=o.length-1;g>=0;g--){const B=o[g].events;for(let y=B.length-1;y>=0;y--)if(B[y].type!=="marker")return B[y]}return null}function k(g,B){switch(g){case"K":s=fs(B);break;case"L":{const y=zs(B);y&&(t=y);break}case"M":{const y=Wn(B);y&&(n=y);break}case"P":d=B.trim();break}}for(const g of i){let B=g;const y=B.match(/^([A-Za-z]):\s?(.*)$/);if(y){const[,_,F]=y;if(_==="V"){const T=F.trim().split(/\s+/)[0];h===null&&(h=T),u=T!==h}else _==="w"||_==="W"||u||k(_,F);continue}if(u)continue;B=B.replace(/\\\s*$/,"");let E=0;const S=B.length;for(;E<S;){const _=B[E];if(_===" "||_==="	"||_==="y"||_==="`"){E++;continue}if(_==="["&&/[A-Za-z]/.test(B[E+1]||"")&&B[E+2]===":"){const G=B.indexOf("]",E);if(G>E){const $=B[E+1],N=B.slice(E+3,G);if($==="V"){const H=N.trim().split(/\s+/)[0];h===null&&(h=H),u=H!==h}else k($,N);if(E=G+1,u)break;continue}}if(_==='"'){const G=B.indexOf('"',E+1),$=G>E?B.slice(E+1,G):"";/^[A-G]/.test($)&&(c=$.split(/[\s(/]/)[0]),E=G>E?G+1:S;continue}if(_==="!"||_==="+"){const G=B.indexOf(_,E+1);E=G>E?G+1:E+1;continue}if(_==="{"){const G=B.indexOf("}",E);E=G>E?G+1:S;continue}if(".~HLMOPSTuvJR".includes(_)){E++;continue}if(_===")"){E++;continue}if(_==="("){const G=B.slice(E).match(/^\((\d)(?::(\d)?)?(?::(\d)?)?/);if(G){const $=Number(G[1]);let N=G[2]?Number(G[2]):null;const H=G[3]?Number(G[3]):$;if(!N){const J=n.num%3===0&&n.num>3;N={2:3,3:2,4:3,6:2,8:3}[$]??(J?3:2)}m=N/$,p=H,E+=G[0].length;continue}E++;continue}if(_==="|"||_===":"||_==="["&&(B[E+1]==="|"||/\d/.test(B[E+1]||""))){const G=B.slice(E).match(/^(:*)(\|\]|\[\||\|\||\||\[(?=\d))?(:*)(\[?\d+(?:[-,]\d+)*)?/);if(G&&G[0].length>0){const $=G[1],N=G[2]||"";let H=G[3],J=G[4]||"";const q=$.length>0;!N&&$.length>=2&&(H=":");const ne=H.length>0,ie=N==="||"||N==="|]"||N==="[|";if(N||q||ne){if(a.events.length===0){const oe=o[o.length-1];oe&&(q&&(oe.endRepeat=!0),ie&&(oe.doubleBar=!0))}else q&&(a.endRepeat=!0),ie&&(a.doubleBar=!0),C();(q||ie)&&(l=null)}if(ne&&(a.startRepeat=!0,l=null),J){J=J.replace("[","");const oe=[];for(const fe of J.split(",")){const[X,W]=fe.split("-").map(Number);if(W)for(let ce=X;ce<=W;ce++)oe.push(ce);else oe.push(X)}l=oe}E+=G[0].length;continue}E++;continue}if(_===">"||_==="<"){let G=0;const $=_;for(;B[E]===$;)G++,E++;const N=1-Math.pow(.5,G),H=x();H&&($===">"?(H.dur*=1+N,f=1-N):(H.dur*=1-N,f=1+N));continue}if(_==="-"){const G=x();G&&G.type==="note"&&(G.tie=!0),E++;continue}if(_==="["){const G=B.indexOf("]",E);if(G>E){const $=B.slice(E+1,G);let N=null,H=null;const J=/(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/g;let q;for(;q=J.exec($);){const oe=ln(q[1],q[2],q[3],s,r);H===null&&(H=Ft(q[4])),(N===null||oe>N)&&(N=oe)}E=G+1;const ne=B.slice(E).match(/^(\d*\/*\d*)/);let ie=H??1;ne&&ne[1]&&(ie=Ft(ne[1]),E+=ne[1].length),N!==null&&w({type:"note",midi:N},ie);continue}E++;continue}const F=B.slice(E).match(/^(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)(\d*\/*\d*)/);if(F){const G=ln(F[1],F[2],F[3],s,r);w({type:"note",midi:G},Ft(F[4])),E+=F[0].length;continue}const T=B.slice(E).match(/^([zx])(\d*\/*\d*)/);if(T){w({type:"rest"},Ft(T[2])),E+=T[0].length;continue}const M=B.slice(E).match(/^Z(\d*)/);if(M){const G=M[1]?Number(M[1]):1,$=n.num*(4/n.den);for(let N=0;N<G;N++)a.events.push({type:"rest",dur:$}),N<G-1&&C();E+=M[0].length;continue}E++}}C();function w(g,B){let y=B*t*4;p>0&&(y*=m,p--),f!==1&&(y*=f,f=1),g.dur=y,c&&(g.chord=c,c=null),a.events.push(g)}return{bars:o}}function Ft(i){if(!i)return 1;const e=i.match(/^(\d*)(\/*)(\d*)$/);if(!e)return 1;const t=e[1]?Number(e[1]):1;let s=1;return e[2].length>0&&(s=e[3]?Number(e[3]):Math.pow(2,e[2].length),e[3]&&e[2].length>1&&(s=Number(e[3])*Math.pow(2,e[2].length-1))),t/s}function ln(i,e,t,s,n){const o=e.toUpperCase();let a=e===o?4:5;for(const c of t||"")c==="'"?a++:c===","&&a--;const r=o+a;let l;return i?(l={"^^":2,"^":1,__:-2,_:-1,"=":0}[i],n[r]=l):r in n?l=n[r]:l=s.accidentals[o]||0,(a+1)*12+qn[o]+l}function mo(i){const e=[];let t=0,s=1,n=-1,o=0,a=0,r=0;for(;a<i.length&&o++<1e4;){const d=i[a];if(d.startRepeat&&n!==a&&(t=a,s=1),n=-1,d.ending&&!d.ending.includes(s)){a++;continue}if(e.push({...d,pass:s,blockStart:t}),d.endRepeat){if(s<2){s++,a=t,n=t;continue}s=1,t=a+1}else d.doubleBar&&(t=a+1,s=1);a++}const l="ABCDEFGHIJKLMNOPQRSTUVWXYZ",c=new Map;for(const d of e){const h=d.part||d.blockStart;c.has(h)||c.set(h,d.part||l[r++%26]);const u=c.get(h),p=`${h}|${d.pass}`;d.section=d.pass>1?`${u} (repeat)`:u,d.sectionKey=p}return e}function fo(i,e,t){const s=[],n=[],o=[];let a=0;for(const l of t){const c=a;for(const h of l.events){if(h.chord&&n.push({start:a,symbol:h.chord}),h.type==="note"){const u=s[s.length-1];u&&u.tie&&u.midi===h.midi&&Math.abs(u.start+u.dur-a)<1e-6?(u.dur+=h.dur,u.tie=!!h.tie):s.push({midi:h.midi,start:a,dur:h.dur,tie:!!h.tie,bar:o.length})}a+=h.dur}const d=l.meter||e.meter;o.push({start:c,dur:a-c,section:l.section,sectionKey:l.sectionKey,meter:d})}for(const l of s)delete l.tie;const r=[];for(let l=0;l<o.length;l++){const c=o[l],d=r[r.length-1];d&&d.key===c.sectionKey?(d.end=c.start+c.dur,d.barEnd=l+1):r.push({key:c.sectionKey,name:c.section,start:c.start,end:c.start+c.dur,barStart:l,barEnd:l+1})}return{title:i.title,composer:i.composer,origin:i.origin,rhythm:i.rhythm,meter:e.meter,key:e.key,tempo:e.tempo,notes:s,bars:o,sections:r,chords:n,totalBeats:a}}const pe=5,go=[.3,.45,.6,.75,.88,1],Ao=17,bo=12,Do={1:1,2:1,3:2,4:2,5:3,6:3,7:4,8:4},wt=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];function Eo(i){const e=["th","st","nd","rd"],t=i%100;return i+(e[(t-20)%10]||e[t]||e[0])}function Bo(i){return xe[i].strings.map(t=>Xt(t.frequency))}function Go(i,e){if(i.length===0)return 0;const t=Math.min(...i.map(l=>l.midi)),s=Math.max(...i.map(l=>l.midi)),n=e[0],o=e[e.length-1]+12;let a=0,r=1/0;for(let l=-36;l<=36;l+=12){const c=t+l,d=s+l;let h=0;c<n&&(h+=(n-c)*10),d>o&&(h+=d-o),h+=Math.abs(l)*.01,h<r&&(r=h,a=l)}return a}function yo(i,e){var r;const t=e.length,s=i.map(l=>{const c=[];for(let d=0;d<t;d++){const h=l.midi-e[d],u=d===t-1?Ao:bo;if(h>=0&&h<=u){let p=h<=6?0:h===7?1:4+h;p+=h*.01,c.push({s:d,off:h,cost:p})}}if(c.length===0){const d=l.midi<e[0]?0:t-1;c.push({s:d,off:Math.max(0,l.midi-e[d]),cost:50})}return c}),n=s.map(l=>l.map(()=>({cost:1/0,prev:-1})));(r=s[0])==null||r.forEach((l,c)=>{n[0][c].cost=l.cost});for(let l=1;l<s.length;l++)for(let c=0;c<s[l].length;c++){const d=s[l][c];for(let h=0;h<s[l-1].length;h++){const u=s[l-1][h];let p=Math.abs(d.s-u.s)*.25;u.off>7&&d.off>7?p+=Math.abs(d.off-u.off)*.1:u.off>7!=d.off>7&&d.off!==0&&(p+=.5);const m=n[l-1][h].cost+d.cost+p;m<n[l][c].cost&&(n[l][c]={cost:m,prev:h})}}const o=n.length-1;if(o<0)return;let a=n[o].reduce((l,c,d,h)=>c.cost<h[l].cost?d:l,0);for(let l=o;l>=0;l--){const c=s[l][a];i[l].string=c.s,i[l].offset=c.off,a=n[l][a].prev}}function vo(i){let e=0;for(let t=0;t<i.length;t++){const s=i[t],n=s.offset;if(n===0){s.finger=0,s.base=e,s.position=wt[Math.min(e,wt.length-1)];continue}const o=n-e;if(o<1||o>8){let a=Math.max(0,n-7),r=-1;for(let l=Math.max(0,n-8);l<=n-1;l++){let c=0;for(let d=t;d<Math.min(i.length,t+8);d++){const h=i[d].offset;if(h===0)continue;const u=h-l;if(u>=1&&u<=8)c++;else break}c+=[0,2,4,5,7,9,10,12].includes(l)?.3:0,c-=l*.01,c>r&&(r=c,a=l)}e=a}s.base=e,s.finger=Do[n-e]??4,s.position=wt[Math.min(e,wt.length-1)]}}function Co(i){return i.num%3===0&&i.num>3?4/i.den*3:4/i.den}function Fo(i,e){return Math.abs(i-e)<.001}function Ut(i,e){const t=i/e;return Math.abs(t-Math.round(t))<.001}function wo(i){const e=[];for(const t of i.sections){const s=t.barEnd-t.barStart,n=s>8?Math.ceil(s/4):s>4?2:1,o=Math.ceil(s/n);for(let a=0;a<n;a++){const r=t.barStart+a*o,l=Math.min(t.barEnd,r+o);if(r>=l)continue;const c=i.bars[r],d=i.bars[l-1];e.push({name:n>1?`${t.name} · ${a+1}`:t.name,section:t.name,start:c.start,end:d.start+d.dur,barStart:r,barEnd:l})}}return e.length===0&&e.push({name:"A",section:"A",start:0,end:i.totalBeats,barStart:0,barEnd:i.bars.length}),e}function _o(i,e,t){for(let s=0;s<e.length;s++){const n=e[s],o=[];if(i.forEach((r,l)=>{r.phrase===s&&o.push(l)}),o.length===0)continue;const a=o.map((r,l)=>{const c=i[r],d=t.bars[c.bar]||{start:0,meter:t.meter},h=d.meter||t.meter,u=Co(h),p=c.start-d.start;let m=0;return Fo(p,0)?m=4:Ut(p,u*2)?m=3:Ut(p,u)?m=2:Ut(p,u/2)&&(m=1),c.dur>=u-.001&&(m+=1.5),l===0&&(m+=10),m-=l*1e-4,{i:r,w:m}});a.sort((r,l)=>l.w-r.w),a.forEach((r,l)=>{let c=pe;for(let d=0;d<=pe;d++)if(l<Math.ceil(o.length*go[d])){c=d;break}i[r.i].minLevel=c}),n.noteCount=o.length}}function xo(i){const e=i.notes;if(e.length===0)return{score:1,label:"Beginner"};const t=i.totalBeats*60/i.tempo,s=e.length/Math.max(1,t),n=Math.max(...e.map(p=>p.position||1)),o=Math.max(...e.map(p=>p.midi))-Math.min(...e.map(p=>p.midi));new Set([0,2,4,5,7,9,11].map(p=>(p+i.key.tonicPc)%12));const a=new Set,r={C:0,D:2,E:4,F:5,G:7,A:9,B:11};for(const[p,m]of Object.entries(r))a.add((m+(i.key.accidentals[p]||0)+12)%12);const l=e.filter(p=>!a.has(p.midi%12)).length/e.length,c=e.reduce((p,m,f)=>p+(f>0&&m.offset!==0&&e[f-1].offset!==0&&m.base!==e[f-1].base?1:0),0),d=Math.min(...e.map(p=>p.dur))*60/i.tempo;let h=1+Math.min(4,s*.75)+(n-1)*.7+l*5+Math.min(1.5,c/Math.max(1,e.length)*15)+(o>19?.8:o>12?.4:0)+(d<.15?1:d<.25?.5:0)+(Object.keys(i.key.accidentals).length>=4?.5:0);h=Math.max(1,Math.min(10,h));const u=h<=2.5?"Beginner":h<=4.5?"Easy":h<=6.5?"Intermediate":h<=8?"Advanced":"Expert";return{score:Math.round(h*10)/10,label:u}}function ko(i,e){const t=Bo(e),s=Go(i.notes,t),n=i.notes.map(l=>({...l,midi:l.midi+s}));yo(n,t),vo(n);const o=wo(i);let a=0;for(const l of n){for(;a<o.length-1&&l.start>=o[a].end-1e-6;)a++;l.phrase=a}_o(n,o,i);const r={title:i.title,tempo:i.tempo,meter:i.meter,key:i.key,totalBeats:i.totalBeats,bars:i.bars,chords:i.chords.map(l=>({...l})),transpose:s,tuningKey:e,openMidis:t,notes:n,phrases:o};return r.difficulty=xo(r),r.maxPosition=Math.max(1,...n.map(l=>l.position||1)),r.range=n.length?{lo:Math.min(...n.map(l=>l.midi)),hi:Math.max(...n.map(l=>l.midi))}:{lo:0,hi:0},r}const Is="vaw.songplay.progress.v1",Vn="vaw.songplay.usersongs.v1",Un="vaw.songplay.settings.v1";function Os(i,e){try{const t=localStorage.getItem(i);return t?JSON.parse(t):e}catch{return e}}function Qt(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}let bt=Os(Is,{});function As(i){return bt[i]||{plays:0,lastPlayed:0,phraseLevels:{},phraseMastered:{},mastery:0,bestScore:{},bestAccuracy:0,bestStreak:0,medal:{}}}function cn(i,e){bt[i]=e,Qt(Is,bt)}function So(i){delete bt[i],Qt(Is,bt)}function Ps(){return Os(Vn,[])}function Jn(i){Qt(Vn,i)}function bs(){const i={tolerance:35,latencyMs:80,guideVolume:.35,clickVolume:.5,backingVolume:.4,guide:!0,click:!0,backing:!0,showNoteNames:!0,tuningCheck:!0,masterMode:!0,...Os(Un,{})};return i.guide=!0,i.click=!0,i.backing=!0,i.showNoteNames=!0,i}function Jt(i){Qt(Un,i)}const Ds=new Map;let Mo=0;const Nt=new Map;function dn(){return[...ao,...Ps().map(i=>({...i,source:"user"}))]}function Rs(i){if(i.parsed)return i.parsed;let e=Ds.get(i.id);return e||(e=gs(i.abc),Ds.set(i.id,e)),e}function Mt(i,e){const t=`${i.id}|${e}`;let s=Nt.get(t);return s||(s=ko(Rs(i),e),Nt.set(t,s)),s}function Lo(i,e){const t=Rs(i),s=Mt(i,e);return{title:t.title,composer:t.composer||t.origin||"",key:t.key.label,meter:t.meter.text,tempo:Math.round(t.tempo),notes:s.notes.length,duration:t.totalBeats*60/t.tempo,difficulty:s.difficulty,maxPosition:s.maxPosition,phrases:s.phrases.length,rhythm:t.rhythm}}function To(i){return i.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)}function Yt({title:i,abc:e,parsed:t,genre:s="My Songs",origin:n=""}){const o=Ps(),r={id:`user-${To(i||"song")}-${Date.now().toString(36)}${(Mo++).toString(36)}`,title:i,genre:s,origin:n};return e&&(r.abc=e),t&&(r.parsed=t),o.push(r),Jn(o),{...r,source:"user"}}function $o(i){Jn(Ps().filter(e=>e.id!==i)),Ds.delete(i);for(const e of[...Nt.keys()])e.startsWith(i+"|")&&Nt.delete(e)}const Es="https://thesession.org",Yn={reel:"4/4",jig:"6/8","slip jig":"9/8",hornpipe:"4/4",polka:"2/4",slide:"12/8",waltz:"3/4",barndance:"4/4",strathspey:"4/4","three-two":"3/2",mazurka:"3/4",march:"4/4"},No={reel:"1/4=140",jig:"3/8=110","slip jig":"3/8=110",hornpipe:"1/4=120",polka:"1/4=140",slide:"3/8=120",waltz:"1/4=120",barndance:"1/4=130",strathspey:"1/4=100","three-two":"1/2=80",mazurka:"1/4=120",march:"1/4=110"},zo=Object.keys(Yn);async function Zn(i){const e=await fetch(i,{headers:{Accept:"application/json"}});if(!e.ok)throw new Error(`The Session returned ${e.status}`);return e.json()}async function Io(i,{type:e="",page:t=1}={}){const s=new URLSearchParams({format:"json",perpage:"50",page:String(t)});let n="/tunes/popular";i&&(n="/tunes/search",s.set("q",i)),e&&s.set("type",e);const o=await Zn(`${Es}${n}?${s}`);return{tunes:(o.tunes||[]).map(a=>({id:a.id,name:a.name,type:a.type,url:a.url})),page:o.page||1,pages:o.pages||1,total:o.total||0}}function Oo(i){const e=(i||"").match(/^([A-G][b#]?)(major|minor|dorian|mixolydian|lydian|phrygian|locrian)?/i);if(!e)return"C";const t=(e[2]||"major").toLowerCase(),s={major:"",minor:"m",dorian:"dor",mixolydian:"mix",lydian:"lyd",phrygian:"phr",locrian:"loc"}[t];return e[1]+s}async function Po(i){const e=await Zn(`${Es}/tunes/${encodeURIComponent(i)}?format=json`),t=(e.type||"").toLowerCase(),s=Yn[t]||"4/4",n=No[t]||"1/4=110",o=(e.settings||[]).map((a,r)=>{const l=String(a.abc||"").replace(/\\r\\n|\\n/g,`
`),c=[`X:${r+1}`,`T:${e.name}`,`R:${t}`,`M:${s}`,"L:1/8",`Q:${n}`,`O:The Session #${e.id} (setting ${r+1})`,`K:${Oo(a.key)}`,l].join(`
`);return{settingId:a.id,key:a.key,abc:c}});return{id:e.id,name:e.name,type:t,url:e.url||`${Es}/tunes/${e.id}`,settings:o}}function Zt(i,e){let t=0,s;do s=i.getUint8(e.i++),t=t<<7|s&127;while(s&128);return t}function es(i,e,t){let s="";for(let n=0;n<t;n++)s+=String.fromCharCode(i.getUint8(e+n));return s}function Ro(i){const e=new DataView(i);if(es(e,0,4)!=="MThd")throw new Error("Not a MIDI file");const t=e.getUint32(4),s=e.getUint16(10),n=e.getUint16(12);if(n&32768)throw new Error("SMPTE-timed MIDI files are not supported");let o=8+t;const a=[],r={tempo:null,timeSig:null,keySig:null,title:""};for(let l=0;l<s&&o<e.byteLength;l++){const c=es(e,o,4),d=e.getUint32(o+4),h=o+8,u=h+d;if(o=u,c!=="MTrk")continue;const p={i:h};let m=0,f=0;const b=new Map,C=[];let x="",k=null;const w=new Set;for(;p.i<u;){m+=Zt(e,p);let g=e.getUint8(p.i);if(g&128)f=g,p.i++;else if(!f)break;const B=f&240,y=f&15;if(f===255){const E=e.getUint8(p.i++),S=Zt(e,p);if(E===81&&r.tempo==null){const _=e.getUint8(p.i)<<16|e.getUint8(p.i+1)<<8|e.getUint8(p.i+2);r.tempo=6e7/_}else E===88&&!r.timeSig?r.timeSig={num:e.getUint8(p.i),den:Math.pow(2,e.getUint8(p.i+1))}:E===89&&!r.keySig?r.keySig={sf:e.getInt8(p.i),minor:e.getUint8(p.i+1)===1}:E===3&&(x=es(e,p.i,S),l===0&&!r.title&&(r.title=x));p.i+=S,f=0;continue}if(f===240||f===247){const E=Zt(e,p);p.i+=E,f=0;continue}if(B===144||B===128){const E=e.getUint8(p.i++),S=e.getUint8(p.i++),_=y*128+E;if(B===144&&S>0)b.has(_)||b.set(_,{start:m,vel:S});else{const F=b.get(_);F&&(C.push({midi:E,start:F.start,end:m,ch:y,vel:F.vel}),b.delete(_))}w.add(y)}else if(B===160||B===176||B===224)p.i+=2;else if(B===192)k=e.getUint8(p.i++);else if(B===208)p.i+=1;else break}if(C.length>0){C.sort((B,y)=>B.start-y.start||y.midi-B.midi);const g=w.has(9)&&w.size===1;a.push({index:l,name:x||`Track ${l+1}`,notes:C,program:k,isDrums:g})}}return{division:n,tracks:a,meta:r}}const Ko=["Piano","Chromatic Perc.","Organ","Guitar","Bass","Strings","Ensemble","Brass","Reed","Pipe","Synth Lead","Synth Pad","Synth FX","Ethnic","Percussive","SFX"];function jo(i){const e=i.tracks.filter(n=>!n.isDrums).map(n=>{const o=n.notes.reduce((r,l)=>r+l.midi,0)/n.notes.length,a=n.program!=null?Ko[Math.floor(n.program/8)]:"";return{index:n.index,name:n.name,family:a,count:n.notes.length,avgPitch:o}});let t=null,s=-1/0;for(const n of e){let o=Math.log(n.count+1)*2-Math.abs(n.avgPitch-72)*.15;/lead|melody|vocal|voice|violin|fiddle|solo/i.test(n.name)&&(o+=4),["Synth Lead","Strings","Reed","Pipe","Brass"].includes(n.family)&&(o+=1.5),n.family==="Bass"&&(o-=4),o>s&&(s=o,t=n.index)}return{tracks:e,suggested:t}}function Ho(i,e,t){const s=i.tracks.find(F=>F.index===e);if(!s)throw new Error("Track not found");const n=i.division,o=n/8,a=[];for(const F of s.notes){if(F.end-F.start<o)continue;const T=a[a.length-1];if(T&&Math.abs(T.start-F.start)<n/16){F.midi>T.midi&&Object.assign(T,F);continue}a.push({...F})}for(let F=0;F<a.length-1;F++)a[F].end>a[F+1].start&&(a[F].end=a[F+1].start);const r=n/4,l=F=>Math.round(F/r)*r,c=[];for(const F of a){const T=l(F.start),M=Math.max(T+r,l(F.end)),G=c[c.length-1];G&&G.startTick===T||(G&&G.endTick>T&&(G.endTick=T),c.push({midi:F.midi,startTick:T,endTick:M}))}const d=i.meta.timeSig||{num:4,den:4},h=n*d.num*(4/d.den),p=(c.length?Math.floor(c[0].startTick/h):0)*h,m=c.map((F,T)=>({midi:F.midi,start:(F.startTick-p)/n,dur:Math.max(.0625,(F.endTick-F.startTick)/n),i:T})),f=m.length?Math.ceil((m[m.length-1].start+m[m.length-1].dur)/(h/n))*(h/n):h/n,b=h/n,C={num:d.num,den:d.den,text:`${d.num}/${d.den}`},x=[],k=[],w=Math.round(f/b);for(let F=0;F<w;F++){const M=`Part ${Math.floor(F/8)+1}`;x.push({start:F*b,dur:b,section:M,sectionKey:M,meter:C})}for(let F=0;F*8<w;F++){const T=F*8,M=Math.min(w,T+8);k.push({key:`Part ${F+1}`,name:`Part ${F+1}`,start:T*b,end:M*b,barStart:T,barEnd:M})}for(const F of m)F.bar=Math.min(w-1,Math.floor(F.start/b+1e-6));const g=i.meta.keySig,B=["Cb","Gb","Db","Ab","Eb","Bb","F","C","G","D","A","E","B","F#","C#"],y={C:0,"C#":1,Db:1,D:2,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,Ab:8,A:9,Bb:10,B:11,Cb:11},E=["F","C","G","D","A","E","B"],S=["B","E","A","D","G","C","F"];let _={tonic:"C",mode:"maj",accidentals:{},tonicPc:0,label:"C"};if(g){const F=B[g.sf+7]||"C",T={};g.sf>0&&E.slice(0,g.sf).forEach($=>{T[$]=1}),g.sf<0&&S.slice(0,-g.sf).forEach($=>{T[$]=-1});const M=g.minor?(y[F]+9)%12:y[F],G=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];_={tonic:G[M],mode:g.minor?"min":"maj",accidentals:T,tonicPc:M,label:G[M]+(g.minor?"m":"")}}return{title:t||i.meta.title||s.name||"Imported MIDI",composer:"",origin:"Imported MIDI",rhythm:"",meter:C,key:_,tempo:Math.round(i.meta.tempo||120),notes:m,bars:x,sections:k,chords:[],totalBeats:f}}function v(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function hn(i){const e=Math.floor(i/60),t=Math.round(i%60);return`${e}:${String(t).padStart(2,"0")}`}const Xo=["Beginner","Easy","Intermediate","Advanced","Expert"];class Qo{constructor(e){this.container=e,this.onPlay=null,this.tuningKey=At,this._view="library",this._query="",this._genre="All",this._difficulty="All",this._sort="recommended",this._selected=null,this._metaCache=new Map,this._build(),this.refresh()}setTuning(e){!xe[e]||e===this.tuningKey||(this.tuningKey=e,this._metaCache.clear(),this.tuningDropdown&&(this.tuningDropdown.value=e),this.refresh())}_meta(e){const t=`${e.id}|${this.tuningKey}`;let s=this._metaCache.get(t);if(!s){try{s=Lo(e,this.tuningKey)}catch(n){console.warn("Bad song",e.id,n),s=null}this._metaCache.set(t,s)}return s}_build(){const e=v("div","sb-root");this.root=e;const t=v("div","sb-top"),s=v("div","sb-brand");s.append(v("div","sb-brand-title","Song Play")),t.appendChild(s);const n=v("div","sb-tabs");this._tabBtns={};for(const[c,d]of[["library","Library"],["mine","My Songs"],["online","Find Online"],["import","Import"]]){const h=v("button","sb-tab",d);h.addEventListener("click",()=>this.showView(c)),n.appendChild(h),this._tabBtns[c]=h}t.appendChild(n);const o=v("div","sb-tuning");o.append(v("span","sb-label","Instrument"));const a=v("div","sb-dd");this.tuningDropdown=new ae(a,{placeholder:"Tuning"});const r={};for(const[c,d]of Object.entries(xe))(r[d.family]=r[d.family]||[]).push({value:c,label:d.label});this.tuningDropdown.setGroupedItems(Object.entries(r).map(([c,d])=>({label:c,items:d}))),this.tuningDropdown.value=this.tuningKey,this.tuningDropdown.onChange=c=>this.setTuning(c),o.appendChild(a),t.appendChild(o),e.appendChild(t),this.inputSlot=v("div","sb-input-slot"),e.appendChild(this.inputSlot);const l=v("div","sb-body");this.listPane=v("div","sb-list-pane"),this.detailPane=v("div","sb-detail-pane"),l.append(this.listPane,this.detailPane),e.appendChild(l),this.container.appendChild(e)}showView(e){var t,s;this._view=e,this._query="",this._selected=null,this._onlineAutoRun=!0,this._onlineQuery="",this._onlineType="",this.root.classList.remove("detail-open"),this.refresh(),(s=(t=this.root).scrollIntoView)==null||s.call(t,{block:"start"})}refresh(){for(const[e,t]of Object.entries(this._tabBtns))t.classList.toggle("active",e===this._view);this.listPane.replaceChildren(),this._view==="library"||this._view==="mine"?this._renderList():this._view==="online"?this._renderOnline():this._renderImport(),this._renderDetail()}_renderList(){const e=this.listPane,t=this._view==="mine",s=v("div","sb-filters"),n=v("input","sb-search");n.type="search",n.placeholder=t?"Search my songs…":"Search songs, composers, origins…",n.value=this._query,n.addEventListener("input",()=>{this._query=n.value,this._renderCards(d,t)}),s.appendChild(n);const o=v("div","sb-filter-row"),a=v("div","sb-dd sb-dd--small"),r=new ae(a,{placeholder:"Difficulty"});r.setItems([{value:"All",label:"All levels"},...Xo.map(h=>({value:h,label:h}))]),r.value=this._difficulty,r.onChange=h=>{this._difficulty=h,this._renderCards(d,t)};const l=v("div","sb-dd sb-dd--small"),c=new ae(l,{placeholder:"Sort"});if(c.setItems([{value:"recommended",label:"Recommended"},{value:"title",label:"Title A–Z"},{value:"easy",label:"Easiest first"},{value:"hard",label:"Hardest first"},{value:"mastery",label:"Mastery"},{value:"recent",label:"Recently played"},{value:"short",label:"Shortest"}]),c.value=this._sort,c.onChange=h=>{this._sort=h,this._renderCards(d,t)},o.append(a,l),s.appendChild(o),!t){const h=v("div","sb-chips");for(const u of["All",...ro]){const p=v("button","sb-chip",u);p.classList.toggle("active",this._genre===u),p.addEventListener("click",()=>{this._genre=u,h.querySelectorAll(".sb-chip").forEach(m=>m.classList.toggle("active",m===p)),this._renderCards(d,t)}),h.appendChild(p)}s.appendChild(h)}e.appendChild(s),this._countEl=v("div","sb-count"),e.appendChild(this._countEl);const d=v("div","sb-cards");e.appendChild(d),this._renderCards(d,t)}_filteredSongs(e){const t=this._query.trim().toLowerCase();let s=dn().filter(a=>e?a.source==="user":a.source==="builtin");const n=[];for(const a of s){const r=this._meta(a);if(r&&!(!e&&this._genre!=="All"&&a.genre!==this._genre)&&!(this._difficulty!=="All"&&r.difficulty.label!==this._difficulty)){if(t){const l=`${r.title} ${r.composer} ${a.genre} ${r.key} ${r.rhythm}`.toLowerCase();if(!t.split(/\s+/).every(c=>l.includes(c)))continue}n.push({song:a,meta:r,progress:As(a.id)})}}const o={recommended:(a,r)=>(r.progress.lastPlayed?1:0)-(a.progress.lastPlayed?1:0)||a.meta.difficulty.score-r.meta.difficulty.score,title:(a,r)=>a.meta.title.localeCompare(r.meta.title),easy:(a,r)=>a.meta.difficulty.score-r.meta.difficulty.score,hard:(a,r)=>r.meta.difficulty.score-a.meta.difficulty.score,mastery:(a,r)=>(r.progress.mastery||0)-(a.progress.mastery||0),recent:(a,r)=>(r.progress.lastPlayed||0)-(a.progress.lastPlayed||0),short:(a,r)=>a.meta.duration-r.meta.duration}[this._sort];return n.sort(o),n}_renderCards(e,t){var o;e.replaceChildren();const s=this._filteredSongs(t);if(this._countEl.textContent=`${s.length} song${s.length===1?"":"s"}`,s.length===0){e.appendChild(v("div","sb-empty",t?'No songs yet. Use "Find Online" or "Import" to add tunes, or load a MIDI file of any song you own.':"No songs match these filters."));return}const n=document.createDocumentFragment();for(const{song:a,meta:r,progress:l}of s){const c=v("button","sb-card");((o=this._selected)==null?void 0:o.id)===a.id&&c.classList.add("selected"),c.addEventListener("click",()=>{this._selected=a,e.querySelectorAll(".sb-card").forEach(x=>x.classList.toggle("selected",x===c)),this._renderDetail(),this.root.classList.add("detail-open")});const d=v("div","sb-ring"),h=Math.min(110,l.mastery||0);d.style.setProperty("--pct",String(Math.min(100,h))),d.appendChild(v("span",null,`${h}%`)),h>=100&&d.classList.add("mastered");const u=v("div","sb-card-info");u.append(v("div","sb-card-title",r.title)),u.append(v("div","sb-card-sub",r.composer||a.genre));const p=v("div","sb-card-tags");p.append(v("span","sb-pill sb-pill--genre",a.genre)),p.append(v("span","sb-pill",`${r.key} · ${r.meter}`)),p.append(v("span","sb-pill",hn(r.duration))),u.appendChild(p);const m=v("div","sb-diff"),f=v("div","sb-diff-bars"),b=Math.ceil(r.difficulty.score/2);for(let x=1;x<=5;x++)f.appendChild(v("span",x<=b?"on":""));m.append(f,v("div","sb-diff-label",r.difficulty.label));const C=Object.values(l.medal||{});if(C.length){const x=["platinum","gold","silver","bronze"].find(k=>C.includes(k));m.appendChild(v("div",`sb-medal-dot sb-medal-dot--${x}`,"●"))}c.append(d,u,m),n.appendChild(c)}e.appendChild(n)}_renderDetail(){var X,W,ce,de;const e=this.detailPane;e.replaceChildren();const t=this._selected;if(!t){const L=v("div","sb-detail-empty");L.append(v("div","sb-detail-empty-title","Choose a song")),e.appendChild(L);return}let s,n;try{s=Mt(t,this.tuningKey),n=this._meta(t)}catch(L){e.appendChild(v("div","sb-error",`This song could not be loaded: ${L.message}`));return}const o=As(t.id),a=v("button","sb-detail-close","←  Songs");a.addEventListener("click",()=>this.root.classList.remove("detail-open")),e.appendChild(a),e.append(v("h2","sb-detail-title",n.title)),e.append(v("div","sb-detail-sub",[n.composer,t.genre].filter(Boolean).join(" · ")));const r=v("div","sb-stats"),l=(L,j)=>{const Z=v("div","sb-stat");Z.append(v("div","sb-stat-v",j),v("div","sb-stat-l",L)),r.appendChild(Z)};l("Difficulty",`${n.difficulty.score}/10`),l("Notes",String(n.notes)),l("Length",hn(n.duration)),l("Tempo (bpm)",String(n.tempo)),l("Key",n.key),l("Positions",n.maxPosition>1?`1st–${n.maxPosition}${["","st","nd","rd"][n.maxPosition]||"th"}`:"1st"),e.appendChild(r),s.transpose&&e.appendChild(v("div","sb-note",`Transposed ${s.transpose>0?"up":"down"} ${Math.abs(s.transpose/12)} octave${Math.abs(s.transpose)>12?"s":""} to fit ${xe[this.tuningKey].label}.`));const c=v("div","sb-progress"),d=v("div","sb-mastery");d.append(v("div","sb-mastery-label","Mastery"));const h=v("div","sb-mastery-bar"),u=v("div","sb-mastery-fill");u.style.width=`${Math.min(100,o.mastery||0)/1.1}%`,(o.mastery||0)>100&&u.classList.add("over"),h.appendChild(u),d.append(h,v("div","sb-mastery-val",`${o.mastery||0}%`)),c.appendChild(d);const p=v("div","sb-levels");for(const L of s.phrases){const j=L.name.replace(" (repeat)",""),Z=((X=o.phraseLevels)==null?void 0:X[j])??0,ge=(W=o.phraseMastered)==null?void 0:W[j],ze=v("div","sb-level");ze.title=`${L.name}: level ${Z}/${pe}${ge?" (mastered)":""}`;const Vt=v("div","sb-level-fill");Vt.style.height=`${20+Z/pe*80}%`,ge&&Vt.classList.add("mastered"),ze.appendChild(Vt),p.appendChild(ze)}c.appendChild(p);const m=v("div","sb-best"),f=o.bestScore||{},b=["easy","medium","hard","master"].filter(L=>f[L]).map(L=>{var j;return`${L[0].toUpperCase()+L.slice(1)} ${f[L].toLocaleString()}${(j=o.medal)!=null&&j[L]?` (${o.medal[L]})`:""}`}).join(" · ");m.textContent=`Plays: ${o.plays||0} · Best accuracy: ${o.bestAccuracy||0}% · Best streak: ${o.bestStreak||0}${b?` · ${b}`:""}`,c.appendChild(m),e.appendChild(c);const C=v("div","sb-modes"),x=v("div","sb-mode");x.append(v("div","sb-mode-title","Learn a Song"));const k=v("button","sb-btn sb-btn-primary","Play");k.addEventListener("click",()=>{var L;return(L=this.onPlay)==null?void 0:L.call(this,t,s,{mode:"learn"})}),x.appendChild(k),C.appendChild(x);const w=v("div","sb-mode");w.append(v("div","sb-mode-title","Score Attack"));const g=v("div","sb-btn-row");for(const[L,j]of[["easy","Easy"],["medium","Medium"],["hard","Hard"],["master","Master"]]){const Z=v("button","sb-btn",j);L==="master"&&!(((ce=o.medal)==null?void 0:ce.hard)==="gold"||((de=o.medal)==null?void 0:de.hard)==="platinum")&&(Z.title="Tip: earn Gold on Hard first. Master hides the notes as they approach."),Z.addEventListener("click",()=>{var ge;return(ge=this.onPlay)==null?void 0:ge.call(this,t,s,{mode:"score",difficulty:L})}),g.appendChild(Z)}w.appendChild(g),C.appendChild(w);const B=v("div","sb-mode");B.append(v("div","sb-mode-title","Riff Repeater"));const y=v("div","sb-riff-grid"),E=s.phrases.map((L,j)=>({value:String(j),label:`${j+1}. ${L.name}`})),S=v("div","sb-dd sb-dd--small"),_=new ae(S,{placeholder:"From"});_.setItems(E),_.value="0";const F=v("div","sb-dd sb-dd--small"),T=new ae(F,{placeholder:"To"});T.setItems(E),T.value=String(Math.min(s.phrases.length-1,1));const M=v("div","sb-dd sb-dd--small"),G=new ae(M,{placeholder:"Level"});G.setItems([{value:"dynamic",label:"Dynamic"},...Array.from({length:pe+1},(L,j)=>({value:String(j),label:j===pe?`Level ${j} (all notes)`:`Level ${j}`}))]),G.value=String(pe);const $=(L,j)=>{const Z=v("label","sb-field");return Z.append(v("span","sb-label",L),j),Z};y.append($("From",S),$("To",F),$("Level",M));const N=v("label","sb-field sb-field--wide");N.append(v("span","sb-label","Speed"));const H=v("input");H.type="range",H.min="25",H.max="125",H.step="5",H.value="70";const J=v("span","sb-speed-val","70%");H.addEventListener("input",()=>{J.textContent=`${H.value}%`}),N.append(H,J),y.appendChild(N);const q=v("label","sb-check"),ne=v("input");ne.type="checkbox",ne.checked=!0,q.append(ne,v("span",null,"Speed Trainer")),y.appendChild(q),B.appendChild(y);const ie=v("button","sb-btn sb-btn-primary","Start loop");ie.addEventListener("click",()=>{var ge;let L=Number(_.value||0),j=Number(T.value||0);j<L&&([L,j]=[j,L]);const Z=G.value==="dynamic"?"dynamic":Number(G.value);(ge=this.onPlay)==null||ge.call(this,t,s,{mode:"riff",riff:{from:L,to:j,level:Z,speed:Number(H.value),trainer:ne.checked}})}),B.appendChild(ie),C.appendChild(B),e.appendChild(C);const oe=v("div","sb-detail-foot"),fe=v("button","sb-link","Reset progress");if(fe.addEventListener("click",()=>{confirm(`Reset all progress for "${n.title}"?`)&&(So(t.id),this.refresh())}),oe.appendChild(fe),t.source==="user"){const L=v("button","sb-link sb-link--danger","Remove from My Songs");L.addEventListener("click",()=>{confirm(`Remove "${n.title}"?`)&&($o(t.id),this._selected=null,this.refresh())}),oe.appendChild(L)}if(t.abc){const L=v("button","sb-link","View ABC");L.addEventListener("click",()=>{const j=v("pre","sb-abc",t.abc);L.replaceWith(j)}),oe.appendChild(L)}e.appendChild(oe)}openRiff(e,t,s){var o;const n=Mt(e,this.tuningKey);(o=this.onPlay)==null||o.call(this,e,n,{mode:"riff",riff:{from:t,to:s,level:pe,speed:70,trainer:!0}})}_renderOnline(){const e=this.listPane,t=v("div","sb-online");t.append(v("div","sb-online-title","Search The Session")),t.append(v("p","sb-muted","Tens of thousands of traditional Irish, Scottish and other folk tunes, transcribed by the community at thesession.org. Search by name, or leave the box empty to browse the most popular tunes."));const s=v("div","sb-online-row"),n=v("input","sb-search");n.type="search",n.placeholder="e.g. Drowsy Maggie, Kesh, Butterfly…",n.value=this._onlineQuery||"";const o=v("div","sb-dd sb-dd--small"),a=new ae(o,{placeholder:"Any type"});a.setItems([{value:"",label:"Any type"},...zo.map(h=>({value:h,label:h[0].toUpperCase()+h.slice(1)}))]),a.value=this._onlineType||"";const r=v("button","sb-btn sb-btn-primary","Search");s.append(n,o,r),t.appendChild(s);const l=v("div","sb-online-results");t.appendChild(l);const c=v("div","sb-credit");c.innerHTML='Contains information from <a href="https://thesession.org" target="_blank" rel="noopener">The Session</a>, made available under the <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">Open Database License (ODbL)</a>.',t.appendChild(c),e.appendChild(t);const d=async(h=1)=>{this._onlineQuery=n.value.trim(),this._onlineType=a.value,l.replaceChildren(v("div","sb-muted","Searching…"));try{const u=await Io(this._onlineQuery,{type:this._onlineType,page:h});l.replaceChildren(),l.appendChild(v("div","sb-count",`${u.total.toLocaleString()} tunes · page ${u.page} of ${u.pages}`));for(const m of u.tunes){const f=v("div","sb-online-item");f.append(v("div","sb-online-name",m.name),v("span","sb-pill",m.type));const b=v("button","sb-btn","Open");b.addEventListener("click",()=>this._openSessionTune(m.id,f)),f.appendChild(b),l.appendChild(f)}const p=v("div","sb-btn-row");if(u.page>1){const m=v("button","sb-btn","← Prev");m.addEventListener("click",()=>d(u.page-1)),p.appendChild(m)}if(u.page<u.pages){const m=v("button","sb-btn","Next →");m.addEventListener("click",()=>d(u.page+1)),p.appendChild(m)}l.appendChild(p)}catch(u){l.replaceChildren(v("div","sb-error",`Could not reach The Session (${u.message}). Check your internet connection.`))}};r.addEventListener("click",()=>d(1)),n.addEventListener("keydown",h=>{h.key==="Enter"&&d(1)}),this._onlineAutoRun!==!1&&(this._onlineAutoRun=!1,d(1))}async _openSessionTune(e,t){const s=v("div","sb-online-settings");s.textContent="Loading…",t.after(s);try{const n=await Po(e);s.replaceChildren(),s.appendChild(v("div","sb-muted",`${n.settings.length} setting${n.settings.length===1?"":"s"}. Each one is a different transcription:`)),n.settings.slice(0,12).forEach((a,r)=>{const l=v("div","sb-online-setting");let c="";try{const h=gs(a.abc),u=Mt({id:`session-${e}-${a.settingId}`,abc:a.abc},this.tuningKey);c=`${h.key.label} · ${u.notes.length} notes · ${u.difficulty.label}`}catch{c="unparseable"}l.append(v("span",null,`Setting ${r+1}`),v("span","sb-muted",c));const d=v("button","sb-btn sb-btn-primary","Add to My Songs");d.addEventListener("click",()=>{const h=Yt({title:n.name,abc:a.abc,origin:`The Session #${n.id}`});this._selected=h,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),l.appendChild(d),s.appendChild(l)});const o=v("a","sb-link","View on thesession.org ↗");o.href=n.url,o.target="_blank",o.rel="noopener",s.appendChild(o)}catch(n){s.textContent=`Failed to load tune: ${n.message}`}}_renderImport(){const e=this.listPane,t=v("div","sb-import");t.append(v("div","sb-online-title","Import songs")),t.append(v("p","sb-muted","Bring your own music. Load a MIDI file (any song you own: rock, pop, film, games…) and pick the melody track. Or paste or load ABC notation from sites like abcnotation.com. Imported songs stay in this browser under My Songs."));const s=v("div","sb-file-row"),n=v("input");n.type="file",n.accept=".mid,.midi,.abc,.txt,audio/midi,audio/x-midi",n.id="sb-file-input";const o=v("label","sb-btn sb-btn-primary","Choose MIDI / ABC file…");o.htmlFor="sb-file-input",s.append(o,n),t.appendChild(s);const a=v("div","sb-import-out");t.appendChild(a),n.addEventListener("change",async()=>{var h;const d=(h=n.files)==null?void 0:h[0];if(d){a.replaceChildren();try{if(/\.(mid|midi)$/i.test(d.name)){const u=await d.arrayBuffer(),p=Ro(u),{tracks:m,suggested:f}=jo(p);if(m.length===0)throw new Error("No melodic tracks found");a.appendChild(v("div","sb-muted","Pick the track to play (the likely melody is highlighted):"));const b=d.name.replace(/\.(mid|midi)$/i,"");for(const C of m){const x=v("div","sb-online-setting");C.index===f&&x.classList.add("suggested"),x.append(v("span",null,C.name),v("span","sb-muted",`${C.family||"Instrument"} · ${C.count} notes`));const k=v("button","sb-btn sb-btn-primary","Add");k.addEventListener("click",()=>{const w=Ho(p,C.index,`${b}${m.length>1?` (${C.name})`:""}`),g=Yt({title:w.title,parsed:w,origin:"MIDI import"});this._selected=g,this._view="mine",this.refresh(),this.root.classList.add("detail-open")}),x.appendChild(k),a.appendChild(x)}}else{const u=await d.text();this._importAbcText(u,a)}}catch(u){a.appendChild(v("div","sb-error",`Import failed: ${u.message}`))}n.value=""}}),t.appendChild(v("div","sb-label sb-label--block","Paste ABC notation"));const r=v("textarea","sb-abc-input");r.placeholder=`X:1
T:My Tune
M:4/4
L:1/8
Q:1/4=100
K:D
|:DEFG A2 FA|...`,r.rows=9,t.appendChild(r);const l=v("div","sb-import-out"),c=v("button","sb-btn sb-btn-primary","Add tune(s)");c.addEventListener("click",()=>this._importAbcText(r.value,l)),t.append(c,l),e.appendChild(t)}_importAbcText(e,t){t.replaceChildren();const s=uo(e);if(s.length===0){t.appendChild(v("div","sb-error","No ABC tunes found. A tune needs at least a K: (key) line."));return}let n=0,o=null;for(const a of s)try{const r=gs(a);if(r.notes.length<2)throw new Error("no notes");o=Yt({title:r.title,abc:a,origin:"ABC import"}),n++}catch(r){t.appendChild(v("div","sb-error",`Skipped a tune: ${r.message}`))}n&&(t.appendChild(v("div","sb-ok",`Added ${n} tune${n===1?"":"s"} to My Songs.`)),this._selected=o,this._view="mine",this.refresh(),this.root.classList.add("detail-open"))}findSong(e){return dn().find(t=>t.id===e)||null}updateProgress(){this._view==="library"||this._view==="mine"?this.refresh():this._renderDetail()}static parsedFor(e){return Rs(e)}}const qo=[[/^(maj7|M7)/,[0,4,7,11]],[/^(m7|min7|-7)/,[0,3,7,10]],[/^(dim|°)/,[0,3,6]],[/^(aug|\+)/,[0,4,8]],[/^(sus4|sus)/,[0,5,7]],[/^sus2/,[0,2,7]],[/^(m|min|-)/,[0,3,7]],[/^7/,[0,4,7,10]],[/^6/,[0,4,7,9]],[/^/,[0,4,7]]],Wo={C:0,D:2,E:4,F:5,G:7,A:9,B:11};function Vo(i){const e=(i||"").match(/^([A-G])([#b]?)(.*)$/);if(!e)return null;const t=(Wo[e[1]]+(e[2]==="#"?1:e[2]==="b"?-1:0)+12)%12,s=e[3];for(const[n,o]of qo)if(n.test(s))return{root:t,intervals:o};return{root:t,intervals:[0,4,7]}}class Bs{constructor(e){this.ctx=e,this.master=e.createGain(),this.master.gain.value=.8,this.master.connect(e.destination),this.guideBus=e.createGain(),this.backingBus=e.createGain(),this.clickBus=e.createGain();for(const t of[this.guideBus,this.backingBus,this.clickBus])t.connect(this.master);this._active=new Set}setVolumes({guide:e,backing:t,click:s}){const n=this.ctx.currentTime;e!=null&&this.guideBus.gain.setTargetAtTime(e,n,.02),t!=null&&this.backingBus.gain.setTargetAtTime(t,n,.02),s!=null&&this.clickBus.gain.setTargetAtTime(s,n,.02)}_track(e,t){this._active.add(e),e.onended=()=>this._active.delete(e),e.stop(t)}note(e,t,s,n=.25){const o=this.ctx,a=we(e),r=o.createOscillator();r.type="sawtooth",r.frequency.value=a;const l=o.createOscillator(),c=o.createGain();l.frequency.value=5.5,c.gain.setValueAtTime(0,t),c.gain.linearRampToValueAtTime(a*.006,t+Math.min(.35,s)),l.connect(c).connect(r.frequency);const d=o.createBiquadFilter();d.type="lowpass",d.frequency.value=Math.min(5e3,a*5),d.Q.value=.8;const h=o.createGain(),u=Math.max(.06,s*.95);h.gain.setValueAtTime(1e-4,t),h.gain.linearRampToValueAtTime(n,t+.04),h.gain.setTargetAtTime(n*.75,t+.05,.1),h.gain.setTargetAtTime(1e-4,t+u,.04),r.connect(d).connect(h).connect(this.guideBus),r.start(t),l.start(t),this._track(r,t+u+.3),this._track(l,t+u+.3)}chord(e,t,s){const n=Vo(e);if(!n)return;const o=this.ctx,a=Math.max(.2,s);for(const c of n.intervals){const d=55+(n.root+c-7+12)%12+0,h=o.createOscillator();h.type="triangle",h.frequency.value=we(d);const u=o.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.linearRampToValueAtTime(.07,t+.08),u.gain.setTargetAtTime(1e-4,t+a-.05,.08),h.connect(u).connect(this.backingBus),h.start(t),this._track(h,t+a+.4)}const r=o.createOscillator();r.type="sine",r.frequency.value=we(36+n.root);const l=o.createGain();l.gain.setValueAtTime(1e-4,t),l.gain.linearRampToValueAtTime(.35,t+.01),l.gain.setTargetAtTime(1e-4,t+.05,Math.min(.5,a/2)),r.connect(l).connect(this.backingBus),r.start(t),this._track(r,t+a+.4)}drone(e,t,s){const n=this.ctx;for(const o of[43+(e-7+12)%12,50+(e-2+12)%12]){const a=n.createOscillator();a.type="triangle",a.frequency.value=we(o);const r=n.createGain();r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(.06,t+.3),r.gain.setTargetAtTime(1e-4,t+s,.2),a.connect(r).connect(this.backingBus),a.start(t),this._track(a,t+s+1)}}click(e,t=!1,s=null){const n=this.ctx,o=n.createOscillator();o.type="square",o.frequency.value=t?1600:1100;const a=n.createGain();if(a.gain.setValueAtTime(t?.35:.2,e),a.gain.exponentialRampToValueAtTime(1e-4,e+.04),s!=null){const r=n.createGain();r.gain.value=s,o.connect(a).connect(r).connect(this.master)}else o.connect(a).connect(this.clickBus);o.start(e),this._track(o,e+.05)}stopAll(){for(const e of this._active)try{e.stop()}catch{}this._active.clear()}dispose(){this.stopAll(),this.master.disconnect()}}const Uo={C:"#5fae6a",G:"#d9894a",D:"#5b93d6",A:"#d8b04a",E:"#cf5c5c",B:"#9b7fcf","F#":"#c97aa8","C#":"#5fb0a8",F:"#c97aa8"},un=["#d9894a","#5b93d6","#d8b04a","#cf5c5c","#9b7fcf","#5fae6a"],be="Georgia, 'Palatino Linotype', Palatino, serif",ts=2.6,Jo=.16,pn=.14,ct={easy:{label:"Easy",level:1,strikes:5},medium:{label:"Medium",level:3,strikes:4},hard:{label:"Hard",level:pe,strikes:3},master:{label:"Master",level:pe,strikes:3,fade:!0}};function Yo(i,e){return Uo[i==null?void 0:i.name]||un[e%un.length]}function z(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function mn(i){i=Math.max(0,i);const e=Math.floor(i/60),t=Math.floor(i%60);return`${e}:${String(t).padStart(2,"0")}`}function Ze(i){return i.name.replace(" (repeat)","")}class Zo{constructor(e,t){this.container=e,this.deps=t,this.onExit=null,this.onRiffRequest=null,this.settings=bs(),this._state="idle",this._freq=null,this._freqTime=0,this._raf=null,this._particles=[],this._popups=[],this._synth=null,this._cam=0,this._build(),this._onKey=s=>this._handleKey(s),this._onVisibility=()=>{document.hidden&&this._state==="playing"&&this.pause()},document.addEventListener("visibilitychange",this._onVisibility)}get active(){return this._state==="playing"||this._state==="tuning"||this._state==="paused"}_build(){const e=z("div","sp-root");this.root=e;const t=z("div","sp-hud"),s=z("div","sp-hud-left");this.hudTitle=z("div","sp-title"),this.hudSub=z("div","sp-sub"),s.append(this.hudTitle,this.hudSub);const n=z("div","sp-hud-stats"),o=c=>{const d=z("div","sp-stat"),h=z("div","sp-stat-value","0");return d.append(h,z("div","sp-stat-label",c)),n.appendChild(d),{box:d,v:h}};this.stScore=o("Score"),this.stMult=o("Multiplier"),this.stStreak=o("Streak"),this.stAcc=o("Accuracy"),this.stStrikes=o("Strikes"),t.append(s,n),this.timeline=z("canvas","sp-timeline");const a=z("div","sp-stage");this.canvas=z("canvas","sp-canvas"),a.appendChild(this.canvas),this.stage=a,this.overlay=z("div","sp-overlay hidden"),a.appendChild(this.overlay);const r=z("div","sp-controls");this.btnPause=z("button","sp-btn sp-btn-primary","Pause"),this.btnPause.addEventListener("click",()=>this._state==="paused"?this.resume():this.pause()),this.btnRestart=z("button","sp-btn","Restart"),this.btnRestart.addEventListener("click",()=>this.restart()),this.btnExit=z("button","sp-btn sp-exit","Library"),this.btnExit.addEventListener("click",()=>this.exit());const l=z("label","sp-speed");l.append(z("span",null,"Speed")),this.speedInput=z("input"),this.speedInput.type="range",this.speedInput.min="25",this.speedInput.max="125",this.speedInput.step="5",this.speedInput.value="100",this.speedVal=z("span","sp-speed-val","100%"),this.speedInput.addEventListener("input",()=>this._setSpeed(Number(this.speedInput.value)/100)),l.append(this.speedInput,this.speedVal),r.append(this.btnPause,this.btnRestart,l,this.btnExit),e.append(t,this.timeline,a,r),this.container.appendChild(e),this._ro=new ResizeObserver(()=>this._resize()),this._ro.observe(a),this._ro.observe(this.timeline)}_resize(){const e=window.devicePixelRatio||1,t=this.stage.getBoundingClientRect();this._w=Math.max(200,t.width),this._h=Math.max(160,t.height),this.canvas.width=Math.round(this._w*e),this.canvas.height=Math.round(this._h*e),this.canvas.style.width=this._w+"px",this.canvas.style.height=this._h+"px",this._dpr=e;const s=this.timeline.getBoundingClientRect();this.timeline.width=Math.round(Math.max(100,s.width)*e),this.timeline.height=Math.round(Math.max(10,s.height)*e)}start(e,t,s){var l,c;this.song=e,this.chart=t,this.opts={mode:"learn",difficulty:"hard",...s},this.settings=bs(),this.progress=As(e.id),this.preset=xe[t.tuningKey],this.beatSec=60/t.tempo,this.notes=t.notes.map((d,h)=>({...d,i:h,sec:d.start*this.beatSec,durSec:d.dur*this.beatSec})),this.phrases=t.phrases.map(d=>({...d,sec:d.start*this.beatSec,endSec:d.end*this.beatSec})),this.endSec=t.totalBeats*this.beatSec;{const d=t.meter,h=d.num%3===0&&d.num>3;this._clickSec=(h?3*(4/d.den):4/d.den)*this.beatSec;const u=d.num*(4/d.den)*this.beatSec,p=Math.round(u/this._clickSec);this._countInSec=p>=3?u:u*2}this._barStartSecs=new Set(t.bars.map(d=>Math.round(d.start*this.beatSec*1e3)));const n=this.opts.mode;let o=1;n==="riff"&&(o=(((l=this.opts.riff)==null?void 0:l.speed)??100)/100),this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this.speed=o,this.title=e.title||t.title,this.hudTitle.textContent=this.title;const a=n==="learn"?"Learn a Song":n==="score"?`Score Attack · ${ct[this.opts.difficulty].label}`:"Riff Repeater";this.hudSub.textContent=`${a} · ${t.key.label} · ${t.meter.text} · ${Math.round(t.tempo)} bpm`,this.stMult.box.style.display=n==="score"?"":"none",this.stStrikes.box.style.display=n==="score"?"":"none",this.stScore.box.style.display=n==="learn"?"none":"",document.addEventListener("keydown",this._onKey),this._resize();const r=this.deps.getCtx();(c=r==null?void 0:r.resume)==null||c.call(r),this._resetRun(),this._pausedAt=null,this._anchorSong=0,this.settings.tuningCheck&&n!=="riff"?this._showTuningCheck():this._beginPlay(),this._loop()}_resetRun(){const e=this.opts.mode;this.score=0,this.streak=0,this.bestStreak=0,this.multiplier=1,this.hits=0,this.misses=0,this.perfects=0,this.strikes=0,this.consecMiss=0,this.failed=!1,this._particles=[],this._popups=[];for(const t of this.notes)t.state="pending",t.frames=0,t.firstMatch=null,t.cents=null,t.holdFrames=0;for(const t of this.phrases)t.level=null,t.evaluated=!1,t.hits=0,t.total=0,t.faded=!1;if(e==="riff"){const t=this.opts.riff;this.rangeStart=this.phrases[t.from].sec,this.rangeEnd=this.phrases[t.to].endSec,this.loopCount=0,this.loopStats=[]}else this.rangeStart=0,this.rangeEnd=this.endSec;this._levelByKey={};for(let t=0;t<this.phrases.length;t++){const s=Ze(this.phrases[t]);s in this._levelByKey||(this._levelByKey[s]=this.progress.phraseLevels[s]??0)}}_levelFor(e){const t=this.opts.mode;if(t==="score")return ct[this.opts.difficulty].level;if(t==="riff"){const s=this.opts.riff.level;return s==="dynamic"?this._levelByKey[Ze(this.phrases[e])]:s}return this._levelByKey[Ze(this.phrases[e])]}_isMasterFade(e){const t=this.opts.mode;return t==="score"?!!ct[this.opts.difficulty].fade:t==="learn"&&this.settings.masterMode?!!this.progress.phraseMastered[Ze(this.phrases[e])]:!1}_beginPlay(){this._hideOverlay(),this._resetRun();const e=this.deps.getCtx();e&&!this._synth?this._synth=new Bs(e):e&&this._synth&&this._synth.ctx!==e&&(this._synth.dispose(),this._synth=new Bs(e)),this._applyVolumes(),this._seek(this.rangeStart-this._countInSec),this._state="playing",this.btnPause.textContent="Pause",this.btnPause.disabled=!1}_applyVolumes(){if(!this._synth)return;const e=this.settings;this._synth.setVolumes({guide:e.guide?e.guideVolume:0,backing:e.backing?e.backingVolume:0,click:e.click?e.clickVolume:0})}_now(){const e=this.deps.getCtx();return e&&e.state==="running"?e.currentTime:performance.now()/1e3}_clockIsCtx(){const e=this.deps.getCtx();return!!(e&&e.state==="running")}_seek(e){var t;this._anchorSong=e,this._anchorClock=this._now(),this._anchorIsCtx=this._clockIsCtx(),this._scheduledUntil=e,(t=this._synth)==null||t.stopAll(),this._nextBeat=Math.ceil(e/this._clickSec-1e-6)}get songSec(){if(this._state==="paused"||this._state!=="playing")return this._pausedAt??this._anchorSong??0;if(this._anchorIsCtx!==this._clockIsCtx()){const e=this._anchorSong;this._seek(e)}return this._anchorSong+(this._now()-this._anchorClock)*this.speed}_setSpeed(e){const t=this.songSec;this.speed=e,this.speedVal.textContent=`${Math.round(e*100)}%`,this._state==="playing"&&this._seek(t)}pause(){var e;this._state==="playing"&&(this._pausedAt=this.songSec,this._state="paused",(e=this._synth)==null||e.stopAll(),this.btnPause.textContent="Resume",this._showPauseMenu())}resume(){if(this._state!=="paused")return;this._hideOverlay();const e=this._pausedAt-2*this.beatSec;this._state="playing",this._pausedAt=null,this._seek(Math.max(this.rangeStart-this._countInSec,e)),this.btnPause.textContent="Pause"}restart(){this.chart&&(this._pausedAt=null,this._beginPlay())}exit(){var e;this.stop(),(e=this.onExit)==null||e.call(this)}stop(){var e;this._state="idle",(e=this._synth)==null||e.stopAll(),this._hideOverlay(),document.removeEventListener("keydown",this._onKey),this._raf&&cancelAnimationFrame(this._raf),this._raf=null}_handleKey(e){e.target&&(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")||(e.code==="Space"?(e.preventDefault(),this._state==="playing"?this.pause():this._state==="paused"&&this.resume()):e.key==="Escape"?this._state==="playing"?this.pause():this.exit():(e.key==="r"||e.key==="R")&&this.restart())}update(e){this._freq=e,this._freqTime=performance.now(),this._state==="tuning"?this._updateTuning(e):this._state==="playing"&&this._judge(e)}_evalSec(){return this.songSec-this.settings.latencyMs/1e3*this.speed}_visible(e){const s=this.phrases[e.phrase].level??this._levelFor(e.phrase);return e.minLevel<=s}_judge(e){const t=this._evalSec(),s=Jo*this.speed,n=pn*this.speed,o=this.settings.tolerance;let a=null;e&&(a=69+12*Math.log2(e/440));for(const r of this.notes){if(r.state!=="pending"||r.sec<this.rangeStart-1e-6||r.sec>=this.rangeEnd-1e-6)continue;if(r.sec-s>t)break;if(!this._visible(r))continue;const l=r.sec+Math.max(Math.min(r.durSec,.6*this.speed),.12*this.speed)+n;if(t>l){this._registerMiss(r);continue}if(a==null)continue;const c=(a-r.midi)*100;if(Math.abs(c)<=o){r.firstMatch==null&&(r.firstMatch=t),r.frames++,r.cents=r.cents==null?c:r.cents*.6+c*.4;const d=r.durSec/this.speed<.18?1:2;r.frames>=d&&this._registerHit(r);break}}for(const r of this.notes)if(r.state==="hit"&&!(r.sec+r.durSec<t)){if(r.sec-s>t)break;r.holding=a!=null&&Math.abs((a-r.midi)*100)<=o}this._evaluatePhrases(t)}_registerHit(e){e.state="hit";const t=(e.firstMatch-e.sec)/this.speed,s=Math.abs(t)<.08&&Math.abs(e.cents??0)<20;e.grade=s?"perfect":"good",this.hits++,s&&this.perfects++,this.streak++,this.consecMiss=0,this.bestStreak=Math.max(this.bestStreak,this.streak),this.multiplier=Math.min(4,1+Math.floor(this.streak/10)),this.score+=(s?150:100)*this.multiplier;const n=this.phrases[e.phrase];n.hits++,n.total++;const o=this._notePos(e,0);this._burst(o.x,o.y,this._colorOf(e.string),s?22:12);let a=s?"Perfect":t<0?"Early":"Late";!s&&Math.abs(e.cents??0)>=20&&Math.abs(t)<.08&&(a=e.cents>0?"Sharp":"Flat"),this._popup(o.x,o.y-30,a,s?"#9fd8a4":"#f0d58a"),this.streak>0&&this.streak%25===0&&this._popup(this._w/2,this._h*.3,`${this.streak} note streak!`,"#f5f0e8",1.6)}_registerMiss(e){e.state="miss",this.misses++,this.streak=0,this.multiplier=1,this.consecMiss++;const t=this.phrases[e.phrase];t.total++;const s=this._notePos(e,0);this._popup(s.x,s.y-30,"Miss","#e48a8a"),this.opts.mode==="score"&&this.consecMiss>=3&&(this.consecMiss=0,this.strikes++,this._popup(this._w/2,this._h*.35,`STRIKE ${this.strikes}`,"#e06b6b",2),this.strikes>=ct[this.opts.difficulty].strikes&&(this.failed=!0,this._finish()))}_evaluatePhrases(e){const t=this.opts.mode;for(let s=0;s<this.phrases.length;s++){const n=this.phrases[s];if(n.level==null&&n.sec-ts*this.speed<=this.songSec&&(n.level=this._levelFor(s),n.faded=this._isMasterFade(s)),n.evaluated||e<n.endSec+pn*this.speed+.05)continue;if(n.sec<this.rangeStart-1e-6||n.endSec>this.rangeEnd+1e-6){n.evaluated=!0;continue}if(n.evaluated=!0,n.total===0)continue;const o=n.hits/n.total;if(n.acc=o,t==="learn"||t==="riff"&&this.opts.riff.level==="dynamic"){const a=Ze(n),r=this._levelByKey[a];o>=.85&&r<pe?(this._levelByKey[a]=r+1,this._popup(this._w/2,this._h*.22,"LEVEL UP","#a9c8ee",1.8)):o>=.9&&r===pe?this.progress.phraseMastered[a]?n.faded&&(this.progress.phraseMasterCleared=this.progress.phraseMasterCleared||{},this.progress.phraseMasterCleared[a]=!0):(this.progress.phraseMastered[a]=!0,this._popup(this._w/2,this._h*.22,"PHRASE MASTERED","#c9b6ec",2)):o<.4&&r>0&&(this._levelByKey[a]=r-1,this._popup(this._w/2,this._h*.22,"Level down","#e8b98a",1.4))}}}_schedule(){var l;if(!this._synth||!this._clockIsCtx()||this._state!=="playing")return;const e=.3*this.speed,t=this._scheduledUntil,s=this.songSec+e;if(s<=t)return;const n=c=>this._anchorClock+(c-this._anchorSong)/this.speed,o=this._now(),a=this._clickSec;for(;this._nextBeat*a<s;){const c=this._nextBeat*a;if(c>=t-1e-6&&c<=this.rangeEnd+1e-6){const d=c<this.rangeStart-1e-6;if(this.settings.click||d){const h=d?!1:this._barStartSecs.has(Math.round(c*1e3)),u=n(c);u>=o-.01&&this._synth.click(u,h,d&&!this.settings.click?this.settings.clickVolume:null)}}this._nextBeat++}for(const c of this.notes){if(c.sec<t||c.sec>=s||c.sec<this.rangeStart-1e-6||c.sec>=this.rangeEnd-1e-6||!this._visible(c))continue;const d=n(c.sec);d>=o-.01&&this._synth.note(c.midi,d,c.durSec/this.speed)}const r=this.chart.chords;if(r.length>0)for(let c=0;c<r.length;c++){const d=r[c],h=d.start*this.beatSec;if(h<t||h>=s||h<this.rangeStart-1e-6||h>=this.rangeEnd-1e-6)continue;const u=(((l=r[c+1])==null?void 0:l.start)??this.chart.totalBeats)*this.beatSec,p=n(h);p>=o-.01&&this._synth.chord(d.symbol,p,Math.min(u,this.rangeEnd)/this.speed-h/this.speed)}else for(const c of this.chart.bars){const d=c.start*this.beatSec;if(d<t||d>=s||d<this.rangeStart-1e-6||d>=this.rangeEnd-1e-6)continue;const h=n(d);h>=o-.01&&this._synth.drone(this.chart.key.tonicPc,h,c.dur*this.beatSec/this.speed)}this._scheduledUntil=s}_loop(){this._raf&&cancelAnimationFrame(this._raf);const e=()=>{this._raf=requestAnimationFrame(e),this._state==="playing"&&(performance.now()-this._freqTime>100&&this._judge(null),this._schedule(),this._checkEnd()),this._render(),this._renderTimeline(),this._updateHud()};e()}_checkEnd(){const e=this.songSec;if(this.opts.mode==="riff"){e>=this.rangeEnd+.4*this.speed&&this._riffLoop();return}e>=this.endSec+1.2*this.speed&&this._finish()}_riffLoop(){const e=this.opts.riff;let t=0,s=0;for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state==="hit"&&s++,(o.state==="hit"||o.state==="miss")&&t++);const n=t?s/t:0;if(this.loopCount++,this.loopStats.push({acc:n,speed:this.speed}),e.trainer&&n>=.9&&this.speed<1){const o=Math.min(1,Math.round((this.speed+.05)*100)/100);this.speed=o,this.speedInput.value=String(Math.round(o*100)),this.speedVal.textContent=`${Math.round(o*100)}%`,this._popup(this._w/2,this._h*.25,`Speed up → ${Math.round(o*100)}%`,"#a9c8ee",1.8)}this._popup(this._w/2,this._h*.4,`Loop ${this.loopCount}: ${Math.round(n*100)}%`,"#f5f0e8",1.6);for(const o of this.notes)o.sec<this.rangeStart-1e-6||o.sec>=this.rangeEnd-1e-6||(o.state="pending",o.frames=0,o.firstMatch=null,o.cents=null);for(const o of this.phrases)o.evaluated=!1,o.hits=0,o.total=0,o.level=null;this._saveDynamicLevels(),this._seek(this.rangeStart-2*this.beatSec)}_saveDynamicLevels(){(this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic")&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery(),cn(this.song.id,this.progress))}_recomputeMastery(){var s;const e=Object.keys(this._levelByKey);if(e.length===0)return;let t=0;for(const n of e){let a=(this._levelByKey[n]??0)/pe*100;this.progress.phraseMastered[n]&&(a=100),(s=this.progress.phraseMasterCleared)!=null&&s[n]&&(a=110),t+=a}this.progress.mastery=Math.round(t/e.length)}_finish(){var a;if(this._state==="results")return;this._pausedAt=this.songSec,this._state="results",this.btnPause.disabled=!0,(a=this._synth)==null||a.stopAll();const e=this.hits+this.misses,t=e?this.hits/e:0,s=this.progress;s.plays=(s.plays||0)+1,s.lastPlayed=Date.now(),s.bestAccuracy=Math.max(s.bestAccuracy||0,Math.round(t*100)),s.bestStreak=Math.max(s.bestStreak||0,this.bestStreak);let n=null,o=!1;if(this.opts.mode==="score"){const r=this.opts.difficulty;this.failed||(n=t>=.98?"platinum":t>=.9?"gold":t>=.75?"silver":t>=.5?"bronze":null),(s.bestScore[r]||0)<this.score&&(s.bestScore[r]=this.score,o=!0);const l={bronze:1,silver:2,gold:3,platinum:4};n&&l[n]>(l[s.medal[r]]||0)&&(s.medal[r]=n)}this.opts.mode==="learn"&&(this.progress.phraseLevels={...this.progress.phraseLevels,...this._levelByKey},this._recomputeMastery()),cn(this.song.id,s),this._showResults({acc:t,medal:n,newBest:o})}_colorOf(e){var t;return Yo((t=this.preset)==null?void 0:t.strings[e],e)}_geometry(){const e=this._w,t=this._h,s=this.preset?this.preset.strings.length:4,n=t<360,o=t*(n?.56:.6),a=t*.86,r=(a-o)/Math.max(1,s-1||1),l=a+r*.55,c={x:e/2,y:t*.04},d=e<520?7:9,h=Math.max(26,e*.08),u=(e-h-Math.max(12,e*.08))/d,p=(1/.1-1)/(ts*this.speed);return{W:e,H:t,nStr:s,nearTop:o,nearBottom:a,rowH:r,floorY:l,vp:c,span:d,left:h,colW:u,k:p}}_project(e,t,s,n){const o=1/(1+Math.max(-.4/n.k,s)*n.k);return{x:n.vp.x+(e-n.vp.x)*o,y:n.vp.y+(t-n.vp.y)*o,f:o}}_rowY(e,t){return t.nearTop+e*t.rowH}_colX(e,t){return t.left+(e-this._cam+.5)*t.colW}_notePos(e,t){const s=this._geometry();return this._project(this._colX(e.offset,s),this._rowY(e.string,s),t,s)}_render(){const e=this.canvas.getContext("2d");if(!e||!this._w)return;const t=this._dpr||1;e.setTransform(t,0,0,t,0,0);const s=this._geometry(),{W:n,H:o}=s,a=e.createLinearGradient(0,0,0,o);if(a.addColorStop(0,"#111a2e"),a.addColorStop(.6,"#1a2744"),a.addColorStop(1,"#1e3a6e"),e.fillStyle=a,e.fillRect(0,0,n,o),!this.chart)return;const r=this.songSec,l=this._state==="playing"?this._evalSec():r,c=ts*this.speed;let d=1/0,h=-1/0,u=null;for(const G of this.notes)if(!(G.sec+G.durSec<r-.2)){if(G.sec>r+c*.8)break;this._visible(G)&&(u===null&&G.offset>0&&(u=G.base),G.offset>0&&(d=Math.min(d,G.offset),h=Math.max(h,G.offset)))}let p=this._cam;d!==1/0&&(d-1<this._cam&&(p=Math.max(0,d-1)),h+1>this._cam+s.span&&(p=Math.max(0,h+1-s.span)),h<=s.span-1&&(p=0)),this._cam+=(p-this._cam)*.08,this._anchorBase=u??this._anchorBase??0;const m=G=>G-r,f=Math.floor(this._cam),b=Math.ceil(this._cam+s.span),C=this._project(this._colX(f-.5,s),s.floorY,0,s),x=this._project(this._colX(b+.5,s),s.floorY,0,s),k=this._project(this._colX(f-.5,s),s.floorY,c,s),w=this._project(this._colX(b+.5,s),s.floorY,c,s),g=e.createLinearGradient(0,k.y,0,C.y);g.addColorStop(0,"rgba(236,229,216,0)"),g.addColorStop(1,"rgba(236,229,216,0.07)"),e.fillStyle=g,e.beginPath(),e.moveTo(C.x,C.y),e.lineTo(x.x,x.y),e.lineTo(w.x,w.y),e.lineTo(k.x,k.y),e.closePath(),e.fill();const B=this._anchorBase;{const G=this._project(this._colX(B+.5,s),s.floorY,0,s),$=this._project(this._colX(B+8.5,s),s.floorY,0,s),N=this._project(this._colX(B+8.5,s),s.floorY,c*.6,s),H=this._project(this._colX(B+.5,s),s.floorY,c*.6,s),J=e.createLinearGradient(0,H.y,0,G.y);J.addColorStop(0,"rgba(196,154,42,0)"),J.addColorStop(1,"rgba(196,154,42,0.14)"),e.fillStyle=J,e.beginPath(),e.moveTo(G.x,G.y),e.lineTo($.x,$.y),e.lineTo(N.x,N.y),e.lineTo(H.x,H.y),e.closePath(),e.fill()}for(let G=f;G<=b+1;G++){const $=this._project(this._colX(G-.5,s),s.floorY,0,s),N=this._project(this._colX(G-.5,s),s.floorY,c,s),H=G-B===2||G-B===4||G-B===5||G-B===7;e.strokeStyle=H?"rgba(236,229,216,0.25)":"rgba(236,229,216,0.1)",e.lineWidth=1,e.beginPath(),e.moveTo($.x,$.y),e.lineTo(N.x,N.y),e.stroke()}const y=Math.floor(r/this.beatSec),E=Math.ceil((r+c)/this.beatSec),S=this.chart.bars,_=new Set(S.map(G=>Math.round(G.start*1e3)));for(let G=y;G<=E;G++){const $=G*this.beatSec,N=m($);if(N<-.05||N>c)continue;const H=_.has(Math.round(G*1e3)),J=this._project(this._colX(f-.5,s),s.floorY,N,s),q=this._project(this._colX(b+.5,s),s.floorY,N,s);e.strokeStyle=H?"rgba(236,229,216,0.38)":"rgba(236,229,216,0.12)",e.lineWidth=H?2*J.f+.5:1,e.beginPath(),e.moveTo(J.x,J.y),e.lineTo(q.x,q.y),e.stroke()}e.textAlign="left";for(const G of this.phrases){const $=m(G.sec);if($<0||$>c)continue;const N=this._project(this._colX(b+.6,s),s.floorY,$,s);e.fillStyle="rgba(236,229,216,0.65)",e.font=`600 ${Math.max(9,14*N.f)}px ${be}`,e.fillText(G.name,Math.min(n-60,N.x+4),N.y-4)}const F=s.nStr;for(let G=0;G<F;G++){const $=this._rowY(G,s),N=this._project(this._colX(f-.5,s),$,0,s),H=this._project(this._colX(b+.5,s),$,0,s);e.strokeStyle=this._colorOf(G),e.globalAlpha=.85,e.lineWidth=2.5+(F-G)*.5,e.beginPath(),e.moveTo(N.x,$),e.lineTo(H.x,$),e.stroke(),e.globalAlpha=1,e.fillStyle=this._colorOf(G),e.font=`700 13px ${be}`,e.textAlign="left",e.fillText(this.preset.strings[G].name,6,$+4)}e.textAlign="center",e.font=`600 11px ${be}`;for(let G=Math.max(0,f);G<=b;G++){const $=this._colX(G,s),N=G-B;e.fillStyle=N>=1&&N<=8?"rgba(232,206,140,0.9)":"rgba(236,229,216,0.4)",e.fillText(String(G),$,s.floorY+14)}e.fillStyle="rgba(232,206,140,0.9)",e.font=`600 11px ${be}`,e.textAlign="left",e.fillText(`${Eo(this._positionOfBase(B))} position`,10,38);const T=[];for(const G of this.notes)if(!(G.sec+G.durSec<r-.4*this.speed)){if(G.sec>r+c)break;G.sec<this.rangeStart-1e-6||G.sec>=this.rangeEnd-1e-6||this._visible(G)&&T.push(G)}for(let G=T.length-1;G>=0;G--)this._drawNote(e,T[G],r,s,c);if(this._drawPitchCursor(e,s,l),this._drawFx(e),this._state==="playing"&&r<this.rangeStart){const G=Math.ceil((this.rangeStart-r)/this._clickSec-1e-6);G>0&&(e.fillStyle="rgba(245,240,232,0.92)",e.font=`700 ${Math.min(96,o*.22)}px ${be}`,e.textAlign="center",e.fillText(String(G),n/2,o*.4))}const M=this.phrases.find(G=>r>=G.sec&&r<G.endSec);if(e.textAlign="left",e.fillStyle="rgba(236,229,216,0.85)",e.font=`600 13px ${be}`,M){const G=M.level??this._levelFor(this.phrases.indexOf(M)),$=this.opts.mode==="learn"||this.opts.mode==="riff"&&this.opts.riff.level==="dynamic"?` · Level ${G}/${pe}`:"";e.fillText(`${M.name}${$}${M.faded?" · MASTER MODE":""}`,10,20)}e.textAlign="right",e.fillText(`${mn(Math.max(0,r)/this.speed)} / ${mn(this.endSec/this.speed)}`,n-10,20)}_positionOfBase(e){const t=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10];return t[Math.max(0,Math.min(t.length-1,Math.round(e)))]}_drawNote(e,t,s,n,o){const a=t.sec-s,r=t.sec+t.durSec-s,l=this._colorOf(t.string),c=this._rowY(t.string,n),d=t.offset===0,h=Math.floor(this._cam),u=Math.ceil(this._cam+n.span);let p=1;if(this.phrases[t.phrase].faded&&(p=Math.max(0,Math.min(1,(a/o-.35)/.25))),t.state==="miss"&&(p*=.35),p<=.01&&t.state!=="hit")return;if(e.save(),e.globalAlpha=p,t.durSec>.3*this.beatSec*2||t.durSec/this.speed>.35){const g=Math.max(0,a),B=Math.min(o,r);if(B>g){const y=d?null:this._colX(t.offset,n),E=d?null:n.colW*.22,S=d?null:this._project(y-E,c,g,n),_=d?null:this._project(y+E,c,g,n),F=d?null:this._project(y+E,c,B,n),T=d?null:this._project(y-E,c,B,n);if(e.fillStyle=l,e.globalAlpha=p*(t.state==="hit"?t.holding?.85:.45:.4),!d)e.beginPath(),e.moveTo(S.x,S.y),e.lineTo(_.x,_.y),e.lineTo(F.x,F.y),e.lineTo(T.x,T.y),e.closePath(),e.fill();else{const M=this._project(this._colX(h,n),c,g,n),G=this._project(this._colX(u,n),c,g,n),$=this._project(this._colX(h,n),c,B,n),N=this._project(this._colX(u,n),c,B,n);e.globalAlpha=p*.18,e.beginPath(),e.moveTo(M.x,M.y),e.lineTo(G.x,G.y),e.lineTo(N.x,N.y),e.lineTo($.x,$.y),e.closePath(),e.fill()}e.globalAlpha=p}}if(t.state==="hit"){e.restore();return}a<-.02&&t.state;const f=Math.max(0,a);if(d){const g=this._project(this._colX(h+.1,n),c,f,n),B=this._project(this._colX(u-.1,n),c,f,n),y=n.rowH*.32*g.f+3;if(e.fillStyle=l,e.globalAlpha=p*.85,this._roundRect(e,g.x,g.y-y/2,B.x-g.x,y,y/2),e.fill(),e.globalAlpha=p,e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,18*g.f)}px ${be}`,e.textAlign="center",e.fillText("0",(g.x+B.x)/2,g.y+6*g.f),this.settings.showNoteNames&&g.f>.35){const E=$t(t.midi);e.fillStyle="rgba(255,255,255,0.85)",e.font=`600 ${Math.max(8,12*g.f)}px ${be}`,e.fillText(`${E.name}${E.octave}`,(g.x+B.x)/2+40*g.f,g.y-y)}e.restore();return}const b=this._project(this._colX(t.offset,n),c,f,n),C=this._project(this._colX(t.offset,n),n.floorY,f,n),x=n.colW*.78*b.f,k=Math.min(n.rowH*.8,n.colW*.6)*b.f+4;e.strokeStyle=l,e.globalAlpha=p*.35,e.lineWidth=Math.max(1,3*b.f),e.beginPath(),e.moveTo(b.x,b.y),e.lineTo(C.x,C.y),e.stroke(),e.fillStyle=l,e.globalAlpha=p*.25,e.beginPath(),e.ellipse(C.x,C.y,x*.45,3*b.f+1,0,0,Math.PI*2),e.fill(),e.globalAlpha=p;const w=e.createLinearGradient(0,b.y-k/2,0,b.y+k/2);if(w.addColorStop(0,"#f5f0e8"),w.addColorStop(.25,l),w.addColorStop(1,l),e.fillStyle=w,this._roundRect(e,b.x-x/2,b.y-k/2,x,k,Math.min(8,k/3)),e.fill(),e.strokeStyle=t.state==="miss"?"#e06b6b":"rgba(245,240,232,0.9)",e.lineWidth=Math.max(1,2*b.f),e.stroke(),e.fillStyle="#1a2744",e.font=`700 ${Math.max(9,k*.62)}px ${be}`,e.textAlign="center",e.fillText(String(t.finger),b.x,b.y+k*.22),this.settings.showNoteNames&&b.f>.3){const g=$t(t.midi);e.fillStyle="rgba(255,255,255,0.9)",e.font=`600 ${Math.max(8,12*b.f)}px ${be}`,e.fillText(`${g.name}${g.octave}`,b.x,b.y-k/2-4*b.f)}e.restore()}_drawPitchCursor(e,t,s){if(!(this._freq&&performance.now()-this._freqTime<150))return;const o=69+12*Math.log2(this._freq/440);let a=null;for(const p of this.notes)if(!(p.state!=="pending"||!this._visible(p))&&!(p.sec+p.durSec<s-.2)){a=p;break}let r;if(a&&Math.abs(a.sec-s)<1.2*this.speed)r=a.string;else{r=0;const p=this.chart.openMidis;for(let m=p.length-1;m>=0;m--)if(o>=p[m]-.5){r=m;break}}const l=o-this.chart.openMidis[r];if(l<-1||l>20)return;const c=this._colX(l,t),d=this._rowY(r,t);let h="#c9d3e6",u="";if(a&&a.string===r){const p=(o-a.midi)*100;Math.abs(p)<=this.settings.tolerance?h="#8fd19a":h="#e8b25f",Math.abs(p)<150&&(u=`${p>0?"+":""}${Math.round(p)}¢`)}e.save(),e.shadowColor=h,e.shadowBlur=16,e.strokeStyle=h,e.lineWidth=3,e.beginPath(),e.arc(c,d,11,0,Math.PI*2),e.stroke(),e.restore(),u&&(e.fillStyle=h,e.font=`700 11px ${be}`,e.textAlign="center",e.fillText(u,c,d+26))}_roundRect(e,t,s,n,o,a){e.beginPath(),e.moveTo(t+a,s),e.arcTo(t+n,s,t+n,s+o,a),e.arcTo(t+n,s+o,t,s+o,a),e.arcTo(t,s+o,t,s,a),e.arcTo(t,s,t+n,s,a),e.closePath()}_burst(e,t,s,n){for(let o=0;o<n;o++){const a=Math.random()*Math.PI*2,r=1.5+Math.random()*4;this._particles.push({x:e,y:t,vx:Math.cos(a)*r,vy:Math.sin(a)*r-2,life:1,color:s})}}_popup(e,t,s,n,o=1){this._popups.push({x:e,y:t,text:s,color:n,life:1,scale:o})}_drawFx(e){for(const t of this._particles)t.x+=t.vx,t.y+=t.vy,t.vy+=.15,t.life-=.03,e.globalAlpha=Math.max(0,t.life),e.fillStyle=t.color,e.fillRect(t.x-2,t.y-2,4,4);this._particles=this._particles.filter(t=>t.life>0),e.textAlign="center";for(const t of this._popups)t.y-=.6,t.life-=.018,e.globalAlpha=Math.max(0,Math.min(1,t.life*1.5)),e.fillStyle=t.color,e.font=`800 ${Math.round(15*t.scale)}px ${be}`,e.fillText(t.text,t.x,t.y);this._popups=this._popups.filter(t=>t.life>0).slice(-14),e.globalAlpha=1}_renderTimeline(){const e=this.timeline,t=e.getContext("2d");if(!t||!this.chart)return;const s=this._dpr||1,n=e.width/s,o=e.height/s;t.setTransform(s,0,0,s,0,0),t.clearRect(0,0,n,o),t.fillStyle="#e2dace",t.fillRect(0,0,n,o);const a=this.endSec||1;for(let l=0;l<this.phrases.length;l++){const c=this.phrases[l],d=c.sec/a*n,h=c.endSec/a*n,u=c.level??this._levelFor(l),p=Ze(c),m=this.opts.mode==="learn"&&this.progress.phraseMastered[p],f=c.sec>=this.rangeStart-1e-6&&c.endSec<=this.rangeEnd+1e-6,b=.25+.75*(u/pe);t.fillStyle=f?m?"#6b4c9a":c.evaluated&&c.acc!=null?c.acc>=.85?"#228b22":c.acc>=.5?"#c49a2a":"#b83a3a":"#5a6a88":"rgba(90,106,136,0.25)",t.fillRect(d+1,o-o*b,Math.max(1,h-d-2),o*b)}const r=Math.max(0,this.songSec)/a*n;t.fillStyle="#1a2744",t.fillRect(r-1,0,2,o)}_updateHud(){if(!this.chart||this._state==="idle")return;const e=(this.hits||0)+(this.misses||0);this.stScore.v.textContent=(this.score||0).toLocaleString(),this.stMult.v.textContent=`×${this.multiplier||1}`,this.stStreak.v.textContent=String(this.streak||0),this.stAcc.v.textContent=e?`${Math.round(this.hits/e*100)}%`:"—";const t=this.opts.mode==="score"?ct[this.opts.difficulty].strikes:0;this.stStrikes.v.textContent=t?`${"✕".repeat(this.strikes||0)}${"·".repeat(Math.max(0,t-(this.strikes||0)))}`:""}_hideOverlay(){this.overlay.classList.add("hidden"),this.overlay.replaceChildren()}_showOverlay(...e){this.overlay.replaceChildren(...e),this.overlay.classList.remove("hidden")}_showTuningCheck(){this._state="tuning";const e=z("div","sp-card");e.append(z("h3",null,"Tune Up")),e.append(z("p","sp-muted",`Play each open string. This song is arranged for ${this.preset.label}.`));const t=z("div","sp-tune-list");this._tuneRows=this.preset.strings.map((a,r)=>{const l=z("div","sp-tune-row"),c=z("span","sp-tune-name",`${a.name}${a.octave}`);c.style.color=this._colorOf(r);const d=z("div","sp-tune-meter"),h=z("div","sp-tune-needle");d.appendChild(h);const u=z("span","sp-tune-val","—");return l.append(c,d,u),t.appendChild(l),{row:l,needle:h,val:u,freq:a.frequency,okFrames:0,done:!1}}),e.appendChild(t);const s=z("div","sp-card-btns"),n=z("button","sp-btn sp-btn-primary","Start song");n.addEventListener("click",()=>this._beginPlay());const o=z("button","sp-btn","Always skip tuning");o.addEventListener("click",()=>{this.settings.tuningCheck=!1,Jt(this.settings),this._beginPlay()}),s.append(n,o),e.appendChild(s),this._showOverlay(e)}_updateTuning(e){if(this._tuneRows){for(const t of this._tuneRows){if(!e)continue;const s=1200*Math.log2(e/t.freq);if(Math.abs(s)>80)continue;const n=Math.max(-50,Math.min(50,s));t.needle.style.left=`${50+n}%`,t.val.textContent=`${s>0?"+":""}${Math.round(s)}¢`,Math.abs(s)<8?t.okFrames++:t.okFrames=Math.max(0,t.okFrames-1),t.okFrames>12&&!t.done&&(t.done=!0,t.row.classList.add("ok"),t.val.textContent="✓ in tune")}this._tuneRows.every(t=>t.done)&&(this._tuneRows=null,setTimeout(()=>{this._state==="tuning"&&this._beginPlay()},600))}}_showPauseMenu(){const e=z("div","sp-card");e.append(z("h3",null,"Paused"));const t=z("div","sp-card-btns sp-card-btns--col"),s=z("button","sp-btn sp-btn-primary","Resume");s.addEventListener("click",()=>this.resume());const n=z("button","sp-btn","Restart");n.addEventListener("click",()=>this.restart());const o=z("button","sp-btn","Riff Repeater this phrase");o.addEventListener("click",()=>{var f;const p=this._pausedAt??0;let m=this.phrases.findIndex(b=>p>=b.sec&&p<b.endSec);m<0&&(m=0),this.stop(),(f=this.onRiffRequest)==null||f.call(this,this.song,m,m)});const a=z("button","sp-btn","Back to library");a.addEventListener("click",()=>this.exit()),t.append(s,n,o,a),e.appendChild(t);const r=z("label","sp-setting");r.append(z("span",null,"Latency offset"));const l=z("input");l.type="range",l.min="0",l.max="300",l.step="10",l.value=String(this.settings.latencyMs);const c=z("span",null,`${this.settings.latencyMs} ms`);l.addEventListener("input",()=>{this.settings.latencyMs=Number(l.value),c.textContent=`${l.value} ms`,Jt(this.settings)}),r.append(l,c);const d=z("label","sp-setting");d.append(z("span",null,"Pitch tolerance"));const h=z("input");h.type="range",h.min="10",h.max="60",h.step="5",h.value=String(this.settings.tolerance);const u=z("span",null,`±${this.settings.tolerance}¢`);h.addEventListener("input",()=>{this.settings.tolerance=Number(h.value),u.textContent=`±${h.value}¢`,Jt(this.settings)}),d.append(h,u),e.append(r,d),this._showOverlay(e)}_showResults({acc:e,medal:t,newBest:s}){const n=z("div","sp-card sp-results"),o=this.failed?"Song Failed":"Song Complete";n.append(z("h3",null,o)),n.append(z("div","sp-muted",this.title));const a=z("div","sp-res-grid"),r=(p,m)=>{const f=z("div","sp-res-item");f.append(z("div","sp-res-value",m),z("div","sp-res-label",p)),a.appendChild(f)};if(r("Accuracy",`${Math.round(e*100)}%`),r("Notes hit",`${this.hits}/${this.hits+this.misses}`),r("Best streak",String(this.bestStreak)),r("Perfect",String(this.perfects)),this.opts.mode==="score"&&r("Score",this.score.toLocaleString()),this.opts.mode==="learn"&&r("Mastery",`${this.progress.mastery}%`),n.appendChild(a),t){const p=z("div",`sp-medal sp-medal--${t}`,`${t.toUpperCase()} MEDAL`);n.appendChild(p)}s&&n.appendChild(z("div","sp-newbest","New high score!"));const l=z("div","sp-res-phrases");let c=null;this.phrases.forEach((p,m)=>{if(p.total===0)return;const f=p.hits/p.total;(!c||f<c.a)&&(c={i:m,a:f});const b=z("div","sp-res-phrase");b.title=`${p.name}: ${Math.round(f*100)}%`;const C=z("div","sp-res-phrase-fill");C.style.height=`${Math.max(6,f*100)}%`,C.style.background=f>=.85?"var(--green)":f>=.5?"var(--yellow)":"var(--red)",b.appendChild(C),l.appendChild(b)}),n.appendChild(l);const d=z("div","sp-card-btns"),h=z("button","sp-btn sp-btn-primary","Play again");if(h.addEventListener("click",()=>this.restart()),d.appendChild(h),c&&c.a<.9){const p=z("button","sp-btn",`Practice "${this.phrases[c.i].name}"`);p.addEventListener("click",()=>{var m;this.stop(),(m=this.onRiffRequest)==null||m.call(this,this.song,c.i,c.i)}),d.appendChild(p)}const u=z("button","sp-btn","Library");u.addEventListener("click",()=>this.exit()),d.appendChild(u),n.appendChild(d),this._showOverlay(n)}static noteFreq(e){return we(e)}}const ea={C:0,D:2,E:4,F:5,G:7,A:9,B:11},ta=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"],sa=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"],qe=[{name:"G",midi:55},{name:"D",midi:62},{name:"A",midi:69},{name:"E",midi:76}],na={G:0,D:1,A:2,E:3};function Ve(i){const e=/^([A-Ga-g])([#b♯♭]?)(-?\d)$/.exec(i);if(!e)throw new Error(`Bad note "${i}"`);const t=e[2]==="#"||e[2]==="♯"?1:e[2]==="b"||e[2]==="♭"?-1:0;return(Number(e[3])+1)*12+ea[e[1].toUpperCase()]+t}function ia(i,e=!1){return`${(e?sa:ta)[(i%12+12)%12]}${Math.floor(i/12)-1}`}function oa(i,e=1){const t=[];for(const s of i.trim().split(/\s+/)){if(!s||s==="|")continue;let n=s,o=e,a=null;const r=n.indexOf(":");r>=0&&(o=Number(n.slice(r+1)),n=n.slice(0,r));let l=null;const c=n.indexOf("^");c>=0&&(l=Number(n.slice(c+1)),n=n.slice(0,c));const d=n.indexOf("@");if(d>=0&&(a=na[n.slice(d+1).toUpperCase()],n=n.slice(0,d)),n==="r"){t.push({midi:null,midis:[],beats:o,string:null,pos:null,flat:!1,rest:!0});continue}const h=n.split("+"),u=h.map(Ve);t.push({midi:u[0],midis:u,beats:o,string:a,pos:l,flat:h.some(p=>/b|♭/.test(p.slice(1))),rest:!1})}return t}const fn=19,gn=[1,1,1,2,2,3,3,4,5,5,6,6,7,8,8,9,9,10,10,11];function aa(i){return i===-1||i===0?1:i===1||i===2?2:i===3||i===4?3:i===5||i===6?4:null}function ss(i){return gn[Math.max(0,Math.min(gn.length-1,i))]}function ra(i,e={}){const t=e.minPos??1,s=e.maxPos??11,n=i.filter(c=>!c.rest);if(n.length===0)return i;const o=n.map(c=>{const d=[],h=c.midis.length>1?Math.min(...c.midis):c.midi;for(let u=0;u<4;u++){if(c.string!=null&&c.string!==u)continue;const p=h-qe[u].midi;if(!(p<0)){if(p===0&&!e.noOpen){for(let m=1;m<=fn;m++){const f=ss(m);f<t||f>s||c.pos!=null&&f!==c.pos||d.push({s:u,h:m,finger:0,cost:m>=5?.8:0,open:!0})}continue}for(let m=1;m<=fn;m++){const f=ss(m);if(c.pos!=null?f!==c.pos:f<t||f>s)continue;const b=aa(p-m);if(b==null)continue;let C=.04*m+(f>1?.6:0);const x=p-m;x===6&&(C+=1.2),x===5&&m<=2&&u<3&&(C+=.8),x===-1&&(C+=.25),m===1&&(C+=.2),(m===6||m===9||m===11)&&(C+=.3),d.push({s:u,h:m,finger:b,cost:C,open:!1})}}}return d.length===0&&d.push({s:3,h:2,finger:4,cost:99,open:!1}),d}),a=o.map(c=>c.map(()=>({cost:1/0,prev:-1})));o[0].forEach((c,d)=>{a[0][d].cost=c.cost});for(let c=1;c<o.length;c++)for(let d=0;d<o[c].length;d++){const h=o[c][d];for(let u=0;u<o[c-1].length;u++){const p=a[c-1][u].cost;if(p===1/0)continue;const m=o[c-1][u];let f=Math.abs(h.s-m.s)*.3;if(h.h!==m.h){if(h.open)continue;f+=2+.08*Math.abs(h.h-m.h),h.s!==m.s&&(f+=1)}const b=p+h.cost+f;b<a[c][d].cost&&(a[c][d]={cost:b,prev:u})}}const r=o.length-1;let l=0;for(let c=1;c<a[r].length;c++)a[r][c].cost<a[r][l].cost&&(l=c);for(let c=r;c>=0;c--){const d=o[c][l],h=n[c];h.string=d.s,h.finger=d.finger,h.position=d.open?null:ss(d.h),h.offset=(h.midis.length>1?Math.min(...h.midis):h.midi)-qe[d.s].midi,l=a[c][l].prev}return i}const la=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],ca=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"],zt={major:[2,2,1,2,2,2,1],minor:[2,1,2,2,1,2,2],harmonic:[2,1,2,2,1,3,1],melodic:[2,1,2,2,2,2,1]},da={major:[4,3,5],minor:[3,4,5],dom7:[4,3,3,2],dim7:[3,3,3,3]};function Gt(i,e=!1,t=null){const s=`${(e?ca:la)[i%12]}${Math.floor(i/12)-1}`;return t==null?s:`${s}:${t}`}function Dt(i,e,t){const s=[i];let n=i;for(let o=0;o<t;o++)n+=e[o%e.length],s.push(n);return s}function R(i,e="major",t=1,{flat:s=!1,beats:n=null,up:o=!0,down:a=!0}={}){const r=Ve(i),l=7*t,c=Dt(r,zt[e],l);let d=c.slice().reverse();if(e==="melodic"){const u=c[c.length-1];d=Dt(u,zt.minor.slice().reverse().map(p=>-p),l)}return[...o?c:[],...a?d.slice(o?1:0):[]].map(u=>Gt(u,s,n)).join(" ")}function he(i,e="major",t=1,{flat:s=!1,beats:n=null}={}){const o=Ve(i),a=da[e],r=Dt(o,a,a.length*t);return[...r,...r.slice(0,-1).reverse()].map(c=>Gt(c,s,n)).join(" ")}function Lt(i,e="major",t=1,{flat:s=!1,beats:n=null}={}){const o=Ve(i),a=7*t,r=Dt(o,zt[e],a+2),l=[];for(let d=0;d<a-1;d++)l.push(r[d],r[d+2]);l.push(r[a]);const c=[];for(let d=a;d>=2;d--)c.push(r[d],r[d-2]);return[...l,...c.slice(1)].map(d=>Gt(d,s,n)).join(" ")}function An(i,e="major",{flat:t=!1,beats:s=null}={}){const n=Ve(i),o=Dt(n,zt[e],7),a=[];for(const r of o)a.push(r,r+12);return a.map(r=>Gt(r,t,s)).join(" ")}function It(i,e,{beats:t=null}={}){const s=Ve(i),n=Ve(e),o=[];for(let r=s;r<=n;r++)o.push(r);return[...o,...o.slice(0,-1).reverse()].map(r=>Gt(r,!1,t)).join(" ")}function le(i,e){return Array.from({length:e},()=>i).join(" ")}function Ot(i,e,t=null){return i.trim().split(/\s+/).map(s=>{const n=t==null?s:`${s.split(":")[0]}:${t}`;return le(n,e)}).join(" ")}const A=(i,e,t={})=>({title:i,notes:e,reps:4,bpm:60,mode:"hold",...t}),ei={id:"beginner",title:"Beginner",subtitle:"Open strings, first fingers and first songs",tolerance:40,lessons:[{id:"b-hello",title:"Hello, Violin!",summary:"Meet your violin and bow, learn the names of the four strings, and make your very first sounds.",tips:["Stand or sit tall. The violin rests on your left shoulder, held by your jaw, not squeezed.",'String names from low to high: G – D – A – E. Remember them with "Good Dogs Always Eat".','Make a soft "bunny" bow hold: thumb bent under the stick, fingers draped over the top.',"It's fine to pluck (pizzicato) first. Use your right index finger over the fingerboard."],exercises:[A("Say hello to each string","G3:2 D4:2 A4:2 E5:2",{reps:3,holdSec:.6,tol:50}),A("Find the A string","A4:2",{reps:6,holdSec:.8,tol:50})]},{id:"b-a-string",title:"The A String",summary:"Your first sound. Bow the open A string with long, even strokes.",tips:["Hold the bow loosely, with a bent thumb opposite your middle finger.","Keep the bow halfway between the bridge and the fingerboard, parallel to the bridge.","Let the weight of your arm sink into the string. Don't press."],exercises:[A("Long open A","A4:4",{reps:8,holdSec:2}),A("A-string rhythm","A4 A4 A4 A4 A4:2 A4:2 A4:4",{mode:"tempo",reps:4,bpm:60})]},{id:"b-bow-highway",title:"The Bow Highway",summary:"Between the bridge and the fingerboard is a five-lane highway. Drive your bow in the middle lane: the sweet spot.",tips:["Lane 1 is right next to the bridge, lane 5 is over the fingerboard. Lane 3 is the sweet spot.","Keep the bow parallel to the bridge, like a train on its tracks.","The Bow Coach listens to your sound and shows where your bow seems to be. Calibrate it once first!"],exercises:[A("Sweet spot on A","A4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),A("Sweet spot on D","D4:4",{reps:6,holdSec:2,check:"tone",lane:"sweet"}),A("Smooth and even","A4:4 D4:4",{reps:4,holdSec:2.5,check:"steady"})]},{id:"b-e-string",title:"The E String",summary:"The highest, brightest string. Lower your bow arm slightly to reach it.",tips:["Your bow arm sits at a different height for each string: highest for E, lowest for G.","The E string is thin, so use a little less weight than on A."],exercises:[A("Long open E","E5:4",{reps:8,holdSec:2}),A("E-string rhythm","E5 E5 E5 E5 E5:2 E5:2 E5:4",{mode:"tempo",reps:4}),A("A and E","A4:2 E5:2",{reps:6})]},{id:"b-d-string",title:"The D String",summary:"Move your bow arm up a level to the warm D string.",tips:["Raise the elbow together with the hand when you move to a lower string."],exercises:[A("Long open D","D4:4",{reps:8,holdSec:2}),A("D-string rhythm","D4 D4 D4 D4 D4:2 D4:2 D4:4",{mode:"tempo",reps:4}),A("D and A","D4:2 A4:2",{reps:6})]},{id:"b-g-string",title:"The G String",summary:"The lowest, darkest string. It needs the most arm weight and the slowest bow.",tips:["Raise your arm the most for the G string. Avoid touching the D string by accident."],exercises:[A("Long open G","G3:4",{reps:8,holdSec:2}),A("G-string rhythm","G3 G3 G3 G3 G3:2 G3:2 G3:4",{mode:"tempo",reps:4}),A("G and D","G3:2 D4:2",{reps:6})]},{id:"b-crossings",title:"Open String Crossings",summary:"Move smoothly between neighbouring strings using only your arm level.",tips:["Prepare the new arm level just before the string change.","Keep the bow speed steady through the crossing."],exercises:[A("Open string ladder","G3 D4 A4 E5 E5 A4 D4 G3",{reps:6,beats:2}),A("Pairs in time","G3 G3 D4 D4 A4 A4 E5 E5 | E5 E5 A4 A4 D4 D4 G3 G3",{mode:"tempo",reps:4,bpm:66}),A("Skipping strings","G3 A4 D4 E5 | E5 D4 A4 G3",{reps:4,beats:2})]},{id:"b-reading-open",title:"Reading Music: Open Strings",summary:"Find each open string on the staff. The letter names are hidden. Read the note, then play it!",tips:["Open E sits in the top space of the staff. Open A is in the second space from the bottom.","Open D hangs just below the staff. Open G is way down, under two little ledger lines.","Stuck? After a few seconds the app shows you a hint."],exercises:[A("A or E?","A4:2 E5:2 E5:2 A4:2 E5:2 A4:2 A4:2 E5:2",{reps:2,reading:!0,holdSec:.6}),A("D or A?","D4:2 A4:2 A4:2 D4:2 D4:2 A4:2 D4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),A("All four strings","G3:2 E5:2 D4:2 A4:2 E5:2 G3:2 A4:2 D4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-long-tones",title:"Long Tones & Bow Control",summary:"A beautiful tone comes from a steady bow. Hold each open string for a full bow.",tips:["Divide the bow evenly: reach the middle exactly halfway through the note.","Listen for a clear sound with no scratch or whistle."],exercises:[A("Four slow bows","G3:4 D4:4 A4:4 E5:4",{reps:3,holdSec:4}),A("Whole-bow rhythm","G3:4 D4:4 A4:4 E5:4 E5:4 A4:4 D4:4 G3:4",{mode:"tempo",reps:2,bpm:60})]},{id:"b-bow-zones",title:"Whole Bows: 4 Bow Zones",summary:"Split the bow into four zones: frog, lower middle, upper middle, tip. Count 1-2-3-4 going down-bow, one zone per count, then 5-6-7-8 coming back up.",tips:["Before you start, find the four zones on your bow. Your teacher may mark them with little stickers or tape.","Down-bow (⊓) on 1-2-3-4: from the frog to the tip. Up-bow (V) on 5-6-7-8: from the tip back to the frog.","Move the same distance on every count. The orange dot shows where the string should be on the bow.","Keep the sound the same from frog to tip: use a little more weight near the tip, a little less at the frog."],exercises:[A("Open A, 8 counts","A4:4 A4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),A("Open D, 8 counts","D4:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:3}),A("Open E and G","E5:4 E5:4 G3:4 G3:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("All four strings","G3:4 G3:4 D4:4 D4:4 A4:4 A4:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-first-finger",title:"First Finger",summary:"Place your first finger a whole step above each open string.",tips:["Keep your left wrist straight and your fingertips curved.","Press with the fingertip just enough to stop the string.","On the A string, first finger plays B. On E it plays F♯, on D it plays E, on G it plays A."],exercises:[A("A string: A–B","A4 B4 A4 B4",{reps:6,beats:2}),A("E string: E–F♯","E5 F#5 E5 F#5",{reps:6,beats:2}),A("D string: D–E","D4 E4@D D4 E4@D",{reps:6,beats:2}),A("G string: G–A","G3 A3 G3 A3",{reps:6,beats:2})]},{id:"b-second-finger",title:"Second Finger (High 2)",summary:"Second finger goes right next to third finger’s spot, a whole step above first finger.",tips:['In D and A major, second finger is "high": C♯ on A, F♯ on D, B on G, G♯ on E.',"Leave first finger down while you add second finger."],exercises:[A("A string: A B C♯","A4 B4 C#5 B4",{reps:6,beats:2}),A("D string: D E F♯","D4 E4@D F#4 E4@D",{reps:6,beats:2}),A("E string: E F♯ G♯","E5 F#5 G#5 F#5",{reps:4,beats:2}),A("G string: G A B","G3 A3 B3 A3",{reps:4,beats:2})]},{id:"b-hot-cross-buns",title:"First Song: Hot Cross Buns",summary:"Your first melody, on the A string with fingers 0–1–2.",tips:["Count steadily. Each short note gets half a beat."],exercises:[A("Slowly, note by note","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{reps:3}),A("In time","C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2",{mode:"tempo",reps:3,bpm:72})]},{id:"b-reading-a",title:"Reading Music: A-String Notes",summary:"A, B and C♯ on the staff. Each finger moves the note up one line or space.",tips:["A is in a space, B is on the middle line, C♯ is in the next space up (with a sharp sign ♯).","Notes going up the staff = fingers going down onto the string."],exercises:[A("A, B, C♯","A4:2 B4:2 C#5:2 B4:2 A4:2 C#5:2 B4:2 A4:2",{reps:2,reading:!0,holdSec:.6}),A("Add open E","E5:2 C#5:2 A4:2 B4:2 E5:2 B4:2 C#5:2 A4:2",{reps:2,reading:!0,holdSec:.6})]},{id:"b-third-finger",title:"Third Finger",summary:"Third finger sits a half step above high second finger: D on A, G on D, C on G, A on E.",tips:["Third finger on A (D) should match the open D string an octave higher. Listen for that ring.","Keep fingers 1 and 2 down while you place 3."],exercises:[A("A string: up to D","A4 B4 C#5 D5 C#5 B4",{reps:4,beats:2}),A("D string: up to G","D4 E4@D F#4 G4 F#4 E4@D",{reps:4,beats:2}),A("Ringing D: open D, then 3rd finger D","D4:2 D5:2",{reps:6})]},{id:"b-octaves",title:"Octaves with Whole Bows",summary:"Play an open string for 8 counts, then the same note an octave higher with your finger for 8 counts, using all four bow zones each time.",tips:["An octave is the same note, higher. Open D and 3rd finger D on the A string are an octave apart.","When the octave is in tune, the open string underneath rings along with it. Listen for that ring!","1-2-3-4 down-bow, 5-6-7-8 up-bow, just like the bow-zone lesson."],exercises:[A("D octave: open D → 3rd finger on A","D4:4 D4:4 D5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("G octave: open G → 3rd finger on D","G3:4 G3:4 G4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("A octave: open A → 3rd finger on E","A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("E octave: 1st finger on D → open E","E4@D:4 E4@D:4 E5:4 E5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2}),A("All four octaves","G3:4 G3:4 G4:4 G4:4 D4:4 D4:4 D5:4 D5:4 A4:4 A4:4 A5:4 A5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1})]},{id:"b-mary-lamb",title:"Mary Had a Little Lamb",summary:"A classic tune for practising fingers 1, 2 and 3 on the A string.",tips:["Let each finger fall from above onto the string, like a hammer."],exercises:[A("Slowly","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{reps:2}),A("In time","C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4",{mode:"tempo",reps:2,bpm:80})]},{id:"b-d-major",title:"D Major Scale",summary:"Your first scale: D string and A string, fingers 0-1-2-3.",tips:["The half steps are between 2 and 3 on each string: F♯–G and C♯–D. Keep those fingers touching.","Practise slowly with a drone in your ear. Play each note four times to settle the hand."],exercises:[A("Four on each note",Ot(R("D4","major",1,{up:!0,down:!1}),4),{reps:1,bpm:80}),A("Up and down",R("D4"),{reps:4,beats:2}),A("In time",R("D4"),{mode:"tempo",reps:4,bpm:72})]},{id:"b-twinkle",title:"Twinkle, Twinkle, Little Star",summary:"A tune that uses the A and E strings with fingers up to 2.",tips:["Watch the string crossing between A and E: move the arm, not the wrist."],exercises:[A("Slowly","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{reps:2}),A("In time","A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2",{mode:"tempo",reps:2,bpm:80})]},{id:"b-a-major",title:"A Major Scale",summary:"The same finger pattern, moved over to the A and E strings.",tips:["Half steps fall between 2 and 3 again: C♯–D and G♯–A."],exercises:[A("Up and down",R("A4"),{reps:4,beats:2}),A("In time",R("A4"),{mode:"tempo",reps:4,bpm:76})]},{id:"b-fourth-finger",title:"Fourth Finger",summary:"Your little finger plays the same note as the next open string.",tips:["Keep the 4th finger curved. Let the hand lean towards it rather than stretching.","Check it against the open string: the two should sound identical."],exercises:[A("A string 4 = open E","E5@A:2 E5:2",{reps:6}),A("D string 4 = open A","A4@D:2 A4:2",{reps:6}),A("G string 4 = open D","D4@G:2 D4:2",{reps:6}),A("Walk up with 4","A4 B4 C#5 D5 E5@A D5 C#5 B4",{reps:4,beats:2})]},{id:"b-ode-to-joy",title:"Ode to Joy",summary:"Beethoven’s famous theme in D major. The graduation piece for Level 1.",tips:["Notice the dotted rhythm at the end of each phrase: long–short–long."],exercises:[A("Slowly","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{reps:2}),A("In time","F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2",{mode:"tempo",reps:3,bpm:84})]}]},ti={id:"elementary",title:"Elementary",subtitle:"Finger patterns, all four strings, rhythm and new keys",tolerance:30,lessons:[{id:"e-g-major",title:"G Major Scale, Two Octaves",summary:"Use all four strings in one scale: from open G up to G on the E string.",tips:["On the E string, second finger is LOW (G natural), touching first finger."],exercises:[A("One octave",R("G3"),{reps:4,beats:2}),A("Two octaves",R("G3","major",2),{reps:3}),A("Two octaves in time",R("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-two",title:"Low Second Finger",summary:"Second finger slides back to touch first finger: C on A, F on D, B♭ on G, G on E.",tips:["Practise high and low 2 back to back. Feel the half-step difference.","Low 2 should touch the side of first finger."],exercises:[A("A string: C♯ vs C","B4 C#5 B4 C5",{reps:6,beats:2}),A("D string: F♯ vs F","E4@D F#4 E4@D F4",{reps:6,beats:2}),A("E string: G♯ vs G","F#5 G#5 F#5 G5",{reps:6,beats:2}),A("G string: B vs B♭","A3 B3 A3 Bb3",{reps:6,beats:2})]},{id:"e-c-major",title:"C Major Scale",summary:"Low 2 on the D and A strings, starting with third finger on the G string.",tips:["C major has no sharps: every 2nd finger is low except on the G string."],exercises:[A("Up and down",R("C4"),{reps:4,beats:2}),A("In time",R("C4"),{mode:"tempo",reps:4,bpm:84})]},{id:"e-lightly-row",title:"Lightly Row",summary:"A cheerful folk tune that crosses between the A and E strings.",tips:["Keep the bow close to the next string to make crossings easy."],exercises:[A("Slowly","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{reps:2}),A("In time","E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4",{mode:"tempo",reps:3,bpm:92})]},{id:"e-bow-lanes",title:"Bow Lanes: Soft and Strong",summary:"Change lanes on purpose. Near the fingerboard sounds soft and gentle, nearer the bridge sounds strong and bright.",tips:["For a soft sound, move to lane 4 or 5 and use a lighter, faster bow.","For a strong sound, move to lane 2 and use more arm weight with a slower bow.","Too close to the bridge with too little weight makes a glassy whistle. Find the balance!"],exercises:[A("Soft lane (near the fingerboard)","A4:4",{reps:4,holdSec:2,check:"tone",lane:"tasto"}),A("Strong lane (near the bridge)","D4:4",{reps:4,holdSec:2,check:"tone",lane:"bridge"}),A("Back to the sweet spot","G3:4 D4:4 A4:4 E5:4",{reps:2,holdSec:2,check:"tone",lane:"sweet"})]},{id:"e-reading-dg",title:"Reading Music: D and G Strings",summary:"Notes below the staff and on the bottom lines: the D and G string notes.",tips:["E (D string, 1st finger) is on the bottom line. F♯ is in the first space, G on the second line.",'On the G string, A and B are below the staff. C sits on its own ledger line ("middle C").'],exercises:[A("D-string notes","D4:2 E4@D:2 F#4:2 G4:2 F#4:2 D4:2 G4:2 E4@D:2",{reps:2,reading:!0,holdSec:.6}),A("G-string notes","G3:2 A3:2 B3:2 C4:2 B3:2 G3:2 C4:2 A3:2",{reps:2,reading:!0,holdSec:.6})]},{id:"e-whole-bow-scales",title:"Whole-Bow Scales",summary:"A slow scale with a whole bow on every note: 4 counts each, alternating down-bow and up-bow, through all four zones.",tips:["Change notes exactly at the frog and the tip, without a bump in the sound.","Let each finger land just before the bow change."],exercises:[A("D major, whole bows","D4:4 E4:4 F#4:4 G4:4 A4:4 B4:4 C#5:4 D5:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),A("G major, whole bows","G3:4 A3:4 B3:4 C4:4 D4:4 E4:4 F#4:4 G4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:1}),A("Octave check: D4 / D5 / D4","D4:4 D5:4 D5:4 D4:4",{mode:"tempo",check:"bowzones",bpm:60,reps:2})]},{id:"e-eighths",title:"Rhythm: Eighth Notes",summary:"Two notes per beat. Use shorter bow strokes in the middle of the bow.",tips:['Count "1-and-2-and". Keep the bow strokes the same length.'],exercises:[A("Open strings in eighths",le("A4:0.5",8)+" "+le("E5:0.5",8)+" "+le("D4:0.5",8)+" "+le("G3:0.5",8),{mode:"tempo",reps:2,bpm:72}),A("D major in eighths",Ot(R("D4"),2,.5),{mode:"tempo",reps:2,bpm:72})]},{id:"e-dotted",title:"Rhythm: Dotted & Long Notes",summary:"Dotted quarter + eighth, half notes and whole notes. Save bow on the short notes.",tips:["A dotted note lasts one and a half beats. Use more bow for it, less for the short note after it."],exercises:[A("Dotted A major","A4:1.5 B4:0.5 C#5:1.5 D5:0.5 E5:1.5 F#5:0.5 G#5:1.5 A5:0.5 | A5:2 E5:2 C#5:2 A4:2",{mode:"tempo",reps:3,bpm:72}),A("Long and short","G3:4 D4:2 D4 D4 A4:3 A4 E5:4",{mode:"tempo",reps:3,bpm:72})]},{id:"e-arpeggios",title:"First Arpeggios",summary:"Arpeggios outline a chord: root, third, fifth, octave.",tips:["Tune each note against the open strings: the root and fifth often match an open string."],exercises:[A("D major",he("D4"),{reps:4,beats:2}),A("A major",he("A4"),{reps:4,beats:2}),A("G major, two octaves",he("G3","major",2),{reps:3}),A("In time",he("G3","major",2),{mode:"tempo",reps:3,bpm:80})]},{id:"e-low-one",title:"Low First Finger & F Major",summary:"First finger moves back a half step: B♭ on A, F on E, E♭ on D.",tips:["Low 1 sits close to the nut. Keep the rest of the hand in place."],exercises:[A("A string: B vs B♭","A4 B4 A4 Bb4",{reps:6,beats:2}),A("E string: F♯ vs F","E5 F#5 E5 F5",{reps:6,beats:2}),A("F major scale",R("F4","major",1,{flat:!0}),{reps:4,beats:2}),A("B♭ major scale",R("Bb3","major",1,{flat:!0}),{reps:4,beats:2})]},{id:"e-minor",title:"Minor Scales",summary:"Natural minor scales in A, E and D. They sound darker than major.",tips:["A minor uses the same notes as C major, but starts on A."],exercises:[A("A minor",R("A4","minor"),{reps:4,beats:2}),A("E minor",R("E4","minor"),{reps:4,beats:2}),A("D minor",R("D4","minor",1,{flat:!0}),{reps:4,beats:2}),A("A minor in time",R("A3","minor",2),{mode:"tempo",reps:2,bpm:84})]},{id:"e-crossing-patterns",title:"String Crossing Patterns",summary:"Alternate a fingered note with the neighbouring open string. Smooth, small arm motions.",tips:["Stay close to both strings. The motion comes from the arm, with a relaxed wrist."],exercises:[A("Rocking A–E","C#5 E5 B4 E5 A4 E5 B4 E5",{mode:"tempo",reps:4,bpm:76,beats:.5}),A("Rocking D–A","F#4 A4 E4@D A4 D4 A4 E4@D A4",{mode:"tempo",reps:4,bpm:76,beats:.5}),A("Across all four","G3 D4 A4 E5 A4 D4 | B3 D4 A4 E5 A4 D4",{mode:"tempo",reps:3,bpm:72,beats:.5})]},{id:"e-minuet",title:"Minuet in G",summary:"From the Notebook for Anna Magdalena Bach. Your first classical piece.",tips:["A minuet is a dance in 3: lean into beat one of every bar."],exercises:[A("Slowly","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{reps:2,meter:3}),A("In time","D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3",{mode:"tempo",reps:3,bpm:96,meter:3})]},{id:"e-amazing-grace",title:"Amazing Grace",summary:"A slow hymn in 3/4 that sings on the D and G strings.",tips:["Connect the notes with a smooth bow change. Imagine singing it."],exercises:[A("In time","D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4@D | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | D5:3 | D5:2 B4 | D5:1.5 B4:0.5 D5:0.5 B4:0.5 | G4:2 D4 | E4@D:1.5 G4:0.5 G4:0.5 E4@D:0.5 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:3",{mode:"tempo",reps:2,bpm:80,meter:3,pickup:1})]},{id:"e-speed",title:"Speed Builder",summary:"Play the same scale faster in three steps. Accuracy first, speed second.",tips:["Only move to the next tempo when you get 3 stars at the current one."],exercises:[A("G major 2 oct · ♩=72",R("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72}),A("G major 2 oct · ♩=88",R("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:88}),A("G major 2 oct · ♩=104",R("G3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:104})]}]},ha={id:"intermediate",title:"Intermediate",subtitle:"Third position, shifting, vibrato and double stops",tolerance:25,lessons:[{id:"i-third-position",title:"Third Position",summary:"Move the whole hand up so first finger plays where third finger used to be.",tips:["Your palm touches the edge of the violin body in third position: use it as a landmark.","The thumb moves with the hand. Keep it relaxed and opposite first/second finger."],exercises:[A("A string in 3rd","D5@A^3 E5@A^3 F#5@A^3 G5@A^3 F#5@A^3 E5@A^3",{reps:4,beats:2}),A("E string in 3rd","A5@E^3 B5@E^3 C#6@E^3 D6@E^3 C#6@E^3 B5@E^3",{reps:4,beats:2}),A("D string in 3rd","G4@D^3 A4@D^3 B4@D^3 C5@D^3 B4@D^3 A4@D^3",{reps:4,beats:2}),A("G string in 3rd","C4@G^3 D4@G^3 E4@G^3 F4@G^3 E4@G^3 D4@G^3",{reps:4,beats:2})]},{id:"i-shifting",title:"Shifting 1st ↔ 3rd",summary:"Slide the hand between positions on one finger, releasing pressure while you travel.",tips:["Lighten the finger during the shift, then press again on arrival.","Shift with the whole arm, thumb included. Don't stretch."],exercises:[A("Same-finger shift on A","B4@A^1:2 D5@A^3:2",{reps:8}),A("Same-finger shift on E","F#5@E^1:2 A5@E^3:2",{reps:8}),A("Shift on 2nd finger","C#5@A^1:2 E5@A^3:2",{reps:6}),A("Scale with a shift","A4 B4@A^1 C#5@A^1 D5@A^1 E5@A^3 F#5@A^3 G#5@A^3 A5@A^3 G#5@A^3 F#5@A^3 E5@A^3 D5@A^1 C#5@A^1 B4@A^1 A4",{reps:3})]},{id:"i-second-position",title:"Second Position",summary:"The in-between position: first finger plays C on the A string.",tips:["Second position has no landmark. Tune the first note carefully against an open string."],exercises:[A("C major in 2nd","C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2",{reps:4,beats:2}),A("Across strings in 2nd","F4@D^2 G4@D^2 A4@D^2 Bb4@D^2 C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2 C5@A^2 Bb4@D^2 A4@D^2 G4@D^2 F4@D^2",{reps:3})]},{id:"i-two-octave-scales",title:"Two-Octave Scales With Shifts",summary:"C, D and B♭ major across two octaves, shifting up for the top notes.",tips:["Plan the shift: it usually happens on the A or E string, from first to third position."],exercises:[A("C major, 2 octaves",R("C4","major",2),{reps:3}),A("D major, 2 octaves",R("D4","major",2),{reps:3}),A("B♭ major, 2 octaves",R("Bb3","major",2,{flat:!0}),{reps:3}),A("D major in time",R("D4","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:80})]},{id:"i-vibrato",title:"Vibrato Basics",summary:"A gentle rocking of the finger that warms the tone. The app checks the pitch wobble.",tips:["Start slowly: rock the finger back from the note (flat) and return to it.","Keep the thumb soft. The motion comes from the wrist or forearm, not from squeezing.","The app looks for a pitch wave of at least ±10 cents, centred on the note."],exercises:[A("Vibrato on 3rd finger","D5:4 G4:4 A5:4",{reps:2,holdSec:3,check:"vibrato"}),A("Vibrato on 2nd finger","C#5:4 F#4:4 G#5:4",{reps:2,holdSec:3,check:"vibrato"}),A("Vibrato in 3rd position","E5@A^3:4 F#5@A^3:4 G5@A^3:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"i-contact-point",title:"Contact Point & Dynamics",summary:"Great players change contact point, weight and speed together. Play soft near the fingerboard and loud near the bridge, always with a clean tone.",tips:["Higher notes (shorter strings) need the bow closer to the bridge.","Crescendo = slowly move towards the bridge while adding weight. Diminuendo = the reverse."],exercises:[A("Piano on fingered notes","B4:4 C#5:4 D5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),A("Forte on fingered notes","E4@D:4 F#4:4 G4:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),A("Even long tones in 3rd position","D5@A^3:4 E5@A^3:4 F#5@A^3:4",{reps:2,holdSec:3,check:"steady"})]},{id:"i-reading-high",title:"Reading High Notes",summary:"Ledger lines above the staff: the notes of the E string in 3rd position and higher.",tips:["Count ledger lines from the staff: A (1st ledger line above), B above it, C on the 2nd line, D above it."],exercises:[A("E-string high notes","G5:2 A5:2 B5:2 C#6:2 D6:2 B5:2 A5:2 G5:2",{reps:2,reading:!0,holdSec:.6}),A("Mixed jumps","A5:2 D6:2 B5:2 E6:2 C#6:2 A5:2 E6:2 D6:2",{reps:2,reading:!0,holdSec:.6})]},{id:"i-chromatic",title:"Chromatic Scale",summary:"Every half step from G to A on the E string. Trains fine finger placement.",tips:["Slide the same finger for sharps (1–1, 2–2…), keeping the fingers close to the string."],exercises:[A("G string",It("G3","D4"),{reps:2}),A("Full first position",It("G3","B5"),{reps:2})]},{id:"i-double-stops",title:"Double Stops",summary:"Play two strings at once. Balance the bow weight evenly between them.",tips:["Find the bow level where both strings sound equally.","Pitch detection can only follow one voice, so the app accepts either note. Listen for a ringing, beat-free sound."],exercises:[A("Open fifths","G3+D4:4 D4+A4:4 A4+E5:4",{reps:3,check:"double",holdSec:2}),A("Fingered + open","B4+E5:2 C#5+E5:2 D5+E5:2 E5+E5@A:2",{reps:3,check:"double",holdSec:1.5}),A("Sixths on D and A","F#4+D5:2 G4+E5:2 A4+F#5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"i-sixteenths",title:"Sixteenth Notes",summary:"Four notes per beat. Small, even strokes in the upper half of the bow.",tips:["Lock the left fingers to the bow. Both hands must change at exactly the same time."],exercises:[A("Each note four times",Ot(R("D4","major",1),4,.25),{mode:"tempo",reps:2,bpm:66}),A("Running scale",R("G3","major",2,{beats:.25}),{mode:"tempo",reps:3,bpm:72})]},{id:"i-triplets",title:"Triplets & Syncopation",summary:"Three notes per beat, and accents off the beat.",tips:["For syncopation, place the long note between the clicks and feel the click underneath it."],exercises:[A("Triplet scale",Ot(R("A4","major",1),3,1/3),{mode:"tempo",reps:2,bpm:72}),A("Syncopation","A4:0.5 B4 C#5 D5:0.5 | E5:0.5 F#5 G#5 A5:0.5 | A5:0.5 G#5 F#5 E5:0.5 | D5:0.5 C#5 B4 A4:0.5",{mode:"tempo",reps:3,bpm:72})]},{id:"i-arpeggios",title:"Two-Octave Arpeggios",summary:"Major and minor arpeggios across two octaves, with a shift at the top.",tips:["Each arpeggio note is a chord tone: listen for the open strings ringing in sympathy."],exercises:[A("G major",he("G3","major",2),{reps:3}),A("A major",he("A3","major",2),{reps:3}),A("D minor",he("D4","minor",2,{flat:!0}),{reps:3}),A("B♭ major",he("Bb3","major",2,{flat:!0}),{reps:3})]},{id:"i-minor-forms",title:"Harmonic & Melodic Minor",summary:"The raised 7th (harmonic) and raised 6th and 7th going up (melodic).",tips:["Harmonic minor has an augmented second: an extra-wide step between 6 and 7."],exercises:[A("A harmonic minor",R("A3","harmonic",2),{reps:2}),A("A melodic minor",R("A3","melodic",2),{reps:2}),A("G melodic minor",R("G3","melodic",2,{flat:!0}),{reps:2}),A("D harmonic minor",R("D4","harmonic",2,{flat:!0}),{reps:2})]},{id:"i-canon",title:"Canon Theme (Pachelbel)",summary:"Long, singing notes in D major. Ideal for tone, bow distribution and vibrato.",tips:["Use the whole bow on every half note. Add vibrato on the long notes once it feels natural."],exercises:[A("Bass-line melody","F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2",{mode:"tempo",reps:3,bpm:66}),A("Canon-style variation","D5 C#5 D5 D4 C#4 A4 E4@D F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4@D G4 F#4 E4@D",{mode:"tempo",reps:2,bpm:72})]},{id:"i-greensleeves",title:"Greensleeves",summary:"A haunting English tune in A minor. Shape each phrase like a sentence.",tips:["Use a little more bow on the high E and slightly less on the following notes."],exercises:[A("In time","A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4@D:2 A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3",{mode:"tempo",reps:2,bpm:96,meter:3,pickup:1})]},{id:"i-ode-third",title:"Ode to Joy in Third Position",summary:"A familiar tune in a new place: the whole melody stays in third position.",tips:["Avoid open strings so the tone stays even. Your hand never leaves third position."],exercises:[A("In 3rd position","C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | C#5^3:1.5 B4^3:0.5 B4^3:2 | C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | B4^3:1.5 A4^3:0.5 A4^3:2",{mode:"tempo",reps:3,bpm:84})]}]},ua={id:"advanced",title:"Advanced",subtitle:"High positions, three octaves, thirds, harmonics and speed",tolerance:18,lessons:[{id:"a-fifth-position",title:"Fourth & Fifth Positions",summary:"Climb higher on the E and A strings. The fingers get closer together as you go up.",tips:["Bring the thumb under the neck and let the elbow swing to the right as you go higher."],exercises:[A("E string, 4th position","B5@E^4 C#6@E^4 D6@E^4 E6@E^4 D6@E^4 C#6@E^4",{reps:4,beats:2}),A("E string, 5th position","C6@E^5 D6@E^5 E6@E^5 F6@E^5 E6@E^5 D6@E^5",{reps:4,beats:2}),A("A string, 5th position","F5@A^5 G5@A^5 A5@A^5 Bb5@A^5 A5@A^5 G5@A^5",{reps:4,beats:2})]},{id:"a-shift-ladder",title:"Shifting Ladder",summary:"Shift 1 → 3 → 5 and back on one string, with the same finger.",tips:["Shifts get shorter as you go higher. Hear the target note before you move."],exercises:[A("First finger ladder (A string)","B4@A^1:2 D5@A^3:2 F#5@A^5:2 D5@A^3:2",{reps:6}),A("Second finger ladder (E string)","G#5@E^1:2 B5@E^3:2 D6@E^5:2 B5@E^3:2",{reps:6}),A("Third finger ladder (D string)","G4@D^1:2 B4@D^3:2 D5@D^5:2 B4@D^3:2",{reps:6})]},{id:"a-three-octave-g",title:"Three-Octave G Major",summary:"The essential three-octave scale, from the open G to the very top of the E string.",tips:["Standard fingering: shift to 3rd on A, then 5th and 7th position on E. Keep the hand frame steady."],exercises:[A("Slowly",R("G3","major",3),{reps:2}),A("In time",R("G3","major",3,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-arps",title:"Three-Octave Arpeggios",summary:"Major and minor arpeggios through three octaves.",tips:["Shift on the note before the string change so the arrival note is secure."],exercises:[A("G major",he("G3","major",3),{reps:2}),A("G minor",he("G3","minor",3,{flat:!0}),{reps:2}),A("A major",he("A3","major",3),{reps:2})]},{id:"a-thirds",title:"Broken Thirds",summary:"Scales in broken thirds develop the hand frame and the ear.",tips:["Think of finger pairs: 1–3, 2–4. Keep the lower finger down while you play the upper one."],exercises:[A("G major thirds",Lt("G3","major",2),{reps:2}),A("D major thirds",Lt("D4","major",2),{reps:2}),A("Thirds in time",Lt("A3","major",2,{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-harmonics",title:"Natural Harmonics",summary:"Touch the string lightly at its midpoint, without pressing, for a flute-like tone.",tips:["The octave harmonic is exactly halfway along the string, where 4th position 3rd finger would be.","Use a fast, light bow near the fingerboard."],exercises:[A("Octave harmonics","G4@G:4 D5@D:4 A5@A:4 E6@E:4",{reps:3,check:"harmonic",holdSec:1.5}),A("Open string, then harmonic","A4:2 A5@A:2 E5:2 E6@E:2",{reps:4,check:"harmonic",holdSec:1})]},{id:"a-double-thirds",title:"Double Stops: Thirds & Sixths",summary:"Two fingered notes at once. Tune the lower note first, then fit the upper note to it.",tips:["Thirds are fingered 1–3 or 2–4. Sixths are 1–2, 2–3 or 3–4 on neighbouring strings."],exercises:[A("D major thirds","D4+F#4:2 E4+G4:2 F#4+A4:2 G4+B4:2 A4+C#5:2 B4+D5:2",{reps:3,check:"double",holdSec:1.5}),A("G major sixths","B3+G4:2 C4+A4:2 D4+B4:2 E4+C5:2 F#4+D5:2 G4+E5:2",{reps:3,check:"double",holdSec:1.5})]},{id:"a-tone-colours",title:"Tone Colours: Sul Tasto & Sul Ponticello",summary:"Composers sometimes ask for special colours: sul tasto (over the fingerboard, misty) and sul ponticello (at the bridge, glassy). Control them on purpose.",tips:["Sul tasto: light, fast bow over the fingerboard.","Sul ponticello: bow very close to the bridge with light weight, bringing out the high harmonics.","Then return to a rich, clean ordinario (normal) sound."],exercises:[A("Sul tasto","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"tasto"}),A("Sul ponticello","G4:4 D5:4 A5:4",{reps:2,holdSec:2,check:"tone",lane:"bridge"}),A("Ordinario, even bow","G4:4 D5:4 A5:4",{reps:2,holdSec:3,check:"steady"})]},{id:"a-detache-etude",title:"Détaché Étude",summary:"An original study in even sixteenths, mixing scale runs and string crossings.",tips:["Play at the balance point of the bow. Every note should be the same length and volume."],exercises:[A("Étude · ♩=72","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:72,beats:.25}),A("Étude · ♩=96","G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4",{mode:"tempo",reps:2,bpm:96,beats:.25})]},{id:"a-vibrato-scale",title:"Vibrato on Every Note",summary:"Continuous vibrato through a slow scale, without stopping between notes.",tips:["Keep the vibrato going through the finger change: the next finger starts vibrating as it lands."],exercises:[A("D major with vibrato",R("D4","major",2),{reps:1,holdSec:1.8,check:"vibrato"}),A("Wider, slower vibrato","A4@D^3:4 B4@D^3:4 C#5@A^3:4 D5@A^3:4",{reps:2,holdSec:2.5,check:"vibrato"})]},{id:"a-bariolage",title:"Bariolage",summary:"Rapid alternation between a stopped note and an open string, like a Baroque prelude.",tips:["A small circular arm motion drives the crossing. The left hand only changes every few notes."],exercises:[A("A against open E",le("C#5 E5 A4 E5",2)+" "+le("D5 E5 B4 E5",2)+" "+le("C#5 E5 A4 E5",2)+" "+le("B4 E5 G#4 E5",2),{mode:"tempo",reps:2,bpm:76,beats:.25}),A("D against open A",le("F#4 A4 D4 A4",2)+" "+le("G4 A4 E4@D A4",2)+" "+le("F#4 A4 D4 A4",2)+" "+le("E4@D A4 C#4 A4",2),{mode:"tempo",reps:2,bpm:84,beats:.25})]},{id:"a-chromatic-shifts",title:"Two-Octave Chromatic Scale",summary:"Chromatic scale from D to D two octaves up, with shifts on the E string.",tips:["Keep half steps narrow. Upper half steps are smaller than you think."],exercises:[A("D to D",It("D4","D6"),{reps:2}),A("In time",It("D4","D6",{beats:.5}),{mode:"tempo",reps:2,bpm:72})]},{id:"a-three-octave-minor",title:"Three-Octave Melodic Minor",summary:"A melodic minor over three octaves: the scale that tests everything.",tips:["Remember: raised 6 and 7 on the way up, natural on the way down."],exercises:[A("A melodic minor",R("A3","melodic",3),{reps:2}),A("G melodic minor",R("G3","melodic",3,{flat:!0}),{reps:2})]},{id:"a-caprice",title:"Arpeggio Caprice",summary:"An original étude of broken chords through a chord progression.",tips:["Prepare the chord shape in the left hand before the bow arrives."],exercises:[A("Chord progression","G3 D4 B4 G5 B4 D4 | A3 E4 C5 A5 C5 E4 | A3 D4 A4 D5 A4 D4 | G3 D4 B4 G5 D5 B4 | C4 E4 C5 G5 E5 C5 | D4 F#4 C5 A5 F#5 D5 | G3 G4 D5 B5 G5 D5 | G3:2",{mode:"tempo",reps:2,bpm:80,beats:.5})]}]},pa={id:"master",title:"Master",subtitle:"The top of the fingerboard, precision intonation and virtuosity",tolerance:12,lessons:[{id:"m-seventh-position",title:"Seventh Position & Beyond",summary:"The highest register of the E string, up to two octaves above open E.",tips:["Notes are very close together up here: let the fingers overlap slightly.","Bow closer to the bridge so the short string speaks clearly."],exercises:[A("7th position","E6@E^7 F#6@E^7 G6@E^7 A6@E^7 G6@E^7 F#6@E^7",{reps:4}),A("Up to E7","E6@E G#6@E B6@E E7@E B6@E G#6@E E6@E",{reps:3,beats:2})]},{id:"m-three-octave-scales",title:"Three-Octave Scales in Every Key",summary:"Major scales from A, B♭, C and D through three octaves, with a single fingering system.",tips:["Use the same shifting pattern for every key: change position on the same scale degrees."],exercises:[A("A major",R("A3","major",3),{reps:1}),A("B♭ major",R("Bb3","major",3,{flat:!0}),{reps:1}),A("C major",R("C4","major",3),{reps:1}),A("D major",R("D4","major",3),{reps:1}),A("A major in time",R("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-precision",title:"Precision Intonation",summary:"Pure intervals at a ±8 cent tolerance: fifths, fourths and octaves.",tips:["Play with a drone or against the open strings. Pure intervals have no beating."],exercises:[A("Octaves against open strings","G3:2 G4@D:2 D4:2 D5@A:2 A4:2 A5@E:2",{reps:3,tol:8}),A("Fifths and fourths","D4:2 A4@D:2 A4:2 E5@A:2 E5:2 B5:2 B5:2 E6:2",{reps:3,tol:8}),A("Leading notes","C#5:2 D5:2 G#5:2 A5:2 F#4:2 G4:2 B3:2 C4:2",{reps:3,tol:8})]},{id:"m-octaves",title:"Broken Octaves",summary:"Octaves with 1st and 4th fingers, keeping the frame of the hand fixed as it shifts.",tips:["Don't release the hand shape while shifting: the 1–4 frame travels as one unit."],exercises:[A("G major octaves",An("G3","major"),{reps:2}),A("D major octaves",An("D4","major"),{reps:2}),A("Double-stop octaves","G3+G4:2 A3+A4:2 B3+B4:2 C4+C5:2 D4+D5:2",{reps:2,check:"double",holdSec:1.5})]},{id:"m-arps-advanced",title:"Dominant & Diminished Arpeggios",summary:"Four-note arpeggios: dominant 7th and diminished 7th through three octaves.",tips:["Diminished 7ths are all minor thirds: the same finger spacing repeats all the way up."],exercises:[A("D dominant 7th",he("D4","dom7",2),{reps:2}),A("G diminished 7th",he("G3","dim7",3,{flat:!0}),{reps:2}),A("G major in time",he("G3","major",3,{beats:1/3}),{mode:"tempo",reps:2,bpm:80})]},{id:"m-vibrato-high",title:"Expressive Vibrato up High",summary:"Narrow, fast vibrato on long notes in high positions.",tips:["Up high, use a narrower vibrato: the string is shorter, so small motions move the pitch more."],exercises:[A("Long notes, 5th–7th position","D6@E^5:4 E6@E^5:4 F#6@E^7:4 G6@E^7:4 A6@E^7:4",{reps:2,holdSec:3,check:"vibrato"}),A("Singing on the G string","D4@G:4 G4@G:4 B4@G:4 D5@G:4",{reps:2,holdSec:3,check:"vibrato"})]},{id:"m-velocity",title:"Velocity Étude",summary:"Original moto-perpetuo study: continuous sixteenths across the full range.",tips:["Practise in rhythms (long–short, short–long) away from the app, then return for a clean run."],exercises:[A("♩=96",R("G3","major",3,{beats:.25})+" "+he("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:96}),A("♩=120",R("G3","major",3,{beats:.25})+" "+he("G3","major",3,{beats:.25}),{mode:"tempo",reps:1,bpm:120}),A("♩=132",R("A3","major",3,{beats:.25}),{mode:"tempo",reps:2,bpm:132})]},{id:"m-lullaby",title:"Brahms Lullaby up High",summary:"A simple melody played entirely in high positions on the E string. Pure, sweet tone.",tips:["Stay on the E string. Shift slowly, with an expressive slide where the phrase allows."],exercises:[A("On the E string","B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 D6@E:0.5 G6@E F#6@E:1.5 E6@E:0.5 E6@E D6@E | A5@E:0.5 B5@E:0.5 C6@E A5@E A5@E:0.5 B5@E:0.5 C6@E:2 | A5@E:0.5 C6@E:0.5 F#6@E:0.5 E6@E:0.5 D6@E F#6@E G6@E:2",{mode:"tempo",reps:2,bpm:72,meter:3})]},{id:"m-prelude",title:"Prelude in E (original)",summary:"A bariolage prelude in the Baroque style, crossing three strings at speed.",tips:["The open E rings throughout. Keep the bow arm relaxed and let the strings do the work."],exercises:[A("Prelude",le("E5 B4 G#4 B4",2)+" "+le("E5 C#5 A4 C#5",2)+" "+le("E5 D5@A B4 D5@A",2)+" "+le("E5 B4 G#4 B4",2)+" "+le("F#5 D#5 B4 D#5",2)+" E5:4",{mode:"tempo",reps:2,bpm:100,beats:.25})]},{id:"m-recital",title:"Master’s Recital",summary:"The final exam: a three-octave scale, arpeggio, thirds and a high-position melody at ±12 cents.",tips:["Warm up first. Treat it like a performance: one clean run counts."],exercises:[A("Three-octave D major",R("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Three-octave D arpeggio",he("D4","major",3,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Thirds in D",Lt("D4","major",2,{beats:.5}),{mode:"tempo",reps:1,bpm:84}),A("Cantabile","F#6@E^7:2 E6@E:1 D6@E:1 C#6@E:2 B5@E:2 A5@E:2 B5@E:2 C#6@E:4",{mode:"tempo",reps:2,bpm:60})]}]},Pt=[ei,ti,ha,ua,pa];for(const i of[ei,ti])for(const e of i.lessons)for(const t of e.exercises)t.maxPos??(t.maxPos=1);const ue=Pt.flatMap(i=>i.lessons.map(e=>({level:i,lesson:e}))),Ks="vaw.lessons.progress.v1",si="vaw.lessons.settings.v1";function js(i,e){try{const t=localStorage.getItem(i);return t?JSON.parse(t):e}catch{return e}}function rt(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}let Et=js(Ks,{});const ni=(i,e)=>`${i}#${e}`;function Be(i,e){return Et[ni(i,e)]||{stars:0,best:0,plays:0,last:0}}function ma(i,e,t,s){const n=Be(i,e),o={stars:Math.max(n.stars,s),best:Math.max(n.best,t),plays:n.plays+1,last:Date.now()};return Et[ni(i,e)]=o,rt(Ks,Et),{improved:s>n.stars||t>n.best,record:o}}function ii(i){let e=0;return i.exercises.forEach((t,s)=>{e+=Be(i.id,s).stars}),{got:e,max:i.exercises.length*3}}function Re(i){return i.exercises.every((e,t)=>Be(i.id,t).stars>=1)}function Rt(i){if(Hs().unlockAll)return!0;const e=ue.findIndex(t=>t.lesson.id===i);return e<=0?!0:Re(ue[e-1].lesson)}function oi(){for(const i of ue)if(!Re(i.lesson))return Rt(i.lesson.id)?i:null;return ue[ue.length-1]}function fa(i){return{done:i.lessons.filter(Re).length,total:i.lessons.length}}function ga(){let i=0,e=0,t=0;for(const s of Pt)for(const n of s.lessons){Re(n)&&i++;const o=ii(n);e+=o.got,t+=o.max}return{done:i,total:ue.length,stars:e,maxStars:t}}function Aa(){Et={},rt(Ks,Et)}function Hs(){return{unlockAll:!1,waitMode:!1,tempoPct:100,drone:!1,click:!0,volume:.5,showNames:!0,dailyGoal:10,rewardSounds:!0,...js(si,{})}}function bn(i){rt(si,i)}const qt="vaw.lessons.practice.v1";let ye=js(qt,{days:{},plans:{}});function We(i=new Date){return`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`}function ba(i){if(!(i>0))return;const e=We();ye.days[e]=(ye.days[e]||0)+i,rt(qt,ye)}function Dn(){const i=Hs().dailyGoal||10,e=(ye.days[We()]||0)/6e4;let t=0;const s=new Date;for((ye.days[We(s)]||0)<6e4&&s.setDate(s.getDate()-1);(ye.days[We(s)]||0)>=6e4;)t++,s.setDate(s.getDate()-1);return{todayMin:e,goalMin:i,streak:t}}function En(){const i=We();let e=ye.plans[i];if(!e){const t=[],n=ue.filter(u=>Rt(u.lesson.id)).filter(u=>u.lesson.exercises.some(p=>p.check==="tone"||p.check==="steady")),o=n[n.length-1]||ue[0],a=Math.max(0,o.lesson.exercises.findIndex(u=>u.check==="tone"||u.check==="steady"));t.push({kind:"warmup",lessonId:o.lesson.id,ex:a});const r=oi(),l=ue.filter(u=>Re(u.lesson)&&u!==r&&u!==o),c=[];for(const u of l)u.lesson.exercises.forEach((p,m)=>{const f=Be(u.lesson.id,m);c.push({lessonId:u.lesson.id,ex:m,score:f.stars*10+(Date.now()-f.last<864e5?15:0)-Math.min(10,(Date.now()-f.last)/864e5)})});c.sort((u,p)=>u.score-p.score);const d=new Set;for(const u of c)if(!d.has(u.lessonId)&&(d.add(u.lessonId),t.push({kind:"review",lessonId:u.lessonId,ex:u.ex}),d.size>=2))break;if(r){let u=r.lesson.exercises.findIndex((p,m)=>Be(r.lesson.id,m).stars<1);u<0&&(u=0),t.push({kind:"new",lessonId:r.lesson.id,ex:u})}e={items:t.filter((u,p)=>t.findIndex(m=>m.lessonId===u.lessonId&&m.ex===u.ex)===p).map(u=>({...u,done:!1}))},ye.plans={[i]:e},rt(qt,ye)}return e.items}function Da(i,e){const t=ye.plans[We()];if(!t)return!1;let s=!1;for(const n of t.items)!n.done&&n.lessonId===i&&n.ex===e&&(n.done=!0,s=!0);return s&&rt(qt,ye),s}const Ea="http://www.w3.org/2000/svg",Gs=10,ns=Gs/2,ve=30,Ba=93,ai=["#c46a2a","#3f7cc4","#b08a1e","#c24848"],Ga=[[0,0],[0,1],[1,0],[1,1],[2,0],[3,0],[3,1],[4,0],[4,1],[5,0],[5,1],[6,0]],ya=[[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[4,-1],[4,0],[5,-1],[5,0],[6,-1],[6,0]],va=["C","D","E","F","G","A","B"],Ca={1:"♯","-1":"♭",0:"♮"};function Bn(i,e){const t=(i%12+12)%12,[s,n]=(e?ya:Ga)[t];return{step:(Math.floor(i/12)-1)*7+s,acc:n,letter:va[s]}}function Fa(i){const e=[];for(const s of[4,2,1,.5,.25])e.push({base:s,dot:!1,len:s}),e.push({base:s,dot:!0,len:s*1.5});let t=e[0];for(const s of e)Math.abs(s.len-i)<Math.abs(t.len-i)&&(t=s);return{...t,triplet:Math.abs(i-1/3)<.01||Math.abs(i-2/3)<.01}}function Q(i,e={},t=null,s=null){const n=document.createElementNS(Ea,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}const wa="M17,33 C12,34 10,27 15,25.5 C21,24 25,30 23,35 C21,41 11,42 7.5,36 C3,29 8,20 15,14 C21,8.5 23,1 21,-7 C19.5,-12 15.5,-11 15,-4 L19,47 C19.8,53 15,56 11.5,53.5";class _a{constructor(e){this.wrap=document.createElement("div"),this.wrap.className="ls-staff-wrap",e.appendChild(this.wrap),this.showNames=!0,this._items=[]}render(e,t={}){this.notes=e,this.opts=t;const s=t.meter||4,n=t.pickup||0,o=n?s-n:0;this.wrap.innerHTML="",this._items=[];let a=ve,r=ve+8;const l=e.map(_=>{if(_.rest)return{rest:!0};const F=Math.min(..._.midis)>=Ba,T=[...new Set(_.midis)].sort((M,G)=>M-G).map(M=>Bn(F?M-12:M,_.flat));for(const M of T)a=Math.min(a,M.step),r=Math.max(r,M.step);return{heads:T,ottava:F}}),d=34+Math.max(0,r-(ve+8))*ns+14,h=_=>d+(ve+8-_)*ns,u=h(ve),p=Math.max(0,ve-a)*ns,m=u+p+34,f=m+26;let b=58,C=o;const x=[],k=[];e.forEach((_,F)=>{var M;const T=(M=l[F].heads)!=null&&M.some(G=>G.acc!==0)?10:0;b+=T,x.push(b),b+=30+Math.min(4,_.beats)*9,C+=_.beats,Math.abs(C/s-Math.round(C/s))<1e-6&&F<e.length-1&&(k.push(b-8),b+=6)});const w=b+20,g=Q("svg",{class:"ls-staff",width:w,height:f,viewBox:`0 0 ${w} ${f}`});this.svg=g,this.highlight=Q("rect",{class:"ls-staff-hl",x:-100,y:4,width:36,height:f-8,rx:8},g);for(let _=0;_<5;_++){const F=d+_*Gs;Q("line",{x1:8,x2:w-8,y1:F,y2:F,class:"ls-st-line"},g)}Q("line",{x1:8,x2:8,y1:d,y2:u,class:"ls-st-line"},g),Q("line",{x1:w-8,x2:w-8,y1:d,y2:u,class:"ls-st-bar end"},g);for(const _ of k)Q("line",{x1:_,x2:_,y1:d,y2:u,class:"ls-st-line"},g);Q("path",{d:wa,class:"ls-st-clef",transform:`translate(6 ${d}) scale(0.95)`},g),Q("circle",{cx:6+11*.95,cy:d+52*.95,r:2.6,class:"ls-st-clefdot"},g),Q("text",{x:40,y:d+18,class:"ls-st-time"},g,String(s)),Q("text",{x:40,y:d+38,class:"ls-st-time"},g,"4"),Q("text",{x:10,y:m,class:"ls-st-rowlabel"},g,"Note"),Q("text",{x:10,y:18,class:"ls-st-rowlabel"},g,"Finger");let B=0,y=new Map,E=o,S=0;e.forEach((_,F)=>{const T=Q("g",{class:"ls-st-note"},g),M=x[F],G=l[F],$=Fa(_.beats);if(G.rest)this._drawRest(T,M,h(ve+4),$);else{const N=G.heads,H=$.base<=1,q=(N[0].step+N[N.length-1].step)/2<ve+4;for(const X of N){const W=h(X.step);for(let de=ve-2;de>=X.step;de-=2)Q("line",{x1:M-10,x2:M+10,y1:h(de),y2:h(de),class:"ls-st-ledger"},T);for(let de=ve+10;de<=X.step;de+=2)Q("line",{x1:M-10,x2:M+10,y1:h(de),y2:h(de),class:"ls-st-ledger"},T);const ce=y.has(X.step)?y.get(X.step):0;X.acc!==ce&&(Q("text",{x:M-12,y:W+5,class:"ls-st-acc"},T,Ca[X.acc]),y.set(X.step,X.acc)),Q("ellipse",{cx:M,cy:W,rx:6.2,ry:4.4,transform:`rotate(-20 ${M} ${W})`,class:`ls-st-head${H?"":" open"}`},T),$.dot&&Q("circle",{cx:M+10,cy:X.step%2===0?W-3:W,r:1.6,class:"ls-st-dot"},T)}if($.base<4){const X=h(N[0].step),W=h(N[N.length-1].step),ce=q?M+5.6:M-5.6,de=q?X:W,L=q?W-34:X+34;Q("line",{x1:ce,x2:ce,y1:de,y2:L,class:"ls-st-stem"},T);const j=$.base===.5?1:$.base===.25?2:0;for(let Z=0;Z<j;Z++){const ge=L+(q?Z*7:-Z*7),ze=q?`M${ce},${ge} c1,6 10,8 8,18 c2,-8 -4,-12 -8,-13 z`:`M${ce},${ge} c1,-6 10,-8 8,-18 c2,8 -4,12 -8,13 z`;Q("path",{d:ze,class:"ls-st-flag"},T)}$.triplet&&Q("text",{x:M,y:q?L-4:L+12,class:"ls-st-trip"},T,"3")}if(G.ottava){const X=h(N[N.length-1].step);Q("text",{x:M,y:Math.max(32,(q?X-38:X)-10),class:"ls-st-8va"},T,"8va")}if(this.opts.bowMarks){const X=h(N[N.length-1].step),W=Math.max(30,Math.min(d-8,X-12));S++%2===0?Q("path",{d:`M${M-6},${W} L${M-6},${W-9} L${M+6},${W-9} L${M+6},${W}`,class:"ls-st-bowmark"},T):Q("path",{d:`M${M-5},${W-10} L${M},${W} L${M+5},${W-10}`,class:"ls-st-bowmark"},T)}const ne=ai[_.string]??"currentColor";if(_.finger!=null){const X=this.opts.check==="harmonic"&&_.offset===12;Q("text",{x:M,y:18,class:"ls-st-finger",fill:ne},T,X?"◦":String(_.finger)).classList.toggle("hidden-name",!this.showNames)}const ie=_.midis.map(X=>{const W=Bn(X,_.flat);return W.letter+(W.acc===1?"♯":W.acc===-1?"♭":"")}).join("+");Q("text",{x:M,y:m,class:"ls-st-name",fill:ne},T,ie).classList.toggle("hidden-name",!this.showNames),Q("text",{x:M,y:m+15,class:"ls-st-str"},T,_.string!=null?qe[_.string].name:"").classList.toggle("hidden-name",!this.showNames)}E+=_.beats,k[B]!=null&&Math.abs(E/s-Math.round(E/s))<1e-6&&(y=new Map,B++),this._items.push({g:T,x:M})}),this.wrap.appendChild(g),this.setCurrent(-1)}_drawRest(e,t,s,n){if(n.base>=2){const o=n.base===4?s-Gs:s-4;Q("rect",{x:t-6,y:o,width:12,height:5,class:"ls-st-rest"},e);return}if(n.base===1){Q("path",{d:`M${t-2},${s-14} l6,7 l-5,6 l6,7 c-5,-2 -8,1 -4,6`,class:"ls-st-restq"},e);return}Q("circle",{cx:t-2,cy:s-4,r:2.4,class:"ls-st-rest"},e),Q("path",{d:`M${t-2},${s-3} l7,-2 l-5,14`,class:"ls-st-restq"},e)}setShowNames(e){this.showNames=e;for(const t of this.wrap.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))t.classList.toggle("hidden-name",!e)}revealName(e){const t=this._items[e];if(t)for(const s of t.g.querySelectorAll(".ls-st-name, .ls-st-str, .ls-st-finger"))s.classList.remove("hidden-name")}setCurrent(e){var n,o;const t=this._items[e];for(const a of this._items)a.g.classList.remove("current");if(!t){this.highlight.setAttribute("x",-100);return}t.g.classList.add("current"),this.highlight.setAttribute("x",t.x-18);const s=t.x-this.wrap.clientWidth/3;(o=(n=this.wrap).scrollTo)==null||o.call(n,{left:Math.max(0,s),behavior:"smooth"})}setResult(e,t){const s=this._items[e];s&&(s.g.classList.remove("good","ok","bad"),t&&s.g.classList.add(t==="clean"?"good":t==="late"?"ok":"bad"))}clearResults(){for(const e of this._items)e.g.classList.remove("good","ok","bad")}}const ri="vaw.bowcoach.calibration.v1",Xe={tasto:1.5,sweet:2.4,bridge:3.8,clean:.75,calibrated:!1};function xa(){try{const i=localStorage.getItem(ri);return i?{...Xe,...JSON.parse(i)}:{...Xe}}catch{return{...Xe}}}function ka(i){try{localStorage.setItem(ri,JSON.stringify(i))}catch{}}const ke=2048;let ut=null;function Sa(i,e,t,s,n){const o=2*Math.PI*s/n,a=2*Math.cos(o);let r=0,l=0;for(let c=0;c<t;c++){const d=i[e+c]*ut[c]+a*r-l;l=r,r=d}return r*r+l*l-a*r*l}class Ma{constructor(){this.cal=xa(),this._levels=[],this._smooth=null,this.reset()}reset(){this._levels=[],this._smooth=null,this.last=null}setCalibration(e){this.cal={...e},ka(this.cal)}analyze(e,t,s){const n=performance.now();if(!e||e.length<ke)return this.last=null;if(!ut){ut=new Float32Array(ke);for(let S=0;S<ke;S++)ut[S]=.5-.5*Math.cos(2*Math.PI*S/(ke-1))}const o=e.length-ke;let a=0,r=0;for(let S=0;S<ke;S++){const _=e[o+S];a+=_*_;const F=_*ut[S];r+=F*F}const l=Math.sqrt(a/ke),c=20*Math.log10(l+1e-9);for(s&&c>-55?this._levels.push({t:n,rms:l}):s||(this._levels=[]);this._levels.length&&n-this._levels[0].t>1200;)this._levels.shift();if(!s||c<-55||s>1400)return this.last={sounding:!!s&&c>=-55,tooHigh:!!s&&s>1400,db:c,rms:l},this.last;const d=Math.max(3,Math.min(40,Math.floor(Math.min(7e3,.45*t)/s))),h=Math.min(8,d);let u=0,p=0,m=0;for(let S=1;S<=d;S++){const F=3*Sa(e,o,ke,s*S,t)/ke;u+=F,S<=h&&(p+=F,m+=S*F)}const f=Math.max(0,Math.min(1,u/(r+1e-12))),b=p>0?m/p:1;let C=null;if(this._levels.length>20&&n-this._levels[0].t>700){const S=this._levels.map(T=>T.rms),_=S.reduce((T,M)=>T+M,0)/S.length,F=Math.sqrt(S.reduce((T,M)=>T+(M-_)**2,0)/S.length);C=Math.max(0,Math.min(1,1-F/(_+1e-9)/.35))}const x=this._smooth,k=.25;this._smooth=x?{brightness:x.brightness+k*(b-x.brightness),harmonicity:x.harmonicity+k*(f-x.harmonicity)}:{brightness:b,harmonicity:f};const w=this.lanePosition(this._smooth.brightness),g=this._smooth.harmonicity;let B="clean";const y=Math.max(.5,Math.min(.95,this.cal.clean??.75));g<y*.55?B=c>-32?"scratchy":"airy":g<y*.8&&(B="rough");const E=w<.3?"bridge":w>.7?"tasto":"sweet";return this.last={sounding:!0,db:c,rms:l,f0:s,brightness:this._smooth.brightness,harmonicity:g,steadiness:C,lanePos:w,lane:E,quality:B},this.last}lanePosition(e){const{tasto:t,sweet:s,bridge:n}=this.cal;let o;return e>=s?o=.5-.35*(e-s)/Math.max(.2,n-s):o=.5+.35*(s-e)/Math.max(.2,s-t),Math.max(.04,Math.min(.96,o))}}function ys(i){return!i||!i.sounding?{text:"Play a long note so I can listen to your bow.",mood:""}:i.tooHigh?{text:"This note is too high for the Bow Coach to judge.",mood:""}:i.quality==="scratchy"?{text:"Scratchy! Use a little less weight, or a bit more bow speed.",mood:"bad"}:i.quality==="airy"?{text:"Airy and whispery. Sink more arm weight into the string.",mood:"bad"}:i.lane==="bridge"?{text:"Very bright and glassy: the bow is drifting towards the bridge.",mood:"warn"}:i.lane==="tasto"?{text:"Soft and flutey: the bow is drifting over the fingerboard.",mood:"warn"}:i.steadiness!=null&&i.steadiness<.45?{text:"Good spot! Now keep the bow speed even so the sound stays steady.",mood:"warn"}:i.quality==="rough"?{text:"Nearly there. Keep the bow straight, parallel to the bridge.",mood:"warn"}:{text:"Beautiful tone! Right in the sweet spot.",mood:"good"}}const La="http://www.w3.org/2000/svg";function me(i,e={},t=null,s=null){const n=document.createElementNS(La,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function ee(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const Se=260,_t=150,mt=22,vs=128,Ie=i=>mt+6+i*(vs-mt-12),is={bridge:"near the bridge",sweet:"in the sweet spot",tasto:"near the fingerboard"};class Gn{constructor(e,t,{compact:s=!1}={}){this.analyzer=t,this.root=ee("div",`bc-root${s?" compact":""}`);const n=ee("div","bc-head");n.append(ee("span","bc-title","Bow Coach")),this.calBtn=ee("button","bc-cal-btn",t.cal.calibrated?"Re-calibrate":"Calibrate"),this.calBtn.addEventListener("click",()=>this.openCalibration()),n.appendChild(this.calBtn),this.root.appendChild(n);const o=me("svg",{viewBox:`0 0 ${Se} ${_t}`,class:"bc-svg"}),a=["#e9a3a3","#f1d39a","#a9d8a4","#a9d8a4","#a9c4ec"];for(let l=0;l<5;l++){const c=Ie(l/5),d=Ie((l+1)/5);me("rect",{x:20,y:c,width:Se-40,height:d-c,fill:a[l],opacity:.55},o)}this.targetRect=me("rect",{x:18,y:0,width:Se-36,height:0,class:"bc-target"},o);for(let l=0;l<4;l++){const c=70+l*40;me("line",{x1:c,x2:c,y1:mt-4,y2:_t-4,class:"bc-string","stroke-width":2.4-l*.4},o)}me("rect",{x:40,y:mt-10,width:Se-80,height:9,rx:3,class:"bc-bridge"},o),me("text",{x:Se/2,y:mt-13,class:"bc-label"},o,"BRIDGE"),me("rect",{x:46,y:vs,width:Se-92,height:_t-vs,rx:3,class:"bc-board"},o),me("text",{x:Se/2,y:_t-6,class:"bc-label light"},o,"FINGERBOARD"),me("text",{x:4,y:Ie(.1)+4,class:"bc-side"},o,"1"),me("text",{x:4,y:Ie(.5)+4,class:"bc-side"},o,"3"),me("text",{x:4,y:Ie(.9)+4,class:"bc-side"},o,"5"),this.bow=me("g",{class:"bc-bow idle"},o),me("rect",{x:4,y:-4,width:Se-8,height:8,rx:4,class:"bc-bow-stick"},this.bow),me("rect",{x:8,y:-1.5,width:Se-16,height:3,class:"bc-bow-hair"},this.bow),this.root.appendChild(o),this.verdict=ee("div","bc-verdict","Play a long note so I can listen to your bow."),this.root.appendChild(this.verdict);const r=ee("div","bc-meters");this.cleanBar=this._meter(r,"Clean tone"),this.steadyBar=this._meter(r,"Even bow"),this.root.appendChild(r),s||this.root.appendChild(ee("p","bc-note","The coach listens to the sound: bright and glassy means the bow is near the bridge, soft and flutey means it is over the fingerboard, noise means too much weight or too slow a bow. Calibrate once on your own violin for the best results.")),e.appendChild(this.root),this._target=null}_meter(e,t){const s=ee("div","bc-meter");s.appendChild(ee("span","bc-meter-l",t));const n=ee("div","bc-meter-bar"),o=ee("div","bc-meter-fill");return n.appendChild(o),s.appendChild(n),e.appendChild(s),o}setTarget(e){this._target=e;const s={bridge:[0,.3],sweet:[.3,.7],tasto:[.7,1]}[e];if(!s){this.targetRect.setAttribute("height",0);return}const n=Ie(s[0]);this.targetRect.setAttribute("y",n-1),this.targetRect.setAttribute("height",Ie(s[1])-n+2)}update(e){var l;if((l=this._calFeed)==null||l.call(this,e),!e||!e.sounding||e.tooHigh||e.lanePos==null){this.bow.classList.add("idle");const c=ys(e);this.verdict.textContent=c.text,this.verdict.className="bc-verdict",this.cleanBar.style.width="0%",this.steadyBar.style.width="0%";return}this.bow.classList.remove("idle"),this.bow.setAttribute("transform",`translate(0 ${Ie(e.lanePos)})`);const t=ys(e);let s=t.text,n=t.mood;this._target&&this._target!=="sweet"&&e.quality!=="scratchy"&&e.quality!=="airy"&&(e.lane===this._target?(s=`Yes! That's the sound ${is[this._target]}.`,n="good"):s=`Aim for the lane ${is[this._target]}. You're ${is[e.lane]}.`),this.verdict.textContent=s,this.verdict.className=`bc-verdict ${n}`,this.bow.classList.toggle("good",n==="good");const o=this.analyzer.cal.clean??.75,a=Math.max(0,Math.min(1,e.harmonicity/o));this.cleanBar.style.width=`${a*100}%`,this.cleanBar.className=`bc-meter-fill ${a>.8?"good":a>.55?"ok":"bad"}`;const r=e.steadiness??0;this.steadyBar.style.width=`${r*100}%`,this.steadyBar.className=`bc-meter-fill ${r>.6?"good":r>.4?"ok":"bad"}`}openCalibration(){const e=[{key:"sweet",title:"Your best sound",text:"Play the open A string with your most beautiful sound, halfway between the bridge and the fingerboard. Keep it going."},{key:"tasto",title:"Near the fingerboard",text:"Now move the bow over the end of the fingerboard and play softly. It should sound gentle and flutey."},{key:"bridge",title:"Near the bridge",text:"Now play close to the bridge. It will sound bright and glassy. That is OK for this step!"}],t={};let s=0;const n=ee("div","bc-cal"),o=ee("div","bc-cal-box");n.appendChild(o),document.body.appendChild(n);const a=()=>{this._calFeed=null,n.remove()},r=()=>{const d=t.sweet;if(!d){a();return}const h={sweet:d.b,tasto:t.tasto?Math.min(t.tasto.b,d.b-.25):d.b-(Xe.sweet-Xe.tasto),bridge:t.bridge?Math.max(t.bridge.b,d.b+.35):d.b+(Xe.bridge-Xe.sweet),clean:Math.max(.5,Math.min(.95,d.h)),calibrated:!0};this.analyzer.setCalibration(h),this.calBtn.textContent="Re-calibrate",o.innerHTML="",o.append(ee("h3",null,"All set!"),ee("p",null,"The Bow Coach now knows what your violin sounds like."));const u=ee("button","ls-btn primary","Done");u.addEventListener("click",a),o.appendChild(u)},l=()=>{const d=e[s];o.innerHTML="",o.append(ee("div","ls-eyebrow",`Calibrate · step ${s+1} of ${e.length}`),ee("h3",null,d.title),ee("p",null,d.text));const h=ee("div","bc-meter-bar big"),u=ee("div","bc-meter-fill good");h.appendChild(u);const p=ee("div","bc-cal-status","Waiting for sound…");o.append(h,p);const m=ee("div","ls-result-btns");if(s>0){const g=ee("button","ls-btn","Skip this step");g.addEventListener("click",c),m.appendChild(g)}const f=ee("button","ls-btn ghost","Cancel");f.addEventListener("click",a),m.appendChild(f),o.appendChild(m);const b=[],C=[];let x=performance.now(),k=0;const w=2500;this._calFeed=g=>{const B=performance.now(),y=Math.min(100,B-x);if(x=B,g&&g.sounding&&!g.tooHigh&&g.brightness!=null?(k+=y,b.push(g.brightness),C.push(g.harmonicity),p.textContent="Listening… keep playing"):p.textContent="Waiting for sound…",u.style.width=`${Math.min(100,k/w*100)}%`,k>=w){const E=S=>S.slice().sort((_,F)=>_-F)[Math.floor(S.length/2)];t[d.key]={b:E(b),h:E(C)},c()}}};function c(){s++,s>=e.length?r():l()}l()}}const Ta="http://www.w3.org/2000/svg",Cs=["frog","lower middle","upper middle","tip"];function Ee(i,e={},t=null,s=null){const n=document.createElementNS(Ta,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function Me(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const $a=360,Le=42,je=336,Na=["FROG","LOWER MID","UPPER MID","TIP"],dt=(je-Le)/4;class za{constructor(e){this.root=Me("div","bz-root hidden");const t=Me("div","bz-head");t.append(Me("span","bc-title","Bow zones")),this.countEl=Me("span","bz-count","–"),this.dirEl=Me("span","bz-dir","Get ready"),t.append(this.countEl,this.dirEl),this.root.appendChild(t);const s=Ee("svg",{viewBox:`0 0 ${$a} 96`,class:"bz-svg"});this.zoneRects=[];for(let o=0;o<4;o++){const a=Ee("rect",{x:Le+o*dt+1,y:34,width:dt-2,height:24,rx:4,class:"bz-zone"},s);this.zoneRects.push(a),Ee("text",{x:Le+(o+.5)*dt,y:14,class:"bz-zname"},s,Na[o]),Ee("text",{x:Le+(o+.5)*dt-13,y:84,class:"bz-cnt down"},s,String(o+1)),Ee("text",{x:Le+(o+.5)*dt+13,y:84,class:"bz-cnt up"},s,String(8-o))}Ee("rect",{x:Le-4,y:22,width:je-Le+10,height:7,rx:3,class:"bz-stick"},s),Ee("rect",{x:8,y:22,width:36,height:36,rx:6,class:"bz-frog"},s),Ee("path",{d:`M${je+4},22 L${je+16},22 L${je+10},58 L${je},58 Z`,class:"bz-tip"},s),this.marker=Ee("g",{class:"bz-marker idle"},s),Ee("line",{x1:0,x2:0,y1:18,y2:66,class:"bz-string"},this.marker),Ee("circle",{cx:0,cy:46,r:7,class:"bz-dot"},this.marker),this.root.appendChild(s);const n=Me("div","bz-legend");n.append(Me("span","down","⊓ Down-bow: 1 2 3 4 (frog → tip)"),Me("span","up","V Up-bow: 5 6 7 8 (tip → frog)")),this.root.appendChild(n),this.msg=Me("div","bz-msg","Use the whole bow: one zone per count, the same amount of bow on every beat."),this.root.appendChild(this.msg),e.appendChild(this.root)}show(e){this.root.classList.toggle("hidden",!e)}setProgress(e,t,s){if(e==null){this.marker.classList.add("idle"),this.countEl.textContent="–",this.dirEl.textContent="Get ready";for(const o of this.zoneRects)o.classList.remove("now");return}this.marker.classList.remove("idle"),this.marker.setAttribute("transform",`translate(${Le+e*(je-Le)} 0)`),this.countEl.textContent=String(t),this.dirEl.textContent=s==="down"?"Down-bow ⟶ towards the tip":"⟵ Up-bow towards the frog",this.dirEl.className=`bz-dir ${s}`;const n=Math.min(3,Math.floor(e*4+(s==="up"?1e-4:0)));this.zoneRects.forEach((o,a)=>o.classList.toggle("now",a===n))}setZoneResults(e){this.zoneRects.forEach((t,s)=>{t.classList.remove("good","ok","bad"),e!=null&&e[s]&&t.classList.add(e[s])})}setMessage(e,t=""){this.msg.textContent=e,this.msg.className=`bz-msg ${t}`}}function Ia(i){const e=i.map(d=>{if(!d||d.length<3)return null;const h=d.slice().sort((u,p)=>u-p);return h[Math.floor(h.length/2)]}),t=e.map((d,h)=>d==null?h:-1).filter(d=>d>=0),s=e.filter(d=>d!=null);if(s.length===0)return{even:!1,results:["bad","bad","bad","bad"],weakest:null,loudest:null,spread:99,missing:t};const n=Math.max(...s),o=Math.min(...s),a=e.map(d=>d==null?"bad":n-d<=4?"good":n-d<=8?"ok":"bad");let r=null,l=null;e.forEach((d,h)=>{d!=null&&((r==null||d<e[r])&&(r=h),(l==null||d>e[l])&&(l=h))}),t.length&&(r=t[0]);const c=n-o;return{even:t.length===0&&c<=8,results:a,weakest:r,loudest:l,spread:c,missing:t}}function Oa(i){return i.even?"Even all the way. Lovely whole bow!":i.missing.length?`The sound stopped in the ${Cs[i.missing[0]]} zone. Keep the bow moving and on the string the whole time.`:i.weakest===3?"The sound faded at the tip. Lean a little more weight into the index finger there.":i.weakest===0?"The sound was weak at the frog. Don't rush the start: one zone per count.":i.loudest===0?"Too heavy at the frog. Let the bow’s own weight do the work there.":`The ${Cs[i.weakest]} zone was quieter. Keep the same bow speed through every zone.`}const Fs={violin:{name:"My violin",color:"#ff8a3d"},reading:{name:"Reading music",color:"#7b5cff"},bowing:{name:"Bowing",color:"#2ec4b6"},sound:{name:"Sound science",color:"#4d9de0"},people:{name:"Famous people",color:"#ff6a8e"}},it=[{id:"strings",cat:"violin",title:"Four strings",text:"The violin has four strings: G, D, A and E, from the lowest to the highest. A trick to remember them: Good Dogs Always Eat!",q:"Which violin string is the lowest?",options:["G","E","A"]},{id:"bow-signs",cat:"bowing",title:"Bow signs",text:"This sign ⊓ means down-bow: pull the bow from the frog towards the tip. This sign V means up-bow: push it from the tip back to the frog.",q:"Which sign means down-bow?",options:["⊓","V"]},{id:"bow-hair",cat:"bowing",title:"The bow’s hair",text:"Bow hair is usually horse hair from a horse’s tail: about 150 to 200 hairs in one bow!",q:"What is bow hair usually made of?",options:["Horse hair","Spaghetti","Feathers"]},{id:"rosin",cat:"bowing",title:"Rosin",text:"Rosin is made from the sticky sap of pine trees. It helps the bow hair grip the string. Without rosin, the bow slides and makes almost no sound.",q:"What does rosin help the bow do?",options:["Grip the string","Shine in the dark","Stay cold"]},{id:"bridge",cat:"violin",title:"The bridge",text:"The bridge holds the strings up. It is not glued! The strings press it down onto the violin, and it passes their wiggles into the wooden body.",q:"What holds the bridge in place?",options:["The strings pressing down","Glue","Tiny nails"]},{id:"scroll",cat:"violin",title:"Scroll and pegs",text:"The curly top of the violin is called the scroll. Just below it are the pegs. Turning a peg makes its string tighter (higher) or looser (lower).",q:"What are the pegs for?",options:["Tuning the strings","Hanging up the bow","Holding the chin rest"]},{id:"f-holes",cat:"violin",title:"F-holes",text:"The two holes in the top of the violin are shaped like a curly letter f. They let the sound out of the hollow body.",q:"Which letter do the sound holes look like?",options:["f","o","x"]},{id:"sound-post",cat:"violin",title:"The sound post",text:"Inside the violin, under the bridge, stands a small wooden stick called the sound post. In French it is called “l’âme”: the soul!",q:"What is the sound post called in French?",options:["The soul","The nose","The tail"]},{id:"staff",cat:"reading",title:"The staff",text:"Music is written on five lines called the staff. Notes sit on the lines or in the spaces between them. The higher the note on the staff, the higher it sounds.",q:"How many lines does the staff have?",options:["5","4","10"]},{id:"clef",cat:"reading",title:"The treble clef",text:"Violin music uses the treble clef. It is also called the G clef, because its curl wraps around the line where G lives.",q:"Which note does the treble clef curl around?",options:["G","C","E"]},{id:"pizzicato",cat:"bowing",title:"Pizzicato",text:"Pizzicato means plucking the string with your finger instead of bowing. It is Italian for “pinched”.",q:"What do you do when the music says pizzicato?",options:["Pluck the string","Bow very fast","Sing"]},{id:"a440",cat:"sound",title:"A = 440",text:"Sound is wiggling air. When your A string is in tune, it wiggles 440 times every second! That is why tuners say “A = 440”.",q:"How many times a second does an in-tune A string vibrate?",options:["440","4","40,000"]},{id:"note-lengths",cat:"reading",title:"Long and short notes",text:"In 4/4 time, a whole note lasts 4 beats, a half note lasts 2 beats and a quarter note lasts 1 beat. The note’s shape tells you how long to play.",q:"How many beats is a half note in 4/4 time?",options:["2","1","4"]},{id:"rests",cat:"reading",title:"Rests",text:"A rest means: be silent. Rests are part of the music too, so you count them just like notes.",q:"What do you do at a rest?",options:["Stay silent and count","Play extra loud","Stop for good"]},{id:"sweet-spot",cat:"bowing",title:"The sweet spot",text:"The best sound usually comes from bowing about halfway between the bridge and the fingerboard. That is the sweet spot on the Bow Road!",q:"Where is the sweet spot?",options:["Between the bridge and the fingerboard","On the scroll","On the chin rest"]},{id:"fifths",cat:"sound",title:"Tuned in fifths",text:"Each violin string is five notes above the one before it: G, A, B, C, D. Count them on your fingers! Musicians call that a fifth.",q:"How far apart are the violin’s strings?",options:["A fifth","An octave","One note"]},{id:"octave",cat:"sound",title:"Octaves",text:"Two notes an octave apart have the same name, like low A and high A. The high one vibrates exactly twice as fast as the low one!",q:"How much faster does a note one octave higher vibrate?",options:["Twice as fast","The same speed","Ten times as fast"]},{id:"sharp-flat",cat:"reading",title:"Sharps and flats",text:"A sharp (♯) makes a note a little higher. A flat (♭) makes it a little lower. For a sharp, your finger moves a little closer to the bridge.",q:"Which sign makes a note higher?",options:["♯ sharp","♭ flat"]},{id:"ponticello",cat:"bowing",title:"Sul ponticello",text:"Italian for “on the little bridge”. Bowing very close to the bridge makes a bright, glassy, whistly sound. Composers sometimes ask for it on purpose!",q:"What does bowing near the bridge sound like?",options:["Bright and glassy","Soft and flutey","Like a drum"]},{id:"tasto",cat:"bowing",title:"Sul tasto",text:"Italian for “on the fingerboard”. Bowing over the end of the fingerboard makes a soft, flutey, dreamy sound.",q:"What does bowing over the fingerboard sound like?",options:["Soft and flutey","Bright and glassy","Like a drum"]},{id:"family",cat:"violin",title:"The violin family",text:"The violin has bigger cousins: the viola, the cello and the double bass. The bigger the instrument, the lower its sound.",q:"Which member of the violin family is the biggest?",options:["Double bass","Viola","Violin"]},{id:"slow-practice",cat:"bowing",title:"Slow is a superpower",text:"Great violinists practise slowly so they can play fast. Slow practice gives your fingers and bow time to learn exactly the right spot.",q:"Why do great violinists practise slowly?",options:["So their fingers learn the right spot","Because they are sleepy","To finish sooner"]},{id:"stradivari",cat:"people",title:"Antonio Stradivari",text:"Stradivari made violins in the town of Cremona, in Italy, about 300 years ago. Hundreds of his instruments are still played today!",q:"Where did Stradivari make his violins?",options:["Cremona, Italy","Paris, France","London, England"]},{id:"twinkle",cat:"people",title:"Mozart and Twinkle",text:"The tune of “Twinkle, Twinkle, Little Star” comes from an old French song. Mozart wrote twelve variations on it: twelve new ways to play the same tune!",q:"Who wrote twelve variations on the Twinkle tune?",options:["Mozart","Vivaldi","Stradivari"]},{id:"leopold",cat:"people",title:"Mozart’s dad",text:"Mozart’s father, Leopold, wrote a famous book about how to play the violin. It came out in 1756, the same year Wolfgang Mozart was born!",q:"Who wrote a violin book in the year Mozart was born?",options:["His father, Leopold","His sister","His teacher"]},{id:"vibrato",cat:"sound",title:"Vibrato",text:"Vibrato is a gentle rocking of the finger that makes the pitch wobble a tiny bit up and down. It makes the note shimmer, a bit like a singer’s voice.",q:"What makes vibrato?",options:["Rocking the finger","Shaking the violin","Bowing faster"]},{id:"vivaldi",cat:"people",title:"Antonio Vivaldi",text:"Vivaldi was a violinist and teacher in Venice, Italy. He wrote “The Four Seasons”, where the violins paint birdsong, thunderstorms and slippery ice.",q:"Which famous music did Vivaldi write?",options:["The Four Seasons","The Nutcracker","Twinkle, Twinkle"]},{id:"paganini",cat:"people",title:"Niccolò Paganini",text:"Paganini was a superstar violinist about 200 years ago. His 24 Caprices are still some of the hardest violin pieces ever written.",q:"How many Caprices did Paganini write?",options:["24","3","100"]}],Pa=i=>i.options[0],Ra=i=>it.find(e=>e.id===i)||null,li="vaw.lessons.rewards.v1",ws=()=>({jar:0,golden:{},owned:[],equipped:{},chests:{},cards:[],quiz:{}}),Ka=50;function ja(){try{const i=localStorage.getItem(li);if(i)return{...ws(),...JSON.parse(i)}}catch{}return ws()}let V=ja();function Ne(){try{localStorage.setItem(li,JSON.stringify(V))}catch{}}const ci=.7;function pt(){return V.jar}function Ha(i){return V.jar+=i,Ne(),V.jar}function xt(i,e){return V.golden[`${i}#${e}`]||0}function Xa(i,e,t){const s=`${i}#${e}`;return t>(V.golden[s]||0)?(V.golden[s]=t,Ne(),!0):!1}function ht(i,e){return i>=3&&e>=ci?"diamond":["none","bronze","silver","gold"][Math.max(0,Math.min(3,i))]}const ft={none:"No gem yet",bronze:"Bronze",silver:"Silver",gold:"Gold",diamond:"Diamond"},yt=[{id:"balloon-sun",kind:"balloon",name:"Sunny balloon",color:"#ffc23d"},{id:"balloon-teal",kind:"balloon",name:"Ocean balloon",color:"#2ec4b6"},{id:"balloon-pink",kind:"balloon",name:"Bubblegum balloon",color:"#ff6a8e"},{id:"balloon-violet",kind:"balloon",name:"Galaxy balloon",color:"#7b5cff"},{id:"balloon-heart",kind:"balloon",name:"Heart balloon",color:"#ff4d6d",shape:"heart",rare:!0},{id:"balloon-star",kind:"balloon",name:"Star balloon",color:"#ffb703",shape:"star",rare:!0},{id:"ribbon-rainbow",kind:"ribbon",name:"Rainbow ribbon",rare:!0},{id:"ribbon-candy",kind:"ribbon",name:"Candy ribbon"},{id:"ribbon-ocean",kind:"ribbon",name:"Ocean ribbon"},{id:"hat-party",kind:"hat",name:"Party hat"},{id:"hat-bow",kind:"hat",name:"Hair bow"},{id:"hat-flower",kind:"hat",name:"Flower"},{id:"hat-crown",kind:"hat",name:"Golden crown",rare:!0},{id:"hat-wizard",kind:"hat",name:"Wizard hat",rare:!0}];function Qa(){return yt.filter(i=>V.owned.includes(i.id))}function st(i){const e=V.equipped[i];return yt.find(t=>t.id===e&&V.owned.includes(e))||null}function di(i){const e=yt.find(t=>t.id===i);!e||!V.owned.includes(i)||(V.equipped[e.kind]=V.equipped[e.kind]===i?null:i,Ne())}function qa(i=0){const e=yt.filter(r=>!V.owned.includes(r.id));if(!e.length)return V.jar+=5,Ne(),{bonus:5};const t=Math.min(.6,.15+i*.02),s=e.filter(r=>r.rare),n=e.filter(r=>!r.rare),o=s.length&&(Math.random()<t||!n.length)?s:n,a=o[Math.floor(Math.random()*o.length)];return V.owned.push(a.id),V.equipped[a.kind]||(V.equipped[a.kind]=a.id),Ne(),{item:a}}function os(i){const e=i==="plan"?`plan:${We()}`:i;return V.chests[e]?!1:(V.chests[e]=Date.now(),Ne(),!0)}function Wa(){V=ws(),Ne()}function hi(){return V.cards.map(Ra).filter(Boolean)}function Va(){const i=it.filter(s=>!V.cards.includes(s.id));if(!i.length)return null;const e=i.slice(0,3),t=e[Math.floor(Math.random()*e.length)];return V.cards.push(t.id),Ne(),t}function Ua(){const i=hi();if(!i.length)return it[0];const e=t=>{const s=V.quiz[t.id];return s?(s.lastRight?0:-1e11)+s.at:-1e12};return i.slice().sort((t,s)=>e(t)-e(s))[0]}function Ja(i,e){const t=V.quiz[i]||{asked:0,right:0};t.asked++,e&&t.right++,t.lastRight=e,t.at=Date.now(),V.quiz[i]=t,e&&(V.jar+=3),Ne()}const Ya="http://www.w3.org/2000/svg";function I(i,e={},t=null,s=null){const n=document.createElementNS(Ya,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function re(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const se="#2B2140",yn=["#ff8a3d","#4d9de0","#ffc23d","#ff6a8e"],Za=[{name:"Bruno the Bear",short:"Bruno",intro:"I’m Bruno! G is the lowest, thickest string.",kind:"bear",body:"#c98b5a",belly:"#f1d2b0"},{name:"Dot the Dog",short:"Dot",intro:"I’m Dot! D is the second string, next to G.",kind:"dog",body:"#8fb6e8",belly:"#e3eefc"},{name:"Ava the Cat",short:"Ava",intro:"I’m Ava! A is the string we tune first.",kind:"cat",body:"#f2c84b",belly:"#fff1c4"},{name:"Eli the Bird",short:"Eli",intro:"I’m Eli! E is the highest, thinnest string.",kind:"bird",body:"#ff8a8a",belly:"#ffe0e0"}],er={golden:["Bow-zing!","Golden!","Shiny!","Perfect!"],great:["Yay!","Lovely!","So good!","Nice one!"],good:["Got it!","Good!","Keep going!"]},tr=i=>i[Math.floor(Math.random()*i.length)];function gt(i,e,{gap:t=.07,vol:s=.12,dur:n=.35}={}){if(!i||i.ctx.state!=="running")return 0;const o=i.ctx,a=o.currentTime+.01;return e.forEach((r,l)=>{const c=a+l*t,d=440*Math.pow(2,(r-69)/12);for(const[h,u]of[[1,1],[2.76,.25]]){const p=o.createOscillator();p.type="sine",p.frequency.value=d*h;const m=o.createGain();m.gain.setValueAtTime(1e-4,c),m.gain.linearRampToValueAtTime(s*u,c+.006),m.gain.exponentialRampToValueAtTime(1e-4,c+n),p.connect(m).connect(i.master),p.start(c),p.stop(c+n+.05)}}),(e.length-1)*t+n}class sr{constructor(e,t){this.deps=t,this.root=re("div","fx-root"),this.critterBox=re("div","fx-critter idle"),this.bubble=re("div","fx-bubble hidden"),this.critterBox.appendChild(this.bubble),this._buildCritter(),this.nameEl=re("div","fx-critter-name",""),this.critterBox.appendChild(this.nameEl),this.balloonBox=re("div","fx-balloon"),this._buildBalloon();const s=re("div","fx-hud");this.comboEl=re("div","fx-combo hidden"),this.comboN=re("span","fx-combo-n","0"),this.comboEl.append(this.comboN,re("span","fx-combo-l","in a row")),this.jarEl=re("div","fx-jar"),this._buildJar(),this.jarN=re("span","fx-jar-n","0");const n=re("div","fx-jar-l");n.append(this.jarN,re("span",null,"golden notes")),this.jarEl.appendChild(n),this.sessionEl=re("div","fx-session",""),s.append(this.comboEl,this.jarEl,this.sessionEl);const o=re("div","fx-top");o.append(this.critterBox,this.balloonBox,s),this.root.appendChild(o),this.canvas=re("canvas","fx-ribbon"),this.root.appendChild(this.canvas),this.popLayer=re("div","fx-pops"),this.root.appendChild(this.popLayer),e.appendChild(this.root),this.combo=0,this.bestCombo=0,this._last=null,this._hue=0,this._mood="idle",this._moodSince=0,this.setString(2),this.applyTreasures()}_buildCritter(){const e=I("svg",{viewBox:"0 0 100 100",class:"fx-critter-svg"});this.critterG=I("g",{class:"fx-crit"},e);const t=this.critterG;this.earsG=I("g",{},t),this.bodyC=I("ellipse",{cx:50,cy:60,rx:32,ry:30,stroke:se,"stroke-width":3},t),this.bellyC=I("ellipse",{cx:50,cy:70,rx:18,ry:14},t),this.eyesG=I("g",{class:"fx-eyes"},t);for(const s of[38,62])I("ellipse",{cx:s,cy:52,rx:7,ry:8,fill:"#fff",stroke:se,"stroke-width":2},this.eyesG),I("circle",{cx:s+1,cy:54,r:4,fill:se},this.eyesG),I("circle",{cx:s+2.5,cy:52,r:1.4,fill:"#fff"},this.eyesG),I("circle",{cx:s-.5,cy:56,r:.8,fill:"#fff"},this.eyesG);this.happyEyes=I("g",{class:"fx-eyes-happy"},t);for(const s of[38,62])I("path",{d:`M${s-6},55 Q${s},46 ${s+6},55`,fill:"none",stroke:se,"stroke-width":3,"stroke-linecap":"round"},this.happyEyes);I("ellipse",{cx:30,cy:64,rx:5,ry:3,fill:"#FF7E9D",opacity:.7},t),I("ellipse",{cx:70,cy:64,rx:5,ry:3,fill:"#FF7E9D",opacity:.7},t),this.noseG=I("g",{},t),I("path",{d:"M43,68 Q50,74 57,68",fill:"none",stroke:se,"stroke-width":2.5,"stroke-linecap":"round",class:"fx-mouth calm"},t),I("path",{d:"M41,67 Q50,82 59,67 Z",fill:"#c0394b",stroke:se,"stroke-width":2.5,"stroke-linejoin":"round",class:"fx-mouth big"},t),I("ellipse",{cx:50,cy:71,rx:3.5,ry:4,fill:"#c0394b",stroke:se,"stroke-width":2,class:"fx-mouth oh"},t),this.hatG=I("g",{class:"fx-hat"},t),this.sparkG=I("g",{class:"fx-sparks"},e);for(const[s,n,o]of[[12,22,5],[88,18,6],[90,70,4],[8,74,4]])I("path",{d:`M${s},${n-o} L${s+o*.3},${n-o*.3} L${s+o},${n} L${s+o*.3},${n+o*.3} L${s},${n+o} L${s-o*.3},${n+o*.3} L${s-o},${n} L${s-o*.3},${n-o*.3} Z`,fill:"#ffc23d",stroke:se,"stroke-width":1},this.sparkG);this.critterBox.appendChild(e)}_drawAnimal(e){this.earsG.innerHTML="",this.noseG.innerHTML="";const t=e.body,s=nr(t,-.25),n={stroke:se,"stroke-width":3,"stroke-linejoin":"round"};if(e.kind==="bear"){for(const o of[26,74])I("circle",{cx:o,cy:34,r:11,fill:t,...n},this.earsG),I("circle",{cx:o,cy:34,r:5,fill:e.belly},this.earsG);I("ellipse",{cx:50,cy:62,rx:4,ry:3,fill:se},this.noseG)}else if(e.kind==="dog")I("path",{d:"M24,36 C10,40 12,66 22,70 C28,62 30,48 30,40 Z",fill:s,...n},this.earsG),I("path",{d:"M76,36 C90,40 88,66 78,70 C72,62 70,48 70,40 Z",fill:s,...n},this.earsG),I("ellipse",{cx:50,cy:62,rx:4.5,ry:3.2,fill:se},this.noseG);else if(e.kind==="cat"){I("path",{d:"M24,44 L28,18 L44,34 Z",fill:t,...n},this.earsG),I("path",{d:"M76,44 L72,18 L56,34 Z",fill:t,...n},this.earsG),I("path",{d:"M47,61 L53,61 L50,64 Z",fill:"#ff8fa3",stroke:se,"stroke-width":1.5},this.noseG);for(const o of[-1,1])I("line",{x1:50+o*10,y1:64,x2:50+o*24,y2:61,stroke:se,"stroke-width":1.5},this.noseG),I("line",{x1:50+o*10,y1:66,x2:50+o*24,y2:68,stroke:se,"stroke-width":1.5},this.noseG)}else I("path",{d:"M44,32 C40,18 48,14 50,26 C52,12 62,16 56,32 Z",fill:s,...n},this.earsG),I("path",{d:"M44,62 L56,62 L50,70 Z",fill:"#ffb703",stroke:se,"stroke-width":2,"stroke-linejoin":"round"},this.noseG)}_buildBalloon(){const e=I("svg",{viewBox:"0 0 100 130",class:"fx-balloon-svg"});this.balloonG=I("g",{class:"fx-bal"},e),this.balloonScale=I("g",{},this.balloonG),this.balloonShape=I("path",{stroke:se,"stroke-width":3,"stroke-linejoin":"round"},this.balloonScale),this.balloonShine=I("ellipse",{cx:38,cy:38,rx:6,ry:10,fill:"#fff",opacity:.55,transform:"rotate(25 38 38)"},this.balloonScale),I("path",{d:"M50,92 Q46,104 52,112 Q56,120 50,128",fill:"none",stroke:se,"stroke-width":1.5},this.balloonG),this.burstG=I("g",{class:"fx-burst"},e);for(let t=0;t<10;t++){const s=t/10*Math.PI*2;I("circle",{cx:50+Math.cos(s)*34,cy:50+Math.sin(s)*34,r:t%2?3:4.5,fill:["#ffc23d","#ff6a8e","#2ec4b6","#7b5cff","#ff8a3d"][t%5],stroke:se,"stroke-width":1},this.burstG)}this.balloonBox.appendChild(e),this.setGrowth(0,!1)}_balloonPath(e){return ui(e)}_buildJar(){const e=I("svg",{viewBox:"0 0 40 48",class:"fx-jar-svg"}),t=I("clipPath",{id:`fxjar${Math.random().toString(36).slice(2,7)}`},e);I("path",{d:"M8,12 L32,12 C36,16 36,40 32,44 L8,44 C4,40 4,16 8,12 Z"},t),this.jarFill=I("rect",{x:0,y:44,width:40,height:0,fill:"#ffb703","clip-path":`url(#${t.id})`},e),I("path",{d:"M8,12 L32,12 C36,16 36,40 32,44 L8,44 C4,40 4,16 8,12 Z",fill:"rgba(255,255,255,0.12)",stroke:se,"stroke-width":2.5},e),I("rect",{x:9,y:5,width:22,height:7,rx:2,fill:"#c98b5a",stroke:se,"stroke-width":2.5},e),I("text",{x:20,y:36,"text-anchor":"middle","font-size":16,fill:se,"font-weight":700},e,"♪"),this.jarEl.appendChild(e)}setString(e){const t=e==null||e<0||e>3?2:e;if(t===this._animal)return;this._animal=t;const s=Za[t];this.bodyC.setAttribute("fill",s.body),this.bellyC.setAttribute("fill",s.belly),this._drawAnimal(s),this.nameEl.textContent=s.short,this.nameEl.style.color=ai[t],st("balloon")||this.balloonShape.setAttribute("fill",yn[t]),this._met??(this._met=new Set),this._met.has(t)||(this._met.add(t),this.say(s.intro,2800))}applyTreasures(){var t,s;const e=st("balloon");this.balloonShape.setAttribute("d",this._balloonPath(e==null?void 0:e.shape)),this.balloonShape.setAttribute("fill",(e==null?void 0:e.color)??yn[this._animal??2]),this._ribbon=((t=st("ribbon"))==null?void 0:t.id)??null,this._drawHat(((s=st("hat"))==null?void 0:s.id)??null)}_drawHat(e){this.hatG.innerHTML="",pi(this.hatG,e)}setJar(e,t=!1){this.jarN.textContent=String(e);const s=e===0?0:((e-1)%50+1)/50;this.jarFill.setAttribute("y",44-s*32),this.jarFill.setAttribute("height",s*32),t&&(this.jarEl.classList.remove("bump"),this.jarEl.offsetWidth,this.jarEl.classList.add("bump"))}setSessionText(e){this.sessionEl.textContent=e}setGrowth(e,t){const s=Math.max(0,Math.min(1,e)),n=.35+s*.65;this.balloonScale.setAttribute("transform",`translate(50 90) scale(${n}) translate(-50 -90)`),this.balloonBox.classList.toggle("good",!!t&&s>0)}frame({freq:e,cents:t,inTune:s,tone:n}){const o=performance.now(),a=e?s?"happy":"curious":"idle";a!==this._mood&&o-this._moodSince>180&&(this._mood=a,this._moodSince=o,this.critterBox.classList.remove("idle","happy","curious"),this.critterBox.classList.add(a)),this._drawRibbon(e,t,s,n)}_drawRibbon(e,t,s,n){const o=this.canvas,a=window.devicePixelRatio||1,r=Math.round(o.clientWidth*a),l=Math.round(o.clientHeight*a);if(!r||!l)return;(o.width!==r||o.height!==l)&&(o.width=r,o.height=l,this._last=null);const c=o.getContext("2d"),d=Math.max(1,Math.round(2*a));c.globalCompositeOperation="copy",c.drawImage(o,-d,0),c.globalCompositeOperation="source-over";const h=r-6*a;if(!e||t==null){this._last=null;return}const u=l/2,p=Math.max(-50,Math.min(50,t));let m=u+p/50*(l/2-8*a);const f=n==null?void 0:n.quality;(f==="scratchy"||f==="airy")&&(m+=(Math.random()-.5)*10*a);const b=(n==null?void 0:n.db)??-30,C=(n==null?void 0:n.steadiness)??.6,x=Math.max(3,Math.min(16,(b+55)*.35))*(.6+.4*C)*a;let k;this._hue=(this._hue+2)%360,this._ribbon==="ribbon-rainbow"?k=`hsl(${this._hue},85%,58%)`:this._ribbon==="ribbon-candy"?k=Math.floor(this._hue/20)%2?"#ff6a8e":"#ffd1dc":this._ribbon==="ribbon-ocean"?k=`hsl(${180+20*Math.sin(this._hue/20)},70%,50%)`:k=s?f==="clean"?"#2ec4b6":"#7bc96f":"#ff8a3d",f==="scratchy"&&(k="#e05a47");const w=this._last??{x:h-d,y:m};c.strokeStyle=k,c.lineWidth=x,c.lineCap="round",c.beginPath(),c.moveTo(w.x-d,w.y),c.lineTo(h,m),c.stroke(),s&&f==="clean"&&Math.random()<.25&&(c.fillStyle="#fff",c.beginPath(),c.arc(h-Math.random()*8*a,m+(Math.random()-.5)*x,1.6*a,0,Math.PI*2),c.fill()),this._last={x:h,y:m}}clearRibbon(){var t;const e=this.canvas;(t=e.getContext("2d"))==null||t.clearRect(0,0,e.width,e.height),this._last=null}noteDone(e,{silent:t=!1}={}){var a,r;let s=0;const n=!t&&this.deps.soundsOn()?this.deps.getSynth():null,o=.06+.12*(((r=(a=this.deps).getVolume)==null?void 0:r.call(a))??.5);return e==="golden"||e==="great"||e==="good"?(this.combo++,this.bestCombo=Math.max(this.bestCombo,this.combo),this._pop(e==="golden"?"Golden!":e==="great"?"Great!":"Good!",e),this._balloon(e==="golden"?"pop":"float"),e!=="good"&&this.say(tr(er[e])),e==="golden"?s=gt(n,[96,100,103,108],{vol:o}):e==="great"&&(s=gt(n,[96,103],{vol:o*.8})),this.combo>=5&&this.combo%5===0&&(setTimeout(()=>this._pop(`${this.combo} in a row!`,"combo"),250),this.say(this.combo>=10?"You’re on fire!":"Wow, a combo!"),s=Math.max(s,gt(n,[96,98,100,103,105,108],{gap:.05,vol:o})),this.comboEl.classList.remove("milestone"),this.comboEl.offsetWidth,this.comboEl.classList.add("milestone"))):(this.combo=0,this._balloon("shrink"),e==="late"&&this.say("Almost!")),this.comboN.textContent=String(this.combo),this.comboEl.classList.toggle("hidden",this.combo<2),s}resetRun(){this.combo=0,this.bestCombo=0,this.comboEl.classList.add("hidden"),this.setGrowth(0,!1),this.clearRibbon(),this.bubble.classList.add("hidden")}say(e,t=1400){this.bubble.textContent=e,this.bubble.classList.remove("hidden","show"),this.bubble.offsetWidth,this.bubble.classList.add("show"),clearTimeout(this._sayT),this._sayT=setTimeout(()=>this.bubble.classList.add("hidden"),t)}_pop(e,t){const s=re("div",`fx-pop ${t}`,e);this.popLayer.appendChild(s),setTimeout(()=>s.remove(),1300)}_balloon(e){const t=this.balloonBox;t.classList.remove("pop","float","shrink"),t.offsetWidth,t.classList.add(e),clearTimeout(this._balT),this._balT=setTimeout(()=>{t.classList.remove(e),this.setGrowth(0,!1)},650)}}function ui(i){return i==="heart"?"M50,90 C20,68 10,48 18,32 C26,16 44,18 50,32 C56,18 74,16 82,32 C90,48 80,68 50,90 Z":i==="star"?"M50,8 L61,36 L91,37 L67,56 L76,86 L50,69 L24,86 L33,56 L9,37 L39,36 Z":"M50,90 C22,88 14,60 16,46 C18,22 34,10 50,10 C66,10 82,22 84,46 C86,60 78,88 50,90 Z"}function pi(i,e){const t={stroke:se,"stroke-width":2.5,"stroke-linejoin":"round"};if(e==="hat-party")I("path",{d:"M38,32 L50,4 L62,32 Z",fill:"#7b5cff",...t},i),I("path",{d:"M42,24 L58,24 M45,16 L55,16",stroke:"#ffc23d","stroke-width":3},i),I("circle",{cx:50,cy:4,r:4,fill:"#ff6a8e",...t},i);else if(e==="hat-bow")I("path",{d:"M50,28 L34,18 L34,38 Z M50,28 L66,18 L66,38 Z",fill:"#ff6a8e",...t},i),I("circle",{cx:50,cy:28,r:5,fill:"#ff4d6d",...t},i);else if(e==="hat-flower"){for(let s=0;s<5;s++){const n=s/5*Math.PI*2;I("circle",{cx:68+Math.cos(n)*7,cy:28+Math.sin(n)*7,r:6,fill:"#fff",...t},i)}I("circle",{cx:68,cy:28,r:5,fill:"#ffc23d",...t},i)}else e==="hat-crown"?(I("path",{d:"M32,32 L30,12 L41,22 L50,8 L59,22 L70,12 L68,32 Z",fill:"#ffc23d",...t},i),I("circle",{cx:50,cy:24,r:3,fill:"#ff6a8e"},i)):e==="hat-wizard"&&(I("path",{d:"M30,32 L70,32 L56,26 L48,0 L42,26 Z",fill:"#3d348b",...t},i),I("path",{d:"M48,16 l2,-4 l2,4 l-4,-2 h4 z",fill:"#ffc23d"},i))}function nr(i,e){const t=parseInt(i.slice(1),16),s=r=>Math.max(0,Math.min(255,Math.round(r+r*e))),n=s(t>>16&255),o=s(t>>8&255),a=s(t&255);return`#${(n<<16|o<<8|a).toString(16).padStart(6,"0")}`}const ir="http://www.w3.org/2000/svg",_e="#2B2140";function Y(i,e={},t=null,s=null){const n=document.createElementNS(ir,i);for(const[o,a]of Object.entries(e))n.setAttribute(o,a);return s!=null&&(n.textContent=s),t&&t.appendChild(n),n}function O(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const vn={none:["#e2dace","#cfc6b8"],bronze:["#e09a5c","#b8692f"],silver:["#e6ebf2","#a9b3c2"],gold:["#ffd85a","#e0a400"],diamond:["#b9f2ff","#5cc8f0"]};function _s(i,e=22){const[t,s]=vn[i]??vn.none,n=Y("svg",{viewBox:"0 0 40 40",width:e,height:e,class:`gem gem-${i}`,role:"img","aria-label":ft[i]});return i==="none"?(Y("path",{d:"M10,8 L30,8 L37,17 L20,36 L3,17 Z",fill:"none",stroke:s,"stroke-width":2.5,"stroke-dasharray":"3 3","stroke-linejoin":"round"},n),n):(Y("path",{d:"M10,8 L30,8 L37,17 L20,36 L3,17 Z",fill:s,stroke:_e,"stroke-width":2.5,"stroke-linejoin":"round"},n),Y("path",{d:"M10,8 L30,8 L37,17 L3,17 Z",fill:t},n),Y("path",{d:"M13,17 L20,36 L27,17 Z",fill:t,opacity:.6},n),Y("path",{d:"M10,8 L30,8 L37,17 L20,36 L3,17 Z M3,17 L37,17 M13,17 L17,8 M27,17 L23,8 M13,17 L20,36 L27,17",fill:"none",stroke:_e,"stroke-width":1.6,"stroke-linejoin":"round"},n),i==="diamond"&&Y("path",{d:"M34,2 l1.5,4 l4,1.5 l-4,1.5 l-1.5,4 l-1.5,-4 l-4,-1.5 l4,-1.5 Z",fill:"#fff",stroke:_e,"stroke-width":1},n),n)}function xs(i,e=56){const t=Y("svg",{viewBox:"0 0 100 100",width:e,height:e,class:"tr-icon"});if(!i)return Y("circle",{cx:50,cy:50,r:34,fill:"#e2dace",stroke:"#c8bfb0","stroke-width":3,"stroke-dasharray":"6 5"},t),Y("text",{x:50,y:62,"text-anchor":"middle","font-size":34,"font-weight":700,fill:"#a99f90"},t,"?"),t;if(i.kind==="balloon"){const s=Y("g",{transform:"translate(10 0) scale(0.8)"},t);Y("path",{d:ui(i.shape),fill:i.color,stroke:_e,"stroke-width":3.5,"stroke-linejoin":"round"},s),Y("path",{d:"M50,92 Q46,104 52,112 Q56,120 50,124",fill:"none",stroke:_e,"stroke-width":2},s)}else if(i.kind==="ribbon"){const s={"ribbon-rainbow":["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93"],"ribbon-candy":["#ff6a8e","#ffd1dc","#ff6a8e","#ffd1dc","#ff6a8e"],"ribbon-ocean":["#1982c4","#2ec4b6","#5cc8f0","#2ec4b6","#1982c4"]}[i.id],n=`rg${Math.random().toString(36).slice(2,7)}`,o=Y("linearGradient",{id:n},Y("defs",{},t));s.forEach((a,r)=>Y("stop",{offset:`${r/(s.length-1)*100}%`,"stop-color":a},o)),Y("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:_e,"stroke-width":18,"stroke-linecap":"round"},t),Y("path",{d:"M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40",fill:"none",stroke:`url(#${n})`,"stroke-width":12,"stroke-linecap":"round"},t)}else{const s=Y("g",{transform:"translate(0 22)"},t);pi(s,i.id)}return t}function ks(i){try{const e=window.speechSynthesis;if(!e)return!1;e.cancel();const t=new SpeechSynthesisUtterance(i.replace(/⊓/g,"down-bow sign").replace(/♯/g,"sharp").replace(/♭/g,"flat"));return t.rate=.92,t.pitch=1.1,e.speak(t),!0}catch{return!1}}const mi=()=>typeof window<"u"&&"speechSynthesis"in window;function or(i){const e=i.slice();for(let t=e.length-1;t>0;t--){const s=Math.floor(Math.random()*(t+1));[e[t],e[s]]=[e[s],e[t]]}return e}function fi(i,{isNew:e=!1}={}){const t=Fs[i.cat],s=O("div",`mc-card${e?" new":""}`);s.style.setProperty("--mc",t.color);const n=O("div","mc-band");if(n.append(O("span",null,t.name),O("span","mc-num",`#${it.indexOf(i)+1}`)),s.append(n,O("div","mc-title",i.title),O("p","mc-text",i.text)),mi()){const o=O("button","ls-btn mc-read","🔊 Read to me");o.addEventListener("click",()=>ks(`${i.title}. ${i.text}`)),s.appendChild(o)}return s}function ar(i){const e=O("div","tr-overlay"),t=O("div","tr-box mc-box");t.appendChild(fi(i));const s=O("button","ls-btn primary","Close");s.addEventListener("click",()=>{var o;(o=window.speechSynthesis)==null||o.cancel(),e.remove()});const n=O("div","tr-btns");n.appendChild(s),t.appendChild(n),e.appendChild(t),e.addEventListener("click",o=>{o.target===e&&s.click()}),document.body.appendChild(e)}function rr(i){return new Promise(e=>{const t=O("div","tr-overlay"),s=O("div","tr-box");t.appendChild(s),document.body.appendChild(t);const n=()=>{var h;(h=window.speechSynthesis)==null||h.cancel(),t.remove(),e()},o=Ua(),a=Pa(o);s.append(O("div","tr-title",i.title),O("div","tr-sub","Answer the treasure riddle to open the chest!"));const r=O("div","tr-riddle"),l=O("div","tr-q",o.q);if(r.appendChild(l),mi()){const h=O("button","tr-say","🔊");h.title="Read it to me",h.addEventListener("click",()=>ks(`${o.q} ${o.options.join("? ")}?`)),r.appendChild(h)}const c=O("div","tr-opts");for(const h of or(o.options)){const u=O("button","tr-opt",h);u.addEventListener("click",()=>{const p=h===a;Ja(o.id,p);for(const f of c.children)f.disabled=!0,f.textContent===a&&f.classList.add("right");p||u.classList.add("tried");const m=O("div",`tr-fb ${p?"right":""}`,p?"Yes! ✨ +3 golden notes for remembering!":`Good try! The answer is: ${a}.`);r.appendChild(m),p&&gt(i.synth,[96,100,103],{vol:.12}),ks(p?"Yes! Well remembered!":`Good try! The answer is ${a}.`),setTimeout(()=>d(),p?1100:2200)}),c.appendChild(u)}r.appendChild(c),s.appendChild(r);function d(){s.innerHTML="",s.append(O("div","tr-title",i.title),O("div","tr-sub","Tap the chest to open it!"));const h=O("button","tr-chest");h.setAttribute("aria-label","Open the treasure chest");const u=Y("svg",{viewBox:"0 0 120 100"});Y("circle",{cx:60,cy:50,r:46,class:"tr-glow"},u).setAttribute("fill","#ffe58a"),Y("rect",{x:18,y:46,width:84,height:44,rx:6,fill:"#c98b5a",stroke:_e,"stroke-width":3.5},u),Y("rect",{x:18,y:60,width:84,height:8,fill:"#ffc23d",stroke:_e,"stroke-width":2.5},u);const m=Y("g",{class:"tr-lid"},u);Y("path",{d:"M18,48 L18,34 C18,18 102,18 102,34 L102,48 Z",fill:"#d99a68",stroke:_e,"stroke-width":3.5,"stroke-linejoin":"round"},m),Y("rect",{x:54,y:40,width:12,height:14,rx:2,fill:"#ffc23d",stroke:_e,"stroke-width":2.5},u),h.appendChild(u),s.appendChild(h);const f=O("div","tr-reveal hidden");s.appendChild(f);const b=O("div","tr-btns");s.appendChild(b);let C=!1;h.addEventListener("click",()=>{if(C)return;C=!0,h.classList.add("open"),gt(i.synth,[84,88,91,96,100,103],{gap:.06,vol:.12});const x=qa(i.golden??0),k=Va();setTimeout(()=>{var B;f.classList.remove("hidden"),h.classList.add("small");const w=O("div","tr-reveal-row");if(x.item){const y=x.item,E=O("div","tr-got");E.append(xs(y,72),O("div","tr-name",y.name),O("div","tr-kind",y.rare?"✨ Rare treasure!":`A new ${y.kind}!`)),w.appendChild(E)}else{const y=O("div","tr-got");y.append(O("div","tr-name",`+${x.bonus} golden notes!`),O("div","tr-kind","You have every treasure!")),w.appendChild(y)}if(f.appendChild(w),k&&f.append(O("div","tr-kind","📖 And a new Music Card!"),fi(k,{isNew:!0})),x.item&&((B=st(x.item.kind))==null?void 0:B.id)!==x.item.id){const y=O("button","ls-btn primary",`Use the ${x.item.kind}!`);y.addEventListener("click",()=>{var E;di(x.item.id),(E=i.onEquip)==null||E.call(i),n()}),b.appendChild(y)}const g=O("button","ls-btn","Yay!");g.addEventListener("click",()=>{var y;(y=i.onEquip)==null||y.call(i),n()}),b.appendChild(g)},550)})}})}function lr(i,e){var u;const t=O("section","tr-shelf"),s=O("div","tr-shelf-head"),n=O("div","tr-shelf-jar");n.append(O("span","tr-shelf-jar-n",String(pt())),O("span",null,"golden notes in the jar"));const o=O("div","tr-shelf-gems");for(const p of["diamond","gold","silver","bronze"]){const m=O("span","tr-shelf-gem");m.append(_s(p,26),O("b",null,String(i[p]||0))),m.title=ft[p],o.appendChild(m)}s.append(O("div","ls-eyebrow","My treasures"),n,o),t.appendChild(s);const a=O("div","tr-grid"),r=Qa();for(const p of r){const m=((u=st(p.kind))==null?void 0:u.id)===p.id,f=O("button",`tr-item${m?" on":""}`);f.title=m?`${p.name} (tap to take off)`:`${p.name} (tap to use)`,f.append(xs(p,48),O("span",null,p.name)),f.addEventListener("click",()=>{di(p.id),e==null||e()}),a.appendChild(f)}const l=yt.length-r.length;for(let p=0;p<Math.min(l,4);p++){const m=O("div","tr-item locked");m.append(xs(null,48),O("span",null,"???")),a.appendChild(m)}t.appendChild(a);const c=hi(),d=O("div","tr-album-head");d.append(O("div","ls-eyebrow",`Music Cards · ${c.length} of ${it.length}`)),t.appendChild(d);const h=O("div","mc-album");for(const p of it){const m=c.includes(p),f=O(m?"button":"div",`mc-mini${m?"":" locked"}`);m?(f.style.setProperty("--mc",Fs[p.cat].color),f.append(O("span","mc-mini-cat",Fs[p.cat].name),O("span","mc-mini-t",p.title)),f.addEventListener("click",()=>ar(p))):f.append(O("span","mc-mini-t","?")),h.appendChild(f)}return t.appendChild(h),t.appendChild(O("p","tr-hint",r.length?"Tap a treasure to use it, or a card to read it again. Win chests by finishing a lesson, today’s practice, or filling your Golden Note jar. Every chest has a riddle and a new Music Card!":"Win a treasure chest by finishing a lesson, today’s practice, or filling your Golden Note jar. Every chest has a riddle and a new Music Card to collect!")),t}const cr="vaw-recordings",Ss="takes";let et=null;function dr(){return et||(et=new Promise((i,e)=>{if(typeof indexedDB>"u"){e(new Error("no indexedDB"));return}const t=indexedDB.open(cr,1);t.onupgradeneeded=()=>t.result.createObjectStore(Ss),t.onsuccess=()=>i(t.result),t.onerror=()=>e(t.error)}),et.catch(()=>{et=null}),et)}function gi(i,e){return dr().then(t=>new Promise((s,n)=>{const o=t.transaction(Ss,i),a=e(o.objectStore(Ss));o.oncomplete=()=>s(a instanceof IDBRequest?a.result:a),o.onerror=()=>n(o.error)}))}const Ms=(i,e,t)=>`${i}#${e}#${t}`;async function hr(i,e,t,s={}){if(!t||!t.size)return;const n={blob:t,type:t.type,at:Date.now(),...s};try{const o=await Ai(i,e,"then");await gi("readwrite",a=>{o||a.put(n,Ms(i,e,"then")),a.put(n,Ms(i,e,"now"))})}catch{}}async function Ai(i,e,t){try{return await gi("readonly",s=>s.get(Ms(i,e,t)))||null}catch{return null}}class Xs{constructor(){this.rec=null}static supported(){return typeof MediaRecorder<"u"}start(e){if(this.cancel(),!e||!Xs.supported()||!e.active)return!1;try{const s=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(o=>{var a;return(a=MediaRecorder.isTypeSupported)==null?void 0:a.call(MediaRecorder,o)});this.rec=new MediaRecorder(e,s?{mimeType:s,audioBitsPerSecond:48e3}:void 0);const n=[];return this.rec._chunks=n,this.rec.ondataavailable=o=>{var a;(a=o.data)!=null&&a.size&&n.push(o.data)},this.rec.start(1e3),!0}catch{return this.rec=null,!1}}stop(){const e=this.rec;return this.rec=null,!e||e.state==="inactive"?Promise.resolve(null):new Promise(t=>{const s=e._chunks;e.onstop=()=>t(s.length?new Blob(s,{type:e.mimeType||"audio/webm"}):null);try{e.stop()}catch{t(null)}})}cancel(){if(this.rec&&this.rec.state!=="inactive"){this.rec.onstop=null;try{this.rec.stop()}catch{}}this.rec=null}}function D(i,e,t){const s=document.createElement(i);return e&&(s.className=e),t!=null&&(s.textContent=t),s}const as={golden:"Golden note! In tune, clean and even.",great:"Great! Nice and in tune.",good:"Good! Now make it shine: centre the pitch, smooth bow.",late:"Almost: hold it in tune for longer.",miss:"Missed. Keep going!"},Cn={none:0,bronze:1,silver:2,gold:3,diamond:4},rs=i=>i.length?i.reduce((e,t)=>e+t,0)/i.length:0,ur=["open","1st","2nd","3rd","4th"],pr=i=>`${i}${i===1?"st":i===2?"nd":i===3?"rd":"th"} position`,mr=[.6,.8,.95];function fr(i){return mr.filter(e=>i>=e-1e-9).length}function ls(i,e=3){return"★".repeat(i)+"☆".repeat(Math.max(0,e-i))}function cs(i){return i.rest?"Rest":i.midis.map(e=>ia(e,i.flat)).join(" + ")}function Fn(i,e){if(i.rest)return"Rest";const t=qe[i.string].name;return e==="harmonic"&&i.offset===12?`Harmonic on the ${t} string: touch lightly at the midpoint`:i.finger===0?`Open ${t} string`:`${t} string · ${ur[i.finger]} finger · ${pr(i.position)}`}const gr=150,Te=36,bi=330,kt=300,tt=i=>30+i*30,St=i=>Te+bi*(1-Math.pow(2,-i/12));class Ar{constructor(e){const t="http://www.w3.org/2000/svg";this.ns=t,this.svg=document.createElementNS(t,"svg"),this.svg.setAttribute("viewBox",`0 0 ${gr} ${kt+4}`),this.svg.classList.add("ls-fb"),this._add("path",{d:`M18 ${Te} L132 ${Te} L138 ${kt} L12 ${kt} Z`,class:"ls-fb-board"});for(const[s,n]of[[2,"I"],[5,"III"],[8,"V"],[12,"VII"]]){const o=St(s);this._add("line",{x1:16,x2:134,y1:o,y2:o,class:"ls-fb-pos"});const a=this._add("text",{x:4,y:o+3,class:"ls-fb-posname"});a.textContent=n}this._add("line",{x1:16,x2:134,y1:Te,y2:Te,class:"ls-fb-nut"}),qe.forEach((s,n)=>{this._add("line",{x1:tt(n),x2:tt(n),y1:Te,y2:kt,class:"ls-fb-string","stroke-width":2.4-n*.45});const o=this._add("text",{x:tt(n),y:12,class:"ls-fb-strname"});o.textContent=s.name}),this.targetG=this._add("g",{}),this.ghost=this._add("circle",{r:7,class:"ls-fb-ghost",cx:-50,cy:-50}),e.appendChild(this.svg)}_add(e,t){const s=document.createElementNS(this.ns,e);for(const[n,o]of Object.entries(t))s.setAttribute(n,o);return this.svg.appendChild(s),s}_dotY(e){return e===0?Te-11:(St(e-1)+St(e))/2}setTarget(e,t){if(this.targetG.innerHTML="",this._target=e&&!e.rest?e:null,!this._target)return;const s=tt(e.string),n=t==="harmonic"&&e.offset===12,o=n?St(12):this._dotY(e.offset),a=document.createElementNS(this.ns,"circle");a.setAttribute("cx",s),a.setAttribute("cy",o),a.setAttribute("r",10),a.setAttribute("class",e.finger===0?"ls-fb-target open":n?"ls-fb-target harmonic":"ls-fb-target");const r=document.createElementNS(this.ns,"text");if(r.setAttribute("x",s),r.setAttribute("y",o+4),r.setAttribute("class","ls-fb-finger"),r.textContent=n?"◦":String(e.finger),this.targetG.append(a,r),e.midis.length>1){const l=Math.max(...e.midis);for(let c=e.string+1;c<4;c++){const d=l-qe[c].midi;if(d>=0&&d<=24){const h=a.cloneNode();h.setAttribute("cx",tt(c)),h.setAttribute("cy",this._dotY(d)),h.setAttribute("class",d===0?"ls-fb-target open":"ls-fb-target"),this.targetG.appendChild(h);break}}}}setDetected(e,t){const s=this._target;if(!s||!e){this.ghost.setAttribute("cx",-50);return}const n=12*Math.log2(e/we(qe[s.string].midi));if(n<-.6||n>25){this.ghost.setAttribute("cx",-50);return}const o=n<=.5?Te-11:Te+bi*(1-Math.pow(2,-(n-.5)/12));this.ghost.setAttribute("cx",tt(s.string)),this.ghost.setAttribute("cy",o),this.ghost.setAttribute("class",t?"ls-fb-ghost good":"ls-fb-ghost")}}class br{constructor(e,t){this.container=e,this.deps=t,this.settings=Hs(),this.onPlayingChange=null,this.root=D("div","ls-root"),this.browserEl=D("div","ls-browser"),this.playerEl=D("div","ls-player hidden"),this.coachEl=D("div","ls-coachview hidden"),this.root.append(this.browserEl,this.playerEl,this.coachEl),this.tone=new Ma,this._practiceMs=0,this._lastFrame=performance.now(),e.appendChild(this.root),this._run=null,this._synth=null,this._drone=null,this._demoUntil=0,this._assist={},this._sessionGolden=0,this.recorder=new Xs,this._renderBrowser()}get active(){return!!this._run&&this._run.state!=="done"}get coaching(){return!this.coachEl.classList.contains("hidden")}get listening(){return!this.playerEl.classList.contains("hidden")||!this.coachEl.classList.contains("hidden")}_renderBrowser(){const e=this.browserEl;e.innerHTML="";const t=D("div","ls-top"),s=D("div","ls-top-title");s.append(D("div","ls-eyebrow","Violin Lessons"),D("h2","ls-h2","From open strings to mastery"));const n=ga(),o=D("div","ls-stats");o.append(this._stat(`${n.done}/${n.total}`,"lessons"),this._stat(`${n.stars}/${n.maxStars}`,"stars"));const a=D("div","ls-top-actions"),r=oi(),l=D("button","ls-btn primary",n.done===0?"Start first lesson":"Continue");l.disabled=!r,l.addEventListener("click",()=>r&&this.openLesson(r.lesson.id));const c=D("label","ls-check"),d=D("input");d.type="checkbox",d.checked=this.settings.unlockAll,d.addEventListener("change",()=>{this.settings.unlockAll=d.checked,bn(this.settings),this._renderBrowser()}),c.append(d,document.createTextNode(" Unlock all lessons")),a.append(l,c),t.append(s,o,a),e.appendChild(t),e.appendChild(this._renderToday()),e.appendChild(lr(this._gemCounts(),()=>this._renderBrowser())),Pt.forEach((p,m)=>{const f=D("section","ls-level"),b=D("div","ls-level-head"),C=fa(p),x=D("div","ls-level-title");x.append(D("span","ls-level-num",`Level ${m+1}`),D("span","ls-level-name",p.title));const k=D("div","ls-level-sub",`${p.subtitle} · intonation target ±${p.tolerance}¢`),w=D("div","ls-bar"),g=D("div","ls-bar-fill");g.style.width=`${C.done/C.total*100}%`,w.appendChild(g);const B=D("div","ls-level-count",`${C.done}/${C.total}`);b.append(x,k,w,B),f.appendChild(b);const y=D("div","ls-grid");p.lessons.forEach(E=>{const S=ue.findIndex($=>$.lesson.id===E.id),_=Rt(E.id),F=Re(E),T=D("button",`ls-card${F?" done":""}${_?"":" locked"}${(r==null?void 0:r.lesson.id)===E.id?" current":""}`);T.disabled=!_;const M=ii(E),G=D("div","ls-card-top");G.append(D("span","ls-card-num",String(S+1)),D("span","ls-card-stars",_?ls(Math.round(M.got/M.max*3)):"🔒")),T.append(G,D("div","ls-card-title",E.title),D("div","ls-card-sum",E.summary),D("div","ls-card-meta",`${E.exercises.length} exercises · ${M.got}/${M.max} ★`)),T.addEventListener("click",()=>this.openLesson(E.id)),y.appendChild(T)}),f.appendChild(y),e.appendChild(f)});const h=D("div","ls-foot"),u=D("button","ls-btn ghost","Reset lesson progress");u.addEventListener("click",()=>{confirm("Erase all lesson stars, gems, treasures and progress?")&&(Aa(),Wa(),this._renderBrowser())}),h.append(D("p","ls-foot-text","Tip: tune your violin in the Workstation tab before each session. Pitch detection works best in a quiet room with the microphone close to the violin."),u),e.appendChild(h)}_gemCounts(){const e={};for(const{lesson:t}of ue)t.exercises.forEach((s,n)=>{const o=ht(Be(t.id,n).stars,xt(t.id,n));e[o]=(e[o]||0)+1});return e}_stat(e,t){const s=D("div","ls-stat");return s.append(D("div","ls-stat-v",e),D("div","ls-stat-n",t)),s}_renderToday(){const e=D("section","ls-today"),t=Dn(),s=D("div","ls-today-left");s.append(D("div","ls-eyebrow","Today’s practice"));const n=D("div","ls-goal"),o=Math.min(1,t.todayMin/t.goalMin);n.style.setProperty("--pct",`${o*360}deg`),n.append(D("span","ls-goal-v",`${Math.floor(t.todayMin)}`),D("span","ls-goal-n",`of ${t.goalMin} min`));const a=D("div","ls-streak",t.streak>0?`🔥 ${t.streak}-day streak`:"Start a streak today!"),r=D("button","ls-btn","🎻 Bow Coach");r.addEventListener("click",()=>this.openCoach()),s.append(n,a,r);const l=D("ol","ls-plan"),c={warmup:"Warm-up · bow",review:"Review",new:"New"};for(const h of En()){const u=ue.find(b=>b.lesson.id===h.lessonId);if(!u)continue;const p=u.lesson.exercises[h.ex],m=D("li",`ls-plan-item${h.done?" done":""}`),f=D("button","ls-plan-btn");f.append(D("span","ls-plan-check",h.done?"✓":""),D("span","ls-plan-kind",c[h.kind]),D("span","ls-plan-title",`${u.lesson.title}: ${(p==null?void 0:p.title)??""}`)),f.addEventListener("click",()=>this.openLesson(h.lessonId,h.ex)),m.appendChild(f),l.appendChild(m)}const d=D("div","ls-today-right");return d.append(D("div","ls-today-hint","A good session: warm up your bow, review something you know, then learn something new."),l),e.append(s,d),e}openCoach(){var r;this.browserEl.classList.add("hidden"),this.playerEl.classList.add("hidden"),this.coachEl.classList.remove("hidden"),this.coachEl.innerHTML="";const e=D("div","ls-phead"),t=D("button","ls-btn ghost","‹ Back");t.addEventListener("click",()=>this.closeCoach());const s=D("div","ls-ptitles");s.append(D("div","ls-eyebrow","Free practice"),D("h2","ls-h2","Bow Coach"),D("p","ls-psum","Play long notes on any string. The coach listens to your tone and shows which lane of the bow highway your sound comes from: bridge, sweet spot or fingerboard. It also checks for scratchy or airy sounds and an even bow.")),e.append(t,s);const n=D("details","ls-tips");n.open=!0,n.appendChild(D("summary",null,"How to get a beautiful tone"));const o=D("ul");for(const l of["Contact point: keep the bow in the middle lane, halfway between bridge and fingerboard.","Weight: let your arm’s weight sink into the string through the index finger. Don’t squeeze.","Speed: the more bow speed, the further from the bridge; the more weight, the closer to it.","Straight bow: the bow should stay parallel to the bridge. Watch it in a mirror!","Calibrate first: play your best sound, then near the fingerboard, then near the bridge."])o.appendChild(D("li",null,l));n.appendChild(o);const a=D("div","ls-coach-stage");this.bigCoach=new Gn(a,this.tone),this.coachEl.append(e,n,a),this.tone.reset(),(r=this.onPlayingChange)==null||r.call(this,!0),window.scrollTo({top:0})}closeCoach(){var e;this._flushPractice(),this.coachEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),(e=this.onPlayingChange)==null||e.call(this,!1),this._renderBrowser()}_flushPractice(){this._practiceMs>0&&ba(this._practiceMs),this._practiceMs=0}_confetti(){const e=D("div","ls-confetti"),t=["#c46a2a","#3f7cc4","#b08a1e","#c24848","#228b22","#9b7fcf"];for(let s=0;s<80;s++){const n=D("i");n.style.left=`${Math.random()*100}%`,n.style.background=t[s%t.length],n.style.animationDelay=`${Math.random()*.6}s`,n.style.animationDuration=`${1.6+Math.random()*1.4}s`,n.style.setProperty("--drift",`${(Math.random()-.5)*200}px`),e.appendChild(n)}document.body.appendChild(e),setTimeout(()=>e.remove(),3600)}openLesson(e,t=null){const s=ue.find(n=>n.lesson.id===e);s&&(this._stopRun(),this.level=s.level,this.lesson=s.lesson,this.lessonIndex=ue.indexOf(s),t==null&&(t=s.lesson.exercises.findIndex((n,o)=>Be(e,o).stars<1),t<0&&(t=0)),this.browserEl.classList.add("hidden"),this.coachEl.classList.add("hidden"),this.playerEl.classList.remove("hidden"),this._buildPlayer(),this.selectExercise(t),window.scrollTo({top:0}))}closeLesson(){var e;this._stopAudio(),this._flushPractice(),this._stopRun(),this._stopDrone(),(e=this._synth)==null||e.stopAll(),this.playerEl.classList.add("hidden"),this.browserEl.classList.remove("hidden"),this._renderBrowser()}_buildPlayer(){var B;const e=this.playerEl;e.innerHTML="";const t=this.lesson,s=D("div","ls-phead"),n=D("button","ls-btn ghost","‹ All lessons");n.addEventListener("click",()=>this.closeLesson());const o=D("div","ls-ptitles");if(o.append(D("div","ls-eyebrow",`Level ${Pt.indexOf(this.level)+1} · ${this.level.title} · Lesson ${this.lessonIndex+1}`),D("h2","ls-h2",t.title),D("p","ls-psum",t.summary)),s.append(n,o),e.appendChild(s),(B=t.tips)!=null&&B.length){const y=D("details","ls-tips");y.open=!0,y.appendChild(D("summary",null,"Teacher’s tips"));const E=D("ul");for(const S of t.tips)E.appendChild(D("li",null,S));y.appendChild(E),e.appendChild(y)}this.exTabs=D("div","ls-extabs"),e.appendChild(this.exTabs);const a=D("div","ls-staff-box"),r=D("div","ls-staff-head");r.append(D("span","ls-eyebrow","Music")),this.namesCb=this._checkbox(r,"Letter names",this.settings.showNames,y=>{var E;this.settings.showNames=y,this._persist(),this.staff.setShowNames(y&&!((E=this.exercise)!=null&&E.reading))}),a.appendChild(r),this.staff=new _a(a),e.appendChild(a);const l=D("div","ls-main"),c=D("div","ls-stage");this.exTitle=D("div","ls-extitle"),this.exInfo=D("div","ls-exinfo");const d=D("div","ls-target");this.repEl=D("div","ls-rep"),this.noteEl=D("div","ls-note","–"),this.descEl=D("div","ls-desc",""),this.msgEl=D("div","ls-msg","Press Start, then play the note shown."),this.holdBar=D("div","ls-hold"),this.holdFill=D("div","ls-hold-fill"),this.holdBar.appendChild(this.holdFill),d.append(this.repEl,this.noteEl,this.descEl,this.holdBar,this.msgEl);const h=D("div","ls-meter");this.meterZone=D("div","ls-meter-zone"),this.meterNeedle=D("div","ls-meter-needle");const u=D("div","ls-meter-ticks");u.append(D("span",null,"♭ flat"),D("span",null,"in tune"),D("span",null,"sharp ♯")),h.append(this.meterZone,D("div","ls-meter-center"),this.meterNeedle),this.detEl=D("div","ls-detected","Listening…"),c.append(this.exTitle,this.exInfo,d),this.fx=new sr(c,{getSynth:()=>this._getSynth(),getVolume:()=>this.settings.volume,soundsOn:()=>this.settings.rewardSounds!==!1}),this.fx.setJar(pt()),this.zones=new za(c),c.append(h,u,this.detEl),this.coach=new Gn(c,this.tone,{compact:!0});const p=D("div","ls-side"),m=D("div","ls-fb-box");this.fb=new Ar(m),p.appendChild(m);const f=D("div","ls-controls");this.btnStart=D("button","ls-btn primary big","Start"),this.btnStart.addEventListener("click",()=>this._toggleRun()),this.btnListen=D("button","ls-btn","▶ Listen"),this.btnListen.addEventListener("click",()=>this._listen()),this.btnTone=D("button","ls-btn","♪ Play note"),this.btnTone.addEventListener("click",()=>this._playCurrentNote()),this.btnSkip=D("button","ls-btn","Skip note"),this.btnSkip.addEventListener("click",()=>this._skipNote());const b=D("div","ls-ctl-row");b.append(this.btnListen,this.btnTone,this.btnSkip);const C=D("div","ls-opts");this.waitCb=this._checkbox(C,"Wait for me (no tempo)",this.settings.waitMode,y=>{this.settings.waitMode=y,this._persist(),this._prepareExercise()}),this._checkbox(C,"Drone on the key note",this.settings.drone,y=>{this.settings.drone=y,this._persist(),y?this._startDrone():this._stopDrone()}),this._checkbox(C,"Metronome click",this.settings.click,y=>{this.settings.click=y,this._persist()}),this._checkbox(C,"Reward sounds",this.settings.rewardSounds!==!1,y=>{this.settings.rewardSounds=y,this._persist()});const x=D("label","ls-range");this.tempoVal=D("span","ls-range-v");const k=D("input");k.type="range",k.min=50,k.max=150,k.step=5,k.value=this.settings.tempoPct,k.addEventListener("input",()=>{this.settings.tempoPct=Number(k.value),this._persist(),this._updateTempoLabel()}),x.append(D("span",null,"Tempo"),k,this.tempoVal),C.appendChild(x);const w=D("label","ls-range"),g=D("input");g.type="range",g.min=0,g.max=1,g.step=.05,g.value=this.settings.volume,g.addEventListener("input",()=>{this.settings.volume=Number(g.value),this._persist(),this._applyVolume()}),w.append(D("span",null,"Volume"),g,D("span","ls-range-v","")),C.appendChild(w),f.append(this.btnStart,b,C),p.appendChild(f),l.append(c,p),e.appendChild(l),this.resultEl=D("div","ls-result hidden"),e.appendChild(this.resultEl)}_checkbox(e,t,s,n){const o=D("label","ls-check"),a=D("input");return a.type="checkbox",a.checked=s,a.addEventListener("change",()=>n(a.checked)),o.append(a,document.createTextNode(` ${t}`)),e.appendChild(o),a}_persist(){bn(this.settings)}_renderExTabs(){this.exTabs.innerHTML="",this.lesson.exercises.forEach((e,t)=>{const s=Be(this.lesson.id,t),n=D("button",`ls-extab${t===this.exIndex?" active":""}${s.stars?" done":""}`),o=ht(s.stars,xt(this.lesson.id,t)),a=D("span","ls-extab-s");a.append(_s(o,18),document.createTextNode(` ${ls(s.stars)}`)),a.title=ft[o],n.append(D("span","ls-extab-n",`${t+1}. ${e.title}`),a),n.addEventListener("click",()=>this.selectExercise(t)),this.exTabs.appendChild(n)})}selectExercise(e){this._stopAudio(),this._stopRun(),this.exIndex=e,this.exercise=this.lesson.exercises[e],this._renderExTabs(),this._prepareExercise()}_assistFor(){const e=`${this.lesson.id}#${this.exIndex}`;return this._assist[e]||(this._assist[e]={tempo:1,tolAdd:0,fails:0}),this._assist[e]}_tolerance(){return(this.exercise.tol??this.level.tolerance)+this._assistFor().tolAdd}_mode(){return this.exercise.check==="bowzones"||this.exercise.mode==="tempo"&&!this.settings.waitMode?"tempo":"hold"}_bpm(){return(this.exercise.bpm||60)*this.settings.tempoPct/100*this._assistFor().tempo}_updateTempoLabel(){if(!this.tempoVal)return;const e=Math.round(this._bpm());this.tempoVal.textContent=`${this.settings.tempoPct}% · ♩=${e}`}_prepareExercise(){this._stopRun();const e=this.exercise;this.notes=ra(oa(e.notes,e.beats??1),e),this.exTitle.textContent=e.title;const t=this._mode();this._renderExInfo(),this._updateTempoLabel(),this.btnSkip.classList.toggle("hidden",t==="tempo"),this._prepareRest(e,t)}_renderExInfo(){const e=this.exercise,t=this._mode(),s=Be(this.lesson.id,this.exIndex),n=[t==="tempo"?`In tempo · ♩=${e.bpm}`:"Wait mode: hold each note in tune",`${e.reps} × through`,`±${this._tolerance()}¢`];e.check==="vibrato"&&n.push("vibrato required"),e.check==="double"&&n.push("double stops"),e.check==="bowzones"&&n.push("4 counts down-bow, 4 counts up-bow"),s.plays&&n.push(`best ${Math.round(s.best*100)}%`);const o=this._assistFor();o.tempo<1&&n.push(`helper: ${Math.round(o.tempo*100)}% speed`),o.tempo>1&&n.push(`challenge: ${Math.round(o.tempo*100)}% speed`),o.tolAdd>0&&n.push("helper: a little more room for tuning"),this.exInfo.textContent=n.join(" · ")}_prepareRest(e,t){var o;const s=e.check==="bowzones";this.zones.show(s),this.waitCb.disabled=s,this.waitCb.parentElement.classList.toggle("disabled",s),this.zones.setProgress(null),this.zones.setZoneResults(null),s&&this.zones.setMessage("Use the whole bow: one zone per count, the same amount of bow on every beat."),this.seq=[];for(let a=0;a<e.reps;a++)this.notes.forEach((r,l)=>{t==="hold"&&r.rest||this.seq.push({note:r,rep:a,ni:l,result:null})});this._renderStrip(0);const n=(o=this.seq[0])==null?void 0:o.note;this._showTarget(n,0),this.msgEl.textContent=t==="tempo"?"Press Start. You get a one-bar count-in, then play along with the click.":"Press Start, then play each note. Hold it in tune until the bar fills.",this.msgEl.className="ls-msg",this.holdFill.style.width="0%",this.btnStart.textContent="Start",this.resultEl.classList.add("hidden"),this.fx.resetRun(),this.fx.setGrowth(0,!1),this.settings.drone&&this._startDrone()}_renderStrip(e){var n;const t=this.exercise;this.staff.showNames=this.settings.showNames&&!t.reading,this.staff.render(this.notes,{meter:t.meter||4,pickup:t.pickup||0,check:t.check,bowMarks:t.check==="bowzones"}),this._chipRep=((n=this.seq[e])==null?void 0:n.rep)??0;const s=this.seq[e];s&&this.staff.setCurrent(s.ni)}_setCurrentChip(e){const t=this.seq[e];t&&(t.rep!==this._chipRep&&(this._chipRep=t.rep,this.staff.clearResults(),this.staff.setShowNames(this.settings.showNames&&!this.exercise.reading)),this.staff.setCurrent(t.ni))}_colorChip(e){const t=this.seq[e];!(t!=null&&t.result)||t.rep!==this._chipRep||(this.staff.setResult(t.ni,t.result),this.exercise.reading&&this.staff.revealName(t.ni))}_showTarget(e,t){var a,r;const s=this.seq[t];this.repEl.textContent=s?`Rep ${s.rep+1} of ${this.exercise.reps} · note ${s.ni+1} of ${this.notes.length}`:"",this._hintShown=!1,this._targetShownAt=performance.now();const n=this.exercise.reading&&this._run&&this._run.state==="playing";this.noteEl.textContent=e?n?"?":cs(e):"–",this.noteEl.classList.toggle("reading",!!n),this.descEl.textContent=e?n?"Read the highlighted note on the staff and play it":Fn(e,this.exercise.check):"",this.fb.setTarget(n?null:e,this.exercise.check),(a=this.coach)==null||a.setTarget(this.exercise.check==="tone"?this.exercise.lane:this.exercise.check==="steady"?"sweet":null),e&&!e.rest&&((r=this.fx)==null||r.setString(e.string));const o=this._tolerance();this.meterZone.style.left=`${50-o}%`,this.meterZone.style.width=`${o*2}%`}_getSynth(){var t;const e=this.deps.getCtx();return e?(e.state!=="running"&&e.resume().catch(()=>{}),(!this._synth||this._synth.ctx!==e)&&((t=this._synth)==null||t.dispose(),this._synth=new Bs(e)),this._applyVolume(),this._synth):null}_applyVolume(){var t;const e=this.settings.volume;(t=this._synth)==null||t.setVolumes({guide:e,click:e,backing:e}),this._drone&&this._drone.gain.gain.setTargetAtTime(.09*e,this._drone.ctx.currentTime,.1)}_listen(){const e=this._getSynth();if(!e)return;this.active&&this._stopRun(),e.stopAll();const t=60/this._bpm();let s=e.ctx.currentTime+.15;for(const n of this.notes){const o=n.beats*t;if(!n.rest)for(const a of n.midis)e.note(a,s,o*.95,.22);s+=o}this._demoUntil=performance.now()+(s-e.ctx.currentTime)*1e3+300,this.msgEl.textContent="Listen to how it should sound…",this.msgEl.className="ls-msg"}_playCurrentNote(){var o;const e=this._getSynth();if(!e)return;const t=this.seq[((o=this._run)==null?void 0:o.idx)??0],s=t==null?void 0:t.note;if(!s||s.rest)return;const n=e.ctx.currentTime+.05;for(const a of s.midis)e.note(a,n,1.2,.25);this._demoUntil=performance.now()+1500}_startDrone(){var r;this._stopDrone();const e=this.deps.getCtx(),t=(r=this.notes)==null?void 0:r.find(l=>!l.rest);if(!e||!t)return;const n=43+(t.midi%12-7+12)%12,o=e.createGain();o.gain.value=1e-4,o.connect(e.destination);const a=[n,n-12].map(l=>{const c=e.createOscillator();return c.type="triangle",c.frequency.value=we(l),c.connect(o),c.start(),c});o.gain.setTargetAtTime(.09*this.settings.volume,e.currentTime,.3),this._drone={ctx:e,gain:o,oscs:a}}_stopDrone(){const e=this._drone;e&&(this._drone=null,e.gain.gain.setTargetAtTime(1e-4,e.ctx.currentTime,.1),setTimeout(()=>{for(const t of e.oscs)try{t.stop()}catch{}e.gain.disconnect()},500))}_toggleRun(){if(this._run&&this._run.state!=="done"){this._stopRun(),this._prepareExercise();return}this._startRun()}_startRun(){var s,n,o,a,r;this.resultEl.classList.add("hidden"),(s=this._synth)==null||s.stopAll(),this._demoUntil=0;for(const l of this.seq)l.result=null,l.tier=null,l.tone=[];this.fx.resetRun(),this.recorder.start((o=(n=this.deps).getInputStream)==null?void 0:o.call(n));const e=this._mode();this._renderStrip(0);const t={mode:e,idx:0,state:"playing",lastFrame:performance.now(),centsAll:[]};if(e==="tempo"){this._getSynth();const l=60/this._bpm();t.spb=l,t.countIn=4,t.t0=performance.now()/1e3+.3+t.countIn*l;let c=0;for(const h of this.seq)h.start=c*l,c+=h.note.beats,h.end=c*l,h.inTune=0,h.heard=0,h.frames=0,h.cents=[],h.zoneDb=[[],[],[],[]];let d=0;for(const h of this.seq)h.note.rest||(h.bowDir=d++%2===0?"down":"up");t.zoneStats=[[],[],[],[]],t.totalBeats=c,t.clickBeat=-t.countIn}else this._resetHold(t);this._run=t,this.btnStart.textContent="Stop",this._showTarget((a=this.seq[0])==null?void 0:a.note,0),this.msgEl.textContent=e==="tempo"?"Count-in…":"Play the note shown.",this.msgEl.className="ls-msg",(r=this.onPlayingChange)==null||r.call(this,!0)}_resetHold(e){e.inTuneMs=0,e.wrongMs=0,e.silentMs=0,e.missed=!1,e.noteStart=performance.now(),e.window=[]}_stopRun(){var t,s;if(!this._run)return;const e=this._run.state!=="done";this._run=null,(t=this._synth)==null||t.stopAll(),this.btnStart&&(this.btnStart.textContent="Start"),this.recorder.cancel(),e&&((s=this.onPlayingChange)==null||s.call(this,!1))}_skipNote(){const e=this._run;!e||e.mode!=="hold"||e.state!=="playing"||(this.seq[e.idx].result="miss",this.seq[e.idx].tier="miss",this.fx.noteDone("miss"),this._colorChip(e.idx),this._advanceHold())}_centsFrom(e,t){let s=null;for(const n of t.midis){const o=1200*Math.log2(e/we(n));(s==null||Math.abs(o)<Math.abs(s))&&(s=o)}return s}_showMeter(e,t,s){var r;if((r=this.fx)==null||r.frame({freq:e,cents:t,inTune:s,tone:this._lastTone}),e==null||t==null){this.meterNeedle.classList.add("idle"),this.detEl.textContent="Listening…",this.fb.setDetected(null);return}const n=Math.max(-50,Math.min(50,t));this.meterNeedle.classList.remove("idle"),this.meterNeedle.style.left=`${50+n}%`,this.meterNeedle.classList.toggle("good",s);const o=ps(e),a=Math.round(t);this.detEl.textContent=o?`You: ${o.name}${o.octave} · ${Math.abs(a)>99?"wrong note":`${a>0?"+":""}${a}¢`}`:"Listening…",this.fb.setDetected(e,s)}update(e,t=null,s=48e3){var c,d,h,u;const n=this._run,o=performance.now(),a=Math.min(100,o-this._lastFrame);this._lastFrame=o;const r=t&&o>=this._demoUntil?this.tone.analyze(t,s,e):null;if(this._lastTone=r,this.coachEl.classList.contains("hidden")||(c=this.bigCoach)==null||c.update(r),this.playerEl.classList.contains("hidden")||(d=this.coach)==null||d.update(r),e&&(this.active||!this.coachEl.classList.contains("hidden"))&&(this._practiceMs+=a,this._practiceMs>5e3&&this._flushPractice()),this.playerEl.classList.contains("hidden"))return;if(o<this._demoUntil){this._showMeter(null,null,!1),n&&(n.lastFrame=o);return}if(!n||n.state!=="playing"){const p=(u=(h=this.seq)==null?void 0:h[(n==null?void 0:n.idx)??0])==null?void 0:u.note;if(p&&!p.rest&&e){const m=this._centsFrom(e,p);this._showMeter(e,m,Math.abs(m)<=this._tolerance())}else this._showMeter(null,null,!1);return}const l=Math.min(100,o-n.lastFrame);n.lastFrame=o,n.mode==="hold"?this._updateHold(e,l,o):this._updateTempo(e)}_updateHold(e,t,s){var m,f;const n=this._run,o=this.seq[n.idx],a=o.note,r=this.exercise,l=this._tolerance(),c=r.check==="vibrato",d=1e3*(r.holdSec??Math.max(.35,Math.min(1.2,a.beats*.5)));let h=null,u=!1;if(e&&(h=this._centsFrom(e,a),u=Math.abs(h)<=(c?l+30:l)),this._showMeter(e,h,u),r.reading&&!this._hintShown&&s-this._targetShownAt>6e3&&(this._hintShown=!0,this.noteEl.textContent=cs(a),this.descEl.textContent=`Hint: ${Fn(a,r.check)}`,this.fb.setTarget(a,r.check),n.missed=!0),u&&(r.check==="tone"||r.check==="steady")){const b=this._lastTone,C=b&&b.sounding&&(b.quality==="clean"||b.quality==="rough"),x=r.check==="tone"?(b==null?void 0:b.lane)===r.lane:(b==null?void 0:b.lane)==="sweet"||(b==null?void 0:b.lane)==null;if(!(C&&x)){n.inTuneMs=Math.max(0,n.inTuneMs-t),this.holdFill.style.width=`${Math.min(100,n.inTuneMs/d*100)}%`,this.msgEl.className="ls-msg warn",this.msgEl.textContent=`In tune! ${r.check==="tone"&&C?`Now move your bow ${{sweet:"to the sweet spot (lane 3)",tasto:"towards the fingerboard (lane 4–5)",bridge:"towards the bridge (lane 2)"}[r.lane]}.`:ys(b).text}`;return}}if(!e)n.silentMs+=t,n.silentMs>250&&(n.inTuneMs=0,n.window=[]),n.wrongMs=Math.max(0,n.wrongMs-t);else if(u){for(n.silentMs=0,n.inTuneMs+=t,n.wrongMs=Math.max(0,n.wrongMs-t),n.window.push({t:s,cents:h});n.window.length&&s-n.window[0].t>d;)n.window.shift();this._sampleTone(o)}else if(n.silentMs=0,n.wrongMs+=t,n.inTuneMs=Math.max(0,n.inTuneMs-t*2),n.wrongMs>350&&!n.missed&&(n.missed=!0),n.wrongMs>200){const b=Math.round(h);this.msgEl.className="ls-msg warn";let C;Math.abs(b)>=100?C=`That’s ${((m=ps(e))==null?void 0:m.name)??"?"}. Aim for ${cs(a)}.`:a.finger===0?C=`Open string is ${b>0?"sharp":"flat"} (${b>0?"+":""}${b}¢): retune it in the Workstation tab.`:b>0?C=`Sharp (+${b}¢): move the finger back towards the scroll.`:C=`Flat (${b}¢): move the finger forward towards the bridge.`,this.msgEl.textContent=C}const p=Math.min(1,n.inTuneMs/d);if(this.holdFill.style.width=`${p*100}%`,this.fx.setGrowth(p,u),this.holdFill.classList.toggle("good",p>0),n.inTuneMs>=d){if(r.check==="steady"&&(((f=this._lastTone)==null?void 0:f.steadiness)??0)<.55){this.msgEl.className="ls-msg warn",this.msgEl.textContent="Nice tone! Keep the bow speed even so the volume stays steady.";return}if(c){const x=n.window.map(g=>g.cents),k=x.reduce((g,B)=>g+B,0)/(x.length||1),w=x.length?Math.max(...x)-Math.min(...x):0;if(w<20){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Good pitch. Now add vibrato (wobble ${Math.round(w)}¢, aim for 20¢+)`;return}if(Math.abs(k)>l){this.msgEl.className="ls-msg warn",this.msgEl.textContent=`Vibrato is off-centre (${Math.round(k)}¢). Rock back from the note, not past it.`;return}}const C=s-n.noteStart>d+5e3;for(const x of n.window)n.centsAll.push(x.cents);o.result=n.missed||C?"late":"clean",o.tier=this._tierFor(o,n.window.map(x=>x.cents),{longNote:d>=800}),this.msgEl.className="ls-msg good",this.msgEl.textContent=o.result!=="clean"?"Got it. Try to find it faster next time.":o.tier==="golden"?as.golden:`${o.tier==="great"?"Great!":"Good!"} ${this._goldenTip(o)??""}`,this._onNoteTier(o,!0),this._colorChip(n.idx),this._advanceHold()}}_sampleTone(e){const t=this._lastTone;e.tone||(e.tone=[]),t&&t.sounding&&!t.tooHigh&&t.quality&&e.tone.push({q:t.quality,lane:t.lane,st:t.steadiness??0})}_tierFor(e,t,{longNote:s=!1,inTuneShare:n=1}={}){if(e.checks=null,e.result==="miss")return"miss";if(e.result!=="clean")return"late";const o=this.exercise,a=this._tolerance()-this._assistFor().tolAdd;if(!t.length)return"good";const r=rs(t),l=o.check==="vibrato"?Math.abs(r):rs(t.map(Math.abs)),c=e.tone||[];let d=null,h=null,u=null;if(!["double","harmonic"].includes(o.check)&&c.length>=3){d=c.filter(b=>b.q==="clean").length/c.length;const f=o.check==="tone"?o.lane:"sweet";if(h=c.filter(b=>b.lane===f).length/c.length,s){const b=c.slice(-Math.max(2,Math.floor(c.length/3))).map(C=>C.st).sort((C,x)=>C-x);u=b[Math.floor(b.length/2)]}}return e.checks={pitch:l<=a*.45&&n>=.75,clean:d==null?null:d>=.75,lane:h==null?null:h>=.6,steady:u==null?null:u>=.55,even:e.stroke?e.stroke.even&&e.stroke.spread<=5:null},e.sharp=r>0,l<=a*.6&&(d??1)>=.6&&n>=.6?Object.values(e.checks).every(f=>f!==!1)?"golden":"great":"good"}_goldenTip(e){const t=e.checks;if(!t)return null;const s=this.exercise;return t.pitch===!1?e.note.finger===0?`For Golden: the open string is a little ${e.sharp?"high":"low"}. Ask a grown-up to check the tuning.`:`For Golden: centre the note. It was a tiny bit ${e.sharp?"high, so slide your finger back a hair":"low, so slide your finger up a hair"}.`:t.clean===!1?"For Golden: make the sound cleaner. Let the arm’s weight sink in and keep the bow moving.":t.lane===!1?s.check==="tone"&&s.lane!=="sweet"?`For Golden: keep the bow ${{tasto:"over the fingerboard",bridge:"close to the bridge"}[s.lane]} the whole time.`:"For Golden: keep the bow in the sweet spot, halfway between the bridge and the fingerboard.":t.steady===!1?"For Golden: keep the bow speed the same, so the sound doesn’t get louder or softer.":t.even===!1?"For Golden: use the same amount of bow in every zone.":null}_onNoteTier(e,t){const s=e.tier,n=this.fx.noteDone(s,{silent:!t});s==="golden"&&(Ha(1),this._sessionGolden++,this.fx.setJar(pt(),!0),pt()%Ka===0&&(this._jarFull=pt())),t&&n>0&&(this._demoUntil=performance.now()+n*1e3+80)}_advanceHold(){const e=this._run;if(e.idx++,this.holdFill.style.width="0%",e.idx>=this.seq.length){this._finish();return}this._resetHold(e),this._setCurrentChip(e.idx),this._showTarget(this.seq[e.idx].note,e.idx)}_updateTempo(e){var b,C,x;const t=this._run,s=(((C=(b=this.deps).getLatencyMs)==null?void 0:C.call(b))??80)/1e3,n=performance.now()/1e3,o=this._synth,a=o&&o.ctx.state==="running";for(;t.t0+t.clickBeat*t.spb<=n+.15&&t.clickBeat<=t.totalBeats;){const k=t.t0+t.clickBeat*t.spb,w=t.clickBeat<0;if(a&&k>=n-.02&&(this.settings.click||w)){const g=o.ctx.currentTime+(k-n);o.click(g,(t.clickBeat%4+4)%4===0,w?this.settings.volume:null)}t.clickBeat++}const r=n-t.t0;if(r<0){const k=Math.ceil(-r/t.spb);this.msgEl.textContent=`Count-in… ${k}`,this.msgEl.className="ls-msg";const w=(x=this.seq[0])==null?void 0:x.note;if(e&&w&&!w.rest){const g=this._centsFrom(e,w);this._showMeter(e,g,Math.abs(g)<=this._tolerance())}else this._showMeter(null,null,!1);return}let l=t.idx;for(;l<this.seq.length&&this.seq[l].end<=r;)l++;l!==t.idx&&l<this.seq.length&&(t.idx=l,this._showTarget(this.seq[l].note,l),this._setCurrentChip(l));const c=this.exercise.check==="bowzones",d=this.seq[t.idx];if(c&&d&&!d.note.rest&&r>=d.start){const k=Math.min(.999,(r-d.start)/(d.end-d.start)),w=d.bowDir==="down";this.zones.setProgress(w?k:1-k,(w?1:5)+Math.floor(k*4),d.bowDir)}const h=r-s,u=this._tolerance();let p=null,m=!1;const f=this.seq.find(k=>h>=k.start&&h<k.end);if(f&&!f.note.rest){const k=f.end-f.start,w=Math.min(.08,k*.25);if(e&&(p=this._centsFrom(e,f.note),m=Math.abs(p)<=u),h-f.start>=w){f.frames++,e&&f.heard++,m&&(f.inTune++,f.cents.push(p),this._sampleTone(f));const g=this._lastTone;if(c&&e&&g&&g.db!=null){const B=(h-f.start)/k,y=Math.min(3,Math.floor(B*4)),E=f.bowDir==="up"?3-y:y;f.zoneDb[E].push(g.db)}}}if(this._showMeter(e,p,m),f&&!f.note.rest){const k=Math.min(1,(h-f.start)/(f.end-f.start));this.holdFill.style.width=`${k*100}%`,this.holdFill.classList.toggle("good",m),this.fx.setGrowth(k*(f.frames?f.inTune/f.frames:0),m)}for(;t.scored==null||t.scored<this.seq.length;){const k=t.scored??0,w=this.seq[k];if(!w||h<w.end)break;if(w.note.rest)w.result="clean";else{const g=w.frames?w.inTune/w.frames:0,B=w.end-w.start<.2?.25:.4;if(w.result=g>=B?"clean":g>=B/2?"late":"miss",t.centsAll.push(...w.cents),this.msgEl.className=`ls-msg ${w.result==="clean"?"good":w.result==="miss"?"warn":""}`,this.msgEl.textContent=w.result==="clean"?"On it!":w.result==="late"?"Almost: hold it in tune for longer.":"Missed. Keep going!",c){const y=Ia(w.zoneDb);this.zones.setZoneResults(y.results),y.results.forEach((S,_)=>t.zoneStats[_].push(S)),w.result==="clean"&&!y.even&&(w.result="late"),w.stroke=y;const E=w.result==="miss"?"Pitch missed. ":"";this.zones.setMessage(E+Oa(y),y.even&&w.result==="clean"?"good":"warn"),this.msgEl.textContent=w.result==="clean"?"In tune and even. Great stroke!":`${E}${y.even?"Hold the note in tune for all four counts.":"Even out the bow (see the zones)."}`}}if(!w.note.rest){const g=w.frames?w.inTune/w.frames:0;w.tier=this._tierFor(w,w.cents,{longNote:w.end-w.start>=1,inTuneShare:g}),w.result==="clean"&&!c&&(this.msgEl.textContent=w.tier==="golden"?as.golden:this._goldenTip(w)??as[w.tier]),this._onNoteTier(w,!1)}t.scored=k+1,this._colorChip(k)}(t.scored??0)>=this.seq.length&&this._finish()}_finish(){var de;const e=this._run;if(!e)return;e.state="done",(de=this.onPlayingChange)==null||de.call(this,!1),this.btnStart.textContent="Start";const t=this.lesson.id,s=this.exIndex,n=this.seq.filter(L=>!L.note.rest),o=n.reduce((L,j)=>L+(j.result==="clean"?1:j.result==="late"?.5:0),0),a=n.length?o/n.length:0,r=fr(a),l=Be(t,s),c=xt(t,s),d=ht(l.stars,c),h=Re(this.lesson),{improved:u}=ma(t,s,a,r),p=Re(this.lesson),m=L=>n.filter(j=>j.tier===L).length,f=m("golden"),b=n.length?f/n.length:0;r>=1&&Xa(t,s,b);const C=ht(r,b),x=ht(Be(t,s).stars,xt(t,s)),k=Cn[x]>Cn[d];this._renderExTabs(),this._flushPractice();const w=r>=1&&Da(t,s);(r===3||k||!h&&p)&&this._confetti();const g=this._assistFor();let B=null;r===0?(g.fails++,g.fails>=2&&(g.fails=0,e.mode==="tempo"&&g.tempo>.6?(g.tempo=Math.max(.6,+(Math.min(1,g.tempo)-.15).toFixed(2)),B=`Let’s slow it down a little, to ${Math.round(g.tempo*100)}% speed. You’ve got this!`):g.tolAdd<16&&(g.tolAdd+=8,B="I’ll give you a little more room for tuning. Try again!"))):(g.fails=0,r===3&&(g.tempo<1||g.tolAdd>0)&&(g.tempo<1&&(g.tempo=Math.min(1,+(g.tempo+.15).toFixed(2))),g.tolAdd=Math.max(0,g.tolAdd-8),B="Super! Next time a little less help.")),B&&(this._renderExInfo(),this._updateTempoLabel());const y=e.centsAll,E=rs(y),S=n.filter(L=>L.result==="clean").length,_=this.resultEl;_.innerHTML="";const F=D("div","ls-result-box"),T=D("div",`ls-result-gem gem-${C}`);T.appendChild(_s(C,72));const M=D("div","ls-result-gem-t");M.append(D("div","ls-result-gem-name",C==="none"?"Keep going!":`${ft[C]} gem${C==="diamond"?"!!":"!"}`),D("div","ls-result-stars",ls(r))),k&&x!=="none"&&M.appendChild(D("div","ls-result-new",`New ${ft[x].toLowerCase()} gem for this exercise!`)),T.appendChild(M),F.append(T,D("div","ls-result-acc",`${Math.round(a*100)}%`),D("div","ls-result-line",`${S} of ${n.length} notes in tune${u?" · new best!":""}`));const G=D("div","ls-tiers");for(const[L,j]of[["golden","Golden"],["great","Great"],["good","Good"]]){const Z=D("span",`ls-tier ${L}`);Z.append(D("b",null,String(m(L))),D("span",null,j)),G.appendChild(Z)}F.appendChild(G);const $=this._goldenChecklist(n);$&&F.appendChild($),this.fx.bestCombo>=3&&F.appendChild(D("div","ls-result-line",`Best streak: ${this.fx.bestCombo} notes in a row`));const N=Math.ceil(ci*n.length),H=Math.round(c*n.length);let J;if(C==="diamond"?J="Diamond! Beautiful tuning and a beautiful bow.":f>H&&H>0?J=`New record: ${f} golden notes (was ${H})! ${N-f>0?`${N-f} more for a diamond.`:""}`:r>=3?J=`Diamond challenge: ${N} golden notes (you got ${f}). Centre each note and keep the bow smooth in the sweet spot.`:J=f>0?`You made ${f} golden note${f>1?"s":""}! Can you make ${f+1}?`:"Golden notes: in tune, a clean sound and a smooth bow. Can you make one?",F.appendChild(D("p","ls-result-goal",J)),y.length>4){const L=Math.round(E);F.appendChild(D("div","ls-result-line",Math.abs(L)<=3?"Tuning: right in the middle. Excellent.":`Tuning: you lean a little ${L>0?"sharp (high)":"flat (low)"}, about ${Math.abs(L)}¢.`))}let q;if(B?q=B:r===0?q=this.exercise.check==="bowzones"?"Good try! Keep the sound the same in every zone. Try again, you’re learning!":"Good try! Listen once more, then play it slowly. 60% earns a star.":r<3?q="Good work! Play it again for 3 stars.":q=C==="diamond"?"Perfect! Ready for a challenge?":"Perfect! Try a challenge below, or go for the diamond.",F.appendChild(D("p","ls-result-advice",q)),!h&&p){const L=ue[this.lessonIndex+1];F.appendChild(D("p","ls-result-unlock",L?`Lesson complete! Unlocked: ${L.lesson.title}`:"You have completed the entire course. Bravo, maestro!"))}if(this.exercise.check==="bowzones"&&e.zoneStats){const L=e.zoneStats.map(Z=>Z.reduce((ge,ze)=>ge+(ze==="good"?1:ze==="ok"?.5:0),0)/(Z.length||1)),j=L.indexOf(Math.min(...L));F.appendChild(D("div","ls-result-line",Math.min(...L)>=.8?"Bow: even through all four zones. Beautiful whole bows!":`Bow: the ${Cs[j]} zone needs the most work (${Math.round(L[j]*100)}% even).`))}w&&F.appendChild(D("p","ls-result-unlock","✓ Ticked off today’s practice plan"));const ne=Dn();F.appendChild(D("p","ls-result-line",`Today: ${Math.floor(ne.todayMin)} of ${ne.goalMin} minutes${ne.streak>1?` · 🔥 ${ne.streak}-day streak`:""}`));const ie=[];if(!h&&p&&os(`lesson:${t}`)&&ie.push("You finished a whole lesson!"),w&&En().every(L=>L.done)&&os("plan")&&ie.push("You finished today’s practice!"),this._jarFull&&os(`jar:${this._jarFull}`)&&ie.push("Your Golden Note jar is full!"),this._jarFull=null,ie.length){const L=D("button","ls-btn chest",ie.length>1?`🎁 Open your ${ie.length} treasure chests!`:"🎁 Open your treasure chest!");L.addEventListener("click",async()=>{L.remove();for(const j of ie)await rr({title:j,golden:this._sessionGolden,synth:this._getSynth(),onEquip:()=>this.fx.applyTreasures()});this.fx.applyTreasures()}),F.appendChild(L)}const oe=D("div","ls-tvn hidden");F.appendChild(oe),this._renderThenNow(oe,t,s,a,r);const fe=D("div","ls-result-btns"),X=D("button","ls-btn","Play again");if(X.addEventListener("click",()=>{this._stopAudio(),this._prepareExercise(),this._startRun()}),fe.appendChild(X),r===3&&g.tempo<=1&&g.tolAdd===0){if(e.mode==="tempo"&&g.tempo<1.3){const L=D("button","ls-btn challenge","⚡ Challenge: faster!");L.addEventListener("click",()=>{g.tempo=+(Math.max(1,g.tempo)+.1).toFixed(2),this._stopAudio(),this._prepareExercise(),this._startRun()}),fe.appendChild(L)}if(this.settings.showNames&&!this.exercise.reading){const L=D("button","ls-btn challenge","👀 Challenge: no letter names");L.addEventListener("click",()=>{this.settings.showNames=!1,this._persist(),this.namesCb&&(this.namesCb.checked=!1),this._stopAudio(),this._prepareExercise(),this._startRun()}),fe.appendChild(L)}}if(this.exIndex+1<this.lesson.exercises.length){const L=D("button","ls-btn primary","Next exercise ›");L.addEventListener("click",()=>{this._stopAudio(),this.selectExercise(this.exIndex+1)}),fe.appendChild(L)}else{const L=ue[this.lessonIndex+1];if(L&&Rt(L.lesson.id)){const j=D("button","ls-btn primary","Next lesson ›");j.addEventListener("click",()=>{this._stopAudio(),this.openLesson(L.lesson.id,0)}),fe.appendChild(j)}}const ce=D("button","ls-btn ghost","Close");ce.addEventListener("click",()=>{this._stopAudio(),_.classList.add("hidden")}),fe.appendChild(ce),F.appendChild(fe),_.appendChild(F),_.classList.remove("hidden"),this.msgEl.className="ls-msg",this.msgEl.textContent="Finished. Press Start to go again."}_goldenChecklist(e){const t=e.filter(l=>l.checks);if(t.length<3)return null;const s=this.exercise,n=s.check==="tone"&&s.lane!=="sweet"?{tasto:"Bow over the fingerboard",bridge:"Bow near the bridge"}[s.lane]:"Bow in the sweet spot",o=[["pitch","🎯","Note right in the middle"],["clean","✨","Clean, ringing sound"],["lane","🛣️",n],["steady","〰️","Steady bow speed"],["even","🚂","Same sound in every bow zone"]],a=D("div","ls-gold");a.appendChild(D("div","ls-gold-title","What makes a Golden note?"));let r=null;for(const[l,c,d]of o){const h=t.map(b=>b.checks[l]).filter(b=>b!=null);if(!h.length)continue;const u=h.filter(Boolean).length/h.length;(!r||u<r.pct)&&(r={k:l,pct:u});const p=D("div",`ls-gold-row ${u>=.7?"ok":""}`),m=D("div","ls-gold-bar"),f=D("div","ls-gold-fill");f.style.width=`${Math.round(u*100)}%`,m.appendChild(f),p.append(D("span","ls-gold-i",c),D("span","ls-gold-n",d),m,D("span","ls-gold-v",u>=.7?"✓":`${Math.round(u*100)}%`)),a.appendChild(p)}if(r&&r.pct<.7){const l={pitch:"Next time: listen closely and slide your finger until the note rings right in the middle.",clean:"Next time: let your arm’s weight sink into the string, and never stop the bow.",lane:s.check==="tone"&&s.lane!=="sweet"?`Next time: keep watching the bow; try to stay ${{tasto:"over the fingerboard",bridge:"near the bridge"}[s.lane]}.`:"Next time: keep the bow halfway between the bridge and the fingerboard, like driving in the middle of the road.",steady:"Next time: move the bow at the same speed from start to end, like a slow train.",even:"Next time: count out loud and move one zone per count."};a.appendChild(D("div","ls-gold-tip",l[r.k]))}else r&&a.appendChild(D("div","ls-gold-tip good","Every part of Golden is looking great!"));return a}async _renderThenNow(e,t,s,n,o){const a=await this.recorder.stop();if(!a)return;const r=await Ai(t,s,"then");await hr(t,s,a,{acc:n,stars:o});const l=new Date;l.setHours(0,0,0,0),e.innerHTML="";const c=D("div","ls-tvn-row");if(r&&r.at<l.getTime()){e.appendChild(D("div","ls-tvn-title","🎧 Then vs Now: hear how much you’ve grown!"));const d=new Date(r.at).toLocaleDateString(void 0,{month:"short",day:"numeric"});c.append(this._playBtn(`▶ Then (${d})`,r.blob),this._playBtn("▶ Now",a))}else{e.appendChild(D("div","ls-tvn-title","🎧 I saved your playing!")),c.appendChild(this._playBtn("▶ Hear yourself",a)),e.appendChild(c),e.appendChild(D("div","ls-tvn-sub","Come back another day to compare Then vs Now.")),e.classList.remove("hidden");return}e.appendChild(c),e.classList.remove("hidden")}_playBtn(e,t){const s=D("button","ls-btn tvn",e);return s.addEventListener("click",()=>{const n=s.classList.contains("playing");if(this._stopAudio(),n)return;const o=URL.createObjectURL(t),a=new Audio(o);a.volume=Math.min(1,.4+this.settings.volume),this._audio={a,url:o,b:s},s.classList.add("playing"),a.addEventListener("ended",()=>this._stopAudio()),a.play().catch(()=>this._stopAudio())}),s}_stopAudio(){if(!this._audio)return;const{a:e,url:t,b:s}=this._audio;this._audio=null,e.pause(),URL.revokeObjectURL(t),s.classList.remove("playing")}pause(){this._flushPractice(),this.active&&(this._stopRun(),this._prepareExercise()),this._stopDrone()}resume(){this.listening&&this.settings.drone&&this._startDrone()}}function Kt(i){const e=((i==null?void 0:i.label)||"").toLowerCase();return/bluetooth|airpods|buds|hands-?free|\bbt\b|hfp|sco/.test(e)?"bluetooth":/usb|interface|scarlett|focusrite|irig|behringer|presonus|audient|motu|zoom|tascam|roland|boss|steinberg|line in|line-in|instrument|guitar|xlr|ux1|um2|evo|ssl/.test(e)?"usb":/headset|wired|headphone|earphone|earpiece|jack|3\.5|trrs|external/.test(e)?"wired":"builtin"}const Dr={usb:"USB audio",wired:"Wired headset",bluetooth:"Bluetooth (adds latency)",builtin:"Built-in mic"};function Er(i,e){let t=i.label||`Input ${e+1}`;return t=t.replace(/^Default\s*[-–]\s*/i,"").replace(/^Communications\s*[-–]\s*/i,""),t}class Br{constructor(e){this.onDeviceChange=null,this.onChannelMode=null,this.onGainChange=null,this.el=document.createElement("div"),this.el.className="ip-root";const t=document.createElement("span");t.className="sb-label",t.textContent="Input",this.el.appendChild(t);const s=document.createElement("div");s.className="sb-dd ip-dd",this.dd=new ae(s,{placeholder:"Microphone…",title:"Audio input"}),this.dd.onChange=l=>{var c;return(c=this.onDeviceChange)==null?void 0:c.call(this,l)},this.el.appendChild(s);const n=document.createElement("div");n.className="sb-dd ip-ch",this.ch=new ae(n,{placeholder:"Channel",title:"Input channel"}),this.ch.setItems([{value:"mix",label:"Mix (L+R)"},{value:"left",label:"Left / In 1"},{value:"right",label:"Right / In 2"}]),this.ch.value="mix",this.ch.onChange=l=>{var c;return(c=this.onChannelMode)==null?void 0:c.call(this,l)},this.chWrap=n,this.el.appendChild(n);const o=document.createElement("label");o.className="ip-gain",o.title="Input boost (useful for quiet line/USB inputs)";const a=document.createElement("input");a.type="range",a.min="0.25",a.max="4",a.step="0.05",a.value="1",this.gainInput=a;const r=document.createElement("span");r.textContent="×1.0",a.addEventListener("input",()=>{var l;r.textContent=`×${Number(a.value).toFixed(1)}`,(l=this.onGainChange)==null||l.call(this,Number(a.value))}),o.append(a,r),this.el.appendChild(o),this.meter=document.createElement("div"),this.meter.className="ip-meter",this.meterFill=document.createElement("div"),this.meterFill.className="ip-meter-fill",this.meter.appendChild(this.meterFill),this.el.appendChild(this.meter),this.hint=document.createElement("div"),this.hint.className="ip-hint",this.el.appendChild(this.hint),e.appendChild(this.el)}setDevices(e,t){this._inputs=e;const s=e.map((n,o)=>({value:n.deviceId,label:`${Er(n,o)}  ·  ${Dr[Kt(n)]}`}));this.dd.setItems(s),t&&s.some(n=>n.value===t)&&(this.dd.value=t),this._updateHint(t)}setCurrent(e){this.dd.value=e,this._updateHint(e)}setChannelCount(e){this.chWrap.classList.toggle("hidden",e<2)}setGain(e){this.gainInput.value=String(e),this.gainInput.dispatchEvent(new Event("input"))}_updateHint(e){var n;const t=(n=this._inputs)==null?void 0:n.find(o=>o.deviceId===e),s=t?Kt(t):null;this.hint.textContent=s==="bluetooth"?"Bluetooth mics add a lot of delay. Use a wired or USB input for play-along.":s==="usb"?"USB input: pick the channel your instrument is plugged into.":""}updateLevel(e){const t=Math.max(0,Math.min(1,(e+60)/60));this.meterFill.style.width=`${t*100}%`,this.meterFill.classList.toggle("hot",e>-6)}}/*! Capacitor: https://capacitorjs.com/ - MIT License */var ot;(function(i){i.Unimplemented="UNIMPLEMENTED",i.Unavailable="UNAVAILABLE"})(ot||(ot={}));class ds extends Error{constructor(e,t,s){super(e),this.message=e,this.code=t,this.data=s}}const Gr=i=>{var e,t;return i!=null&&i.androidBridge?"android":!((t=(e=i==null?void 0:i.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||t===void 0)&&t.bridge?"ios":"web"},yr=i=>{const e=i.CapacitorCustomPlatform||null,t=i.Capacitor||{},s=t.Plugins=t.Plugins||{},n=()=>e!==null?e.name:Gr(i),o=()=>n()!=="web",a=h=>{const u=c.get(h);return!!(u!=null&&u.platforms.has(n())||r(h))},r=h=>{var u;return(u=t.PluginHeaders)===null||u===void 0?void 0:u.find(p=>p.name===h)},l=h=>i.console.error(h),c=new Map,d=(h,u={})=>{const p=c.get(h);if(p)return console.warn(`Capacitor plugin "${h}" already registered. Cannot register plugins twice.`),p.proxy;const m=n(),f=r(h);let b;const C=async()=>(!b&&m in u?b=typeof u[m]=="function"?b=await u[m]():b=u[m]:e!==null&&!b&&"web"in u&&(b=typeof u.web=="function"?b=await u.web():b=u.web),b),x=(E,S)=>{var _,F;if(f){const T=f==null?void 0:f.methods.find(M=>S===M.name);if(T)return T.rtype==="promise"?M=>t.nativePromise(h,S.toString(),M):(M,G)=>t.nativeCallback(h,S.toString(),M,G);if(E)return(_=E[S])===null||_===void 0?void 0:_.bind(E)}else{if(E)return(F=E[S])===null||F===void 0?void 0:F.bind(E);throw new ds(`"${h}" plugin is not implemented on ${m}`,ot.Unimplemented)}},k=E=>{let S;const _=(...F)=>{const T=C().then(M=>{const G=x(M,E);if(G){const $=G(...F);return S=$==null?void 0:$.remove,$}else throw new ds(`"${h}.${E}()" is not implemented on ${m}`,ot.Unimplemented)});return E==="addListener"&&(T.remove=async()=>S()),T};return _.toString=()=>`${E.toString()}() { [capacitor code] }`,Object.defineProperty(_,"name",{value:E,writable:!1,configurable:!1}),_},w=k("addListener"),g=k("removeListener"),B=(E,S)=>{const _=w({eventName:E},S),F=async()=>{const M=await _;g({eventName:E,callbackId:M},S)},T=new Promise(M=>_.then(()=>M({remove:F})));return T.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await F()},T},y=new Proxy({},{get(E,S){switch(S){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return f?B:w;case"removeListener":return g;default:return k(S)}}});return s[h]=y,c.set(h,{name:h,proxy:y,platforms:new Set([...Object.keys(u),...f?[m]:[]])}),y};return t.convertFileSrc||(t.convertFileSrc=h=>h),t.getPlatform=n,t.handleError=l,t.isNativePlatform=o,t.isPluginAvailable=a,t.registerPlugin=d,t.Exception=ds,t.DEBUG=!!t.DEBUG,t.isLoggingEnabled=!!t.isLoggingEnabled,t},vr=i=>i.Capacitor=yr(i),at=vr(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),Wt=at.registerPlugin;class Qs{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,t){let s=!1;this.listeners[e]||(this.listeners[e]=[],s=!0),this.listeners[e].push(t);const o=this.windowListeners[e];o&&!o.registered&&this.addWindowListener(o),s&&this.sendRetainedArgumentsForEvent(e);const a=async()=>this.removeListener(e,t);return Promise.resolve({remove:a})}async removeAllListeners(){this.listeners={};for(const e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,t,s){const n=this.listeners[e];if(!n){if(s){let o=this.retainedEventArguments[e];o||(o=[]),o.push(t),this.retainedEventArguments[e]=o}return}n.forEach(o=>o(t))}hasListeners(e){var t;return!!(!((t=this.listeners[e])===null||t===void 0)&&t.length)}registerWindowListener(e,t){this.windowListeners[t]={registered:!1,windowEventName:e,pluginEventName:t,handler:s=>{this.notifyListeners(t,s)}}}unimplemented(e="not implemented"){return new at.Exception(e,ot.Unimplemented)}unavailable(e="not available"){return new at.Exception(e,ot.Unavailable)}async removeListener(e,t){const s=this.listeners[e];if(!s)return;const n=s.indexOf(t);n!==-1&&this.listeners[e].splice(n,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){const t=this.retainedEventArguments[e];t&&(delete this.retainedEventArguments[e],t.forEach(s=>{this.notifyListeners(e,s)}))}}const wn=i=>encodeURIComponent(i).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),_n=i=>i.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class Cr extends Qs{async getCookies(){const e=document.cookie,t={};return e.split(";").forEach(s=>{if(s.length<=0)return;let[n,o]=s.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");n=_n(n).trim(),o=_n(o).trim(),t[n]=o}),t}async setCookie(e){try{const t=wn(e.key),s=wn(e.value),n=e.expires?`; expires=${e.expires.replace("expires=","")}`:"",o=(e.path||"/").replace("path=",""),a=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${t}=${s||""}${n}; path=${o}; ${a};`}catch(t){return Promise.reject(t)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(t){return Promise.reject(t)}}async clearCookies(){try{const e=document.cookie.split(";")||[];for(const t of e)document.cookie=t.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}}Wt("CapacitorCookies",{web:()=>new Cr});const Fr=async i=>new Promise((e,t)=>{const s=new FileReader;s.onload=()=>{const n=s.result;e(n.indexOf(",")>=0?n.split(",")[1]:n)},s.onerror=n=>t(n),s.readAsDataURL(i)}),wr=(i={})=>{const e=Object.keys(i);return Object.keys(i).map(n=>n.toLocaleLowerCase()).reduce((n,o,a)=>(n[o]=i[e[a]],n),{})},_r=(i,e=!0)=>i?Object.entries(i).reduce((s,n)=>{const[o,a]=n;let r,l;return Array.isArray(a)?(l="",a.forEach(c=>{r=e?encodeURIComponent(c):c,l+=`${o}=${r}&`}),l.slice(0,-1)):(r=e?encodeURIComponent(a):a,l=`${o}=${r}`),`${s}&${l}`},"").substr(1):null,xr=(i,e={})=>{const t=Object.assign({method:i.method||"GET",headers:i.headers},e),n=wr(i.headers)["content-type"]||"";if(typeof i.data=="string")t.body=i.data;else if(n.includes("application/x-www-form-urlencoded")){const o=new URLSearchParams;for(const[a,r]of Object.entries(i.data||{}))o.set(a,r);t.body=o.toString()}else if(n.includes("multipart/form-data")||i.data instanceof FormData){const o=new FormData;if(i.data instanceof FormData)i.data.forEach((r,l)=>{o.append(l,r)});else for(const r of Object.keys(i.data))o.append(r,i.data[r]);t.body=o;const a=new Headers(t.headers);a.delete("content-type"),t.headers=a}else(n.includes("application/json")||typeof i.data=="object")&&(t.body=JSON.stringify(i.data));return t};class kr extends Qs{async request(e){const t=xr(e,e.webFetchExtra),s=_r(e.params,e.shouldEncodeUrlParams),n=s?`${e.url}?${s}`:e.url,o=await fetch(n,t),a=o.headers.get("content-type")||"";let{responseType:r="text"}=o.ok?e:{};a.includes("application/json")&&(r="json");let l,c;switch(r){case"arraybuffer":case"blob":c=await o.blob(),l=await Fr(c);break;case"json":l=await o.json();break;case"document":case"text":default:l=await o.text()}const d={};return o.headers.forEach((h,u)=>{d[u]=h}),{data:l,headers:d,status:o.status,url:o.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}}const Sr=Wt("CapacitorHttp",{web:()=>new kr});var xn;(function(i){i.Dark="DARK",i.Light="LIGHT",i.Default="DEFAULT"})(xn||(xn={}));var kn;(function(i){i.StatusBar="StatusBar",i.NavigationBar="NavigationBar"})(kn||(kn={}));class Mr extends Qs{async setStyle(){this.unavailable("not available for web")}async setAnimation(){this.unavailable("not available for web")}async show(){this.unavailable("not available for web")}async hide(){this.unavailable("not available for web")}}Wt("SystemBars",{web:()=>new Mr});const Lr="modulepreload",Tr=function(i,e){return new URL(i,e).href},Sn={},$r=function(e,t,s){let n=Promise.resolve();if(t&&t.length>0){let a=function(d){return Promise.all(d.map(h=>Promise.resolve(h).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const r=document.getElementsByTagName("link"),l=document.querySelector("meta[property=csp-nonce]"),c=(l==null?void 0:l.nonce)||(l==null?void 0:l.getAttribute("nonce"));n=a(t.map(d=>{if(d=Tr(d,s),d in Sn)return;Sn[d]=!0;const h=d.endsWith(".css"),u=h?'[rel="stylesheet"]':"";if(!!s)for(let f=r.length-1;f>=0;f--){const b=r[f];if(b.href===d&&(!h||b.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${d}"]${u}`))return;const m=document.createElement("link");if(m.rel=h?"stylesheet":Lr,h||(m.as="script"),m.crossOrigin="",m.href=d,c&&m.setAttribute("nonce",c),document.head.appendChild(m),h)return new Promise((f,b)=>{m.addEventListener("load",f),m.addEventListener("error",()=>b(new Error(`Unable to preload CSS for ${d}`)))})}))}function o(a){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=a,window.dispatchEvent(r),!r.defaultPrevented)throw a}return n.then(a=>{for(const r of a||[])r.status==="rejected"&&o(r.reason);return e().catch(o)})},Nr="__capgo_keep_url_path_after_reload",hs="__capgo_history_stack__",Mn=100,zr=typeof window<"u"&&typeof document<"u"&&typeof history<"u";if(zr){const i=window;if(!i.__capgoHistoryPatched){i.__capgoHistoryPatched=!0;const e=()=>{try{if(i.__capgoKeepUrlPathAfterReload)return!0}catch{}try{return window.localStorage.getItem(Nr)==="1"}catch{return!1}},t=()=>{try{const g=window.sessionStorage.getItem(hs);if(!g)return{stack:[],index:-1};const B=JSON.parse(g);return!B||!Array.isArray(B.stack)||typeof B.index!="number"?{stack:[],index:-1}:B}catch{return{stack:[],index:-1}}},s=(g,B)=>{try{window.sessionStorage.setItem(hs,JSON.stringify({stack:g,index:B}))}catch{}},n=()=>{try{window.sessionStorage.removeItem(hs)}catch{}},o=g=>{try{const B=g??window.location.href,y=new URL(B instanceof URL?B.toString():B,window.location.href);return`${y.pathname}${y.search}${y.hash}`}catch{return null}},a=(g,B)=>{if(g.length<=Mn)return{stack:g,index:B};const y=g.length-Mn,E=g.slice(y),S=Math.max(0,B-y);return{stack:E,index:S}},r=g=>{document.readyState==="complete"||document.readyState==="interactive"?g():window.addEventListener("DOMContentLoaded",g,{once:!0})};let l=!1,c=!1,d=!1;const h=()=>{if(!l)return;const g=t(),B=o();if(B){if(g.stack.length===0){g.stack.push(B),g.index=0,s(g.stack,g.index);return}(g.index<0||g.index>=g.stack.length)&&(g.index=g.stack.length-1),g.stack[g.index]!==B&&(g.stack[g.index]=B,s(g.stack,g.index))}},u=(g,B)=>{if(!l||c)return;const y=o(g);if(!y)return;let{stack:E,index:S}=t();E.length===0?(E.push(y),S=E.length-1):B?((S<0||S>=E.length)&&(S=E.length-1),E[S]=y):S>=E.length-1?(E.push(y),S=E.length-1):(E=E.slice(0,S+1),E.push(y),S=E.length-1),{stack:E,index:S}=a(E,S),s(E,S)},p=()=>{if(!l||c)return;const g=t();if(g.stack.length===0){h();return}const B=g.index>=0&&g.index<g.stack.length?g.index:g.stack.length-1,y=o();if(g.stack.length===1&&y===g.stack[0])return;const E=g.stack[0];if(!E)return;c=!0;try{history.replaceState(history.state,document.title,E);for(let F=1;F<g.stack.length;F+=1)history.pushState(history.state,document.title,g.stack[F])}catch{c=!1;return}c=!1;const S=g.stack.length-1,_=B-S;_!==0?history.go(_):(history.replaceState(history.state,document.title,g.stack[B]),window.dispatchEvent(new PopStateEvent("popstate")))},m=()=>{!l||d||(d=!0,r(()=>{d=!1,p()}))};let f=null,b=null;const C=()=>{if(!l||c)return;const g=o();if(!g)return;const B=t(),y=B.stack.lastIndexOf(g);y>=0?B.index=y:(B.stack.push(g),B.index=B.stack.length-1);const E=a(B.stack,B.index);s(E.stack,E.index)},x=()=>{f&&b||(f=history.pushState,b=history.replaceState,history.pushState=function(B,y,E){const S=f==null?void 0:f.call(history,B,y,E);return u(E,!1),S},history.replaceState=function(B,y,E){const S=b==null?void 0:b.call(history,B,y,E);return u(E,!0),S},window.addEventListener("popstate",C))},k=()=>{f&&(history.pushState=f,f=null),b&&(history.replaceState=b,b=null),window.removeEventListener("popstate",C)},w=g=>{if(l===g){l&&(h(),m());return}l=g,l?(x(),h(),m()):(k(),n())};window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload",g=>{var B;const y=g,E=(B=y==null?void 0:y.detail)===null||B===void 0?void 0:B.enabled;typeof E=="boolean"?(i.__capgoKeepUrlPathAfterReload=E,w(E)):(i.__capgoKeepUrlPathAfterReload=!0,w(!0))}),w(e())}}var Ln;(function(i){i[i.UNKNOWN=0]="UNKNOWN",i[i.UPDATE_NOT_AVAILABLE=1]="UPDATE_NOT_AVAILABLE",i[i.UPDATE_AVAILABLE=2]="UPDATE_AVAILABLE",i[i.UPDATE_IN_PROGRESS=3]="UPDATE_IN_PROGRESS"})(Ln||(Ln={}));var Tn;(function(i){i[i.UNKNOWN=0]="UNKNOWN",i[i.PENDING=1]="PENDING",i[i.DOWNLOADING=2]="DOWNLOADING",i[i.INSTALLING=3]="INSTALLING",i[i.INSTALLED=4]="INSTALLED",i[i.FAILED=5]="FAILED",i[i.CANCELED=6]="CANCELED",i[i.DOWNLOADED=11]="DOWNLOADED"})(Tn||(Tn={}));var $n;(function(i){i[i.OK=0]="OK",i[i.CANCELED=1]="CANCELED",i[i.FAILED=2]="FAILED",i[i.NOT_AVAILABLE=3]="NOT_AVAILABLE",i[i.NOT_ALLOWED=4]="NOT_ALLOWED",i[i.INFO_MISSING=5]="INFO_MISSING"})($n||($n={}));const He=Wt("CapacitorUpdater",{web:()=>$r(()=>import("./web-CVezk7n0.js"),[],import.meta.url).then(i=>new i.CapacitorUpdaterWeb)}),Ir="https://github.com/lgkeroack/violin/releases/download/web-latest/update.json",Or=1800*1e3,Tt="1.2.0";let us=!1,Di=0,Nn=null;function zn(i,e){const t=String(i).split(/[.-]/).map(n=>parseInt(n,10)||0),s=String(e).split(/[.-]/).map(n=>parseInt(n,10)||0);for(let n=0;n<Math.max(t.length,s.length);n++){const o=(t[n]||0)-(s[n]||0);if(o)return o}return 0}async function Pr(){const i=await Sr.get({url:`${Ir}?t=${Date.now()}`,headers:{Accept:"application/json","Cache-Control":"no-cache"},responseType:"json"});if(i.status<200||i.status>=300)throw new Error(`manifest HTTP ${i.status}`);return typeof i.data=="string"?JSON.parse(i.data):i.data}async function In(i){var e,t;if(!(us||Nn)){us=!0,Di=Date.now();try{const s=await Pr();if(!(s!=null&&s.version)||!(s!=null&&s.url))return;const n=await He.current(),o=((e=n.bundle)==null?void 0:e.version)==="builtin"?Tt:(t=n.bundle)==null?void 0:t.version;if(zn(s.version,o)<=0)return;if(s.minNative&&zn(n.native,s.minNative)<0){i==null||i({needsApk:!0,version:s.version});return}const{bundles:a}=await He.list();let r=a.find(l=>l.version===s.version&&l.status!=="error");r||(r=await He.download({url:s.url,version:s.version,checksum:s.checksum||void 0})),await He.next({id:r.id}),Nn=r,i==null||i({version:s.version,notes:s.notes||"",apply:()=>He.set({id:r.id})})}catch(s){console.warn("Live update check failed:",(s==null?void 0:s.message)||s)}finally{us=!1}}}async function Rr({onReady:i}={}){if(at.isNativePlatform()){try{await He.notifyAppReady()}catch(e){console.warn("notifyAppReady failed:",(e==null?void 0:e.message)||e)}In(i),document.addEventListener("visibilitychange",()=>{!document.hidden&&Date.now()-Di>Or&&In(i)})}}async function Kr(){var i,e;if(!at.isNativePlatform())return{bundle:Tt,native:"web"};try{const t=await He.current();return{bundle:((i=t.bundle)==null?void 0:i.version)==="builtin"?Tt:(e=t.bundle)==null?void 0:e.version,native:t.native}}catch{return{bundle:Tt,native:"?"}}}function jr({notify:i}={}){if(at.isNativePlatform())return;const e=document.getElementById("install-btn");let t=null;if(window.addEventListener("beforeinstallprompt",a=>{a.preventDefault(),t=a,e==null||e.classList.remove("hidden")}),e==null||e.addEventListener("click",async()=>{t&&(t.prompt(),await t.userChoice.catch(()=>{}),t=null,e.classList.add("hidden"))}),window.addEventListener("appinstalled",()=>e==null?void 0:e.classList.add("hidden")),!("serviceWorker"in navigator))return;const s=!!navigator.serviceWorker.controller;let n=!1;navigator.serviceWorker.addEventListener("controllerchange",()=>{n||!s||(n=!0,window.location.reload())});const o=a=>{i==null||i({text:"A new version is ready.",action:"Reload",onAction:()=>a.postMessage("SKIP_WAITING")})};navigator.serviceWorker.register("./sw.js").then(a=>{a.waiting&&navigator.serviceWorker.controller&&o(a.waiting),a.addEventListener("updatefound",()=>{const r=a.installing;r==null||r.addEventListener("statechange",()=>{r.state==="installed"&&navigator.serviceWorker.controller&&o(r)})}),document.addEventListener("visibilitychange",()=>{document.hidden||a.update().catch(()=>{})})}).catch(a=>console.warn("Service worker registration failed:",a))}function Ei(i){var n;(n=document.querySelector(".app-update"))==null||n.remove();const e=document.createElement("div");e.className="app-update";const t=document.createElement("span");if(i.needsApk)t.textContent=`Version ${i.version} needs a newer app install. Download the latest APK from GitHub.`,e.appendChild(t);else{t.textContent=i.customText||`Update ${i.version} downloaded.`;const o=document.createElement("button");o.textContent=i.actionLabel||"Restart now",o.addEventListener("click",()=>{var a;return(a=i.apply)==null?void 0:a.call(i)}),e.append(t,o)}const s=document.createElement("button");s.className="secondary",s.textContent=i.needsApk?"OK":"Later",s.addEventListener("click",()=>e.remove()),e.appendChild(s),document.body.appendChild(e)}Rr({onReady:Ei});jr({notify:({text:i,action:e,onAction:t})=>Ei({version:"",customText:i,actionLabel:e,apply:t})});Kr().then(({bundle:i,native:e})=>{const t=document.getElementById("app-version");t&&(t.textContent=e==="web"?`v${i}`:`v${i} · app ${e}`)});const K=new xi,Fe=new ki,Hr=new Mi,Xr=document.getElementById("pitch-section"),Qr=document.getElementById("tuning-section"),qr=document.getElementById("scale-section"),Wr=document.getElementById("trainer-section"),Vr=document.getElementById("metronome-section"),Ur=document.getElementById("fingerboard-section"),Jr=document.getElementById("mixer-section"),Yr=new Ii(Xr),qs=new Oi(Qr),Ls=new Vi(qr),$e=new Ui(Wr),Ge=new Yi(Vr),Ye=new Ki(Ur),te=new $i(Jr);qs.onTuningChange=i=>{Ye.setTuning(i),vt.setTuning(i)};const Bi=document.getElementById("song-browser-section"),Gi=document.getElementById("song-player-section"),vt=new Qo(Bi),Ue=new Zo(Gi,{getCtx:()=>K.ctx});let Pe="workstation";const Qe=new br(document.getElementById("lessons-section"),{getCtx:()=>K.ctx,getLatencyMs:()=>bs().latencyMs,getInputStream:()=>{var i;return((i=K.inputs.get(Ke()))==null?void 0:i.stream)??null}});Qe.onPlayingChange=i=>{i?(Ct(),yi()):vi()};let Ce=null;async function yi(){try{"wakeLock"in navigator&&!Ce&&(Ce=await navigator.wakeLock.request("screen"),Ce.addEventListener("release",()=>{Ce=null}))}catch{}}function vi(){var i;(i=Ce==null?void 0:Ce.release)==null||i.call(Ce),Ce=null}function Ci(i){Bi.classList.toggle("hidden",i),Gi.classList.toggle("hidden",!i),document.body.classList.toggle("playing-song",i)}const De=new Br(vt.inputSlot);let Ae=null,nt=new Set;function Ke(){return K.inputs.keys().next().value}function Ts(i){const e=document.createElement("div");e.className="app-toast",e.textContent=i,document.body.appendChild(e),setTimeout(()=>e.classList.add("show"),10),setTimeout(()=>{e.classList.remove("show"),setTimeout(()=>e.remove(),400)},3200)}function Ws(i){var e,t,s;return((s=(t=(e=i==null?void 0:i.getAudioTracks)==null?void 0:e.call(i)[0])==null?void 0:t.getSettings)==null?void 0:s.call(t).deviceId)||null}async function jt(i){const e=Ke();if(e==null)return!1;try{const t=await Fe.getInputStream(i);return K.connectInputStream(e,t),Je=!0,Ae=i||Ws(t),te.setInputDevice(e,Ae),De.setCurrent(Ae),De.setChannelCount(K.getInputChannelCount(e)),Bt(),!0}catch(t){return console.warn("Failed to open input:",t.message),Ts("Could not open that input"),!1}}De.onDeviceChange=i=>{Ct(),jt(i)};De.onChannelMode=i=>{const e=Ke();e!=null&&K.setInputChannelMode(e,i)};De.onGainChange=i=>{const e=Ke();e!=null&&K.setInputGain(e,i)};async function Zr(i){te.updateDevices(i);const e=i.inputs.filter(o=>o.deviceId),t=e.filter(o=>!nt.has(o.deviceId)&&o.deviceId!=="default"),s=nt.size>0;nt=new Set(e.map(o=>o.deviceId)),De.setDevices(e,Ae);const n=t.find(o=>["usb","wired"].includes(Kt(o)));if(s&&n){await jt(n.deviceId)&&Ts(`Switched input to ${n.label||"external device"}`);return}Ae&&!nt.has(Ae)&&await jt(void 0)&&Ts("Input unplugged, using the default microphone")}vt.onPlay=(i,e,t)=>{Ct(),Ci(!0),yi(),requestAnimationFrame(()=>Ue.start(i,e,t))};Ue.onExit=()=>{Ci(!1),vi(),vt.updateProgress()};Ue.onRiffRequest=(i,e,t)=>{vt.openRiff(i,e,t)};function Fi(i){if(i!==Pe){Pe==="songplay"&&Ue.active&&Ue.pause(),Pe==="lessons"&&Qe.pause(),i==="lessons"&&Qe.resume(),Pe=i;for(const e of document.querySelectorAll(".app-tab")){const t=e.dataset.tab===i;e.classList.toggle("active",t),e.setAttribute("aria-selected",String(t))}for(const e of document.querySelectorAll("[data-tab-panel]"))e.classList.toggle("hidden",e.dataset.tabPanel!==i);document.body.classList.toggle("tab-songplay",i==="songplay");try{localStorage.setItem("vaw.activeTab",i)}catch{}}}for(const i of document.querySelectorAll(".app-tab"))i.addEventListener("click",()=>Fi(i.dataset.tab));try{const i=localStorage.getItem("vaw.activeTab");(i==="songplay"||i==="lessons")&&Fi(i)}catch{}Ls.onScaleChange=i=>Ye.setScale(i);$e.onStart=()=>{const i=Ls.scaleKey,e=Ls.rootPitchClass,t=qs.currentTuning;if(!i)return;const s=Ji(t,e,i,{octaves:$e.octaves,direction:$e.direction});s.length!==0&&(Ye.clearTrainerState(),$e.beginSession(s))};$e.onTargetChange=i=>{Ye.setTrainerTarget(i.stringIndex,i.positionIndex)};$e.onHit=i=>{Ye.markTrainerHit(i.stringIndex,i.positionIndex)};$e.onStop=()=>{Ye.clearTrainerState()};let U=null;Ge.onStart=()=>{!U&&K.ctx&&(U=new Kn(K.ctx),U.onBeat=i=>{Ge.flashBeat(i)}),U&&(U.bpm=Ge.bpm,U.beatsPerMeasure=Ge.beats,U.start())};Ge.onStop=()=>{U==null||U.stop()};Ge.onBpmChange=i=>{U&&(U.bpm=i)};Ge.onTimeSigChange=i=>{U&&(U.beatsPerMeasure=i)};Ge.onVolumeChange=i=>{U&&U.setVolume(i)};const Vs=new Map,Us=new Map;let On=null,Pn=!1;async function Js(){Pn||(await K.init(),Pn=!0,il())}async function Ys(i){await Js();const e=K.createInput(),t=te.addInputStrip(e,i);if(Vs.set(e,new jn(t.meterCanvas)),i)try{const s=await Fe.getInputStream(i);K.connectInputStream(e,s)}catch(s){console.warn("Input stream unavailable:",s.message)}return e}function el(i){K.inputs.size<=1||(K.removeInput(i),te.removeInputStrip(i),Vs.delete(i))}async function tl(i,e){try{const t=await Fe.getInputStream(e);K.switchInputDevice(i,t),i===Ke()&&(Ae=e,De.setCurrent(e),De.setChannelCount(K.getInputChannelCount(i)))}catch(t){console.error("Failed to switch input device:",t)}}async function wi(i){try{await Js();const e=await K.addOutput(i);if(e===-1)return;const t=te.addOutputStrip(e,i);return Us.set(e,new jn(t.meterCanvas)),e}catch(e){console.error("Failed to add output:",e)}}function sl(i){K.outputs.size<=1||(K.removeOutput(i),te.removeOutputStrip(i),Us.delete(i))}async function nl(i,e){try{await K.switchOutputDevice(i,e)}catch(t){console.error("Failed to switch output device:",t)}}function il(){if(On)return;let i=0;function e(){const t=Pe==="workstation",s=Pe==="songplay"&&Ue.active,n=Pe==="lessons"&&Qe.listening,o=n&&(Qe.active||Qe.coaching);if(t){for(const[a,r]of Vs){const l=K.getInputLevel(a);r.draw(l.rmsDb,l.peakDb)}for(const[a,r]of Us){const l=K.getOutputLevel(a);r.draw(l.rmsDb,l.peakDb)}}if(Pe==="songplay"&&!s&&i%3===0){const a=Ke();a!=null&&De.updateLevel(K.getInputLevel(a).rmsDb)}if(i++,s||o||(t||n)&&i%2===0){const{data:a,sampleRate:r}=K.getPitchData(),l=Hr.detect(a,r);t&&(Yr.update(l),qs.update(l),Ye.update(l),$e.active&&$e.update(l)),s&&Ue.update(l),n&&Qe.update(l,a,r)}t&&te.updateLatency(K.getLatency(),K.getBridgeLatency(),K.getLatencyBreakdown()),On=requestAnimationFrame(e)}e()}te.onAddInput=()=>Ys();te.onRemoveInput=i=>el(i);te.onAddOutput=()=>wi();te.onRemoveOutput=i=>sl(i);te.onInputDeviceChange=(i,e)=>tl(i,e);te.onOutputDeviceChange=(i,e)=>nl(i,e);te.onInputGainChange=(i,e)=>K.setInputGain(i,e);te.onOutputGainChange=(i,e)=>K.setOutputGain(i,e);te.onInputMuteToggle=i=>{const e=K.toggleInputMute(i);te.setInputMuted(i,e)};te.onOutputMuteToggle=i=>{const e=K.toggleOutputMute(i);te.setOutputMuted(i,e)};te.onBufferSizeChange=async i=>{const e=U==null?void 0:U._playing;U&&(U.stop(),U=null);const t=await K.reinitWithBufferSize(i);t&&(U=new Kn(t),U.onBeat=s=>{Ge.flashBeat(s)},e&&(U.bpm=Ge.bpm,U.beatsPerMeasure=Ge.beats,U.start()))};var Rn;const ol=((Rn=window.matchMedia)==null?void 0:Rn.call(window,"(pointer: coarse)").matches)??!1,Ht=document.getElementById("mic-btn");let Je=!1;function Ct(){K.ctx&&K.ctx.state!=="running"&&K.ctx.resume().catch(()=>{}),Bt()}for(const i of["pointerdown","touchend","keydown"])window.addEventListener(i,Ct,{passive:!0});function Bt(){const i=K.ctx&&K.ctx.state!=="running",e=!Je||i;Ht.classList.toggle("hidden",!e),Ht.textContent=Je?"Tap to start audio":"Enable microphone"}Ht.addEventListener("click",async()=>{Ct(),Je||await _i(),Bt()});async function _i(){try{const i=await Fe.getInputStream();let e=K.inputs.keys().next().value;e==null&&(e=await Ys()),K.connectInputStream(e,i),Je=!0,Ae=Ws(i);try{const t=await Fe.enumerate();te.updateDevices(t),nt=new Set(t.inputs.map(s=>s.deviceId).filter(Boolean)),De.setDevices(t.inputs.filter(s=>s.deviceId),Ae),te.setInputDevice(e,Ae)}catch{}}catch(i){console.warn("Microphone unavailable:",i.message),Ht.textContent="Microphone blocked: check permissions"}}async function al(){var a,r;await Js();let i={inputs:[],outputs:[]};try{await Fe.requestPermission(),i=await Fe.enumerate()}catch(l){console.warn("Mic permission denied or unavailable:",l.message);try{i=await Fe.enumerate()}catch{}}te.updateDevices(i),Fe.listenForChanges(),Fe.onDevicesChanged=l=>Zr(l),nt=new Set(i.inputs.map(l=>l.deviceId).filter(Boolean));const e=i.inputs.length>0?i.inputs[0].deviceId:void 0,t=i.outputs.length>0?i.outputs[0].deviceId:void 0;await Ys(e),Je=[...K.inputs.values()].some(l=>l.stream),!Je&&i.inputs.length>0&&await _i();const s=K.inputs.get(Ke());Ae=Ws(s==null?void 0:s.stream)||e||null;const n=i.inputs.find(l=>["usb","wired"].includes(Kt(l)));n&&n.deviceId!==Ae&&await jt(n.deviceId),De.setDevices(i.inputs.filter(l=>l.deviceId),Ae),De.setChannelCount(K.getInputChannelCount(Ke()));const o=await wi(t);if(ol&&o!=null&&o!==-1){const l=K.toggleOutputMute(o);te.setOutputMuted(o,l)}Bt(),(r=(a=K.ctx)==null?void 0:a.addEventListener)==null||r.call(a,"statechange",Bt)}al();export{Ln as A,Qs as W};
