// A server is busy and refuses a request. def: what the client reads in the refusal.
// 'words': it compares the English sentence | 'code': it reads the error code | 'any': on any error it sends again at once.
// change: what the server team changed: 'none' | 'reword' the sentence | 'translate' it | 'inside' renames an internal field.
// The board is the code itself: the reply before and after, and the branch the client takes.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';
export const TEXT={none:'"Too busy"',reword:'"Please slow down"',translate:'"Trop occupé"',inside:'"Too busy"'};
export function call({def,change='reword'}){
 const known=change==='none'||change==='inside';
 const ends=def==='any'?'flood':def==='code'||known?'waits':'gives-up';
 return {ends,delivered:ends==='waits'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const DID={reword:'rewords its error message',translate:'translates its error message'};
export const tasks={
 fix:{
  make:r=>({task:'fix',change:pick(r,['reword','translate']),def:pick(r,['words','any']),show:['def']}),
  q:s=>'The server '+DID[s.change]+', then refuses a request because it is busy. Choose what the client reads so that:',
  goals:[
   {t:'the request gets through',ok:c=>call(c).delivered},
   {t:'the busy server is not hit again and again',ok:c=>call(c).ends!=='flood'}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({def:'code'}),
  why:()=>'A documented error code is part of the contract and stays the same when the words change. The client can then wait as asked and send again.',
  real:'Publish stable codes, and tell a throttled client when to come back.'},
 break:{
  make:r=>({task:'break',first:pick(r,['reword','translate']),def:'code',change:'none',show:['def','change']}),
  q:s=>'A client got its requests through yesterday. Make it lose one today without changing any error code, any request field or the server’s load.',
  solved:(s,c)=>c.def==='words'&&call(c).ends==='gives-up',
  answer:s=>({def:'words',change:s.first}),
  why:()=>'A client that compares the sentence depends on the sentence. Changing only the wording or language then breaks it, although nobody called the text part of the API.',
  real:'Whatever clients can read, some will depend on. Give them something stable to read.'},
};
export const figures={desk:{def:'words',change:'reword',show:['def']}};
export const button='Send a request';
const CHANGE={none:'Nothing',reword:'Rewords the message',inside:'Renames a private field',translate:'Translates it'};
export const settings=s=>shown([
 choices('def','Client reads',{words:'The message words',code:'The error code',any:'Any error: resend'}),
 // the round with two settings offers the wording change it names and two others
 choices('change','Server team',s.first==='translate'?{none:CHANGE.none,inside:CHANGE.inside,translate:'Translates the message'}:{none:CHANGE.none,inside:CHANGE.inside,reword:CHANGE.reword})
],s);

// One line of code. tone marks what changed or runs; faded is the path not taken.
const TONE={read:'#cfdcff',old:'#ffd9d0',new:'#c9f1df'};
const line=(text,tone,extra='')=>'<div style="white-space:pre;padding:0 4px;border-radius:4px;'+(tone?'background:'+TONE[tone]+';':'')+extra+'">'+text+'</div>';
const sheet=(title,lines)=>'<div style="width:238px;text-align:left;background:var(--tag-paper);color:var(--tag-ink);box-shadow:var(--tag-shadow);border-radius:8px;padding:6px 6px;font:600 11.5px/1.45 ui-monospace,Menlo,monospace">'
 +'<div style="font:800 11px system-ui;opacity:.65;padding:0 4px 2px">'+title+'</div>'+lines.join('')+'</div>';
function reply(change,changed,read){
 const m=t=>'message: '+t,mark=read==='message'?'read':'';
 const message=changed&&TEXT[change]!==TEXT.none
  ?[line('- '+m(TEXT.none),'old','text-decoration:line-through'),line('+ '+m(TEXT[change]),mark||'new')]
  :[line('  '+m(TEXT.none),mark)];
 return sheet(changed?'Server reply today':'Server reply yesterday',[line('  code:    "BUSY"',read==='code'?'read':''),...message,line('  retry:   5 s')]);
}
function client(def,test,run){
 const right=def==='any'||test===true;
 const branch=(text,mine)=>line('    '+text,run&&mine?(def==='any'||!right?'old':'new'):'',run&&!mine?'opacity:.3':'');
 if(def==='any')return sheet('Client code',[line('if reply is an error:',test===null?'':'read'),branch('send again now',true)]);
 const cond=def==='code'?'code == "BUSY"':'message == "Too busy"';
 return sheet('Client code',[line('if '+cond+':',test===null?'':'read'),branch('wait 5 s, send again',right),line('else:','',run&&right?'opacity:.3':''),branch('give up',!right)]);
}
const pill=(text,colour)=>'<div style="background:var(--tag-'+colour+');color:#fff;border-radius:8px;padding:3px 8px;font:700 11px ui-monospace,Menlo,monospace">'+text+'</div>';

export function timeline(g,c){
 const r=call(c),change=c.change||'reword';
 // the wire the reply travels down
 g.link([0,-3.4],[0,.4],C.grey,.3);
 // room for the sheets above and below their middles
 g.label('&nbsp;',0,0,-8.3);g.label('&nbsp;',0,0,7.6);
 const server=g.label(reply(change,false),0,0,-4.6),code=g.label(client(c.def,null),0,0,1.9);
 const read=c.def==='words'?'message':c.def==='code'?'code':'';
 const right=c.def==='code'||c.def==='words'&&TEXT[change]===TEXT.none;
 const ok=c.task?tasks[c.task].solved(c,c):r.delivered;
 const changed=change==='none'?'The team changed nothing.':change==='inside'?'The team renamed a private field. The reply is the same.':change==='reword'?'The team rewords the message. The code stays.':'The team translates the message. The code stays.';
 return steps(r,ok,'Yesterday this client handled a busy server. Watch the reply and the line the client tests.',[
  ()=>{server.set(reply(change,true));return changed},
  a=>{
   server.set(reply(change,true,read));
   const show=()=>code.set(client(c.def,c.def==='any'?true:right));
   if(!read){show();return 'This client reads nothing in the reply. Every error takes the same path.'}
   const value=read==='code'?'"BUSY"':TEXT[change];
   if(a){
    const moving=g.label(pill(value,'blue'),0,0,-4.6);
    g.tween(650,t=>{moving.at(0,0,-4.6+5.6*t);if(t===1){moving.set('');show()}}).catch(()=>{});
   }else show();
   if(read==='code')return 'The client reads the code. It is still "BUSY", so the test is true.';
   return 'It compares '+value+' with "Too busy": '+(right?'true.':'false.');
  },
  ()=>{
   code.set(client(c.def,c.def==='any'?true:right,true));
   if(r.ends==='flood'){
    for(let i=0;i<5;i++)g.label(pill('send','bad'),-3.6+i*1.8,0,6.1);
    return 'It sends again at once, over and over. The busy server drowns in repeats.';
   }
   g.label(pill(r.delivered?'sent after 5 s ✓':'request lost ✗',r.delivered?'green':'bad'),0,0,6.1);
   return r.delivered?'The request gets through after the wait.':'The request is lost. Only the sentence changed, but the client depended on it.';
  },
 ],1100);
}
export const miss={
 fix:(s,c)=>{const r=call(c);
  if(r.delivered)return '';
  return r.ends==='flood'?'The client ignored what the refusal said and sent again at once, so the busy server got even busier and nothing got through.'
   :'The client compared with the old sentence. The words had changed, so it did not see that it only had to wait.';
 },
 break:(s,c)=>{const r=call(c);
  if(c.def==='words'&&r.ends==='gives-up')return '';
  if(c.def==='code')return 'The client read the error code, which did not change, so it waited and got through whatever the message said.';
  if(c.def==='any')return 'This client fails whether or not the server team changes anything, so it did not work yesterday either.';
  return 'The client looks for the old sentence, and that sentence did not change. It waited and got through.';
 },
};
