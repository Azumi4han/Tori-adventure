import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x071a3b);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(-0.5, 5, 7);
camera.lookAt(0, -1, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
labelRenderer.domElement.style.left = '0px';
labelRenderer.domElement.style.pointerEvents = 'none';
document.body.appendChild(labelRenderer.domElement);

const ambientLight = new THREE.AmbientLight(0x404060);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(11, 5.9, 5.5);
dirLight.castShadow = true;
dirLight.shadow.camera.left = -7;
dirLight.shadow.camera.right = 7;
dirLight.shadow.camera.top = 7;
dirLight.shadow.camera.bottom = -10;
scene.add(dirLight);

const fillLight = new THREE.PointLight(0x88aaff, 1.1, 2);
fillLight.position.set(0, -5, 5);
scene.add(fillLight);

const mapImageUrl = '/frontend/images/sweden.jpg';
const textureLoader = new THREE.TextureLoader();
const mapTexture = textureLoader.load(mapImageUrl);
mapTexture.colorSpace = THREE.SRGBColorSpace;

const planeGeometry = new THREE.PlaneGeometry(8, 8, 120, 120);
planeGeometry.rotateX(-Math.PI / 2);
const positions = planeGeometry.attributes.position.array;

for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const z = positions[i + 2];
    let y = 0;
    if (x < 2.5) y = Math.sin(x * 2.5) * 0.0135 + Math.cos(z * 2.2) * 0.028;
    else if (x < 0.8) y = Math.sin(x * 13.8) * 0.3015 + Math.sin(z * 1.8) * 0.015;
    else y = Math.sin(x * 1.32) * 0.008 + Math.cos(z * 1.2) * 0.008;

    positions[i + 1] = y;
}
planeGeometry.computeVertexNormals();

const mapMaterial = new THREE.MeshStandardMaterial({
    map: mapTexture,
    roughness: 0.1,
    metalness: 0.05,
    side: THREE.DoubleSide
});
const terrainMap = new THREE.Mesh(planeGeometry, mapMaterial);
terrainMap.receiveShadow = true;
terrainMap.castShadow = true;

const mapGroup = new THREE.Group();
mapGroup.add(terrainMap);
scene.add(mapGroup);

const airports = [
    { name: "Reykjavik",   x: -3.28, z: -3.02, fullName: "Reykjavik Airport", country: "Iceland" },
    { name: "Bergen",      x: -3.7, z: -0.1,  fullName: "Bergen Flesland Airport", country: "Norway" },
    { name: "Trondheim",    x: -2.4, z: -1.0,   fullName: "Trondheim Airport, Værnes", country: "Norway" },
    {name: "Stavanger",    x: -3.79, z: 0.4,   fullName: "Stavanger Airport, Sola", country: "Norway" },
    {name: "Tromsø",       x: -0.2, z: -3.0,  fullName: "Tromsø Airport, Langnes", country: "Norway" },
    { name: "Oslo",        x: -2.56, z: 0.25,  fullName: "Oslo Gardermoen", country: "Norway" },
    { name: "Malmö",       x: -2.23, z: 1.9,  fullName: "Malmö Airport", country: "Sweden" },
    {name: "Umeå",        x: -0.2, z: -1.04,   fullName: "Umeå Airport", country: "Sweden" },
    {name: "Kiruna",      x: -0.26, z: -2.6,     fullName: "Kiruna Airport", country: "Sweden" },
    { name: "Gothenburg",  x: -2.4, z: 1.06,  fullName: "Gothenburg Landvetter", country: "Sweden" },
    { name: "Stockholm",   x: -0.80, z: 0.60,  fullName: "Stockholm Arlanda", country: "Sweden" },
    { name: "Rovaniemi",   x: 0.90,  z: -2.00, fullName: "Rovaniemi Airport", country: "Finland" },
    { name: "Oulu",        x: 0.66,  z: -1.44, fullName: "Oulu Airport", country: "Finland" },
    { name: "Tampere",     x: 0.38,  z: -0.18, fullName: "Tampere Airport", country: "Finland" },
    { name: "Turku",       x: 0.12,  z: 0.08,  fullName: "Turku Airport", country: "Finland" },
    { name: "Helsinki",    x: 0.74,  z: 0.20,  fullName: "Helsinki-Vantaa Airport", country: "Finland" },
    { name: "Tallinn",     x: 0.75,  z: 0.50,  fullName: "Tallinn Airport", country: "Estonia" },
    {name: "Kopenhagen",   x: -2.5,  z: 1.7,   fullName: "Copenhagen Airport", country: "Denmark" },
    {name: "Alborg",       x: -2.85,  z: 1.2,   fullName: "Aalborg Airport", country: "Denmark" },
    { name: "Riga",        x: 0.55,  z: 1.35,  fullName: "Riga International Airport", country: "Latvia" } // only Igor can delete this city if he want, beacose its not in scandinavia xD
];

