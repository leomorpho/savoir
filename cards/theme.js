// How every 3D board looks: the one file to change for another style. Models and props name a colour (C.blue) and a shape;
// what blue is, how it shines, how round a corner is and how things move is decided here. To try a style: THEME=<file> ./check.sh <deck>
import {MeshPhysicalMaterial,DirectionalLight,Mesh,PlaneGeometry,ShadowMaterial,PMREMGenerator,PCFShadowMap,NoToneMapping} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export const C={
 // meaning, the same in every deck: blue is a setting or a machine at work, green worked, red failed, gold is too many or a warning
 blue:'#1c56ff',green:'#12b981',red:'#ff4a1c',gold:'#ffae00',
 // things at rest, from light to dark: white is waiting, floor lies on the ground, off is switched off, down is broken
 white:'#ffffff',mist:'#dde3ec',floor:'#ccd4df',grey:'#c9ced8',steel:'#aab5c8',mute:'#8a94a6',off:'#59606c',down:'#343b48',dark:'#262b36',
 // soft blues, for places and paths
 pale:'#aebfe8',sky:'#8fabff',
 // to tell people or things apart, without good or bad
 purple:'#8b5cf6',cyan:'#06b6d4',pink:'#e0529c',brown:'#9a6a43',night:'#4b4f8f',lilac:'#c4b5fd',wood:'#d9b98c',blush:'#ffb9a6',mint:'#bdeedd',
 skin:'#ffe3cf',
};
export const LAMP={ok:'#2df08f',bad:'#ff3b30',off:C.off};

// rough goes from 0 (mirror) to 1 (chalk)
export const material=(color,rough=.42)=>new MeshPhysicalMaterial({color,roughness:rough,clearcoat:.5,clearcoatRoughness:.25});
// the radius of a corner that a model asked to be r, on a box whose shortest side is s
export const corner=(r,s)=>Math.min(r,s/2);

export function light(renderer,scene){
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFShadowMap;renderer.toneMapping=NoToneMapping;
 scene.environment=new PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.03).texture;scene.environmentIntensity=.52;
 const sun=new DirectionalLight(0xfff6ec,1.85);sun.position.set(-4,14,7);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=6;sun.shadow.normalBias=.05;sun.shadow.bias=-.001;
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:34});scene.add(sun);
 const ground=new Mesh(new PlaneGeometry(40,40),new ShadowMaterial({color:0x1b2540,opacity:.17}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
}

// q goes from 0 to 1. pop is the size of a thing that has just changed.
export const motion={
 ease:q=>q*q*(3-2*q),
 pop:q=>1+.28*Math.sin(Math.PI*q)*(1-q*.5),popMs:320,
 hop:.45,shake:.1,
};

// Words on the board, and the levers and button under it (style.css). A dark label carries white text, so its colours are deeper than C.
export const css={
 'tag-paper':'#ffffff','tag-ink':'#191c23','tag-soft':'#3d4654','tag-shadow':'0 2px 8px #1b254022','tag-round':'10px',
 'tag-blue':C.blue,'tag-green':'#0b7f5a','tag-bad':'#b84125','tag-gold':'#ffd36b','tag-off':'#5d6470',
 'lever-bg':'var(--accent-bg)','lever-line':'var(--accent-line)','lever-ink':'var(--accent)','lever-round':'12px','lever-shadow':'none',
 'go-bg':'var(--fg)','go-ink':'var(--bg)','go-round':'999px','go-shadow':'none',
 'yes':C.green,'no':C.red,'wait':C.white,
};
