// 像素化后处理：中式调色板 + Lab 量化 LUT + 最近邻放大 + Bayer 抖动
// 独立实现，参数（调色板/像素/抖动/饱和度/昼夜/雾）实时可调
import * as THREE from 'three';

// 中式调色板（暖棕 + 朱红 + 青绿 + 金，武侠/传奇风格）
const ZHONGSHI = [
  [18,16,22],[32,28,40],[48,42,54],[66,58,70],[88,78,90],[110,100,112],[140,130,140],[170,160,168],[200,192,198],[232,228,230],
  [30,26,20],[48,40,30],[66,54,40],[84,68,50],[104,84,62],[124,102,76],[148,124,94],[172,148,116],[196,172,140],[220,200,168],
  [40,24,20],[70,38,28],[100,50,36],[130,62,42],[160,76,48],[190,92,56],[220,110,64],[240,136,86],
  [28,46,34],[38,64,46],[50,82,58],[64,102,72],[80,122,86],[98,144,102],[120,166,120],[144,186,140],
  [24,44,58],[34,62,78],[46,82,98],[60,104,120],[76,126,142],[94,150,164],[116,174,186],
  [50,30,20],[70,44,28],[90,58,38],[112,74,48],[134,90,58],
  [20,20,20],[255,255,255],[200,40,30],[220,180,60],[40,120,200]
];

// 原版调色板（Rune Hunters 74 色，作对照）
const ORIGINAL = [
  [20,18,31],[31,29,51],[43,45,74],[58,68,99],[79,98,128],[109,134,160],[147,171,189],[191,208,214],[230,238,236],[255,255,255],
  [28,43,38],[40,66,54],[53,90,60],[70,115,60],[95,143,62],[127,170,72],[165,196,90],[207,221,132],
  [36,80,90],[47,116,118],[70,160,143],[111,203,171],[125,245,220],[200,251,233],
  [59,42,44],[85,58,48],[116,80,58],[148,105,74],[181,138,95],[210,173,126],[235,211,164],[249,239,207],
  [90,95,88],[117,122,112],[143,145,135],[168,168,154],[193,190,171],[219,214,192],
  [35,69,119],[47,95,158],[63,127,208],[105,171,232],[168,216,244],
  [50,32,79],[82,48,128],[122,68,184],[164,92,255],[207,156,255],[239,216,255],
  [90,20,32],[156,31,40],[224,52,44],[255,106,74],[184,86,16],[239,140,26],[255,176,46],[255,215,92],[255,242,160],[194,71,110],[238,143,174],[234,179,138],[201,134,98]
];

const PALETTES = { zhongshi: ZHONGSHI, original: ORIGINAL };

function rgb2lab(r, g, b) {
  const f = x => x > 0.04045 ? Math.pow((x + 0.055) / 1.055, 2.4) : x / 12.92;
  let R = f(r / 255), G = f(g / 255), B = f(b / 255);
  const X = R * 0.4124 + G * 0.3576 + B * 0.1805;
  const Y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const Z = R * 0.0193 + G * 0.1192 + B * 0.9505;
  const fL = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const fx = fL(X / 0.95047), fy = fL(Y), fz = fL(Z / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function buildLUT(pal, size) {
  const labPal = pal.map(c => rgb2lab(c[0], c[1], c[2]));
  const n = size * size * size;
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / (size * size));
    const g = Math.floor((i / size) % size);
    const b = i % size;
    const lab = rgb2lab(r * 255 / (size - 1), g * 255 / (size - 1), b * 255 / (size - 1));
    let best = 0, bd = Infinity;
    for (let j = 0; j < labPal.length; j++) {
      const dl = lab[0] - labPal[j][0], da = lab[1] - labPal[j][1], db = lab[2] - labPal[j][2];
      const d = dl * dl + da * da + db * db;
      if (d < bd) { bd = d; best = j; }
    }
    const c = pal[best];
    data[i * 4] = c[0]; data[i * 4 + 1] = c[1]; data[i * 4 + 2] = c[2]; data[i * 4 + 3] = 255;
  }
  return data;
}

