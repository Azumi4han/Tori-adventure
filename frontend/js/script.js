import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

function showFakeLoading() {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'fakeLoading';
    loadingDiv.style.cssText = `
        position: absolute;
        top: 0; left: 0; width: 100%; height: 100%;
        background: #071a3b;
        color: #ffdd44;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        font-family: 'Cinzel', serif;
        transition: opacity 1s;
    `;

    loadingDiv.innerHTML = `
        <h1 style="font-size: 42px; margin-bottom: 30px;">TORI ADVENTURE</h1>
        <p id="loadingText" style="font-size: 22px; margin: 15px 0; min-height: 30px;"></p>
        <div style="width: 300px; height: 4px; background: #334466; border-radius: 2px; overflow: hidden;">
            <div id="loadingBar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #ff3366, #ffdd44); transition: width 0.3s;"></div>
        </div>
    `;

    document.body.appendChild(loadingDiv);

    //pls don't judge me
    const texts = [
        "Valmistetaan lentokone lentämään",
        "Melkein valmis",
        "Todella hidas tietokone...",
        "Erik valitsee oikean värin",
        "Mikko tekee taikoja backendissä",
        "Igor piirtää uusia hahmoja",
        "Yritetään saada arvosana 5)",
        "Nyt voi pelata"
    ];

    let i = 0;
    const textEl = document.getElementById('loadingText');
    const barEl = document.getElementById('loadingBar');

    const interval = setInterval(() => {
        textEl.textContent = texts[i];
        barEl.style.width = (i + 1) * (100 / texts.length) + '%';
        i++;

        if (i >= texts.length) {
            clearInterval(interval);
            setTimeout(() => {
                loadingDiv.style.opacity = '0';
                setTimeout(() => {
                    loadingDiv.remove();
                    if (typeof init === 'function') init();
                }, 1000);
            }, 1200);
        }
    }, 1000);
}

window.addEventListener('load', () => {
    if (sessionStorage.getItem('tori.loading_shown') === 'true') return;
    sessionStorage.setItem('tori.loading_shown', 'true');
    showFakeLoading();
});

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

const mapImageUrl = './assets/images/sweden.jpg';
const textureLoader = new THREE.TextureLoader();
const mapTexture = textureLoader.load(mapImageUrl);
mapTexture.colorSpace = THREE.SRGBColorSpace;

const planeGeometry = new THREE.PlaneGeometry(8, 8, 10, 10);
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


function createFlightArc(start, end, color = 0xff4444, height = 0.75, thickness = 0.019) {
    const startPoint = new THREE.Vector3(start.x, 0.11, start.z);
    const endPoint   = new THREE.Vector3(end.x,   0.11, end.z);

    const midPoint = new THREE.Vector3(
        (start.x + end.x) * 0.5 + (Math.random() - 0.5) * 0.18,
        height,
        (start.z + end.z) * 0.5 + (Math.random() - 0.5) * 0.18
    );

    const curve = new THREE.QuadraticBezierCurve3(startPoint, midPoint, endPoint);

    const glowGeo = new THREE.TubeGeometry(curve, 120, thickness * 2.8, 5, false);
    const glowMat = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);

    const tubeGeo = new THREE.TubeGeometry(curve, 120, thickness, 6, false);
    const tubeMat = new THREE.MeshPhongMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.65,
        shininess: 6,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);

    const coreGeo = new THREE.TubeGeometry(curve, 120, thickness * 0.28, 4, false);
    const coreMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.75,
        depthWrite: false
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    tube.add(core);

    const group = new THREE.Group();
    group.add(glow);
    group.add(tube);

    group.userData = {
        type: 'flightArc',
        from: start.name,
        to: end.name,
        curve: curve
    };

    return group;
}
const cityCoords = {
    Reykjavik: { x: -3.28, z: -3.02 },
    Bergen: { x: -3.7, z: -0.1 },
    Oslo: { x: -2.56, z: 0.25 },
    Stockholm: { x: -0.80, z: 0.60 },
    Helsinki: { x: 0.74, z: 0.20 },
    Copenhagen: { x: -2.5, z: 1.7 },
    Tromsø: { x: -0.2, z: -3.0 },
    Gothenburg: { x: -2.4, z: 1.06 },
    Trondheim: { x: -2.4, z: -1.0 }
};


