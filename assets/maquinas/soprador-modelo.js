function montarSoprador(model, tex, material) {
const teal=material(0x087c83),rubber=material(0x25292d),dark=material(0x13191d),steel=material(0x687175);
const V=(x,y,z)=>new THREE.Vector3(x-245,239-y,z);
function surface(verts,indices,mat,usePhoto=false){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts.flatMap(v=>v.toArray()),3));
 if(usePhoto)g.setAttribute('uv',new THREE.Float32BufferAttribute(verts.flatMap(v=>[(v.x+245)/512,1-(239-v.y)/512]),2));
 g.setIndex(indices);g.computeVertexNormals();model.add(new THREE.Mesh(g,mat));
}
function ringShell(rings,axis,mat,photoFace=false){
 const pts=[],idx=[],n=80;
 for(const [x,y,z,r1,r2] of rings){for(let k=0;k<=n;k++){let a=2*Math.PI*k/n;
 pts.push(axis==='x'?V(x,y+r1*Math.cos(a),z+r2*Math.sin(a)):V(x+r1*Math.cos(a),y+r2*Math.sin(a),z));}}
 for(let j=1;j<rings.length;j++)for(let k=0;k<n;k++){let a=(j-1)*(n+1)+k,b=a+n+1;idx.push(a,b,a+1,a+1,b,b+1);}
 surface(pts,idx,mat,photoFace);
}
function pipe(path,r,mat){const line=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));model.add(new THREE.Mesh(new THREE.TubeGeometry(line,50,r,16,false),mat));}
function hull(contour,depth,mat){
 const shape=new THREE.Shape(contour.map(([x,y])=>new THREE.Vector2(x-245,239-y)));
 const g=new THREE.ExtrudeGeometry(shape,{depth:depth-8,bevelEnabled:true,bevelThickness:4,bevelSize:4,bevelSegments:5});g.translate(0,0,-depth/2+4);
 model.add(new THREE.Mesh(g,mat));
 const p=contour.map(([x,y])=>V(x,y,depth/2+.15));surface(p,THREE.ShapeUtils.triangulateShape(shape.getPoints(),[]).flat(),tex,true);
}
hull([[254,193],[278,180],[380,162],[408,168],[426,189],[440,236],[442,265],[427,277],[412,276],[394,316],[345,331],[306,319],[286,286],[282,267],[261,245]],57,teal);
ringShell([[32,245,0,18,18],[37,244,0,18,18],[112,232,0,20,20],[215,214,0,28,28],[229,212,0,29,29]],'x',rubber);
ringShell([[32,245,0,18,18],[31,245,0,15,15],[54,241,0,13,13],[55,241,0,.1,.1]],'x',dark);
ringShell([[221,214,0,28,28],[227,213,0,33,33],[246,210,0,33,33],[256,210,0,29,29],[273,207,0,28,28]],'x',teal);
const housing=[[366,270,-38,5,5],[366,270,-36,46,49],[366,270,-30,61,66],[366,270,-19,66,71],[366,270,17,66,71],[366,270,29,64,68],[366,270,36,61,65],[370,270,41,53,56],[375,269,46,43,46],[380,269,55,34,38],[383,269,58,27,30]];
ringShell(housing,'z',teal);ringShell(housing.slice(5).map(([x,y,z,a,b])=>[x,y,z+.3,a,b]),'z',tex,true);
ringShell([[383,269,58,27,30],[383,269,59,23,26],[383,269,56,20,23],[383,269,56,.1,.1]],'z',tex,true);
pipe([[282,177,-2],[297,154,-2],[332,143,-2],[391,134,-2],[413,140,-2],[426,169,-2]],7.8,rubber);
hull([[396,153],[414,146],[424,157],[431,188],[415,185]],32,teal);
for(const z of [-19,20]){
 pipe([[291,301,z],[283,323,z],[276,340,z]],6.2,teal);
 pipe([[393,315,z],[399,332,z],[402,340,z]],5.2,teal);}
pipe([[441,257,-15],[461,256,-16],[478,256,-22],[490,259,-29]],2.3,dark);
for(const [x,y] of [[417,165],[423,193],[300,230]]){
 const o=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,2,20),steel);o.rotation.x=Math.PI/2;o.position.copy(V(x,y,31));model.add(o);}
}