export class Pixelizer {
  constructor(renderer) {
    this.lutSize = 32;
    this.lutW = 128; this.lutH = 256;

    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: null },
        tLut: { value: null },
        uRes: { value: new THREE.Vector2(1, 1) },
        uLutSize: { value: this.lutSize },
        uLutW: { value: this.lutW },
        uGrade: { value: 0.30 },
        uSat: { value: 1.0 },
        uNight: { value: 0.0 },
        uFog: { value: 0.2 }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader: `
        precision highp float;
        uniform sampler2D tScene;
        uniform sampler2D tLut;
        uniform vec2 uRes;
        uniform float uLutSize;
        uniform float uLutW;
        uniform float uGrade;
        uniform float uSat;
        uniform float uNight;
        uniform float uFog;
        varying vec2 vUv;
        const float BAYER[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
        vec3 lut(vec3 c){
          vec3 q=clamp(c,0.,1.)*(uLutSize-1.);
          float r=floor(q.r+.5),g=floor(q.g+.5),b=floor(q.b+.5);
          float idx=(r*uLutSize+g)*uLutSize+b;
          float col=mod(idx,uLutW),row=floor(idx/uLutW);
          return texture2D(tLut,vec2((col+.5)/uLutW,(row+.5)/256.)).rgb;
        }
        void main(){
          vec2 lp=floor(vUv*uRes)+.5;
          vec3 c=texture2D(tScene,lp/uRes).rgb;
          // 饱和度
          float gr=dot(c,vec3(.299,.587,.114));
          c=mix(vec3(gr),c,uSat);
          // 昼夜：蓝移压暗
          c=mix(c,c*vec3(.6,.7,1.15)*(.55+.45*uNight),uNight*.8);
          // 雾：远景混入雾色
          float fogAmt=uFog*0.35;
          c=mix(c,vec3(.55,.58,.62),fogAmt);
          int bx=int(mod(gl_FragCoord.x,4.)),by=int(mod(gl_FragCoord.y,4.));
          float bd=(BAYER[by*4+bx]/16.-.5)*uGrade;
          vec3 cj=c+bd*0.08;
          gl_FragColor=vec4(lut(cj),1.);
        }
      `,
      depthTest: false, depthWrite: false
    });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    this.quad.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.quad);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.rt = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });

    // 初始用中式调色板（必须在 this.mat 创建之后）
    this.setPalette('zhongshi');
  }

  setPalette(name) {
    const pal = PALETTES[name] || ZHONGSHI;
    const lut = buildLUT(pal, this.lutSize);
    const lutData = new Uint8Array(this.lutW * this.lutH * 4);
    for (let i = 0; i < this.lutSize * this.lutSize * this.lutSize; i++) {
      lutData[i * 4] = lut[i * 4];
      lutData[i * 4 + 1] = lut[i * 4 + 1];
      lutData[i * 4 + 2] = lut[i * 4 + 2];
      lutData[i * 4 + 3] = 255;
    }
    if (this.lutTex) this.lutTex.dispose();
    this.lutTex = new THREE.DataTexture(lutData, this.lutW, this.lutH, THREE.RGBAFormat);
    this.lutTex.magFilter = THREE.NearestFilter;
    this.lutTex.minFilter = THREE.NearestFilter;
    this.lutTex.generateMipmaps = false;
    this.lutTex.needsUpdate = true;
    this.mat.uniforms.tLut.value = this.lutTex;
  }

  setParam(k, v) {
    if (k in this.mat.uniforms) this.mat.uniforms[k].value = v;
  }

  render(renderer, scene, camera, lines) {
    const w = renderer.domElement.width, h = renderer.domElement.height;
    const aspect = w / h;
    const lh = Math.max(2, lines);
    const lw = Math.max(2, Math.round(lh * aspect));
    if (this.rt.width !== lw || this.rt.height !== lh) this.rt.setSize(lw, lh);
    this.mat.uniforms.uRes.value.set(lw, lh);
    this.mat.uniforms.tScene.value = this.rt.texture;
    renderer.setRenderTarget(this.rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(this.scene, this.cam);
  }
}