//I belive its all right)))
const airports = [
    { name: "Reykjavik",   x: -3.28, z: -3.02, fullName: "Reykjavik Airport", country: "Iceland" },
    { name: "Bergen",      x: -3.7, z: -0.1,  fullName: "Bergen Flesland Airport", country: "Norway" },
    { name: "Trondheim",   x: -2.4, z: -1.0,  fullName: "Trondheim Airport, Værnes", country: "Norway" },
    { name: "Stavanger",   x: -3.79, z: 0.4,  fullName: "Stavanger Airport, Sola", country: "Norway" },
    { name: "Tromsø",      x: -0.2, z: -3.0,  fullName: "Tromsø Airport, Langnes", country: "Norway" },
    { name: "Oslo",        x: -2.56, z: 0.25, fullName: "Oslo Gardermoen", country: "Norway" },
    { name: "Malmö",       x: -2.23, z: 1.9,  fullName: "Malmö Airport", country: "Sweden" },
    { name: "Umeå",        x: -0.2, z: -1.04, fullName: "Umeå Airport", country: "Sweden" },
    { name: "Kiruna",      x: -0.26, z: -2.6, fullName: "Kiruna Airport", country: "Sweden" },
    { name: "Gothenburg",  x: -2.4, z: 1.06,  fullName: "Gothenburg Landvetter", country: "Sweden" },
    { name: "Stockholm",   x: -0.80, z: 0.60, fullName: "Stockholm Arlanda", country: "Sweden" },
    { name: "Rovaniemi",   x: 0.90,  z: -2.00, fullName: "Rovaniemi Airport", country: "Finland" },
    { name: "Oulu",        x: 0.66,  z: -1.44, fullName: "Oulu Airport", country: "Finland" },
    { name: "Tampere",     x: 0.38,  z: -0.18, fullName: "Tampere Airport", country: "Finland" },
    { name: "Turku",       x: 0.12,  z: 0.08,  fullName: "Turku Airport", country: "Finland" },
    { name: "Helsinki",    x: 0.74,  z: 0.20,  fullName: "Helsinki-Vantaa Airport", country: "Finland" },
    { name: "Tallinn",     x: 0.75,  z: 0.50,  fullName: "Tallinn Airport", country: "Estonia" },
    { name: "Kopenhagen",  x: -2.5,  z: 1.7,   fullName: "Copenhagen Airport", country: "Denmark" },
    { name: "Alborg",      x: -2.85, z: 1.2,   fullName: "Aalborg Airport", country: "Denmark" },
    { name: "Riga",        x: 0.55,  z: 1.35,  fullName: "Riga International Airport", country: "Latvia" } // only Igor can delete this city if he want, beacose its not in scandinavia xD
];

