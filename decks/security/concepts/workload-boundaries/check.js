import {scope,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
export const claims=[
 ['read-only host mounts still expose secrets',scope({mount:'host',access:'read'}).secrets],
 ['a scoped job mount does not expose secrets',['read','write'].every(access=>!scope({mount:'job',access}).secrets)],
 ['read-only blocks a required update',!scope({mount:'job',access:'read',need:'write'}).works],
 ['a scoped writable mount permits the update',scope({mount:'job',access:'write',need:'write'}).works],
 ['write access exceeds a read-only job need',scope({mount:'job',access:'write',need:'read'}).extraWrite],
];
