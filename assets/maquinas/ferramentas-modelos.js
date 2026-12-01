// Contornos e eixos medidos no enquadramento de 256 x 256 de cada foto.
// Cada peça tem profundidade própria. Os vazios das alças atravessam a geometria.
function montarModelo(categoria, model, tex, material) {
  if (categoria === 'SOPRADOR') {
    montarSoprador(model, tex, material);
    return;
  }
  const yellow=0xdfa315, black=0x292829, silver=0xa5a5a1, blue=0x146286, teal=0x207d80;
  function points(coords) {
    return coords.trim().split(/\s+/).map(pair => {
      const [x,y]=pair.split(',').map(Number);
      return new THREE.Vector2(x-128,128-y);
    });
  }
  function photoUV(g) {
    const pos=g.attributes.position, uv=[];
    for(let i=0;i<pos.count;i++) uv.push((pos.getX(i)+128)/256,(128+pos.getY(i))/256);
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  }
  function body(outline,depth,color,z=0,holes=[],bevel=1.6) {
    const shape=new THREE.Shape(points(outline));
    shape.holes=holes.map(loop=>new THREE.Path(points(loop)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4});
    geo.translate(0,0,z-depth/2);photoUV(geo);
    // A face fotografada cobre a frente; o verso e a espessura recebem material próprio.
    geo.clearGroups();
    const normals=geo.attributes.normal;
    let start=0,prev=-1;
    for(let i=0;i<normals.count;i+=3){
      const face=normals.getZ(i)>.65?0:1;
      if(face!==prev){if(i>start)geo.addGroup(start,i-start,prev);start=i;prev=face;}
    }
    geo.addGroup(start,normals.count-start,prev);
    model.add(new THREE.Mesh(geo,[tex,material(color)]));
  }
  // Perfil de revolução: x,y do eixo, raio e posição em profundidade.
  function shaft(profile,color,z=0) {
    const xyz=[],idx=[],back=[],n=48;
    const dx=profile.at(-1)[0]-profile[0][0],dy=profile.at(-1)[1]-profile[0][1],len=Math.hypot(dx,dy);
    for(const [x,y,r] of profile)for(let i=0;i<=n;i++){
      const t=i*Math.PI*2/n,k=r*Math.cos(t);
      xyz.push(x-128-dy/len*k,128-y-dx/len*k,z+r*Math.sin(t));
    }
    for(let row=1;row<profile.length;row++)for(let k=0;k<n;k++){
      const a=(row-1)*(n+1)+k,b=a+n+1;
      (k<n/2?idx:back).push(a,b,a+1,a+1,b,b+1);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setIndex([...idx,...back]);g.addGroup(0,idx.length,0);g.addGroup(idx.length,back.length,1);
    g.computeVertexNormals();photoUV(g);model.add(new THREE.Mesh(g,[tex,material(color)]));
  }
  function disk(x,y,rx,ry,depth,color,z) {
    const coords=Array.from({length:72},(_,i)=>{const t=2*Math.PI*i/72;return [x+rx*Math.cos(t),y+ry*Math.sin(t)].join(',')}).join(' ');
    body(coords,depth,color,z,[],.45);
  }
  function cord(coords) {
    const path=new THREE.CatmullRomCurve3(points(coords).map(p=>new THREE.Vector3(p.x,p.y,-6)));
    model.add(new THREE.Mesh(new THREE.TubeGeometry(path,32,2,10,false),material(black)));
  }
  switch(categoria){
    case 'PARAFUSADEIRA':
      shaft([[28,59,1],[36,58,8],[43,57,16],[58,56,22],[88,55,24],[112,54,27],[144,54,28]],black);
      body('140,25 151,17 169,19 185,15 205,18 218,35 220,57 214,76 200,84 183,88 178,104 148,104 136,86',42,yellow);
      body('146,88 178,88 174,111 181,140 183,171 148,177 144,152 137,125 131,119',24,black);
      body('112,174 132,171 152,183 187,179 196,193 201,208 198,232 90,239 83,227 84,208 97,187',43,black);
      break;
    case 'APLICADOR DE SILICONE ELETRICO':
      body('132,59 143,57 157,61 172,64 181,73 229,76 240,83 242,99 234,109 180,108 173,121 155,118 150,104 142,99 133,85',23,yellow);
      body('157,98 178,101 178,125 187,154 186,166 164,167 164,144 160,125',17,black);
      body('152,163 189,163 198,169 197,176 151,176 149,171',21,yellow);
      shaft([[111,70,11],[118,70,17],[128,70,17],[138,70,12]],black);
      body('17,62 21,62 22,69 112,71 114,81 24,80 19,84 14,82 13,70',13,black);
      body('24,54 30,56 30,60 109,61 113,66 25,65',9,black,-4);
      cord('237,81 239,63 238,42 229,40 198,40');break;
    case 'SERRA CIRCULAR':
      disk(145,111,55,59,3,silver,9);
      body('76,104 80,86 95,63 112,49 133,43 152,43 173,48 192,61 209,87 211,107 196,108 186,85 167,72 146,69 126,75 109,87 103,107',24,silver,6);
      body('67,105 66,98 74,79 88,62 108,30 116,25 141,40 122,45 117,39 103,60 86,82 80,104',19,blue,-7);
      body('79,99 99,77 125,63 154,63 174,75 186,103 172,123 97,122',44,black,-21);
      body('64,125 216,123 239,126 230,130 61,131',58,silver,0,[],.6);
      disk(149,111,9,10,5,black,15);cord('70,101 49,92 24,92 10,101');break;
    case 'REBITADEIRA':
      body('48,77 65,68 82,66 112,82 152,103 151,116 117,105 91,94 68,88',13,black,-9);
      body('57,76 80,72 94,78 115,98 140,119 126,132 97,115 77,102 56,92',15,black,4);
      shaft([[18,101,3],[24,99,4],[31,96,7],[55,86,7]],silver);
      body('151,104 192,121 230,140 233,146 228,161 214,157 151,126',14,yellow,-7);
      body('126,121 136,118 202,149 219,156 211,172 202,177 191,175 120,142 117,136',15,yellow,4);
      disk(64,80,4,3,2,silver,12);break;
    case 'POLICORTE':
      body('49,149 115,132 151,129 195,137 219,153 219,171 189,181 94,195 48,184',64,silver,-6);
      body('91,144 94,125 106,103 119,94 131,102 125,117 107,143',24,silver,-8);
      disk(128,75,28,44,3,black,8);
      body('96,76 98,57 106,39 119,29 132,26 146,32 156,44 161,61 150,65 143,48 134,45 120,49 107,70 105,86',28,silver,3);
      body('138,29 147,10 160,5 199,4 210,9 208,19 196,34 156,46 148,36',17,yellow,-10,['158,21 190,16 199,13 194,22 158,32']);
      body('154,49 192,43 203,49 202,62 194,72 158,78',32,yellow,-12);
      body('41,24 62,30 95,54 94,75 83,85 79,95 52,78 44,58',15,black,-14);
      body('51,122 62,114 66,122 67,164 60,175 52,165',13,silver,13);break;
    case 'APLICADOR E ALINHADOR DE FITA':
      body('104,72 126,63 148,93 170,110 161,137 130,170 117,177 87,177 75,159 81,119',27,0x0f3985);
      body('14,140 28,124 80,139 77,161 65,164 10,146',5,silver,-9);
      body('70,154 79,154 110,173 115,183 108,192 99,193 61,183 59,178',19,0x173f89,10);
      body('68,74 73,66 94,61 109,51 116,43 130,48 135,55 129,79 132,105 124,119 109,124 95,108 71,101 66,90',14,0xe6e5e2,14);
      disk(106,90,14,15,12,0x123271,24);
      body('161,107 171,110 180,123 215,135 239,147 245,158 242,172 232,179 218,174 202,157 176,144 162,133 140,169 131,171 126,166',17,0xd2d3d4,-6);
      break;
    case 'ESMERILHADEIRA':
      shaft([[99,117,18],[113,116,24],[138,111,23],[175,103,21],[194,101,20],[204,99,17],[205,99,9]],yellow);
      body('48,108 61,97 85,98 99,105 108,120 102,142 83,153 60,153 43,143 43,123',31,silver);
      shaft([[18,72,6],[22,73,9],[33,82,10],[60,107,8]],black,-4);
      disk(61,164,43,18,4,black,3);
      body('38,151 47,145 70,141 91,148 105,162 104,178 91,190 83,191 86,177 77,166 58,158',12,silver,5);
      cord('202,105 218,100 239,94 256,90');break;
    case 'MARTELETE':
      shaft([[8,91,9],[13,92,14],[27,93,17],[48,92,18],[72,94,18],[96,97,20]],black);
      body('83,75 137,73 145,89 142,124 131,133 96,131 82,119',39,black);
      body('140,74 167,74 178,68 193,69 199,79 198,123 191,153 195,167 174,167 164,155 156,135 140,129',39,yellow);
      body('192,73 226,73 238,78 242,104 242,151 235,170 225,175 199,174 193,158 207,154 223,153 220,94 210,86 195,85',21,black);
      shaft([[66,116,8],[65,130,12],[65,142,10],[66,209,12],[67,216,12]],black,5);
      shaft([[38,66,1],[153,68,1.4]],silver,-10);cord('226,172 226,190 237,204 254,205');break;
    case 'SERRA MARM 110MM':
      body('34,102 43,85 67,79 92,79 119,95 123,116 100,145 75,150 44,131 32,119',41,teal,-15);
      body('82,101 84,77 98,50 113,32 126,26 138,26 153,32 181,54 204,77 209,89 204,104 192,115 183,113 187,99 191,89 178,75 144,49 135,45 124,51 110,74 108,90',22,teal,-2);
      disk(139,170,38,47,4,silver,12);
      body('81,178 81,149 92,126 111,110 131,103 150,100 167,106 183,126 192,151 192,165 181,165 177,149 168,137 153,129 133,129 115,142 103,166 99,184',24,0xc7c7c2,5);
      body('34,175 91,160 164,151 195,154 189,163 67,196 44,190',44,black,-7,[],.7);
      disk(142,170,6,7,4,black,16);cord('200,86 223,80 255,77');break;
    case 'FURADEIRA ELETRICA':
      shaft([[24,90,6],[29,89,9],[46,85,12],[69,79,15],[91,74,16],[111,71,18]],black);
      body('80,67 96,56 144,46 161,54 165,89 152,106 117,116 85,115 79,103',30,black);
      body('154,47 178,38 203,32 216,32 221,36 226,54 228,84 228,118 229,154 226,166 211,170 203,163 206,146 199,95 170,103 155,107',28,blue);
      shaft([[74,100,9],[73,126,12],[74,139,11],[74,213,12],[74,219,9]],black,7);
      shaft([[19,110,1],[92,94,1.6]],silver,21);
      cord('216,168 221,187 229,199 255,207');break;
    case 'SERRA TICO TICO':
      body('67,58 75,38 90,27 110,24 130,27 145,29 157,35 166,49 162,67 155,89 159,105 156,128 148,141 122,153 86,158 64,153 55,139 55,118',38,yellow,0,['115,53 143,55 147,61 142,84 114,90 109,84 109,65']);
      body('60,75 67,66 94,67 103,73 109,122 106,132 61,132 56,127',36,black,0);
      body('42,182 134,159 158,160 165,168 159,176 77,202 55,203 36,194',49,silver,-4,[],.7);
      body('70,146 90,150 92,177 81,184 71,181',12,silver,4);
      body('71,174 75,175 74,223 71,224',1.8,silver,6,[],.3);
      cord('164,69 187,80 209,101');break;
    default: throw new Error('Categoria sem modelo');
  }
  const bounds=new THREE.Box3().setFromObject(model);
  const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
  for(const mesh of model.children)mesh.position.sub(center);
  model.scale.setScalar(Math.min(445/size.x,290/size.y));
}
