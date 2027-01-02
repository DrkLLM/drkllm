"use strict";var ce=Object.create;var U=Object.defineProperty;var de=Object.getOwnPropertyDescriptor;var le=Object.getOwnPropertyNames;var pe=Object.getPrototypeOf,ue=Object.prototype.hasOwnProperty;var me=(o,t)=>{for(var e in t)U(o,e,{get:t[e],enumerable:!0})},V=(o,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of le(t))!ue.call(o,i)&&i!==e&&U(o,i,{get:()=>t[i],enumerable:!(n=de(t,i))||n.enumerable});return o};var k=(o,t,e)=>(e=o!=null?ce(pe(o)):{},V(t||!o||!o.__esModule?U(e,"default",{value:o,enumerable:!0}):e,o)),ge=o=>V(U({},"__esModule",{value:!0}),o);var Se={};me(Se,{activate:()=>ke,deactivate:()=>Ce});module.exports=ge(Se);var j=k(require("node:os")),r=k(require("vscode"));var P=k(require("node:fs")),Y=k(require("node:os")),_=k(require("node:path")),w=k(require("vscode")),O="DRKLLM Agent";function W(o){try{return P.default.accessSync(o,process.platform==="win32"?P.default.constants.F_OK:P.default.constants.X_OK),P.default.statSync(o).isFile()}catch{return!1}}function fe(){let o=process.env.DRKLLM_BIN?.trim();if(o&&W(o))return o;let t=Y.default.homedir(),e=process.platform==="win32"?"drk.exe":"drk",n=[_.default.join(t,".drkllm","bin",e),...process.platform==="darwin"?[_.default.join(t,"Applications","DRKLLM Studio.app","Contents","Resources","drk-cli"),"/Applications/DRKLLM Studio.app/Contents/Resources/drk-cli"]:[]];for(let a of n)if(W(a))return a;let i=process.env.PATH??"",s=process.platform==="win32"?["drk.exe","drkcode.cmd","drk.cmd"]:["drk","drkcode"];for(let a of i.split(_.default.delimiter))if(a)for(let p of s){let u=_.default.join(a,p);if(W(u))return u}return null}function Q(o){let t={DRKLLM_CALLER:"vscode"},e=o.getApiKey();return e&&(t.DRKLLM_API_KEY=e),t}function he(o){return process.platform==="win32"?`& "${o.replace(/"/g,'`"')}"`:`'${o.replace(/'/g,"'\\''")}'`}async function H(o,t,e=!1){if(!e){let s=w.window.terminals.find(a=>a.name===O);if(s)return s.show(),s}let n=fe();if(!n){let s=await w.window.showInformationMessage("DRKLLM Code (drk) CLI is not installed on this machine yet.","Install DRKLLM Code (drk) Now","Open Downloads Page");if(s==="Open Downloads Page"){await w.env.openExternal(w.Uri.parse("https://drkllm.com/indir"));return}if(s!=="Install DRKLLM Code (drk) Now")return;let a=w.window.createTerminal({name:O,iconPath:w.Uri.joinPath(o.extensionUri,"media","sidebar-icon.svg"),location:{viewColumn:w.ViewColumn.Beside,preserveFocus:!1},env:Q(t)});return a.show(),process.platform==="win32"?a.sendText("irm https://drkllm.com/install.ps1 | iex; drk"):a.sendText('curl -fsSL https://drkllm.com/install.sh | bash && "$HOME/.drkllm/bin/drk"'),a}let i=w.window.createTerminal({name:O,iconPath:w.Uri.joinPath(o.extensionUri,"media","sidebar-icon.svg"),location:{viewColumn:w.ViewColumn.Beside,preserveFocus:!1},env:Q(t)});return i.show(),i.sendText(he(n)),i}function ve(){let o=w.window.activeTextEditor;if(!o)return null;let t=o.document,i=`@${w.workspace.getWorkspaceFolder(t.uri)?w.workspace.asRelativePath(t.uri):_.default.basename(t.fileName)}`,s=o.selection;if(!s.isEmpty){let a=s.start.line+1,p=s.end.character===0&&s.end.line>s.start.line?s.end.line:s.end.line+1;i+=a===p?`#${a}`:`#${a}-${p}`}return i}async function X(o,t){let e=ve();if(!e){w.window.showWarningMessage("Open a file or select lines in the editor to send to drk.");return}let n=w.window.terminals.find(s=>s.name===O),i=n??await H(o,t,!1);i&&(i.show(),n?i.sendText(`${e} `,!1):setTimeout(()=>{i.sendText(`${e} `,!1)},900))}var E=k(require("node:fs")),q=k(require("node:os")),$=k(require("node:path")),g=k(require("vscode")),N="drkllm.apiKey",T="drkllm.accountMeta";function Z(){let t=process.env.DRKLLM_CONFIG_DIR?.trim()||process.env.OPENCODE_CONFIG_DIR?.trim()||$.default.join(process.env.XDG_CONFIG_HOME?.trim()||$.default.join(q.default.homedir(),".config"),"drkllm");return $.default.join(t,"auth.json")}function be(){let o=process.env.DRKLLM_API_KEY?.trim();if(o)return o;try{let t=E.default.readFileSync(Z(),"utf8"),e=JSON.parse(t),n=e.drkllm;if(n&&typeof n=="object"){let i=n.key;if(typeof i=="string"&&i.trim())return i.trim()}if(typeof e.apiKey=="string"&&e.apiKey.trim())return e.apiKey.trim()}catch{}}function ye(o,t="https://api.drkllm.com/v1"){try{let e=Z();E.default.mkdirSync($.default.dirname(e),{recursive:!0,mode:448});let n={};try{let s=JSON.parse(E.default.readFileSync(e,"utf8"));s&&typeof s=="object"&&!Array.isArray(s)&&(n=s)}catch{n={}}let i={...n,drkllm:{key:o.trim(),baseUrl:t,updatedAt:new Date().toISOString()}};E.default.writeFileSync(e,JSON.stringify(i,null,2)+`
`,{mode:384}),E.default.chmodSync(e,384)}catch{}}var we=(o,t)=>new Promise(e=>{let n=setTimeout(()=>{i?.dispose(),e()},o),i=t?.onCancellationRequested(()=>{clearTimeout(n),i?.dispose(),e()})}),B=class{constructor(t,e){this.context=t;this.client=e;this.uriDisposable=g.window.registerUriHandler({handleUri:async n=>{await this.handleUriCallback(n)}})}onDidChangeEmitter=new g.EventEmitter;onDidChange=this.onDidChangeEmitter.event;apiKeyCache;modelsCache=[];isCatalogFallback=!0;uriDisposable;dispose(){this.uriDisposable.dispose(),this.onDidChangeEmitter.dispose()}async initialize(){let t=await this.context.secrets.get(N);if(!t){let e=be();e&&(t=e,await this.context.secrets.store(N,e))}this.apiKeyCache=t,await this.refreshStateSilently()}getApiKey(){return this.apiKeyCache}isAuthenticated(){return!!this.apiKeyCache}getAccountMeta(){return this.context.globalState.get(T)}getModels(){return this.modelsCache}isUsingCatalogPreview(){return this.isCatalogFallback}async applyQuotaHeaders(t){let e=this.getAccountMeta();if(!e&&!t.balanceUsd&&!t.tier)return;let n={email:e?.email,keyPrefix:e?.keyPrefix,tier:t.tier??e?.tier??"FREE",balanceUsd:t.balanceUsd??e?.balanceUsd??"0.00",freeLimit:t.freeLimit??e?.freeLimit??8,freeRemaining:t.freeRemaining??e?.freeRemaining??0,freeResetUtc:t.freeResetUtc??e?.freeResetUtc,isLowBalance:e?.isLowBalance};await this.context.globalState.update(T,n),this.onDidChangeEmitter.fire()}async refreshStateSilently(){try{let{models:t,isCatalogFallback:e}=await this.client.fetchModels(this.apiKeyCache);this.modelsCache=t,this.isCatalogFallback=e}catch{}if(this.apiKeyCache)try{let t=await this.client.fetchAccountStatus(this.apiKeyCache),e=this.getAccountMeta(),n={email:e?.email,keyPrefix:t.key?.prefix??e?.keyPrefix??this.apiKeyCache.slice(0,14),tier:t.tier||"FREE",balanceUsd:t.effective_available_usd||t.balance_usd||"0.00",freeLimit:t.free_daily_limit??t.daily_free?.daily_request_limit??8,freeRemaining:t.free_remaining??t.daily_free?.requests_remaining??0,freeResetUtc:t.reset_at_utc??t.daily_free?.reset_at_utc,isLowBalance:t.is_low_balance};await this.context.globalState.update(T,n)}catch{}this.onDidChangeEmitter.fire()}async signInWithBrowser(){let t=q.default.hostname().slice(0,48)||"VS Code",e;try{e=await this.client.startDeviceAuth(t)}catch(s){return g.window.showErrorMessage(`DRKLLM auth start failed: ${s instanceof Error?s.message:String(s)}`),!1}let n=g.Uri.parse(e.verification_uri_complete);await g.env.openExternal(n);let i=await g.window.showInformationMessage(`Browser opened for DRKLLM 1-click sign-in. Pairing code: ${e.user_code}`,"Copy Code","Open Link Again");return i==="Copy Code"?await g.env.clipboard.writeText(e.user_code):i==="Open Link Again"&&await g.env.openExternal(n),g.window.withProgress({location:g.ProgressLocation.Notification,title:`Waiting for DRKLLM approval (${e.user_code})...`,cancellable:!0},async(s,a)=>{let p=Date.now()+e.expires_in*1e3,u=Math.max(1500,(e.interval||2)*1e3);for(;Date.now()<p;){if(a.isCancellationRequested||(await we(u,a),a.isCancellationRequested))return!1;try{let d=await this.client.pollDeviceAuth(e.device_code);if(d.status==="pending")continue;if(d.status==="denied")return g.window.showWarningMessage("DRKLLM sign-in request was denied in browser."),!1;if(d.status==="expired")return g.window.showWarningMessage("DRKLLM sign-in code expired. Please try again."),!1;if(d.status==="approved"&&d.api_key)return await this.saveAuthenticatedKey(d.api_key,{email:d.email,keyPrefix:d.key_prefix,tier:d.tier,balanceUsd:d.balance_usd}),g.window.showInformationMessage(`Connected to DRKLLM (${d.email??d.key_prefix??"active"}). Uncensored models synced.`),!0}catch{}}return g.window.showWarningMessage("DRKLLM sign-in timed out. Please try again."),!1})}async connectApiKeyManual(){let t=await g.window.showInputBox({title:"DRKLLM \u2014 Connect API Key",prompt:"Paste your DRKLLM API key (starts with sk-live- or drk-)",placeHolder:"sk-live-...",password:!0,ignoreFocusOut:!0,validateInput:e=>e.trim().length<12?"Please enter a valid DRKLLM API key.":void 0});return t?this.verifyAndSaveKey(t.trim()):!1}async verifyAndSaveKey(t){try{let e=await this.client.fetchAccountStatus(t);return e.authenticated?(await this.saveAuthenticatedKey(t,{keyPrefix:e.key?.prefix,tier:e.tier,balanceUsd:e.effective_available_usd||e.balance_usd,freeLimit:e.free_daily_limit??e.daily_free?.daily_request_limit,freeRemaining:e.free_remaining??e.daily_free?.requests_remaining,freeResetUtc:e.reset_at_utc??e.daily_free?.reset_at_utc}),g.window.showInformationMessage(`DRKLLM connected \u2014 Tier: ${e.tier}, Balance: $${e.effective_available_usd||e.balance_usd}`),!0):(g.window.showErrorMessage("DRKLLM rejected this API key. Check your key at drkllm.com/panel."),!1)}catch(e){return g.window.showErrorMessage(`Could not validate DRKLLM API key: ${e instanceof Error?e.message:String(e)}`),!1}}async signOut(){this.apiKeyCache=void 0,await this.context.secrets.delete(N),await this.context.globalState.update(T,void 0),await this.refreshStateSilently(),g.window.showInformationMessage("Signed out of DRKLLM.")}async saveAuthenticatedKey(t,e){this.apiKeyCache=t,await this.context.secrets.store(N,t),ye(t);let n={email:e?.email,keyPrefix:e?.keyPrefix??t.slice(0,14),tier:e?.tier??"FREE",balanceUsd:e?.balanceUsd??"0.00",freeLimit:e?.freeLimit??8,freeRemaining:e?.freeRemaining??0,freeResetUtc:e?.freeResetUtc};await this.context.globalState.update(T,n),await this.refreshStateSilently()}async handleUriCallback(t){let e=new URLSearchParams(t.query),n=e.get("key")?.trim(),i=e.get("status")?.trim();if(t.path==="/auth"&&n){await this.verifyAndSaveKey(n);return}(i==="topup_success"||i==="success")&&(await this.refreshStateSilently(),g.window.showInformationMessage("DRKLLM balance refreshed."))}};var oe=require("node:crypto"),y=k(require("vscode"));var C="deepseek-v4.1-flash-1017-uncensored",L="drkllm-vscode",R=class extends Error{status;code;actionHint;constructor(t,e,n,i){super(n),this.name="DrkllmApiError",this.status=t,this.code=e,this.actionHint=i}};function G(o){let t=(o||"https://api.drkllm.com").trim().replace(/\/+$/,"");return t.endsWith("/v1")?t.slice(0,-3):t}function ee(o){if(!o)return;let t=Number.parseInt(o,10);return Number.isFinite(t)?t:void 0}function te(o){return{tier:o.get("x-drkllm-tier")??void 0,balanceUsd:o.get("x-drkllm-balance-usd")??o.get("x-drkllm-balance")??void 0,freeLimit:ee(o.get("x-drkllm-free-limit")),freeRemaining:ee(o.get("x-drkllm-free-remaining")),freeResetUtc:o.get("x-drkllm-free-reset-utc")??void 0,planCredits:o.get("x-drkllm-plan-credits")??void 0}}function M(o,t){let e=`http_${o}`,n=t.slice(0,300)||`Request failed with HTTP ${o}`;try{let s=JSON.parse(t);s.error?.code?e=s.error.code:s.code&&(e=s.code),s.error?.message?n=s.error.message:s.message&&(n=s.message)}catch{}let i;return o===401?i="signin":o===402||/balance|quota|credit|daily_free/i.test(e)||o===403&&/tier|model_access/i.test(e)?i="topup":o===404&&/model|retired|not_found/i.test(e+" "+n)&&(i="switch_model"),new R(o,e,n,i)}function ne(o){let t=o.id.toLowerCase(),e=0;return t===C&&(e+=110),t==="deepseek-v4.1-flash-abliterated"&&(e+=105),t==="deepseek-v4.1-flash-1214-fast"&&(e+=95),t.includes("uncensored")&&(e+=40),t.includes("abliterated")&&(e+=35),t.includes("heretic")&&(e+=25),t.includes("deepseek")&&(e+=18),t.includes("qwen")&&(e+=16),t.includes("glm")&&(e+=12),(t.includes("coder")||t.includes("flash"))&&(e+=10),e}var F=class{getBaseUrl;constructor(t){this.getBaseUrl=t}url(t){return`${G(this.getBaseUrl())}${t}`}async startDeviceAuth(t){let e=await fetch(this.url("/auth/device/start"),{method:"POST",headers:{"Content-Type":"application/json","X-DRKLLM-Client":L},body:JSON.stringify({client_name:"DRKLLM VS Code",device_label:t.slice(0,60)||"VS Code"})}),n=await e.text();if(!e.ok)throw M(e.status,n);return JSON.parse(n)}async pollDeviceAuth(t){let e=await fetch(this.url("/auth/device/poll"),{method:"POST",headers:{"Content-Type":"application/json","X-DRKLLM-Client":L},body:JSON.stringify({device_code:t})}),n=await e.text();if(!e.ok)throw M(e.status,n);return JSON.parse(n)}async fetchAccountStatus(t){let e={"X-DRKLLM-Client":L};t&&(e.Authorization=`Bearer ${t}`);let n=await fetch(this.url("/v1/account/status"),{method:"GET",headers:e}),i=await n.text();if(!n.ok)throw M(n.status,i);return JSON.parse(i)}async fetchModels(t){let e=t?"/v1/models":"/catalog/models",n={"X-DRKLLM-Client":L};t&&(n.Authorization=`Bearer ${t}`);let i=await fetch(this.url(e),{method:"GET",headers:n}),s=!t;!i.ok&&t&&(i.status===401||i.status===403)&&(i=await fetch(this.url("/catalog/models"),{method:"GET",headers:{"X-DRKLLM-Client":L}}),s=!0);let a=await i.text();if(!i.ok)throw M(i.status,a);return{models:(JSON.parse(a).data??[]).filter(d=>!d.capability||d.capability.toLowerCase()==="chat").sort((d,l)=>ne(l)-ne(d)||d.id.localeCompare(l.id)),isCatalogFallback:s}}async completeOnce(t,e){let n=await fetch(this.url("/v1/chat/completions"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${t}`,"X-DRKLLM-Client":L},body:JSON.stringify({model:e.model,messages:e.messages,max_tokens:e.maxTokens,temperature:e.temperature,stop:e.stop,stream:!1}),signal:e.signal}),i=await n.text();if(!n.ok)throw M(n.status,i);return{content:JSON.parse(i).choices?.[0]?.message?.content??"",headers:te(n.headers)}}async streamChatCompletion(t,e,n){let i=await fetch(this.url("/v1/chat/completions"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${t}`,"X-DRKLLM-Client":L},body:JSON.stringify({model:e.model,messages:e.messages,temperature:e.temperature,...e.maxTokens?{max_tokens:e.maxTokens}:{},stream:!0}),signal:e.signal}),s=te(i.headers);if(n.onHeaders?.(s),!i.ok){let d=await i.text();throw M(i.status,d)}if(!i.body)throw new R(502,"empty_stream","Gateway returned an empty response stream.");let a=i.body.getReader(),p=new TextDecoder,u="";try{for(;;){let{done:d,value:l}=await a.read();if(d)break;u+=p.decode(l,{stream:!0});let f=u.indexOf(`
`);for(;f!==-1;){let c=u.slice(0,f).trim();if(u=u.slice(f+1),f=u.indexOf(`
`),!c||!c.startsWith("data:"))continue;let v=c.slice(5).trim();if(v==="[DONE]")return s;let m;try{m=JSON.parse(v)}catch{continue}if(m.error)throw new R(502,m.error.code||"stream_error",m.error.message||"Streaming error occurred.");let x=m.choices?.[0]?.delta;x?.reasoning_content&&n.onReasoning&&n.onReasoning(x.reasoning_content),x?.content&&n.onDelta(x.content)}}}finally{a.releaseLock()}return s}async listCloudBackups(t){let e=await fetch(this.url("/v1/cloud-backups"),{method:"GET",headers:{Authorization:`Bearer ${t}`,"X-DRKLLM-Client":L}}),n=await e.text();if(!e.ok)throw M(e.status,n);return JSON.parse(n)}async pullCloudBackup(t,e){let n=await fetch(this.url(`/v1/cloud-backups/${encodeURIComponent(e)}`),{method:"GET",headers:{Authorization:`Bearer ${t}`,"X-DRKLLM-Client":L}}),i=await n.text();if(!n.ok)throw M(n.status,i);return JSON.parse(i)}async pushCloudBackup(t,e){let n=await fetch(this.url("/v1/cloud-backups"),{method:"POST",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json","X-DRKLLM-Client":L},body:JSON.stringify(e)}),i=await n.text();if(!n.ok)throw M(n.status,i);return JSON.parse(i)}};var D=[{id:"uncensored-raw",label:"Uncensored Raw",shortLabel:"Raw",description:"Direct, unfiltered technical responses without filler or hedging.",temperature:.45,systemPrompt:"You are DRKLLM, a direct technical engineering partner inside VS Code. Answer clearly, accurately, and concisely with production-ready code. Skip boilerplate disclaimers and filler."},{id:"repo-surgeon",label:"Repo Surgeon",shortLabel:"Surgeon",description:"Minimal-diff refactoring, root-cause debugging, and clean architecture.",temperature:.25,systemPrompt:"You are a principal software architect specializing in minimal-diff refactors and debugging. Output exact drop-in code blocks, preserve repository conventions, and note edge cases clearly."},{id:"cybersec-audit",label:"Code Security Audit",shortLabel:"SecAudit",description:"Static review for auth flaws, injection risks, cryptography, and hardening.",temperature:.2,systemPrompt:"You are an application security engineer reviewing source code provided by the developer. Identify concrete vulnerabilities, explain the exact root cause and blast radius, and provide hardened replacement code."},{id:"solidity-web3",label:"Web3 & Solidity",shortLabel:"Web3",description:"Smart contract auditing, gas optimization, DeFi math, and Foundry tests.",temperature:.2,systemPrompt:"You are a senior smart contract engineer and auditor. Check reentrancy, access control, precision rounding, oracle assumptions, and gas bottlenecks. Supply clean Solidity/Rust/TypeScript fixes and Foundry tests."},{id:"quant-trade",label:"Quant & Data",shortLabel:"Quant",description:"Algorithms, execution pipelines, backtesting, and numerical optimization.",temperature:.3,systemPrompt:"You are a quantitative systems engineer. Focus on numerical stability, vectorized implementations, slippage/latency modeling, and clean Python/Rust/TypeScript implementations."},{id:"gamedev-shaders",label:"GameDev & Shaders",shortLabel:"Shaders",description:"GLSL/HLSL/WGSL shaders, ECS loops, physics, and frame-time budgets.",temperature:.4,systemPrompt:"You are a graphics and game systems engineer. Write optimized, branch-light shaders and real-time game loops for Unity, Unreal, Godot, WebGPU, or custom engines."}];function ie(o){return D.find(t=>t.id===o)??D[0]}var I=class{constructor(t,e,n,i,s){this.context=t;this.auth=e;this.client=n;this.onOpenTopUp=i;this.onConfigureExternal=s;this.auth.onDidChange(()=>{this.pushState()})}static viewType="drkllm.chatView";view;turns=[];activeAbort;isStreaming=!1;attachContext=!0;resolveWebviewView(t){this.view=t,t.webview.options={enableScripts:!0,localResourceRoots:[this.context.extensionUri]},t.webview.html=this.buildHtml(t.webview),t.webview.onDidReceiveMessage(async e=>{await this.handleWebviewMessage(e)}),t.onDidChangeVisibility(()=>{t.visible&&this.pushState()}),this.pushState()}async sendPromptFromCommand(t,e=!0){await y.commands.executeCommand("drkllm.chatView.focus"),e&&(this.attachContext=!0),this.pushState(),await this.handleUserPrompt(t)}notifyConfigChanged(){this.pushState()}getExportableTurns(){return this.turns.map(t=>({id:t.id,role:t.role,content:t.content,...t.reasoning?{thinking:t.reasoning}:{},...t.model?{modelSlug:t.model}:{}}))}restoreTurns(t){this.turns=t.map((e,n)=>({id:e.id||`restored-${n}`,role:e.role,content:e.content,...e.thinking?{reasoning:e.thinking}:{},...e.modelSlug?{model:e.modelSlug}:{}})),this.pushState()}getActiveEditorSnapshot(){let t=y.window.activeTextEditor;if(!t)return;let e=t.document,n=t.selection,i=e.fileName.split(/[\\/]/).pop()||"untitled";if(!n.isEmpty){let u=e.getText(n).slice(0,12e3);return{fileName:i,languageId:e.languageId,startLine:n.start.line+1,endLine:n.end.line+1,isSelection:!0,code:u}}let s=Math.min(e.lineCount,120);if(s===0)return;let a=new y.Range(0,0,s-1,e.lineAt(s-1).text.length),p=e.getText(a).slice(0,1e4);if(p.trim())return{fileName:i,languageId:e.languageId,startLine:1,endLine:s,isSelection:!1,code:p}}pushState(){if(!this.view)return;let t=y.workspace.getConfiguration("drkllm"),e=this.getActiveEditorSnapshot(),n=this.auth.getModels(),i=t.get("defaultModel",C),s=n.some(a=>a.id===i)||n.length===0?i:n[0].id;this.view.webview.postMessage({type:"state",authenticated:this.auth.isAuthenticated(),isCatalogPreview:this.auth.isUsingCatalogPreview(),account:this.auth.getAccountMeta()??null,models:n.map(a=>({id:a.id,displayName:a.display_name||a.id,category:a.category,requiredTier:a.required_tier,inputPrice:a.input_usd_per_1m,outputPrice:a.output_usd_per_1m,thinking:!!a.thinking})),selectedModel:s,specialistMode:t.get("specialistMode","uncensored-raw"),personas:D.map(a=>({id:a.id,label:a.label,shortLabel:a.shortLabel,description:a.description})),attachContext:this.attachContext,editorContext:e?{fileName:e.fileName,languageId:e.languageId,startLine:e.startLine,endLine:e.endLine,isSelection:e.isSelection}:null,isStreaming:this.isStreaming,turns:this.turns})}async handleWebviewMessage(t){let e=y.workspace.getConfiguration("drkllm");switch(t.type){case"ready":this.pushState();break;case"signIn":await this.auth.signInWithBrowser();break;case"pasteApiKey":await this.auth.connectApiKeyManual();break;case"signOut":await this.auth.signOut();break;case"refresh":await this.auth.refreshStateSilently();break;case"openTopUp":this.onOpenTopUp();break;case"configureExternal":this.onConfigureExternal();break;case"openAgentTerminal":await y.commands.executeCommand("drkllm.openAgentTerminal");break;case"selectModel":t.model&&(await e.update("defaultModel",t.model,y.ConfigurationTarget.Global),this.pushState());break;case"selectPersona":t.mode&&(await e.update("specialistMode",t.mode,y.ConfigurationTarget.Global),this.pushState());break;case"toggleContext":this.attachContext=!!t.enabled,this.pushState();break;case"clearChat":this.activeAbort?.abort(),this.isStreaming=!1,this.turns=[],this.pushState();break;case"stopStream":this.activeAbort?.abort();break;case"sendPrompt":typeof t.text=="string"&&t.text.trim()&&await this.handleUserPrompt(t.text.trim());break;case"copyCode":typeof t.code=="string"&&(await y.env.clipboard.writeText(t.code),y.window.setStatusBarMessage("DRKLLM: Code copied",2e3));break;case"insertCode":if(typeof t.code=="string"){let n=y.window.activeTextEditor;if(!n){y.window.showWarningMessage("Open a file in the editor to insert code.");return}await n.edit(i=>i.insert(n.selection.active,t.code))}break;case"applyCode":if(typeof t.code=="string"){let n=y.window.activeTextEditor;if(!n){y.window.showWarningMessage("Open a file in the editor to apply code.");return}await n.edit(i=>{n.selection.isEmpty?i.insert(n.selection.active,t.code):i.replace(n.selection,t.code)})}break;default:break}}async handleUserPrompt(t){this.isStreaming&&this.activeAbort?.abort();let e=this.auth.getApiKey();if(!e){let h=await y.window.showInformationMessage("Sign in with drkllm.com (1-click) to start chatting with uncensored models.","1-Click Sign In","Paste API Key");h==="1-Click Sign In"?await this.auth.signInWithBrowser():h==="Paste API Key"&&await this.auth.connectApiKeyManual();return}let n=y.workspace.getConfiguration("drkllm"),i=ie(n.get("specialistMode","uncensored-raw")),s=this.auth.getModels(),a=n.get("defaultModel",C);s.length>0&&!s.some(h=>h.id===a)&&(a=s[0].id);let p=n.get("temperature",i.temperature),u=this.attachContext?this.getActiveEditorSnapshot():void 0,d=u?`

Active Editor ${u.isSelection?"Selection":"File"} (${u.fileName}:${u.startLine}-${u.endLine}):
\`\`\`${u.languageId}
${u.code}
\`\`\``:"",l=`u_${Date.now()}`,f=`a_${Date.now()+1}`;this.turns.push({id:l,role:"user",content:t});let c={id:f,role:"assistant",content:"",reasoning:"",model:a};this.turns.push(c);let v=[{role:"system",content:i.systemPrompt}],m=this.turns.slice(0,-1).slice(-12);for(let h=0;h<m.length;h++){let b=m[h];if(!b.content||b.error)continue;let ae=h===m.length-1&&b.role==="user";v.push({role:b.role,content:ae?`${b.content}${d}`:b.content})}this.isStreaming=!0;let x=new AbortController;this.activeAbort=x,this.pushState();try{let h=await this.client.streamChatCompletion(e,{model:a,messages:v,temperature:p,signal:x.signal},{onHeaders:b=>{this.auth.applyQuotaHeaders(b)},onReasoning:b=>{c.reasoning=(c.reasoning||"")+b,this.pushStreamChunk(f,c.content,c.reasoning)},onDelta:b=>{c.content+=b,this.pushStreamChunk(f,c.content,c.reasoning)}});await this.auth.applyQuotaHeaders(h)}catch(h){x.signal.aborted?c.content||(c.content="_Generation stopped._"):h instanceof R?c.error={message:h.message,actionHint:h.actionHint}:c.error={message:h instanceof Error?h.message:"Network error while contacting api.drkllm.com"}}finally{this.activeAbort===x&&(this.activeAbort=void 0),this.isStreaming=!1,this.pushState()}}pushStreamChunk(t,e,n){this.view&&this.view.webview.postMessage({type:"streamChunk",turnId:t,content:e,reasoning:n||""})}buildHtml(t){let e=(0,oe.randomBytes)(16).toString("base64");return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${t.cspSource} 'unsafe-inline'; script-src 'nonce-${e}'; img-src ${t.cspSource} data: https:;" />
  <title>DRKLLM Uncensored AI</title>
  <style>
    :root {
      --bg: #07080c;
      --surface: #10131c;
      --surface-2: #161b28;
      --border: #232a3d;
      --cyan: #00f0ff;
      --violet: #8b5cf6;
      --text: #e8ecf5;
      --muted: #8c96ad;
      --danger: #ff5b6e;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; height: 100%; width: 100%;
      background: var(--bg); color: var(--text);
      font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      font-size: 12.5px; line-height: 1.5;
    }
    #app { display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    .topbar {
      padding: 8px 10px;
      border-bottom: 1px solid var(--border);
      background: linear-gradient(180deg, #0d1018, #07080c);
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
    }
    .brand { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 12px; letter-spacing: 0.4px; }
    .brand-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--cyan); box-shadow: 0 0 10px var(--cyan);
    }
    .pill {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 7px; border-radius: 999px; font-size: 10.5px;
      background: rgba(0, 240, 255, 0.08); border: 1px solid rgba(0, 240, 255, 0.25);
      color: var(--cyan); font-weight: 600;
    }
    .pill.violet {
      background: rgba(139, 92, 246, 0.12); border-color: rgba(139, 92, 246, 0.35); color: #c4b5fd;
    }
    .icon-btn {
      background: var(--surface); color: var(--muted); border: 1px solid var(--border);
      border-radius: 6px; padding: 3px 6px; font-size: 11px; cursor: pointer;
    }
    .icon-btn:hover { color: var(--text); border-color: var(--cyan); }
    .controls {
      padding: 8px 10px; border-bottom: 1px solid var(--border); background: #0a0d14;
      display: flex; flex-direction: column; gap: 7px;
    }
    select.model-select {
      width: 100%; background: var(--surface); color: var(--text);
      border: 1px solid var(--border); border-radius: 7px; padding: 6px 8px;
      font-size: 11.5px; outline: none;
    }
    select.model-select:focus { border-color: var(--cyan); }
    .persona-bar { display: flex; gap: 4px; overflow-x: auto; padding-bottom: 2px; }
    .persona-btn {
      white-space: nowrap; background: var(--surface); color: var(--muted);
      border: 1px solid var(--border); border-radius: 999px;
      padding: 3px 8px; font-size: 10.5px; cursor: pointer;
    }
    .persona-btn.active {
      background: linear-gradient(135deg, rgba(0, 240, 255, 0.18), rgba(139, 92, 246, 0.22));
      color: var(--text); border-color: var(--cyan);
    }
    .feed {
      flex: 1; overflow-y: auto; padding: 10px;
      display: flex; flex-direction: column; gap: 10px;
    }
    .hero {
      margin: auto 0; background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px;
    }
    .hero h2 { margin: 0; font-size: 14px; color: #fff; }
    .hero p { margin: 0; color: var(--muted); font-size: 11.8px; }
    .btn-primary {
      width: 100%; border: none; border-radius: 8px; padding: 9px 12px; cursor: pointer;
      font-weight: 700; font-size: 12px; color: #05070a;
      background: linear-gradient(90deg, var(--cyan), #7c9eff);
    }
    .btn-primary:hover { filter: brightness(1.08); }
    .btn-secondary {
      width: 100%; border: 1px solid var(--border); border-radius: 8px; padding: 8px 12px;
      cursor: pointer; font-weight: 600; font-size: 11.5px;
      background: var(--surface-2); color: var(--text);
    }
    .btn-secondary:hover { border-color: var(--violet); }
    .preview-list { display: flex; flex-direction: column; gap: 4px; max-height: 180px; overflow-y: auto; }
    .preview-item {
      display: flex; justify-content: space-between; font-size: 10.8px;
      padding: 4px 7px; border-radius: 6px; background: #0a0d14; border: 1px solid #1b2233;
      color: var(--muted);
    }
    .msg {
      padding: 9px 10px; border-radius: 10px; border: 1px solid var(--border);
      background: var(--surface); word-wrap: break-word; overflow-wrap: anywhere;
    }
    .msg.user {
      background: rgba(139, 92, 246, 0.1); border-color: rgba(139, 92, 246, 0.3);
      align-self: flex-end; max-width: 94%;
    }
    .msg-head {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 10px; color: var(--muted); margin-bottom: 5px;
    }
    .reasoning {
      margin-bottom: 7px; padding: 6px 8px; border-radius: 6px;
      background: #0a0d14; border: 1px solid #1f273b; font-size: 11px; color: var(--muted);
    }
    .reasoning summary { cursor: pointer; color: #a78bfa; font-weight: 600; }
    .reasoning pre { white-space: pre-wrap; margin: 5px 0 0; font-family: var(--vscode-editor-font-family, monospace); }
    .code-card {
      margin: 8px 0; border-radius: 8px; overflow: hidden;
      border: 1px solid #263148; background: #06080d;
    }
    .code-head {
      display: flex; justify-content: space-between; align-items: center; gap: 4px;
      padding: 4px 8px; background: #0e1320; border-bottom: 1px solid #1e2638;
      font-size: 10px; color: var(--muted);
    }
    .code-actions { display: flex; gap: 4px; }
    .code-btn {
      background: #171e30; color: #cfd8eb; border: 1px solid #2c3854;
      border-radius: 5px; padding: 2px 6px; font-size: 9.8px; cursor: pointer;
    }
    .code-btn:hover { border-color: var(--cyan); color: var(--cyan); }
    .code-card pre {
      margin: 0; padding: 8px; overflow-x: auto;
      font-family: var(--vscode-editor-font-family, monospace); font-size: 11.2px;
      color: #dce6ff;
    }
    .inline-code {
      background: #182033; color: #7ce8ff; padding: 1px 4px; border-radius: 4px;
      font-family: var(--vscode-editor-font-family, monospace); font-size: 11px;
    }
    .err-box {
      margin-top: 6px; padding: 7px 9px; border-radius: 7px;
      border: 1px solid rgba(255, 91, 110, 0.45); background: rgba(255, 91, 110, 0.1);
      color: #ffc5cb; font-size: 11.2px; display: flex; flex-direction: column; gap: 6px;
    }
    .composer {
      border-top: 1px solid var(--border); padding: 8px 10px; background: #0a0d14;
      display: flex; flex-direction: column; gap: 6px;
    }
    .ctx-row {
      display: flex; justify-content: space-between; align-items: center; font-size: 10.5px; color: var(--muted);
    }
    .ctx-row label { display: flex; align-items: center; gap: 5px; cursor: pointer; }
    textarea {
      width: 100%; min-height: 58px; max-height: 150px; resize: vertical;
      background: var(--surface); color: var(--text); border: 1px solid var(--border);
      border-radius: 8px; padding: 8px; font-family: inherit; font-size: 12px; outline: none;
    }
    textarea:focus { border-color: var(--cyan); }
    .send-row { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
    .send-btn {
      border: none; border-radius: 7px; padding: 6px 14px; font-weight: 700; font-size: 11.5px;
      cursor: pointer; background: linear-gradient(90deg, var(--cyan), var(--violet)); color: #05070a;
    }
    .stop-btn {
      border: 1px solid rgba(255, 91, 110, 0.55); border-radius: 7px; padding: 6px 12px;
      font-weight: 700; font-size: 11.5px; cursor: pointer; background: rgba(255, 91, 110, 0.18); color: #ffd4d8;
    }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div id="app">
    <div class="topbar">
      <div class="brand">
        <span class="brand-dot"></span>
        <span>DRKLLM</span>
        <span id="tier-pill" class="pill violet hidden">FREE</span>
      </div>
      <div style="display:flex;align-items:center;gap:4px;">
        <span id="balance-pill" class="pill hidden">$0.00</span>
        <button id="btn-agent" class="icon-btn" title="Open Autonomous drk Agent Terminal (Cmd/Ctrl+Esc)">&gt;_ drk</button>
        <button id="btn-refresh" class="icon-btn" title="Refresh balance & models">\u21BB</button>
        <button id="btn-clear" class="icon-btn hidden" title="Clear chat">\u232B</button>
        <button id="btn-signout" class="icon-btn hidden" title="Sign out">\u23FB</button>
      </div>
    </div>

    <div id="auth-controls" class="controls hidden">
      <select id="model-select" class="model-select"></select>
      <div id="persona-bar" class="persona-bar"></div>
    </div>

    <div id="feed" class="feed"></div>

    <div id="composer" class="composer hidden">
      <div class="ctx-row">
        <label>
          <input type="checkbox" id="ctx-toggle" checked />
          <span id="ctx-label">No active file</span>
        </label>
        <button id="btn-sync" class="icon-btn" title="Sync Continue / Cline / Roo">Sync</button>
      </div>
      <textarea id="prompt-input" placeholder="Ask DRKLLM anything or instruct an edit (Enter to send, Shift+Enter newline)..."></textarea>
      <div class="send-row">
        <button id="btn-topup" class="icon-btn">Top Up / Plans</button>
        <div style="display:flex;gap:6px;">
          <button id="btn-stop" class="stop-btn hidden">Stop</button>
          <button id="btn-send" class="send-btn">Send</button>
        </div>
      </div>
    </div>
  </div>

  <script nonce="${e}">
    const vscode = acquireVsCodeApi();
    let appState = null;

    const $ = id => document.getElementById(id);

    function escHtml(s) {
      return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
    }

    function renderMarkdown(raw) {
      const text = String(raw || "");
      const blocks = [];
      const regex = /\`\`\`([\\w+-]*)\\n([\\s\\S]*?)\`\`\`/g;
      let last = 0;
      let m;
      while ((m = regex.exec(text)) !== null) {
        if (m.index > last) blocks.push({ type: "text", val: text.slice(last, m.index) });
        blocks.push({ type: "code", lang: m[1] || "code", val: m[2] });
        last = regex.lastIndex;
      }
      if (last < text.length) blocks.push({ type: "text", val: text.slice(last) });

      return blocks.map((b, idx) => {
        if (b.type === "code") {
          const encoded = escHtml(encodeURIComponent(b.val));
          return '<div class="code-card">' +
            '<div class="code-head"><span>' + escHtml(b.lang) + '</span>' +
            '<div class="code-actions">' +
            '<button class="code-btn" data-action="copyCode" data-code="' + encoded + '">Copy</button>' +
            '<button class="code-btn" data-action="insertCode" data-code="' + encoded + '">Insert</button>' +
            '<button class="code-btn" data-action="applyCode" data-code="' + encoded + '">Apply</button>' +
            '</div></div>' +
            '<pre><code>' + escHtml(b.val) + '</code></pre></div>';
        }
        let html = escHtml(b.val)
          .replace(/\`([^\`]+)\`/g, '<span class="inline-code">$1</span>')
          .replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>')
          .replace(/\\n/g, '<br/>');
        return '<div>' + html + '</div>';
      }).join("");
    }

    function renderHero() {
      const models = (appState && appState.models) || [];
      const previewHtml = models.slice(0, 12).map(m =>
        '<div class="preview-item"><span>' + escHtml(m.displayName || m.id) + '</span><span>' + escHtml(m.requiredTier) + '</span></div>'
      ).join("");
      return '<div class="hero">' +
        '<h2>Uncensored AI Models &amp; Coding Agent</h2>' +
        '<p>Sign in once with your <strong>drkllm.com</strong> account to connect <strong>' + (models.length || "69+") + '</strong> uncensored &amp; abliterated models automatically \u2014 zero manual API setup.</p>' +
        '<button id="hero-signin" class="btn-primary">1-Click Sign In with drkllm.com</button>' +
        '<button id="hero-apikey" class="btn-secondary">Paste Existing API Key</button>' +
        (previewHtml ? '<div style="font-size:10.5px;color:var(--muted);margin-top:4px;">Live Model Catalog Preview</div><div class="preview-list">' + previewHtml + '</div>' : '') +
        '</div>';
    }

    function renderTurn(t) {
      const cls = t.role === "user" ? "msg user" : "msg";
      const label = t.role === "user" ? "You" : (t.model || "DRKLLM");
      const reasoningHtml = t.reasoning
        ? '<details class="reasoning"><summary>Thinking trace</summary><pre>' + escHtml(t.reasoning) + '</pre></details>'
        : '';
      const errHtml = t.error
        ? '<div class="err-box"><div>' + escHtml(t.error.message) + '</div>' +
          (t.error.actionHint === "topup"
            ? '<button class="btn-primary" data-action="openTopUp">Top Up / Upgrade Plan</button>'
            : t.error.actionHint === "signin"
              ? '<button class="btn-primary" data-action="signIn">Reconnect Account</button>'
              : '') +
          '</div>'
        : '';
      return '<div class="' + cls + '" id="turn-' + escHtml(t.id) + '">' +
        '<div class="msg-head"><span>' + escHtml(label) + '</span></div>' +
        reasoningHtml +
        '<div class="msg-body">' + (t.content ? renderMarkdown(t.content) : (t.error ? '' : '<span style="color:var(--muted);">Streaming\u2026</span>')) + '</div>' +
        errHtml +
        '</div>';
    }

    function render() {
      if (!appState) return;
      const authed = appState.authenticated;
      $("auth-controls").classList.toggle("hidden", !authed);
      $("composer").classList.toggle("hidden", !authed);
      $("tier-pill").classList.toggle("hidden", !authed);
      $("balance-pill").classList.toggle("hidden", !authed);
      $("btn-clear").classList.toggle("hidden", !authed);
      $("btn-signout").classList.toggle("hidden", !authed);
      $("btn-stop").classList.toggle("hidden", !appState.isStreaming);
      $("btn-send").classList.toggle("hidden", Boolean(appState.isStreaming));

      if (authed && appState.account) {
        $("tier-pill").textContent = appState.account.tier || "FREE";
        const bal = appState.account.balanceUsd || "0.00";
        const freeRem = appState.account.freeRemaining;
        const freeLim = appState.account.freeLimit;
        $("balance-pill").textContent = Number(bal) > 0 || !freeLim ? ("$" + bal) : (freeRem + "/" + freeLim + " Free");
      }

      if (authed) {
        const sel = $("model-select");
        const models = appState.models || [];
        sel.innerHTML = models.map(m =>
          '<option value="' + escHtml(m.id) + '"' + (m.id === appState.selectedModel ? ' selected' : '') + '>' +
          escHtml((m.displayName || m.id) + ' [' + m.requiredTier + '] \xB7 $' + m.inputPrice + '/$' + m.outputPrice) +
          '</option>'
        ).join("") || '<option value="' + escHtml(appState.selectedModel) + '">' + escHtml(appState.selectedModel) + '</option>';

        $("persona-bar").innerHTML = (appState.personas || []).map(p =>
          '<button class="persona-btn' + (p.id === appState.specialistMode ? ' active' : '') + '" data-mode="' + escHtml(p.id) + '" title="' + escHtml(p.description) + '">' + escHtml(p.shortLabel) + '</button>'
        ).join("");

        $("ctx-toggle").checked = Boolean(appState.attachContext);
        $("ctx-label").textContent = appState.editorContext
          ? (appState.editorContext.isSelection ? "Sel: " : "File: ") + appState.editorContext.fileName + ":" + appState.editorContext.startLine + "-" + appState.editorContext.endLine
          : "No active file";
      }

      const feed = $("feed");
      if (!authed) {
        feed.innerHTML = renderHero();
        $("hero-signin")?.addEventListener("click", () => vscode.postMessage({ type: "signIn" }));
        $("hero-apikey")?.addEventListener("click", () => vscode.postMessage({ type: "pasteApiKey" }));
      } else if (!appState.turns.length) {
        feed.innerHTML = '<div class="hero"><h2>Ready.</h2><p>Connected to <strong>drkllm.com</strong>. Select any uncensored model above, pick a specialist cartridge, or highlight code and press <code>Cmd/Ctrl+Shift+L</code>.</p></div>';
      } else {
        feed.innerHTML = appState.turns.map(renderTurn).join("");
        feed.scrollTop = feed.scrollHeight;
      }
    }

    $("btn-agent").addEventListener("click", () => vscode.postMessage({ type: "openAgentTerminal" }));
    $("btn-refresh").addEventListener("click", () => vscode.postMessage({ type: "refresh" }));
    $("btn-clear").addEventListener("click", () => vscode.postMessage({ type: "clearChat" }));
    $("btn-signout").addEventListener("click", () => vscode.postMessage({ type: "signOut" }));
    $("btn-topup").addEventListener("click", () => vscode.postMessage({ type: "openTopUp" }));
    $("btn-sync").addEventListener("click", () => vscode.postMessage({ type: "configureExternal" }));
    $("btn-stop").addEventListener("click", () => vscode.postMessage({ type: "stopStream" }));
    $("model-select").addEventListener("change", e => vscode.postMessage({ type: "selectModel", model: e.target.value }));
    $("ctx-toggle").addEventListener("change", e => vscode.postMessage({ type: "toggleContext", enabled: e.target.checked }));

    $("persona-bar").addEventListener("click", e => {
      const btn = e.target.closest("[data-mode]");
      if (btn) vscode.postMessage({ type: "selectPersona", mode: btn.getAttribute("data-mode") });
    });

    $("feed").addEventListener("click", e => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      const rawCode = btn.getAttribute("data-code");
      if (action === "openTopUp") vscode.postMessage({ type: "openTopUp" });
      else if (action === "signIn") vscode.postMessage({ type: "signIn" });
      else if (rawCode) vscode.postMessage({ type: action, code: decodeURIComponent(rawCode) });
    });

    function send() {
      const input = $("prompt-input");
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      vscode.postMessage({ type: "sendPrompt", text });
    }
    $("btn-send").addEventListener("click", send);
    $("prompt-input").addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    });

    window.addEventListener("message", event => {
      const msg = event.data;
      if (msg.type === "state") {
        appState = msg;
        render();
      } else if (msg.type === "streamChunk") {
        const turnEl = document.getElementById("turn-" + msg.turnId);
        if (!turnEl) return;
        const bodyEl = turnEl.querySelector(".msg-body");
        if (bodyEl) bodyEl.innerHTML = renderMarkdown(msg.content);
        if (msg.reasoning) {
          let r = turnEl.querySelector(".reasoning");
          if (!r) {
            r = document.createElement("details");
            r.className = "reasoning";
            r.innerHTML = '<summary>Thinking trace</summary><pre></pre>';
            turnEl.insertBefore(r, bodyEl);
          }
          r.querySelector("pre").textContent = msg.reasoning;
        }
        const feed = $("feed");
        feed.scrollTop = feed.scrollHeight;
      }
    });

    vscode.postMessage({ type: "ready" });
  </script>
</body>
</html>`}};var K=k(require("node:fs")),se=k(require("node:os")),J=k(require("node:path")),A=k(require("vscode"));async function re(o){let t=o.getApiKey();if(!t){await A.window.showWarningMessage("Sign in to DRKLLM first to sync your models with Continue / Cline / Roo Code.","Sign In Now")==="Sign In Now"&&await o.signInWithBrowser();return}let n=`${G(A.workspace.getConfiguration("drkllm").get("apiBaseUrl"))}/v1`,i=o.getModels().slice(0,8),s=i[0]?.id??C,a=await A.window.showInformationMessage(`Choose how to connect your DRKLLM models (${n}) to external VS Code agents:`,{modal:!0},"Auto-Write ~/.continue/config.json","Copy Cline / Roo / Cursor Settings");if(a==="Copy Cline / Roo / Cursor Settings"){let p=["Provider: OpenAI Compatible",`Base URL: ${n}`,`API Key: ${t}`,`Model ID: ${s}`].join(`
`);await A.env.clipboard.writeText(p),A.window.showInformationMessage("Copied OpenAI-Compatible config (Base URL + API Key + Model ID) to clipboard for Cline / Roo Code / Cursor.");return}if(a==="Auto-Write ~/.continue/config.json"){let p=J.default.join(se.default.homedir(),".continue"),u=J.default.join(p,"config.json"),d={};if(K.default.existsSync(u))try{d=JSON.parse(K.default.readFileSync(u,"utf8"))}catch{d={}}else K.default.mkdirSync(p,{recursive:!0});let f=(Array.isArray(d.models)?d.models:[]).filter(m=>!(m&&typeof m=="object"&&m.apiBase?.includes("drkllm.com"))),c=(i.length>0?i:[{id:s,display_name:s}]).map(m=>({title:`DRKLLM \xB7 ${m.display_name||m.id}`,provider:"openai",model:m.id,apiBase:n,apiKey:t})),v={...d,models:[...c,...f]};K.default.writeFileSync(u,JSON.stringify(v,null,2),"utf8"),A.window.showInformationMessage(`Synced ${c.length} DRKLLM models into ~/.continue/config.json.`)}}var S=k(require("vscode"));var xe=450,z=class{constructor(t,e){this.auth=t;this.client=e}lastTimer;async provideInlineCompletionItems(t,e,n,i){let s=S.workspace.getConfiguration("drkllm");if(!s.get("inlineCompletions.enabled",!0))return;let a=this.auth.getApiKey();if(!a||t.uri.scheme!=="file"&&t.uri.scheme!=="untitled"||t.lineAt(e.line).text.slice(0,e.character).trim().length<2||(this.lastTimer&&(clearTimeout(this.lastTimer),this.lastTimer=void 0),!await new Promise(h=>{let b=i.onCancellationRequested(()=>{this.lastTimer&&clearTimeout(this.lastTimer),b.dispose(),h(!1)});this.lastTimer=setTimeout(()=>{b.dispose(),h(!0)},xe)})||i.isCancellationRequested))return;let d=Math.max(0,e.line-45),l=Math.min(t.lineCount-1,e.line+18),f=t.getText(new S.Range(new S.Position(d,0),e)),c=t.getText(new S.Range(e,new S.Position(l,t.lineAt(l).text.length))),v=s.get("inlineCompletions.model")||s.get("defaultModel")||C,m=new AbortController,x=i.onCancellationRequested(()=>m.abort());try{let h=await this.client.completeOnce(a,{model:v,temperature:.15,maxTokens:160,stop:[`


`,"```","<CURSOR>"],signal:m.signal,messages:[{role:"system",content:"You are a fast inline code completion engine. Return ONLY the raw code continuation to insert at <CURSOR>. No markdown fences, no commentary."},{role:"user",content:`Language: ${t.languageId}
File: ${t.fileName.split(/[\\/]/).pop()}

${f}<CURSOR>${c}`}]});if(i.isCancellationRequested)return;await this.auth.applyQuotaHeaders(h.headers);let b=h.content.replace(/^```[\w-]*\n?/,"").replace(/\n?```$/,"");return!b||!b.trim()?void 0:(b.length>800&&(b=b.slice(0,800)),[new S.InlineCompletionItem(b,new S.Range(e,e))])}catch{return}finally{x.dispose()}}};async function ke(o){let t=new F(()=>r.workspace.getConfiguration("drkllm").get("apiBaseUrl","https://api.drkllm.com")),e=new B(o,t);o.subscriptions.push(e);let n=()=>{r.env.openExternal(r.Uri.parse("https://drkllm.com/panel"))},i=()=>{re(e)},s=new I(o,e,t,n,i);o.subscriptions.push(r.window.registerWebviewViewProvider(I.viewType,s,{webviewOptions:{retainContextWhenHidden:!0}}));let a=new z(e,t);o.subscriptions.push(r.languages.registerInlineCompletionItemProvider({pattern:"**"},a));let p=r.window.createStatusBarItem(r.StatusBarAlignment.Right,95);p.command="drkllm.selectModel",o.subscriptions.push(p);let u=()=>{let d=r.workspace.getConfiguration("drkllm"),l=d.get("defaultModel",C),f=d.get("inlineCompletions.enabled",!0);if(!e.isAuthenticated())p.text="$(sign-in) DRKLLM: Sign In",p.tooltip="Click to connect 69+ Uncensored AI models via drkllm.com",p.command="drkllm.signIn";else{let c=e.getAccountMeta(),v=l.length>26?`${l.slice(0,24)}\u2026`:l,m=c&&Number(c.balanceUsd)>0?`$${c.balanceUsd}`:c&&c.freeLimit>0?`${c.freeRemaining}/${c.freeLimit} Free`:"Connected";p.text=`$(sparkle) DRKLLM: ${v} \xB7 ${m}`,p.tooltip=`Tier: ${c?.tier??"FREE"} | Inline ghost-text: ${f?"ON":"OFF"} | Click to switch model`,p.command="drkllm.selectModel"}p.show()};e.onDidChange(u),o.subscriptions.push(r.workspace.onDidChangeConfiguration(d=>{d.affectsConfiguration("drkllm")&&(u(),s.notifyConfigChanged())})),o.subscriptions.push(r.commands.registerCommand("drkllm.signIn",async()=>{await e.signInWithBrowser(),await r.commands.executeCommand("drkllm.chatView.focus")}),r.commands.registerCommand("drkllm.pasteApiKey",async()=>{await e.connectApiKeyManual(),await r.commands.executeCommand("drkllm.chatView.focus")}),r.commands.registerCommand("drkllm.signOut",async()=>{await e.signOut()}),r.commands.registerCommand("drkllm.openTopUp",n),r.commands.registerCommand("drkllm.configureExternalAgents",i),r.commands.registerCommand("drkllm.backupToCloud",async()=>{let d=e.getApiKey();if(!d){r.window.showWarningMessage("Sign in to DRKLLM first to back up your chat logs and config.");return}let l=r.workspace.getConfiguration("drkllm"),f={defaultModel:l.get("defaultModel",C),specialistMode:l.get("specialistMode","default"),inlineCompletionsEnabled:l.get("inlineCompletions.enabled",!0),apiBaseUrl:l.get("apiBaseUrl","https://api.drkllm.com")},c=s.getExportableTurns();try{let v=await t.pushCloudBackup(d,{backup_key:`vscode:${j.default.hostname()}`.slice(0,128),app_kind:"DRKLLM_VSCODE",app_label:"VS Code",app_version:"1.2.0",device_label:`${j.default.hostname()} (${process.platform}/${process.arch})`,config:f,sessions:c.length?[{external_session_id:`vscode-chat-${j.default.hostname()}`,title:c.find(m=>m.role==="user")?.content.slice(0,64)||"VS Code Chat",model_slug:l.get("defaultModel",C),source_client:"DRKLLM_VSCODE",source_label:"VS Code",messages:c}]:[]});r.window.showInformationMessage(`DRKLLM encrypted backup saved (${v.backup.session_count} chat(s), ${v.backup.message_count} messages + safe config).`)}catch(v){r.window.showErrorMessage(`Backup failed: ${v instanceof Error?v.message:String(v)}`)}}),r.commands.registerCommand("drkllm.restoreFromCloud",async()=>{let d=e.getApiKey();if(!d){r.window.showWarningMessage("Sign in to DRKLLM first to restore a cloud backup.");return}try{let{backups:l}=await t.listCloudBackups(d);if(!l.length){r.window.showInformationMessage("No encrypted backups found on your drkllm.com account.");return}let f=await r.window.showQuickPick(l.map(x=>({label:`${x.app_label} \xB7 v${x.app_version}`,description:`${x.session_count} chats \xB7 ${x.message_count} msgs \xB7 ${x.updated_at.slice(0,16)}`,id:x.id})),{title:"DRKLLM \u2014 Select Encrypted Backup to Restore"});if(!f)return;let c=await t.pullCloudBackup(d,f.id),v=r.workspace.getConfiguration("drkllm");typeof c.config.defaultModel=="string"&&await v.update("defaultModel",c.config.defaultModel,r.ConfigurationTarget.Global),typeof c.config.specialistMode=="string"&&await v.update("specialistMode",c.config.specialistMode,r.ConfigurationTarget.Global),typeof c.config.inlineCompletionsEnabled=="boolean"&&await v.update("inlineCompletions.enabled",c.config.inlineCompletionsEnabled,r.ConfigurationTarget.Global);let m=c.sessions[0];m?.messages.length&&(s.restoreTurns(m.messages),await r.commands.executeCommand("drkllm.chatView.focus")),r.window.showInformationMessage(`Restored backup from ${c.backup.app_label}.`)}catch(l){r.window.showErrorMessage(`Restore failed: ${l instanceof Error?l.message:String(l)}`)}}),r.commands.registerCommand("drkllm.openAgentTerminal",async()=>{await H(o,e,!1)}),r.commands.registerCommand("drkllm.openNewAgentTerminal",async()=>{await H(o,e,!0)}),r.commands.registerCommand("drkllm.sendSelectionToAgent",async()=>{await X(o,e)}),r.commands.registerCommand("drkllm.selectModel",async()=>{e.getModels().length||await e.refreshStateSilently();let l=e.getModels().map(c=>({label:c.display_name||c.id,description:`${c.required_tier} \xB7 $${c.input_usd_per_1m}/$${c.output_usd_per_1m} per 1M`,detail:`${c.id}${c.thinking?" \xB7 reasoning":""}`,modelId:c.id}));if(!l.length){r.window.showWarningMessage("No DRKLLM models loaded yet. Check your connection or sign in.");return}let f=await r.window.showQuickPick(l,{title:"DRKLLM \u2014 Switch Uncensored Model",placeHolder:"Search models (deepseek, qwen, glm, abliterated, uncensored...)",matchOnDescription:!0,matchOnDetail:!0});f&&(await r.workspace.getConfiguration("drkllm").update("defaultModel",f.modelId,r.ConfigurationTarget.Global),r.window.setStatusBarMessage(`DRKLLM model set to ${f.modelId}`,2500))}),r.commands.registerCommand("drkllm.selectSpecialistMode",async()=>{let d=await r.window.showQuickPick(D.map(l=>({label:l.label,description:l.description,id:l.id})),{title:"DRKLLM \u2014 Switch Specialist Cartridge"});d&&await r.workspace.getConfiguration("drkllm").update("specialistMode",d.id,r.ConfigurationTarget.Global)}),r.commands.registerCommand("drkllm.toggleInlineCompletion",async()=>{let d=r.workspace.getConfiguration("drkllm"),l=!d.get("inlineCompletions.enabled",!0);await d.update("inlineCompletions.enabled",l,r.ConfigurationTarget.Global),r.window.showInformationMessage(`DRKLLM inline ghost-text autocomplete: ${l?"ON":"OFF"}`)}),r.commands.registerCommand("drkllm.focusChat",async()=>{await r.commands.executeCommand("drkllm.chatView.focus"),s.notifyConfigChanged()}),r.commands.registerCommand("drkllm.explainSelection",async()=>{await s.sendPromptFromCommand("Explain the attached code concisely: architecture, control flow, and subtle edge cases.")}),r.commands.registerCommand("drkllm.refactorSelection",async()=>{await s.sendPromptFromCommand("Refactor and fix any bugs in the attached code. Return the clean drop-in replacement code block first.")}),r.commands.registerCommand("drkllm.auditSelection",async()=>{await r.workspace.getConfiguration("drkllm").update("specialistMode","cybersec-audit",r.ConfigurationTarget.Global),await s.sendPromptFromCommand("Perform a thorough security & logic audit on the attached code. List concrete issues, impact, and hardened code.")})),u(),e.initialize()}function Ce(){}0&&(module.exports={activate,deactivate});
