import React,{useState,useEffect,useRef} from 'react';
import { Input } from './components/ui/input';

// Commit precise numbers on blur/Enter, not at each intermediate digit. Escape cancels.
export function NumberField({label,value,onCommit,min=-500,max=500,step=.5,unit='cm',testId}){
  const shown=Math.round(value*100)/100;
  const [draft,setDraft]=useState(String(shown));
  const cancelled=useRef(false);
  useEffect(()=>setDraft(String(shown)),[shown]);
  const commit=()=>{if(cancelled.current){cancelled.current=false;setDraft(String(shown));return;}const v=Number(draft);if(draft.trim()!==''&&Number.isFinite(v)){if(v===shown)return;const next=Math.min(max,Math.max(min,v));onCommit(next);setDraft(String(shown));}else setDraft(String(shown));};
  return <label className="st-number"><span>{label}</span><div><Input type="number" aria-label={label} data-testid={testId} value={draft} step={step} min={min} max={max} onChange={e=>setDraft(e.target.value)} onBlur={commit} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();if(e.key==='Escape'){cancelled.current=true;e.currentTarget.blur();}}}/><small>{unit}</small></div></label>;
}
