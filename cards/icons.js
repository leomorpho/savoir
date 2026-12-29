// The one icon set. icon('clock') is an inline SVG in the colour of the text around it: use it on levers and in labels.
// To add one: 24 x 24, drawn with lines, readable at 16 pixels, named after what it shows.
const P={
 ban:'<circle cx="12" cy="12" r="9"/><path d="M5.8 5.8l12.4 12.4"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 box:'<path d="M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2z"/><path d="M3.8 7.3L12 12l8.2-4.7M12 12v9"/>',
 branch:'<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 7.5v9M18 10.5c0 4-7 3-11.5 6"/>',
 calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 2.5V7M16 2.5V7"/>',
 check:'<path d="M4 12.5l5.5 5.5L20 6.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l4 2.5"/>',
 copies:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 4.5V4a1 1 0 00-1-1H4a1 1 0 00-1 1v11a1 1 0 001 1h.5"/>',
 database:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
 door:'<path d="M5 21.5V4a1.5 1.5 0 011.5-1.5h11A1.5 1.5 0 0119 4v17.5M2.5 21.5h19M15 12v1"/>',
 eye:'<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 filter:'<path d="M3 4.500h18l-7 8.500v6l-4 2v-8z"/>',
 flag:'<path d="M5 22V3.500M5 4.500h13l-3 4.200 3 4.300H5"/>',
 gauge:'<path d="M4.500 18.500a9.500 9.500 0 1115 0M12 14l4.500-5"/><circle cx="12" cy="14" r="1.300"/>',
 hand:'<path d="M8 2.500h8l5.500 5.500v8L16 21.500H8L2.500 16V8zM8 12h8"/>',
 key:'<circle cx="7.500" cy="15.500" r="4.500"/><path d="M11 12l9-9M16 7l3 3"/>',
 layers:'<path d="M12 2.500l9.500 5-9.500 5-9.500-5zM2.500 12.500l9.500 5 9.500-5M2.500 17l9.500 5 9.500-5"/>',
 link:'<path d="M9.500 14.500l5-5M11 6.500l2.500-2.500a4.600 4.600 0 016.500 6.500L17.500 13M13 17.500L10.500 20A4.600 4.600 0 014 13.500L6.500 11"/>',
 list:'<path d="M8.500 6H21M8.500 12H21M8.500 18H21M3.500 6h.01M3.500 12h.01M3.500 18h.01"/>',
 lock:'<rect x="4" y="10.500" width="16" height="11" rx="2"/><path d="M7.500 10.500V7a4.500 4.500 0 019 0v3.500"/>',
 mail:'<rect x="2.500" y="4.500" width="19" height="15" rx="2"/><path d="M3 6.500l9 7 9-7"/>',
 mix:'<path d="M2.500 6.500H6c5 0 7 11 12 11h3.500M2.500 17.500H6c2 0 3.500-1.800 4.700-3.900M13.300 10.400C14.500 8.300 16 6.500 18 6.500h3.500M18.500 3.500l3 3-3 3M18.500 14.500l3 3-3 3"/>',
 page:'<path d="M14 2.500H6a1.500 1.500 0 00-1.500 1.500v16A1.500 1.500 0 006 21.500h12a1.500 1.500 0 001.500-1.500V8zM14 2.500V8h5.500M8.500 13h7M8.500 17h5"/>',
 people:'<circle cx="9" cy="7.500" r="4"/><path d="M1.500 21v-1.500a5 5 0 015-5h5a5 5 0 015 5V21M16 3.800a4 4 0 010 7.400M22.500 21v-1.500a5 5 0 00-3.500-4.800"/>',
 person:'<circle cx="12" cy="7.500" r="4.500"/><path d="M4 21.500v-1a6 6 0 016-6h4a6 6 0 016 6v1"/>',
 play:'<path d="M7 4l12 8-12 8z" fill="currentColor"/>',
 queue:'<rect x="2" y="8.500" width="5.500" height="7" rx="1"/><rect x="9.300" y="8.500" width="5.500" height="7" rx="1"/><rect x="16.500" y="8.500" width="5.500" height="7" rx="1"/>',
 repeat:'<path d="M20.500 12a8.500 8.500 0 11-2.600-6.100L21 9M21 3.500V9h-5.500"/>',
 route:'<circle cx="5" cy="19" r="2.500"/><circle cx="19" cy="5" r="2.500"/><path d="M7.500 19H16a3.500 3.500 0 000-7H8a3.500 3.500 0 010-7h8.500"/>',
 scale:'<path d="M12 3v18M7.500 21h9M4 7h16M4 7l-2.500 7a3 3 0 005 0zM20 7l-2.500 7a3 3 0 005 0z"/>',
 search:'<circle cx="10.500" cy="10.500" r="7"/><path d="M15.800 15.800L21.500 21.500"/>',
 server:'<rect x="3" y="3" width="18" height="7.500" rx="2"/><rect x="3" y="13.500" width="18" height="7.500" rx="2"/><path d="M7 6.800h.01M7 17.300h.01"/>',
 shield:'<path d="M12 2.500l8 3v6c0 5-3.400 8.500-8 10-4.600-1.500-8-5-8-10v-6z"/>',
 spark:'<path d="M12 2.500l2.300 7.200 7.200 2.300-7.200 2.300L12 21.500l-2.300-7.200L2.500 12l7.200-2.300z"/>',
 tag:'<path d="M3 3h8.500L21 12.500 12.500 21 3 11.500zM7.500 7.500h.01"/>',
 trash:'<path d="M3.500 6h17M9 6V3h6v3M5.500 6l1 15h11l1-15M10 10.500v6M14 10.500v6"/>',
 undo:'<path d="M8.500 4L3.500 9l5 5M3.500 9H15a5.500 5.500 0 010 11h-4"/>',
 wrench:'<path d="M21 6.500a5.500 5.500 0 01-7.500 5.200L6 19.200a2 2 0 01-2.900-2.900L10.500 9A5.500 5.500 0 0117.500 3l-3.300 3.300 3.300 3.300z"/>',
};
export const names=Object.keys(P);
export function icon(n){
 if(!P[n])throw Error('No icon named '+n+'. See cards/icons.js');
 return '<svg class="labico" viewBox="0 0 24 24" aria-hidden="true">'+P[n]+'</svg>';
}
