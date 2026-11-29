import {adminRequest,connectAdmin,existingAdminKey} from './session.js';

// Connection feedback is independent of frame-generation errors. In particular,
// an earlier "connect OpenAI first" error must never hide a successful save.
export function createConnectionController({request=adminRequest,hasAdmin=()=>Boolean(existingAdminKey()),connect=connectAdmin,onSaved=()=>{}}={}){
 const state={open:false,busy:false,status:'idle',message:'',settings:null,needsAdmin:!hasAdmin()};
 const subscribers=new Set();
 const notify=()=>subscribers.forEach(fn=>fn(state));
 async function run(label,operation){
  if(state.busy)return false;
  state.open=true;state.needsAdmin=!hasAdmin();
  if(state.needsAdmin&&label!=='Unlocking admin…'){state.status='error';state.message='Your Monarium admin session is locked or expired. Reconnect below, then save again. Your entered API key is still here.';notify();return false;}
  state.busy=true;state.status='pending';state.message=label;notify();
  try{await operation();return true;}
  catch(error){state.needsAdmin=!hasAdmin()||error.status===401;state.status='error';state.message=state.needsAdmin?'Your Monarium admin session expired. Reconnect below, then try again. Your entered API key is still here.':error.message||'The connection request failed. Try again.';return false;}
  finally{state.busy=false;notify();}
 }
 return {state,subscribe(fn){subscribers.add(fn);fn(state);return()=>subscribers.delete(fn);},setOpen(value){state.open=value;},
  refresh(){return run('Checking saved connection…',async()=>{state.settings=await request('/ai/settings');state.status=state.settings.configured?'success':'info';state.message=state.settings.configured?'An OpenAI key is saved securely on the server. Use Test connection to check model access.':'No OpenAI key is saved yet. Enter your key and press Save secure connection.';});},
  save(value){return run('Saving secure connection…',async()=>{
   const apiKey=String(value??'').trim();if(!apiKey)throw Error('Enter your OpenAI API key first.');
   await request('/ai/settings',{method:'PUT',body:{apiKey},timeout:20000,timeoutMessage:'Save confirmation timed out. Check saved status before retrying. Your entered API key is still here.'});
   const saved=await request('/ai/settings');if(!saved.configured)throw Error('The server did not confirm a saved key. Your entered API key is still here; try saving again.');
   state.settings=saved;state.status='success';state.message='Saved securely. OpenAI is connected for frame edits. You can test model access below.';onSaved();
  });},
  test(value=''){return run('Testing OpenAI connection…',async()=>{
   const apiKey=String(value??'').trim();const result=await request('/ai/settings/test',{method:'POST',body:apiKey?{apiKey}:{},timeout:20000,timeoutMessage:'OpenAI connection test timed out. Your entered API key is still here. Try the test again.'});
   if(!apiKey)state.settings={...state.settings,...result};state.status=result.verified?'success':'info';state.message=apiKey?'Key verified for '+result.model+'. Press Save secure connection to use it.':result.message||'Connection verified for '+result.model+'.';
  });},
  unlock(value){return run('Unlocking admin…',async()=>{await connect(value);state.needsAdmin=false;state.status='success';state.message='Monarium admin unlocked. Your API key is still in the field; save it now.';});}
 };
}

export function createAiConnection({onSaved=()=>{},...dependencies}={}){
 let root,input,adminInput,message,summary,save,test,refresh,unlockForm,unlockButton;
 const controller=createConnectionController({...dependencies,onSaved:()=>{if(input)input.value='';onSaved();}});
 function paint(state){if(!root)return;root.open=state.open;
  const configured=state.settings?.configured;
  summary.textContent='OpenAI connection '+(configured?'· saved':'· setup');
  message.textContent=state.message;message.dataset.status=state.status;
  message.setAttribute('role',state.status==='error'?'alert':'status');
  root.setAttribute('aria-busy',String(state.busy));
  save.disabled=state.busy||Boolean(state.settings?.managedByEnvironment);test.disabled=refresh.disabled=state.busy;
  save.textContent=state.busy&&state.message.startsWith('Saving')?'Saving…':'Save secure connection';
  test.textContent=state.busy&&state.message.startsWith('Testing')?'Testing…':'Test connection';
  input.readOnly=state.busy;input.disabled=Boolean(state.settings?.managedByEnvironment);
  unlockForm.hidden=!state.needsAdmin;unlockButton.disabled=state.busy;
 }
 return {controller,mount(container){
  if(!root){root=document.createElement('details');root.className='ai-settings';
   root.innerHTML='<summary></summary><p>Connect with your Monarium admin password. Save your OpenAI API key here, then test the connection. Keys are encrypted on the server and never returned to the browser.</p><form id="ai-settings-form"><label for="ai-api-key">OpenAI API key</label><input type="password" id="ai-api-key" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="sk-…"><div class="ai-actions"><button type="submit" id="ai-save-connection">Save secure connection</button><button type="button" id="ai-test-connection">Test connection</button><button type="button" id="ai-check-saved">Check saved status</button></div></form><p class="ai-connection-result" id="ai-connection-result" aria-live="polite" aria-atomic="true"></p><form id="ai-reconnect-form" hidden><label for="ai-admin-password">Monarium admin password</label><input id="ai-admin-password" type="password" autocomplete="off"><button type="submit">Reconnect admin</button></form><p class="ai-connection-help">Test connection checks the key in this field, or the saved key when the field is empty. It does not generate an image.</p>';
   input=root.querySelector('#ai-api-key');adminInput=root.querySelector('#ai-admin-password');message=root.querySelector('#ai-connection-result');summary=root.querySelector('summary');save=root.querySelector('#ai-save-connection');test=root.querySelector('#ai-test-connection');refresh=root.querySelector('#ai-check-saved');unlockForm=root.querySelector('#ai-reconnect-form');unlockButton=unlockForm.querySelector('button');
   root.addEventListener('toggle',()=>controller.setOpen(root.open));
   root.querySelector('#ai-settings-form').addEventListener('submit',event=>{event.preventDefault();void controller.save(input.value);});
   test.onclick=()=>void controller.test(input.value);refresh.onclick=()=>void controller.refresh();
   unlockForm.addEventListener('submit',async event=>{event.preventDefault();if(await controller.unlock(adminInput.value))adminInput.value='';});
   controller.subscribe(paint);
  }
  if(root.parentNode!==container)container.append(root);
  paint(controller.state);
 },refresh:()=>controller.refresh()};
}
