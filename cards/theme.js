// Shared look for every 3D board: a white scene, restrained blue and a fine ink edge.
import {DirectionalLight,AmbientLight,Mesh,PlaneGeometry,ShadowMaterial,PCFShadowMap,NoToneMapping} from 'three';
import {toon,outline,face,squash,spring} from './effects.js';
import {compactChoices} from './controls.js';

export const C={
 // blue is a setting or a machine at work, green worked, red failed, gold is too many or a warning
 blue:'#2b62ff',green:'#16c07f',red:'#ff4b2b',gold:'#ffae00',
 // things at rest, from light to dark: white is waiting, floor lies on the ground, off is switched off, down is broken
 white:'#ffffff',mist:'#dde3ec',floor:'#dde3ee',grey:'#d5dae3',steel:'#aab5c8',mute:'#9aa5ba',off:'#59606c',down:'#343b48',dark:'#262b36',
 // soft blues, for places and paths
 pale:'#d3ddfb',sky:'#8fabff',
 // to tell people or things apart, without good or bad
 purple:'#8b5cf6',cyan:'#06b6d4',pink:'#e0529c',brown:'#9a6a43',night:'#4b4f8f',lilac:'#c4b5fd',wood:'#d9b98c',blush:'#ffb9a6',mint:'#bdeedd',
 skin:'#ffdcc2',
};
export const LAMP={ok:'#2df08f',bad:'#ff3b30',off:C.off};

// Flat colour keeps shapes and labels readable at card size.
export const material=toon(.35,.7,1);
export const corner=(r,s)=>Math.min(r*.8,s*.45);

export function light(renderer,scene){
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFShadowMap;renderer.toneMapping=NoToneMapping;
 scene.add(new AmbientLight(0xf4f6ff,Math.PI*.62));
 const sun=new DirectionalLight(0xffffff,Math.PI*.42);sun.position.set(-5,13,7);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=5;sun.shadow.normalBias=.04;sun.shadow.bias=-.001;
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:34});scene.add(sun);
 const ground=new Mesh(new PlaneGeometry(40,40),new ShadowMaterial({color:0x1b2540,opacity:.16}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
}

export const motion={...squash(.18,1,240),ease:spring(.7),pop:q=>1+.3*(1-q)**3*Math.cos(q*8),popMs:320,hop:.5,shake:.13};
const INK='#262b36';
export const extra={mesh:outline(INK,.042),person:face({ink:INK,head:1.1,body:1})};
export const controls=compactChoices;
export const sheet='.lvname{font-size:11.5px}.lvdots i{width:7px;height:7px}';

export const css={
 'worker-b':'#7134bc',
 'tag-paper':'#ffffff','tag-ink':INK,'tag-soft':'#3d4654','tag-shadow':'0 0 0 1.5px '+INK,'tag-round':'8px',
 'tag-blue':'#1f4fe0','tag-green':'#0b7f5a','tag-bad':'#b84125','tag-gold':'#ffd36b','tag-off':'#5d6470',
 'lever-bg':'#ffffff','lever-line':'#c3cbdc','lever-ink':'#2450d8','lever-round':'12px','lever-edge':'2px solid '+INK,'lever-shadow':'0 3px 0 '+INK,'lever-press':'translateY(3px)','lever-down':'none','lever-in':'lvmove .22s ease-out',
 'seg-on':'#1f4fe0','seg-ink':'#ffffff','seg-line':'1.5px solid #d5dbe8',
 'go-bg':'#1f4fe0','go-ink':'#ffffff','go-round':'14px','go-edge':'2px solid '+INK,'go-shadow':'0 3px 0 '+INK,'go-press':'translateY(3px)','go-down':'none','go-dim':'1','go-wide':'150px',
 'yes':C.green,'no':C.red,'wait':C.white,
 'tag-plain':'var(--fg-2)','tag-plain-bad':'var(--bad)','font':'inherit',
 'board-bg':'none','board-round':'0','board-shadow':'none','board-pad':'0px','board-gap':'0px','board-side':'0px','lab-bg':'none','lab-round':'0','lab-shadow':'none','lab-gap':'0',
 'out-in':'outpop .22s cubic-bezier(.3,2,.5,1)',
};
export const night={'worker-b':'#c9a6ff','lever-bg':'#1b1f29','lever-line':'#4a5368','lever-ink':'#9db4ff','lever-edge':'2px solid #aab5c8','lever-shadow':'0 3px 0 #5f6a80','go-edge':'2px solid #aab5c8','go-shadow':'0 3px 0 #5f6a80'};
