import { mkdir, writeFile } from "node:fs/promises";
import { BufferGeometry, Color, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Path, Shape } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

// The exporter uses the browser's FileReader to assemble the binary GLB.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((data) => { this.result = data; this.onloadend?.(); }); }
};

const surface = (name, color, metalness, roughness, emissive = "#000000") =>
  new MeshStandardMaterial({ name, color, metalness, roughness, emissive });
const graphite = surface("graphite-machined", "#34383a", 0.7, 0.36);
const ceramic = surface("ceramic-blasted", "#8c9698", 0.34, 0.4);
const edge = surface("edge-polished", "#70767a", 0.82, 0.25);
const brass = surface("copper-etched", "#ae7c4a", 0.73, 0.3);
const recess = surface("anodized-channel", "#222526", 0.28, 0.57);
const glass = surface("smoked-dielectric", "#42676b", 0.12, 0.23);
glass.transparent = true;
glass.opacity = 0.74;
const network = surface("signal-path", "#95ad9d", 0.22, 0.29, "#1f483c");
const enamel = surface("enamel-marking", "#c6c3ac", 0.16, 0.65);
const model = new Group();
model.name = "Substrato";
const batches = new Map();
const group = (name) => {
  const object = new Group();
  object.name = name;
  model.add(object);
  return object;
};
function collect(owner, material, geometry) {
  if (!batches.has(owner)) batches.set(owner, new Map());
  const byMaterial = batches.get(owner);
  if (!byMaterial.has(material)) byMaterial.set(material, []);
  byMaterial.get(material).push(geometry);
}
function contour(points, target = new Shape()) {
  target.moveTo(...points[0]);
  for (const point of points.slice(1)) target.lineTo(...point);
  target.closePath();
  return target;
}
function chamfer(x, y, width, height, cut) {
  const right = x + width;
  const top = y + height;
  return [[x + cut, y], [right - cut, y], [right, y + cut], [right, top - cut], [right - cut, top], [x + cut, top], [x, top - cut], [x, y + cut]];
}
function boltHole(x, y, radius, points = 10) {
  return Array.from({ length: points }, (_, i) => {
    const angle = i * Math.PI * 2 / points;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  });
}
function mill(owner, material, points, z, depth, bevel = 0.011, holes = []) {
  const shape = contour(points);
  shape.holes = holes.map((hole) => contour(hole, new Path()));
  const geometry = new ExtrudeGeometry(shape, { depth, steps: 1, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: bevel > 0.031 ? 2 : 1 });
  geometry.translate(0, 0, z);
  collect(owner, material, geometry);
}
function trace(owner, material, points, width, z) {
  const vertices = [];
  const normal = [];
  const uv = [];
  const section = points.map(([x, y], i) => {
    const before = points[Math.max(0, i - 1)];
    const after = points[Math.min(points.length - 1, i + 1)];
    const angle = Math.atan2(after[1] - before[1], after[0] - before[0]) + Math.PI / 2;
    const dx = Math.cos(angle) * width / 2;
    const dy = Math.sin(angle) * width / 2;
    return [[x + dx, y + dy, z], [x - dx, y - dy, z]];
  });
  for (let i = 1; i < section.length; i++) {
    const [a, b] = section[i - 1];
    const [c, d] = section[i];
    for (const vector of [a, b, d, a, d, c]) {
      vertices.push(...vector);
      normal.push(0, 0, 1);
      uv.push(vector[0], vector[1]);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  collect(owner, material, geometry);
}
function screw(owner, x, y, z) {
  mill(owner, edge, boltHole(x, y, 0.046, 10), z, 0.019, 0.004);
  trace(owner, recess, [[x - 0.027, y - 0.012], [x + 0.027, y + 0.012]], 0.011, z + 0.024);
}

const base = group("Carrier");
const chassis = [[-2.38,-0.85],[-1.88,-1.31],[1.28,-1.31],[1.53,-1.13],[2.14,-1.13],[2.38,-0.81],[2.38,0.43],[2.13,0.7],[1.52,0.7],[1.15,1.24],[-1.76,1.24],[-2.38,0.65]];
mill(base, graphite, chassis, -0.56, 0.21, 0.055);
mill(base, edge, chassis, -0.36, 0.032, 0.012, [chamfer(-2.13,-0.86,4.17,1.69,0.31).reverse()]);
mill(base, recess, chamfer(-2,-0.9,4,1.83,0.32), -0.31, 0.068, 0.02);
for (const [x, y] of [[-2.1,-0.6],[-1.72,-1.11],[1.13,-1.06],[2.14,-0.58],[-2.11,0.58],[-1.55,1.02],[0.9,1.01],[2.1,0.42]]) screw(base, x, y, -0.3);
for (let side of [-1, 1]) {
  for (let i = 0; i < 16; i++) {
    const x = -1.53 + i * 0.177;
    const y = side > 0 ? 0.9 : -1.06;
    mill(base, i % 4 === 0 ? brass : graphite, chamfer(x,y,0.095,0.15,0.024), -0.27, 0.038, 0.004);
  }
}
const deck = group("CircuitDeck");
const deckShape = [[-1.75,-0.68],[-1.39,-0.91],[0.94,-0.91],[1.14,-0.61],[1.81,-0.61],[1.98,-0.42],[1.98,0.24],[1.62,0.45],[1.23,0.45],[0.94,0.82],[-1.19,0.82],[-1.75,0.43]];
mill(deck, graphite, deckShape, -0.2, 0.09, 0.027, [chamfer(-0.66,-0.43,1.44,0.86,0.17).reverse()]);
mill(deck, glass, chamfer(-0.65,-0.42,1.42,0.84,0.17), -0.18, 0.098, 0.009);
for (let i = 0; i < 36; i++) {
  const x = -0.56 + (i % 12) * 0.1;
  const y = -0.27 + Math.floor(i / 12) * 0.26;
  mill(deck, i % 5 === 0 ? brass : network, chamfer(x, y, 0.05, 0.115, 0.014), -0.075, 0.011, 0.002);
}
for (let i = 0; i < 19; i++) {
  const y = -0.54 + i * 0.059;
  const x = -1.68 + (i % 4) * 0.038;
  trace(deck, i % 2 ? network : brass, [[x,y],[x+0.22,y],[-1.21,y*0.66],[-0.96,y*0.66],[-0.82,y*0.84],[-0.68,y*0.84]], 0.007 + (i % 3) * 0.006, -0.105);
  trace(deck, i % 3 ? brass : network, [[0.78,y*0.8],[1.01,y*0.8],[1.2,y*0.48],[1.52,y*0.48],[1.68,y*0.7],[1.9,y*0.7]], 0.009, -0.105);
}

const spine = group("Rail");
const spineShape = [[-2.23,-0.11],[-1.83,-0.32],[-0.24,-0.32],[0.07,-0.12],[1.32,-0.12],[1.63,-0.02],[2.17,-0.02],[2.28,0.14],[1.99,0.31],[0.85,0.31],[0.5,0.45],[-1.64,0.45],[-2.23,0.19]];
mill(spine, ceramic, spineShape, 0.08, 0.16, 0.043, [chamfer(-1.47,-0.10,1.25,0.25,0.085).reverse(), chamfer(0.21,0.05,1.49,0.16,0.06).reverse()]);
mill(spine, recess, chamfer(-1.46,-0.095,1.23,0.237,0.083), 0.11, 0.018, 0.007);
mill(spine, glass, chamfer(0.23,0.062,1.45,0.138,0.052), 0.14, 0.072, 0.006);
for(let i=0;i<22;i++){
 const x=-1.41+i*0.051;
 mill(spine,i%4===0?brass:edge,[[x,-0.065],[x+0.026,-0.065],[x+0.052,0.091],[x+0.025,0.113]],0.158,0.049,0.003);
}
for(const x of [-1.99,-0.13,1.85]) screw(spine,x,0.11,0.25);

for(const [suffix, sign] of [["Upper",1],["Lower",-1]]){
 const shield=group("Shield"+suffix);
 const p=([[x,y],...rest])=>[[x,y*sign],...rest.map(([xx,yy])=>[xx,yy*sign])];
 const panel = p([[-2.18,0.07],[-1.77,0.43],[-0.98,0.43],[-0.64,0.28],[0.45,0.28],[0.76,0.4],[1.44,0.4],[1.76,0.54],[2.06,0.49],[1.36,1.04],[-1.66,1.06],[-2.18,0.62]]);
 const vents = Array.from({length:8},(_,i)=>p(chamfer(-1.53+i*0.185,0.61,0.085,0.22,0.022)));
 mill(shield,graphite,panel,0.2,0.25,0.045,vents);
 const enamelPanel=p([[0.19,0.48],[0.63,0.52],[1.31,0.53],[1.55,0.65],[1.21,0.91],[0.49,0.91],[0.35,0.78]]);
 mill(shield,sign===1?ceramic:edge,enamelPanel,0.423,0.055,0.022);
 trace(shield,brass,p([[-2.08,0.22],[-1.74,0.48],[-1.1,0.48],[-0.72,0.33],[0.41,0.33],[0.73,0.45],[1.33,0.45]]),0.023,0.48);
 for(let i=0;i<26;i++){
   const x=-1.57+i*0.067;
   trace(shield,i%5===0?enamel:edge,p([[x,0.923],[x+0.046,0.923+(i%5===0?0.045:0.014)]]),0.012,0.457);
 }
 trace(shield,enamel,p([[0.54,0.635],[0.54,0.812],[0.67,0.70],[0.78,0.812],[0.78,0.635]]),0.021,0.485);
 for(const [x,y] of [[-1.95,0.53],[-0.01,0.83],[1.09,0.77]]) screw(shield,x,y*sign,0.48);
}

for(let i=0;i<7;i++){
 const blade=group("Lamella"+i);
 const x=-1.42+i*0.39;
 const shape=[[x-0.12,-0.65],[x+0.08,-0.65],[x+0.19,-0.16],[x+0.13,0.38],[x-0.06,0.65],[x-0.17,0.65],[x-0.09,0.09]];
 mill(blade,i%3===0?brass:edge,shape,-0.005,0.088,0.017);
 trace(blade,network,[[x-0.06,-0.59],[x+0.121,-0.15],[x+0.07,0.32],[x-0.048,0.6]],0.013,0.104);
}
const near=group("Foreground");
const far=group("Background");
for(const side of [-1,1]){
 const sat=(coords)=>coords.map(([x,y])=>[x,y*side]);
 mill(near,graphite,sat([[-6.8,2.52],[-4.2,2.52],[-2.95,2.8],[2.68,2.8],[4.02,3.81],[6.8,3.81],[6.8,4.8],[-6.8,4.8]]),2.15,0.22,0.05);
 trace(near,brass,sat([[-6,2.63],[-4.2,2.63],[-2.94,2.91],[2.8,2.91],[4.1,3.92],[6,3.92]]),0.035,2.39);
 mill(far,graphite,sat([[-8,1.35],[-5.1,1.35],[-3.09,2.27],[3.4,2.27],[4.72,1.94],[8,1.94],[8,4.27],[-8,4.27]]),-2.5,0.23,0.045);
 for(let i=0;i<11;i++){
   const x=-5.8+i*1.13;
   trace(far,i%4===0?brass:edge,sat([[x,2.65],[x+0.18,2.84],[x+0.82,2.84]]),0.02,-2.24);
 }
}
mill(far,recess,chamfer(-10,-6,20,12,3),-3.4,0.1,0);
for(const [owner,byMaterial] of batches){
 for(const [material,items] of byMaterial){
   const merged=mergeGeometries(items);
   const indexed=mergeVertices(merged,1e-5);
   const mesh=new Mesh(indexed,material);
   mesh.name=owner.name+"_"+material.name;
   owner.add(mesh);
   for(const item of items) item.dispose();
   merged.dispose();
 }
}
const data=await new GLTFExporter().parseAsync(model,{binary:true,trs:true});
await mkdir("public/world",{recursive:true});
await writeFile("public/world/substrato.glb",Buffer.from(data));
console.log(`Substrato GLB · ${data.byteLength.toLocaleString()} bytes · ${model.children.length} assemblies`);