const markerObjects = [];

airports.forEach(airport => {
    const yPos = 0.09;
    const pos = new THREE.Vector3(airport.x, yPos, airport.z);

    const sphereGeo = new THREE.SphereGeometry(0.07, 14, 14);
    const sphereMat = new THREE.MeshStandardMaterial({
        color: 0xff5555,
        emissive: 0x441000,
        emissiveIntensity: 0.35,
        metalness: 0.22,
        roughness: 0.35
    });
    const marker = new THREE.Mesh(sphereGeo, sphereMat);
    marker.position.copy(pos);
    marker.userData = { type: 'airport', data: airport };
    marker.castShadow = true;
    mapGroup.add(marker);
    markerObjects.push(marker);



    // I like this colors , Igor dont change pls <3
    const div = document.createElement('div');
    div.textContent = `${airport.name} `;
    div.style.cssText = 'color:#fff;font-size:12px;font-weight:bold;text-shadow:1px 1px 0 #000;background:rgba(0,0,0,0.7);padding:2px 8px;border-radius:24px;border-left:4px solid #32e4a8;border-right:4px solid #acd80c;white-space:nowrap;backdrop-filter:blur(4px);';
    const label = new CSS2DObject(div);
    label.position.set(airport.x, yPos + 0.19, airport.z);
    mapGroup.add(label);
    marker.userData.label = label;
});

const particleCount = 700;
const particleGeometry = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
    particlePositions[i*3] = (Math.random() - 0.5) * 14;
    particlePositions[i*3+1] = (Math.random() - 0.5) * 4 + 1.5;
    particlePositions[i*3+2] = (Math.random() - 0.5) * 12;
}
particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
const particleMaterial = new THREE.PointsMaterial({ color: 0x88aaff, size: 0.022, transparent: true, opacity: 0.4 });
const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

let targetRotX = 0, targetRotY = 0, currentRotX = 0, currentRotY = 0;
const MAX_ROT = 0.46;

window.addEventListener('mousemove', (event) => {
    const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    const mouseY = (event.clientY / window.innerHeight) * 2 - 1;
    targetRotY = mouseX * MAX_ROT;
    targetRotX = mouseY * -MAX_ROT;
});

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// part of code what Igor will change alot
window.addEventListener('click', (event) => {
    mouse.x = (event.clientX / renderer.domElement.clientWidth) * 2 - 1;
    mouse.y = -(event.clientY / renderer.domElement.clientHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(markerObjects);

    if (intersects.length > 0) {
        const hit = intersects[0].object;
        if (hit.userData && hit.userData.type === 'airport') {
            const airport = hit.userData.data;
            console.log(`Igor make some action with ${airport.fullName} in ${airport.country} because I don't know what to do with this data xD`);

            const originalY = hit.position.y;
            const originalScale = hit.scale.x;
            const originalColor = hit.material.color.getHex();
            const originalEmissive = hit.material.emissiveIntensity;

            hit.position.y = originalY - 0.05;
            hit.scale.set(0.7, 0.7, 0.7);
            hit.material.color.setHex(0xffaa44);
            hit.material.emissiveIntensity = 1.2;

            setTimeout(() => {
                hit.position.y = originalY;
                hit.scale.set(1, 1, 1);
                hit.material.color.setHex(originalColor);
                hit.material.emissiveIntensity = originalEmissive;
            }, 200);
        }
    }
});

let time = 0;

function animate() {
    requestAnimationFrame(animate);
    time += 0.012;

    currentRotX += (targetRotX - currentRotX) * 0.09;
    currentRotY += (targetRotY - currentRotY) * 0.09;
    mapGroup.rotation.x = currentRotX;
    mapGroup.rotation.y = currentRotY;

    particles.rotation.y = Math.sin(time * 0.2) * 0.08;
    particles.rotation.x = Math.cos(time * 0.25) * 0.04;

    markerObjects.forEach((marker, idx) => {
        if (marker.material) {
            marker.material.emissiveIntensity = 0.45 + Math.sin(time * 4.5 + idx) * 0.25;
        }
    });

    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

console.log('special message for Igor from Erik: xD');