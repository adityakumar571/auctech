import * as THREE from './vendor/three.module.min.js';

const host = document.querySelector('.hero-art');
const stage = document.querySelector('#three-stage');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (host && stage) {
  let renderer, observer, frame = 0;
  let visible = true, failed = false;
  const pointer = new THREE.Vector2();
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 7.6);
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    stage.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const key = new THREE.DirectionalLight(0xfff0e9, 3.1);
    key.position.set(-3, 5, 6);
    scene.add(key);
    const red = new THREE.PointLight(0xff163a, 32, 12, 2);
    red.position.set(3, -1, 3);
    scene.add(red);
    const rim = new THREE.PointLight(0xffa07b, 18, 9, 2);
    rim.position.set(-3, -2, -1.5);
    scene.add(rim);

    const rig = new THREE.Group();
    scene.add(rig);
    const logo = new THREE.Shape();
    logo.moveTo(-0.86,-0.82);
    logo.lineTo(-0.2,0.88);
    logo.lineTo(0.2,0.88);
    logo.lineTo(0.86,-0.82);
    logo.lineTo(0.46,-0.82);
    logo.lineTo(0.29,-0.39);
    logo.lineTo(-0.29,-0.39);
    logo.lineTo(-0.46,-0.82);
    logo.closePath();
    const cutout = new THREE.Path();
    cutout.moveTo(-0.18,-0.05);
    cutout.lineTo(0.18,-0.05);
    cutout.lineTo(0,0.49);
    cutout.closePath();
    logo.holes.push(cutout);
    const logoGeo = new THREE.ExtrudeGeometry(logo,{depth:0.33,bevelEnabled:true,bevelThickness:0.045,bevelSize:0.045,bevelSegments:4,curveSegments:12});
    logoGeo.center();
    const logoMat = new THREE.MeshPhysicalMaterial({color:0xf02d46,metalness:0.55,roughness:0.26,clearcoat:0.8,clearcoatRoughness:0.2,emissive:0x6b061a,emissiveIntensity:0.4});
    const emblem = new THREE.Mesh(logoGeo,logoMat);
    rig.add(emblem);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(logoGeo,35),new THREE.LineBasicMaterial({color:0xffb4b3,transparent:true,opacity:0.42}));
    emblem.add(edge);

    const rings = new THREE.Group();
    rig.add(rings);
    const ringMat = new THREE.MeshStandardMaterial({color:0xff3148,emissive:0xb00824,emissiveIntensity:0.8,metalness:0.55,roughness:0.3});
    const ringOne = new THREE.Mesh(new THREE.TorusGeometry(1.56,0.026,12,130),ringMat);
    ringOne.rotation.set(0.47,0.25,-0.4);
    rings.add(ringOne);
    const ringTwo = new THREE.Mesh(new THREE.TorusGeometry(1.88,0.019,8,130),ringMat);
    ringTwo.rotation.set(-0.68,0.6,0.25);
    rings.add(ringTwo);
    const ringThree = new THREE.Mesh(new THREE.TorusGeometry(2.1,0.012,8,128),new THREE.MeshBasicMaterial({color:0xff8b91,transparent:true,opacity:0.38}));
    ringThree.rotation.set(0.2,-0.18,0);
    rings.add(ringThree);

    // Small illuminated nodes travel along the orbital rings.
    const dots = [];
    [ringOne,ringTwo].forEach((ring,index)=>{
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.065,16,12),new THREE.MeshBasicMaterial({color:index?0xffbd9d:0xff445f}));
      ring.add(sphere);
      dots.push({sphere,radius:index?1.88:1.56,speed:index?-.39:.52,phase:index?2.3:0.1});
    });

    // A deterministic starfield provides depth without external textures.
    const positions = new Float32Array(135*3);
    let seed = 13;
    const random = ()=>{seed = (seed*1664525+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<135;i++){
      const angle = random()*Math.PI*2;
      const radius = 1.7+random()*1.45;
      positions[i*3] = Math.cos(angle)*radius;
      positions[i*3+1] = Math.sin(angle)*radius;
      positions[i*3+2] = (random()-.5)*2.7;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const stars = new THREE.Points(starGeometry,new THREE.PointsMaterial({color:0xff6e7b,size:0.025,transparent:true,opacity:0.65,sizeAttenuation:true}));
    scene.add(stars);

    function render(time=0) {
      const t = reducedMotion.matches ? 0 : time/1000;
      const targetX = reducedMotion.matches ? 0 : pointer.y*0.22;
      const targetY = reducedMotion.matches ? 0 : pointer.x*0.35;
      rig.rotation.x += (targetX-rig.rotation.x)*0.055;
      rig.rotation.y += (targetY-rig.rotation.y)*0.055;
      emblem.rotation.y = Math.sin(t*0.48)*0.23;
      emblem.rotation.x = Math.sin(t*0.4)*0.09;
      emblem.position.y = Math.sin(t*0.75)*0.08;
      rings.rotation.z = t*0.085;
      ringOne.rotation.y = 0.25 + Math.sin(t*0.23)*0.18;
      ringTwo.rotation.x = -0.68 + Math.sin(t*0.21)*0.15;
      stars.rotation.z = -t*0.027;
      dots.forEach(({sphere,radius,speed,phase})=>{
        const a=t*speed+phase;
        sphere.position.set(Math.cos(a)*radius,Math.sin(a)*radius,0);
      });
      renderer.render(scene,camera);
    }
    function animate(time){
      frame=0;
      if(failed || !visible || document.hidden) return;
      render(time);
      if(!reducedMotion.matches)frame=requestAnimationFrame(animate);
    }
    function resume(){
      if(!frame && !failed && visible && !document.hidden)frame=requestAnimationFrame(animate);
    }
    function resize(){
      const {width,height}=stage.getBoundingClientRect();
      if(!width||!height)return;
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      camera.position.z=camera.aspect<0.82?8.8:7.6;
      camera.updateProjectionMatrix();
      render();
      resume();
    }
    observer=new ResizeObserver(resize);
    observer.observe(stage);
    const intersection=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(!visible && frame){cancelAnimationFrame(frame);frame=0;}
      else resume();
    });
    intersection.observe(host);
    host.addEventListener('pointermove',event=>{
      const rect=host.getBoundingClientRect();
      pointer.x=((event.clientX-rect.left)/rect.width-.5)*2;
      pointer.y=((event.clientY-rect.top)/rect.height-.5)*2;
    },{passive:true});
    host.addEventListener('pointerleave',()=>pointer.set(0,0));
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}
      else resume();
    });
    reducedMotion.addEventListener('change',resume);
    renderer.domElement.addEventListener('webglcontextlost',event=>{
      event.preventDefault();
      failed=true;
      if(frame)cancelAnimationFrame(frame);
      host.classList.remove('three-ready');
      host.dataset.three='fallback';
    });
    const rayDirection = new THREE.Vector3(0,0,0);
    camera.lookAt(rayDirection);
    resize();
    host.classList.add('three-ready');
    host.dataset.three='ready';
    resume();
  } catch (error) {
    if(frame)cancelAnimationFrame(frame);
    if(observer)observer.disconnect();
    if(renderer)renderer.dispose();
    stage.replaceChildren();
    host.dataset.three='fallback';
    // The CSS logo remains visible when WebGL is unavailable.
    console.info('Auctech 3D fallback activated:',error.message);
  }
}
