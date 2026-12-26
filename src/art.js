const glyphs={
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
 book:'M4 5a2 2 0 012-2h14v15H6a2 2 0 000 4h14M4 5v15M9 3v8l3-2 3 2V3',
 trophy:'M6 3h12v6a6 6 0 01-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v5m-5 1h10',
 star:'M12 2l3.1 6.4 7 1-5 5 1.2 7L12 18l-6.3 3.4 1.2-7-5-5 7-1z',
 help:'M22 12a10 10 0 11-20 0 10 10 0 1120 0M9 9a3 3 0 116 0c0 2-3 2.5-3 5M12 17h.01',
 next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 arrow:'M9 6l6 6-6 6',ok:'M4 12l5 5L20 6',close:'M5 5l14 14M19 5L5 19',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 15v2',
 flag:'M5 22V4q4-3 8-1t8 0v11q-4 2-8 0t-8 1',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 bulb:'M9 18c0-5-4-4-4-10a7 7 0 0114 0c0 6-4 5-4 10zM10 22h4',
 train:'M5 17V6q0-3 7-3t7 3v11q0 2-2 2H7q-2 0-2-2M5 7h14M5 13h14M8 16h.2m7.6 0h.2M8 19l-3 3m11-3 3 3'
}
function icon(name,n=20){
 return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(name==='star'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[name]+'"/></svg>'
}
const logo='<svg width="43" height="43" viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="14" fill="#087b71"/><path d="M12 37l6-9h8l6 9M14 34h16" fill="none" stroke="#fff" stroke-width="2.5"/><rect x="10" y="7" width="24" height="24" rx="7" fill="#fffcdf"/><rect x="13" y="12" width="18" height="10" rx="3.5" fill="#125264"/><path fill="#57b2b0" d="M15 12h10l-7 10h-3q-2 0-2-2v-6q0-2 2-2"/><path stroke="#eaa332" stroke-width="2" d="M19 9.5h6"/><circle cx="16" cy="26" r="2" fill="#e58d31"/><circle cx="28" cy="26" r="2" fill="#e58d31"/></svg>'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')

function city(){
 const skyline=repeat(39,i=>{
  const h=13+(i*i*31%51),x=i*19+82
  return `<rect x="${x}" y="${187-h}" width="16" height="${h}" fill="${['#87ccd2','#a3d8d8','#66b5c4'][i%3]}"/><path stroke="#d2f0e9" stroke-width="3" stroke-dasharray="2 3" d="M${x+5} ${192-h}v${h-5}"/>`
 })
 return `<svg class="city" viewBox="0 0 820 286" fill="none" aria-hidden="true">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9ce2ec"/><stop offset=".68" stop-color="#fff5ce"/></linearGradient>
 <linearGradient id="mist"><stop stop-color="#e3f7f1"/><stop offset="1" stop-color="#e3f7f1" stop-opacity="0"/></linearGradient>
 <linearGradient id="water" x2=".2" y2="1"><stop stop-color="#8dddda"/><stop offset="1" stop-color="#3cb4bb"/></linearGradient>
 <linearGradient id="glass" x2=".9" y2=".5"><stop stop-color="#147f93"/><stop offset="1" stop-color="#12364d"/></linearGradient>
 <pattern id="stripes" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M0 1h5" stroke="#dcfff9" opacity=".5"/></pattern>
 </defs>
 <path fill="url(#sky)" d="M0 0H820V286H0z"/>
 <circle cx="371" cy="100" r="53" fill="#fff9cc" opacity=".55"/><circle cx="371" cy="100" r="45" fill="#ffcf66"/>
 <path fill="#fffff3" d="M172 102q6-9 28-9 7-14 24-11 9-34 39-32 27 2 33 26 24-8 34 14 26 0 39 12zM574 66q7-9 38-12 4-15 26-12 11-26 37-23 25 3 30 25 26-4 39 12 17 3 23 10z"/>
 <path fill="#fff" opacity=".83" d="M111 120h196l-60-7-56 2zM502 74h186l-13-4-129 1z"/>
 <path fill="#8dcfcb" d="M42 184q80-30 134-28t83-20l29-9 55 22 57-14 73 13 61-11 84-44 48 19 47-32 73 14 34-18v119H42z"/>
 ${skyline}
 <path fill="#4ba5b8" d="M431 184V94l8-5 3-19 6 15 8 3v96M472 176l13-104 11-58 11 58 13 104M544 179l5-65 12-37 12 37 5 65M622 160V85l22-10v86M680 156Q658 94 701 55q-1 49 13 101"/>
 <path fill="#257f9a" d="M496 14l11 58 13 104h-24zM448 85l8 3v96h-8zM561 77l12 37 5 65h-17zM701 55q-1 49 13 101h-22z"/>
 <path fill="url(#stripes)" d="M479 174l9-101 8-40 9 40 8 101M433 174V98l20-6v82M550 174l4-62 7-21 8 22 4 61M625 160V86l16-7v82M680 147q-11-55 18-80l9 80z"/>
 <path d="M496 19v154m-19 0 13-100 6-54 7 54 12 101" stroke="#dcfff8" stroke-width="1.8"/>
 <path fill="#218995" d="M296 187v-35h11v10h10v-20h20v38h8v-23h15v-30h22v48h9v-29h17v-19h22v49h16v-30h24v38z"/>
 <path d="M0 186h820v100H0z" fill="url(#water)"/>
 <path d="M0 187H820M136 209h129m-27 14h49m-4 35h159m-232 10h114m77-63h29m-84 32h34m58 37h106" stroke="#d7f9ee" stroke-width="3" stroke-linecap="round"/>
 <path d="M170 189q130-6 194-61 62 52 145 49M209 186l248-12" stroke="#fffde6" stroke-width="3"/>
 <path d="M358 188l6-76 6 76" stroke="#fffde6" stroke-width="4"/>
 ${repeat(10,i=>`<path d="M${270+i*9} 183V${165-3.4*i}" stroke="#fffde6" stroke-width="1.5"/>`)}
 <g transform="translate(300 204)"><path fill="#fff9e7" d="M0 24L22-9v33z"/><path fill="#ffa649" d="M26 2l13 22H26z"/><path fill="#13737a" d="M-4 27h48l-9 6H4z"/></g>
 <path d="M322 36q8-3 14 6 3-9 12-11m-53 19q5-1 9 4 2-5 7-6m258-10q6-3 11 4 4-8 12-9" stroke="#267b88" stroke-width="2.8" stroke-linecap="round"/>
 <path fill="url(#mist)" d="M0 0h310v286H0z"/>
 <g transform="rotate(-7 610 200)">
 <path fill="#286077" d="M356 239h506v16H356zM479 249h49v69h-49zm202 0h55v73h-55z"/>
 <path fill="#a8cfcb" d="M355 240h503v7H355zm127 14h28v63h-28zm202 0h29v67h-29z"/>
 <path fill="#162f46" d="M379 233h499v7H379zM418 214h414v10H418z"/>
 ${repeat(6,i=>`<circle cx="${444+i*78}" cy="225" r="12" fill="#12364c"/><circle cx="${444+i*78}" cy="225" r="6" fill="#568291"/>`)}
 <path fill="#0a8a89" d="M396 210v-42q12-44 46-48l388-1v108H431q-32 0-35-17"/>
 <path fill="#fffdf1" d="M396 209v-42q10-47 48-47h116q16 0 16 21v68H489q-7 11-25 11h-43q-18 0-25-11M580 120h203v89H580zm207 0h65v89h-65z"/>
 <path fill="#ffc047" d="M395 186h90v16h-90zM485 194h360v8H485z"/>
 <path fill="url(#glass)" d="M395 180q4-41 24-47h66q15 2 10 22l-5 22q-3 14-19 14h-60q-17 0-16-11"/>
 <path fill="#4aa1af" d="M412 146q4-8 13-8h42l-41 46h-25q2-22 11-38" opacity=".66"/>
 <path fill="#143952" d="M396 192l23 5h44l22-5-6 14q-5 9-18 9h-42q-15-1-23-23"/>
 <path d="M402 198l15 4m46 0 14-4" stroke="#ffefad" stroke-width="5" stroke-linecap="round"/>
 <rect x="425" y="126" width="42" height="10" rx="5" fill="#173a50"/><path d="M434 131h24" stroke="#ffc14c" stroke-width="3"/>
 <path d="M511 143v62m63-70v81m210-81v81" stroke="#19576c" stroke-width="4"/>
 ${[516,546,592,625,661,695,730,797,831].map((x,i)=>`<g transform="translate(${x} 141)"><rect width="${i===0?18:25}" height="40" rx="5" fill="url(#glass)"/><path d="M4 18L16 4v10L4 28z" fill="#64b7c3" opacity=".5"/>${[0,3,4,7].includes(i)?'<rect x="-4" y="-5" width="32" height="83" rx="3" stroke="#46838b" stroke-width="1.6"/>':''}</g>`).join('')}
 <path d="M581 128h202m5 0h80" stroke="#a7d6d2" stroke-width="5"/>
 </g>
 <path fill="#247b74" d="M0 286v-12q45-8 87 2 55-41 144 3 21-22 50-8 4-32 46-25 13-33 40-24 36 1 38 36 23-5 35 28zM630 286q28-31 56-20 11-35 46-28 9-30 51-23 15-26 37-29v100"/>
 <path fill="#52ada0" d="M0 286q80-24 142-1 29-34 61-3 4-16 20-9 20-29 57 3 21-23 42-9 11-20 38-13 18 7 22 32zM684 286q25-26 59-17 16-29 44-20 7-17 33-16v53"/>
 <path fill="#145967" d="M728 286q15-24 46-14 11-23 46-20v34M296 286q29-22 54-10 29-23 48-7 42-15 64 17"/>
 <path fill="#ffcf5b" d="M346 245q-23-2-32-20 27-3 32 20m7-4q-2-24 23-29-2 16-23 29m416 24q-17-13-15-29 19 8 15 29m4-4q0-19 23-26-3 24-23 26"/>
 </svg>`
}
function stamp(c){
 const a=c.color
 const images=[
 '<g transform="rotate(-12 44 44)"><path fill="currentColor" d="M9 24q16-5 32 4 15-9 32-4v47q-15-4-32 2-15-6-32-2z"/><path fill="#fff5d8" d="M13 18q13-4 28 5 15-9 28-5v47q-13-4-28 2-14-6-28-2z"/><path d="M41 23v44M21 28l12 3M21 37l12 3M21 46l8 2M50 40l11-3M49 49l10-3" stroke="currentColor"/></g><path d="M41 57l26-43 7 4-27 42-10 6z" fill="#ffc449"/><path fill="#273d44" d="M41 57l6 3-10 6z"/>',
 '<g transform="rotate(12 44 44)"><path fill="#ffd365" fill-rule="evenodd" d="M15 11v61h61zM27 41v19h19z"/><path d="M33 66v6m9-6v6m9-6v6"/></g><path d="M29 38a24 24 0 0045 0M51 12v13"/><path d="M32 73l17-51h5l19 51-10-6-12-32-12 32z" fill="currentColor"/><circle cx="51" cy="24" r="7" fill="white"/>',
 '<g transform="rotate(-9 44 44)"><rect x="25" y="28" width="52" height="37" rx="13" fill="#ffcb65"/><path d="M52 60l16 16-2-20" fill="#ffcb65"/><path fill="currentColor" d="M10 29Q10 14 24 14h28q14 0 14 15v12q0 13-15 13H32L17 65l2-12Q10 50 10 41z"/><text x="18" y="42" fill="white" stroke="none" font-family="Arial" font-weight="bold" font-size="22">Abc</text></g>',
 '<g transform="rotate(32 44 44)"><ellipse rx="37" ry="14" cx="44" cy="44" stroke="currentColor"/><ellipse rx="37" ry="14" cx="44" cy="44" transform="rotate(60 44 44)" stroke="currentColor"/><ellipse rx="37" ry="14" cx="44" cy="44" transform="rotate(-60 44 44)" stroke="currentColor"/><circle cx="44" cy="44" r="10" fill="#ffbc4d"/><circle cx="17" cy="35" r="5" fill="currentColor"/><circle cx="52" cy="77" r="4" fill="#ffbc4d"/></g>',
 '<path d="M31 14h26v6h-4v17l20 30q3 8-7 8H21q-10 0-6-9l20-29V20h-4z" fill="#efffff"/><path d="M27 49q9-5 17 0t17 0l12 18q3 8-7 8H21q-10 0-6-9z" fill="currentColor"/><circle cx="60" cy="28" r="5" fill="#ffba48"/><path d="M31 62h2m13-4h2m5 9h2" stroke="white" stroke-width="5"/>',
 '<g transform="rotate(11 44 44)"><path d="M22 19h46v48H22z" fill="#ffdf92"/><path d="M13 11h55a6 6 0 010 12H13zm0 51h55a6 6 0 010 12H13z" fill="currentColor"/><path d="M32 34h26M32 43h26M32 52h14"/><path d="M50 62v18l6-5 6 5V62" fill="#e76942"/></g>',
 '<path d="M44 11v60m-23 0h46M14 25l60-8M23 25L10 51h26L23 25zm42-7L52 44h26z"/><path fill="#ffcf66" d="M10 51h26q-13 20-26 0M52 44h26q-13 20-26 0"/><circle cx="44" cy="21" r="7" fill="currentColor"/>',
 '<circle cx="44" cy="44" r="33" fill="#ffad52"/><path d="M13 57l61-27M30 14l28 60M10 37q35 5 37 39M39 11q5 30 38 42"/>',
 '<circle cx="43" cy="38" r="28" fill="#78dce9"/><path d="M18 27l12-12 8 7-9 9 9 7-4 12-11-9zm43-10-14 8-4 15 12 5 1 16 12-14 2-17z" fill="#72b365"/><path d="M68 10Q93 34 69 61T16 63M44 72v6M28 79h32"/>',
 '<path d="M41 66Q3 66 11 25q39 2 30 41" fill="#aad858"/><path d="M42 58Q28 16 76 11q12 44-34 47" fill="#7fbc74"/><path d="M40 77Q40 47 63 28M22 40l18 25"/>',
 '<rect x="12" y="15" width="64" height="46" rx="6" fill="currentColor"/><path d="M10 62h68l4 8H6z" fill="#a7c1ff"/><path stroke="#fff" d="M33 31l-9 7 9 7m22-14 9 7-9 7m-8-19-6 24"/>',
 '<path fill="#ffe098" d="M57 67Q54 81 31 74C-9 55 16 2 54 13q30 9 20 32-3 9-16 6t-1 16z"/><circle cx="29" cy="31" r="6" fill="#f07255"/><circle cx="47" cy="24" r="6" fill="#65be85"/><circle cx="63" cy="35" r="6" fill="#60b2dd"/><circle cx="29" cy="52" r="6" fill="#fff"/>'
 ]
 return `<svg class="stamp" viewBox="0 0 88 88" aria-hidden="true" color="${a}" fill="none" stroke="#203f50" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path fill="currentColor" opacity=".11" stroke="none" d="M9 47Q4 12 39 6q40-8 43 34T41 82Q12 81 9 47"/>${images[c.i>=9?c.i+1:c.i]}<path stroke="currentColor" d="M75 5v9m-4-4h8M7 61v6m-3-3h6"/></svg>`
}