window.toriAirports = airports;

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
// Nah bro, I'm too lazy for this rocket sience
window.addEventListener('click', (event) => {
    if (window.toriRoundActive === false) return;

    mouse.x = (event.clientX / renderer.domElement.clientWidth) * 2 - 1;
    mouse.y = -(event.clientY / renderer.domElement.clientHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(markerObjects);
    if (intersects.length === 0) return;

    const hit = intersects[0].object;
    const airport = hit.userData.data;

    const departure = window.toriCurrentLocation;
    if (!departure || departure.name === airport.name) return;

    const start = { x: departure.x, z: departure.z, name: departure.name };
    const end   = { x: airport.x, z: airport.z, name: airport.name };

    const newArc = createFlightArc(start, end, 0xff3366, 0.82, 0.018);
    mapGroup.add(newArc);
    if (!window.dynamicArcs) window.dynamicArcs = [];
    window.dynamicArcs.push(newArc);

    const plane = createPlaneIcon(0.85);
    mapGroup.add(plane);
    if (!window.flyingPlanes) window.flyingPlanes = [];
    window.flyingPlanes.push({
        plane: plane,
        arc: newArc,
        curve: newArc.userData.curve,
        progress: 0,
        speed: 0.003 + Math.random() * 0.007
    });

    console.log(`%c[Capitan Morgan landed the aircraft!!!] ${departure.name} → ${airport.name}`, 'color:#ff6666');

    window.dispatchEvent(new CustomEvent("airport-pick", { detail: airport }));
});

window.toriSetCurrentLocation = function (airport) {
    if (!airport) return;
    if (window._toriCurrentMarker && typeof highlightMarker === 'function') {
        highlightMarker(window._toriCurrentMarker, false);
    }
    const marker = markerObjects.find((m) => m.userData.data.name === airport.name);
    if (marker && typeof highlightMarker === 'function' && window._toriMarkersActive !== false) {
        highlightMarker(marker, true);
        window._toriCurrentMarker = marker;
    } else {
        window._toriCurrentMarker = marker || null;
    }
    window.toriCurrentLocation = airport;
};

window.toriFlyTo = function (destination, onArrive) {
    const departure = window.toriCurrentLocation;
    if (!departure || !destination || departure.name === destination.name) {
        if (onArrive) onArrive();
        return;
    }
    const start = { x: departure.x, z: departure.z, name: departure.name };
    const end = { x: destination.x, z: destination.z, name: destination.name };
    const newArc = createFlightArc(start, end, 0xff3366, 0.82, 0.018);
    mapGroup.add(newArc);
    if (!window.dynamicArcs) window.dynamicArcs = [];
    window.dynamicArcs.push(newArc);
    const plane = createPlaneIcon(0.85);
    mapGroup.add(plane);
    if (!window.flyingPlanes) window.flyingPlanes = [];
    window.flyingPlanes.push({
        plane: plane,
        arc: newArc,
        curve: newArc.userData.curve,
        progress: 0,
        speed: 0.006,
        onArrive: onArrive
    });
};

window.toriSetMarkersActive = function (active) {
    window._toriMarkersActive = active;
    markerObjects.forEach((marker) => {
        if (!marker.material) return;
        marker.scale.set(1, 1, 1);
        if (active) {
            marker.material.color.setHex(0xff5555);
            marker.material.emissive.setHex(0x441000);
        } else {
            marker.material.color.setHex(0x555566);
            marker.material.emissive.setHex(0x111111);
            marker.material.emissiveIntensity = 0.1;
        }
    });
    if (active && window._toriCurrentMarker && typeof highlightMarker === 'function') {
        highlightMarker(window._toriCurrentMarker, true);
    }
};
//I know, plane looks weird
function createPlaneIcon(scale = 1) {
    const group = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.17 * scale, 0.045 * scale, 0.30 * scale),
        new THREE.MeshPhongMaterial({
            color: 0xeeeeee,
            emissive: 0x333333,

        })
    );
    group.add(body);

    const wings = new THREE.Mesh(
        new THREE.BoxGeometry(0.40 * scale, 0.022 * scale, 0.085 * scale),
        new THREE.MeshPhongMaterial({ color: 0xcccccc, shininess: 25 })
    );
    group.add(wings);

    const tail = new THREE.Mesh(
        new THREE.BoxGeometry(0.055 * scale, 0.11 * scale, 0.035 * scale),
        new THREE.MeshPhongMaterial({ color: 0xaaaaaa })
    );
    tail.position.set(0, 0.04 * scale, -0.11 * scale);
    group.add(tail);

    group.castShadow = true;
    return group;
}
let selectedDeparture = null;
let selectedMarker = null;

let time = 0;
function highlightMarker(marker, isSelected) {
    if (!marker || !marker.material) return;

    if (isSelected) {
        marker.scale.set(1.7, 1.7, 1.7);
        marker.material.color.setHex(0xffdd44);
        marker.material.emissive.setHex(0x664400);
        marker.material.emissiveIntensity = 1.4;
    } else {
        marker.scale.set(1, 1, 1);
        marker.material.color.setHex(0xff5555);
        marker.material.emissive.setHex(0x441000);
        marker.material.emissiveIntensity = 0.35;
    }
}
function animate() {
    requestAnimationFrame(animate);
    time += 0.012;

    currentRotX += (targetRotX - currentRotX) * 0.09;
    currentRotY += (targetRotY - currentRotY) * 0.09;
    mapGroup.rotation.x = currentRotX;
    mapGroup.rotation.y = currentRotY;

    particles.rotation.y = Math.sin(time * 0.2) * 0.08;
    particles.rotation.x = Math.cos(time * 0.25) * 0.04;

    if (window._toriMarkersActive !== false) {
        markerObjects.forEach((marker, idx) => {
            if (marker.material) {
                marker.material.emissiveIntensity = 0.45 + Math.sin(time * 4.5 + idx) * 0.25;
            }
        });
    }
if (window.flyingPlanes && window.flyingPlanes.length > 0) {
    for (let i = window.flyingPlanes.length - 1; i >= 0; i--) {
        const fp = window.flyingPlanes[i];
        fp.progress += fp.speed;

        if (fp.progress >= 1.0) {
            mapGroup.remove(fp.plane);
            if (fp.arc) {
                mapGroup.remove(fp.arc);
                if (window.dynamicArcs) {
                    const arcIdx = window.dynamicArcs.indexOf(fp.arc);
                    if (arcIdx >= 0) window.dynamicArcs.splice(arcIdx, 1);
                }
            }
            const callback = fp.onArrive;
            window.flyingPlanes.splice(i, 1);
            if (callback) callback();
        } else {
            const pos = fp.curve.getPoint(fp.progress);
            fp.plane.position.copy(pos);
            fp.plane.position.y += 0.24;

            const tangent = fp.curve.getTangent(fp.progress).normalize();
            fp.plane.lookAt(pos.clone().add(tangent));
        }
    }
}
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