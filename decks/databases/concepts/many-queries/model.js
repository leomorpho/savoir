// Pure mechanism first; shared drawing only renders these calculated states.
import {draw,outcome} from '../../queries.js';
export function simulate(c){const trips=c.fetch===0?c.size+1:c.fetch===1?2:1;return {ok:trips<=2,message:trips+(trips===1?' database trip':' database trips'),steps:[{text:c.size+' listed orders',n:c.size},{text:trips+(trips===1?' request sent':' requests sent'),n:trips,bad:trips>2},{text:c.index?'Indexed work per trip':'Unindexed work per trip',n:0}]}}
export const spec={"kind":"trips","controls": [{"key": "fetch", "label": "Related rows", "values": ["one per item", "all together", "join list"]}, {"key": "index", "label": "Lookup index", "values": ["absent", "present"]}]};
export const tasks={fix:{make:r=>({task:"fix","fetch": 0, "index": 0,size:[6,8][Math.floor(r()*2)]}),q:()=>"Fetch all customers in a separate batch, using two trips total.",solved:(s,c)=>c.fetch===1,answer:s=>({"fetch": 1}),why:()=>"Batch related rows. An index changes work inside each trip, not how many trips the page makes.",real:"Compare one request per order with batching and a join. Changing the lookup index changes the work per request, while the number of requests still follows the fetch strategy."},compare:{make:r=>({task:"compare","fetch": 0, "index": 0,size:[6,8][Math.floor(r()*2)]}),q:()=>"Use one trip for orders and customers.",solved:(s,c)=>c.fetch===2,answer:s=>({"fetch": 2}),why:()=>"A join returns the related rows with the list. Batching separately needs two trips.",real:"Compare one request per order with batching and a join. Changing the lookup index changes the work per request, while the number of requests still follows the fetch strategy."}};
export const figures={main:{...tasks.fix.make(()=>0),task:undefined}};
export const button="Run the page";
export const result=outcome;
export const board=(g,ui,s,o)=>draw(spec,c=>{const r=simulate(c);if(c.task){r.ok=tasks[c.task].solved(c,c);r.message=(r.ok?'Goal met: ':'Goal missed: ')+r.message}return r},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.fetch===0?'The page asked once for the '+s.size+' orders, then once more for each customer: '+(s.size+1)+' trips.'+(c.index?' The index only made each trip cheaper.':' It grows with the list.')
  :'The join got everything in one trip. The task asks for the customers in their own second batch, two trips in total.',
 compare:(s,c)=>c.fetch===0?'The page made '+(s.size+1)+' trips, one for the orders and one per customer.'+(c.index?' The index did not remove any trip.':' The task allows only one.')
  :'Fetching all customers together still takes a second trip after the orders. The task asks for one trip in total.',
};
