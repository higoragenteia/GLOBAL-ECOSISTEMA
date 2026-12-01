// Representações da categoria. A ficha exibe separadamente a foto e os dados do cadastro.
function montarFerramenta(categoria, grupo) {
  const preto = 0x292d32, aco = 0xaeb7be, amarelo = 0xe5a61b, azul = 0x235c82, verde = 0x138886;
  function peca(geometria, cor, x, y, z) {
    const material = new THREE.MeshStandardMaterial({color:cor, roughness:cor === aco ? .34 : .55, metalness:cor === aco ? .65 : .12});
    const mesh = new THREE.Mesh(geometria, material);
    mesh.position.set(x, y, z);
    grupo.add(mesh);
    return mesh;
  }
  function caixa(x,y,z,w,h,d,cor) {
    return peca(new THREE.BoxGeometry(w,h,d),cor,x,y,z);
  }
  function haste(inicio,fim,r1,r2,cor) {
    const a = new THREE.Vector3(...inicio), b = new THREE.Vector3(...fim);
    const meio = a.clone().lerp(b,.5);
    const mesh = peca(new THREE.CylinderGeometry(r2,r1,a.distanceTo(b),48),cor,meio.x,meio.y,meio.z);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());
  }
  function cabo(x,y,cor) {
    haste([x+9,y-59,0],[x,y,0],12,15,preto);
    caixa(x+6,y-18,0,22,24,20,cor);
  }
  function arco(x,y,z,w,h,cor) {
    const pontos = [[0,0],[4,h*.62],[w*.24,h],[w*.78,h],[w,h*.72],[w,0]];
    const curva = new THREE.CatmullRomCurve3(pontos.map(([a,b])=>new THREE.Vector3(x+a,y+b,z)));
    peca(new THREE.TubeGeometry(curva,40,6,12,false),cor,0,0,0);
  }
  function disco(x,y,z,r,cor) {
    haste([x,y,z-2],[x,y,z+2],r,r,aco);
    haste([x,y,z+2],[x,y,z+6],r*.18,r*.18,preto);
    const guarda = new THREE.Shape();
    guarda.absarc(0,0,r+3,0,Math.PI,false); guarda.lineTo(-r+4,0);
    guarda.absarc(0,0,r-4,Math.PI,0,true); guarda.closePath();
    peca(new THREE.ExtrudeGeometry(guarda,{depth:12,bevelEnabled:false,curveSegments:36}),cor,x,y,z-6);
  }
  switch(categoria) {
    case 'PARAFUSADEIRA':
    case 'FURADEIRA ELETRICA':
    case 'MARTELETE': {
      const grande = categoria === 'MARTELETE', cor = categoria === 'FURADEIRA ELETRICA' ? azul : amarelo;
      haste([-28,30,0],[53,30,0],24,20,cor);
      haste([-58,30,0],[-28,30,0],14,22,preto);
      haste([-72,30,0],[-58,30,0],8,13,aco);
      cabo(32,22,cor);
      if (grande) {
        haste([-115,30,0],[-72,30,0],4,5,aco);
        haste([-34,-20,10],[-34,26,10],9,8,preto);
        caixa(2,2,0,50,34,37,cor);
      }
      if (categoria === 'PARAFUSADEIRA') caixa(36,-43,0,54,20,38,preto);
      break;
    }
    case 'APLICADOR DE SILICONE ELETRICO':
      cabo(32,5,amarelo); caixa(35,-57,0,48,13,30,preto);
      caixa(29,16,0,70,32,34,amarelo);
      for (const z of [-13,13]) haste([-102,17,z],[-5,17,z],3,3,preto);
      haste([-106,17,0],[-99,17,0],18,18,preto);
      haste([-5,17,0],[2,17,0],19,19,preto);
      haste([58,16,0],[91,16,0],3,3,aco); arco(56,16,0,35,31,preto); break;
    case 'SOPRADOR':
      haste([18,0,-18],[18,0,18],33,33,verde);
      haste([18,0,18],[18,0,21],20,20,preto);
      for(let i=-2;i<=2;i++) caixa(18,i*6,22,31-Math.abs(i)*3,2,2,verde);
      haste([-101,12,0],[-7,12,0],9,17,preto);
      arco(2,18,0,47,31,verde); caixa(29,-32,0,36,8,25,verde); break;
    case 'SERRA CIRCULAR':
    case 'SERRA MARM 110MM':
      caixa(0,-13,0,112,4,53,aco);
      disco(-5,-8,16,categoria === 'SERRA CIRCULAR' ? 43 : 32,aco);
      haste([0,0,-30],[0,0,8],22,23,azul);
      arco(-24,14,-12,64,34,azul); break;
    case 'POLICORTE':
      caixa(0,-36,0,146,10,92,aco); caixa(23,-25,0,12,13,66,preto);
      haste([49,-28,0],[17,37,0],8,11,aco);
      disco(-9,22,7,42,amarelo); arco(5,40,-4,46,22,amarelo);
      haste([-9,22,-25],[-9,22,0],18,19,amarelo); break;
    case 'REBITADEIRA':
      haste([-64,11,0],[-44,11,0],4,8,aco);
      caixa(-30,11,0,31,18,16,preto);
      for(const sinal of [-1,1]){
        haste([-29,11,0],[26,7+sinal*8,0],7,7,preto);
        haste([18,8+sinal*7,0],[78,5+sinal*18,0],8,9,amarelo);
      } break;
    case 'ESMERILHADEIRA':
      haste([-32,9,0],[55,9,0],17,14,azul);
      haste([53,9,0],[78,9,0],14,10,preto);
      caixa(-40,7,0,25,24,28,aco);
      haste([-43,-13,0],[-43,-9,0],35,35,preto);
      haste([-34,7,12],[-34,7,48],7,9,preto); break;
    case 'SERRA TICO TICO':
      caixa(0,-26,0,83,4,41,aco); caixa(0,1,0,51,44,30,azul);
      arco(-24,19,0,52,30,azul); caixa(-18,-27,0,5,39,2,aco); break;
    case 'APLICADOR E ALINHADOR DE FITA':
      caixa(0,0,0,96,8,31,aco);
      for(const x of [-35,35]) haste([x,4,-17],[x,4,17],12,12,preto);
      haste([-8,20,-12],[-8,20,12],25,25,azul);
      haste([-8,20,12],[-8,20,15],9,9,aco);
      haste([18,2,0],[49,33,0],8,10,preto); break;
    default: return false;
  }
  const limites = new THREE.Box3().setFromObject(grupo);
  const centro = limites.getCenter(new THREE.Vector3()), tamanho = limites.getSize(new THREE.Vector3());
  for(const mesh of grupo.children) mesh.position.sub(centro);
  grupo.scale.setScalar(265/Math.max(tamanho.x,tamanho.y,tamanho.z));
  return true;
}
