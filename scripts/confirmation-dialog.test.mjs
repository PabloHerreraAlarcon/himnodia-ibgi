import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import './event-planner-accessibility.test.mjs';

// Executes the real component across renders. DOM and React scheduling are
// simulated: this is regression coverage, not browser or assistive-device QA.
test('dialog survives busy transitions and contains keyboard focus', () => {
  const refs=[], effects=[], pending=[], listeners=new Map(), frames=new Map();
  let index=0, cancelled=0, nextFrame=0;
  const document={activeElement:null,body:{style:{overflow:'scroll'}}};
  class Element {
    constructor(tag, options={}) { Object.assign(this,{tag,tabIndex:0,disabled:false,visible:true,isConnected:true},options); }
    focus(){document.activeElement=this;}
    matches(selector){return selector===':disabled'?this.disabled:selector.split(',').includes(this.tag);}
    getClientRects(){return this.visible?[{}]:[];}
    hasAttribute(name){return name==='data-dialog-cancel'&&this.cancel;}
  }
  const origin=new Element('button'), field=new Element('select'), cancel=new Element('button',{cancel:true}), confirm=new Element('button');
  const hidden=new Element('input',{visible:false}), disabled=new Element('input',{disabled:true});
  const dialog=new Element('section',{tabIndex:-1});
  dialog.querySelectorAll=()=>[hidden,disabled,field,cancel,confirm];
  document.activeElement=origin;
  const react={
    useRef(value){const i=index++;return refs[i]??=( {current:value} );},
    useEffect(fn,deps){const i=index++;const previous=effects[i];if(!previous||deps.some((d,j)=>!Object.is(d,previous.deps[j])))pending.push(()=>{previous?.cleanup?.();effects[i]={deps,cleanup:fn()};});},
  };
  const jsx=(type,props)=>({type,props});
  const context={exports:{},document,HTMLElement:Element,window:{
    requestAnimationFrame(fn){frames.set(++nextFrame,fn);return nextFrame;},
    cancelAnimationFrame(id){frames.delete(id);},
    addEventListener(name,fn){listeners.set(name,fn);},removeEventListener(name){listeners.delete(name);},
  },require(name){if(name==='react')return react;if(name==='react/jsx-runtime')return {jsx,jsxs:jsx};if(name==='lucide-react')return {};throw Error(name);}};
  const source=readFileSync(new URL('../app/ui/confirmation-dialog.tsx',import.meta.url),'utf8');
  vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,context);
  const onCancel=()=>cancelled++;
  function render(busy,open=true){index=0;const tree=context.exports.ConfirmationDialog({open,busy,onCancel,onConfirm(){},title:'Test',description:'Test',confirmLabel:'Guardar'});refs[0].current=dialog;cancel.disabled=confirm.disabled=busy;pending.splice(0).forEach(fn=>fn());return tree;}
  function key(key,shiftKey=false){let prevented=false;listeners.get('keydown')({key,shiftKey,preventDefault(){prevented=true;}});return prevented;}
  let tree=render(false);frames.forEach(fn=>fn());frames.clear();
  assert.equal(document.activeElement,field,'visible select gets initial focus');
  confirm.focus();render(true);
  assert.equal(document.activeElement,confirm,'busy must not reset focus to first field');
  assert.equal(frames.size,0,'busy must not restart opening effect');
  assert.equal(key('Escape'),true);assert.equal(cancelled,0);
  assert.equal(key('Tab'),true);assert.equal(document.activeElement,field);
  field.disabled=true;assert.equal(key('Tab'),true);assert.equal(document.activeElement,dialog);
  tree=render(true);tree.props.onMouseDown({target:dialog,currentTarget:dialog});assert.equal(cancelled,0);
  field.disabled=false;tree=render(false);
  const section=tree.props.children;
  assert.equal(section.props['aria-busy'],false);
  confirm.focus();key('Tab');assert.equal(document.activeElement,field);
  key('Tab',true);assert.equal(document.activeElement,confirm);
  key('Escape');assert.equal(cancelled,1);
  render(false,false);assert.equal(document.activeElement,origin);
  assert.equal(document.body.style.overflow,'scroll');assert.equal(listeners.size,0);
});
