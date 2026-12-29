import {simulate,figures} from './model.js';
const values={reader:['open','short'],clean:['rare','often'],limit:[false,true]};
export const settings=s=>Object.entries(values).reduce((all,[k,v])=>all.flatMap(c=>(s.fixed.includes(k)?[s[k]]:v).map(x=>({...c,[k]:x}))),[{who:s.who}]);
const run=c=>simulate({...figures.lunch,...c});
export const claims=[
 ['a reader left open keeps every copy made old since its view',run({}).left===6&&run({}).stuck],
 ['cleaning more often does not help against it',run({clean:'often'}).left===6],
 ['copies that were old before the view can still go',run({clean:'often'}).left===run({}).left&&run({}).ev.at(-1).gone.length===2],
 ['a reader that ends its transaction harms nothing',run({reader:'short',clean:'often'}).left===0&&run({reader:'short',clean:'often'}).peak<=3],
 ['an idle limit ends the session and the cleaner catches up',run({limit:true,clean:'often'}).cut&&run({limit:true,clean:'often'}).left===0],
 ['the idle limit cuts off a job that still had work',run({who:'job',limit:true}).unfinished&&!run({who:'job',reader:'short'}).unfinished],
];
