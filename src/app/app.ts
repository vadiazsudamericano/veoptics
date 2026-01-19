import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { OutlineEffect } from 'three/examples/jsm/effects/OutlineEffect.js';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements AfterViewInit {

  @ViewChild('threeContainer', { static: true })
  container!: ElementRef<HTMLDivElement>;

  scene!: THREE.Scene;
  camera!: THREE.PerspectiveCamera;
  renderer!: THREE.WebGLRenderer;
  controls!: OrbitControls;
  effect!: OutlineEffect;

  ngAfterViewInit(): void {
    this.initScene();
    this.loadModel();
    this.animate();
  }

  initScene() {
    const width = this.container.nativeElement.clientWidth;
    const height = this.container.nativeElement.clientHeight;

    // SCENE
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1226);

    // CAMERA
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 1000);
    this.camera.position.set(0, 0.45, 2.1);

    // RENDERER
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.nativeElement.appendChild(this.renderer.domElement);

    // OUTLINE (STROKE BLANCO)
    this.effect = new OutlineEffect(this.renderer, {
      defaultThickness: 0.006,
      defaultColor: [1, 1, 1],
      defaultAlpha: 0.8
    });

    // LIGHTS
    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    const key = new THREE.DirectionalLight(0xffffff, 2);
    key.position.set(5, 10, 5);

    const fill = new THREE.DirectionalLight(0xffffff, 1);
    fill.position.set(-5, 5, -5);

    this.scene.add(ambient, key, fill);

    // CONTROLS
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.6;

    // RESIZE
    window.addEventListener('resize', () => {
      const w = this.container.nativeElement.clientWidth;
      const h = this.container.nativeElement.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  loadModel() {
    const loader = new GLTFLoader();
    loader.load(
      'assets/scene.gltf',
      (gltf) => {
        const model = gltf.scene;

        // MATERIAL PREMIUM + GLOW
        model.traverse((child: any) => {
          if (child.isMesh) {
            if (
              child.name.toLowerCase().includes('lens') ||
              child.name.toLowerCase().includes('lente')
            ) {
              child.material = new THREE.MeshStandardMaterial({
                color: 0x050505,
                emissive: 0x4fd1ff,
                emissiveIntensity: 0.6,
                roughness: 0.15,
                metalness: 0.85
              });
            }
          }
        });

        // CENTER MODEL
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);

        // SCALE (LENTES GRANDES)
        const size = box.getSize(new THREE.Vector3()).length();
        const scale = 2.6 / size;
        model.scale.setScalar(scale);

        this.scene.add(model);

        // TARGET
        this.controls.target.set(0, 0, 0);
        this.controls.update();

        console.log('✅ LENTES PREMIUM CARGADOS');
      },
      undefined,
      (error) => {
        console.error('❌ ERROR AL CARGAR MODELO:', error);
      }
    );
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.effect.render(this.scene, this.camera);
  }
}
