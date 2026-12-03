"use client";

import * as THREE from "three";
import { useEffect, useRef, useState } from "react";
import {
  Canvas,
  extend,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
  type RigidBodyProps,
} from "@react-three/rapier";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import {
  CARD_H,
  CARD_W,
  makeBackTexture,
  makeBandTexture,
  makeFrontTexture,
  prepareFonts,
} from "./cardTextures";
import { profile, socials } from "@/data/profile";

extend({ MeshLineGeometry, MeshLineMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    meshLineGeometry: object;
    meshLineMaterial: object & {
      color?: string;
      depthTest?: boolean;
      resolution?: [number, number];
      useMap?: boolean | number;
      map?: THREE.Texture;
      repeat?: [number, number];
      lineWidth?: number;
    };
  }
}

type Textures = {
  front: THREE.Texture;
  back: THREE.Texture;
  band: THREE.Texture;
};
type Body = RapierRigidBody & { lerped?: THREE.Vector3 };

export default function Lanyard() {
  const [tex, setTex] = useState<Textures | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      await prepareFonts();
      const qrUrl =
        socials.find((s) => s.key === "github")?.url ?? "https://github.com";
      const [front, back] = await Promise.all([
        makeFrontTexture({
          firstName: profile.firstName,
          lastName: profile.lastName,
          role: profile.role,
          photo: profile.photo || undefined,
        }),
        makeBackTexture({ qrUrl, name: profile.name }),
      ]);
      const band = makeBandTexture(
        `${profile.name.toUpperCase()} · FULL STACK DEV`,
      );
      if (alive) setTex({ front, back, band });
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Kanvas membentang selebar hero (biar kartu tidak terpotong saat ditarik ke kiri),
  // tapi event diambil dari <section> supaya tombol di kiri tetap bisa diklik.
  const wrap = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setSource(wrap.current?.closest("section") ?? null);
  }, []);

  if (!source) return <div ref={wrap} className="absolute inset-0" />;

  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0">
      <Canvas
        eventSource={source ?? undefined}
        eventPrefix="client"
        camera={{ position: [0, 0, 13], fov: 25 }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
        onCreated={() => window.dispatchEvent(new Event("lanyard:ready"))}
        style={{ touchAction: "pan-y" }}
      >
        <ShiftCamera />
        <ambientLight intensity={Math.PI} />
        {tex && (
          <Physics interpolate gravity={[0, -40, 0]} timeStep={1 / 60}>
            <BandKeyed tex={tex} />
          </Physics>
        )}
        <Environment blur={0.75} resolution={256}>
          <Lightformer
            intensity={2}
            color="white"
            position={[0, -1, 5]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="#93c5fd"
            position={[-1, -1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[1, 1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={10}
            color="#2f6bff"
            position={[-10, 0, 14]}
            rotation={[0, Math.PI / 2, Math.PI / 3]}
            scale={[100, 10, 1]}
          />
        </Environment>
      </Canvas>
    </div>
  );
}

function Band({
  tex,
  maxSpeed = 50,
  minSpeed = 10,
}: {
  tex: Textures;
  maxSpeed?: number;
  minSpeed?: number;
}) {
  const band = useRef<THREE.Mesh<MeshLineGeometry>>(null);
  const fixed = useRef<Body>(null!);
  const j1 = useRef<Body>(null!);
  const j2 = useRef<Body>(null!);
  const j3 = useRef<Body>(null!);
  const card = useRef<Body>(null!);
  const { size } = useThree();

  const [vec] = useState(() => new THREE.Vector3());
  const [ang] = useState(() => new THREE.Vector3());
  const [rot] = useState(() => new THREE.Vector3());
  const [dir] = useState(() => new THREE.Vector3());
  const [curve] = useState(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    c.curveType = "chordal";
    return c;
  });
  const [dragged, drag] = useState<THREE.Vector3 | false>(false);
  const [hovered, hover] = useState(false);

  const segmentProps: RigidBodyProps = {
    type: "dynamic",
    canSleep: true,
    colliders: false,
    angularDamping: 2,
    linearDamping: 2,
  };

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, CARD_H / 2 + 0.33, 0],
  ]);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = dragged ? "grabbing" : "grab";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      // titik pada bidang z=0 (tetap benar walau kamera digeser ke samping)
      vec
        .copy(state.camera.position)
        .add(dir.multiplyScalar(-state.camera.position.z / dir.z));
      [card, j1, j2, j3, fixed].forEach((r) => r.current?.wakeUp());
      card.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      });
    }
    if (fixed.current && band.current) {
      [j1, j2].forEach((r) => {
        if (!r.current.lerped)
          r.current.lerped = new THREE.Vector3().copy(r.current.translation());
        const d = Math.max(
          0.1,
          Math.min(1, r.current.lerped.distanceTo(r.current.translation())),
        );
        r.current.lerped.lerp(
          r.current.translation(),
          // dibatasi ≤ 1 supaya tali tidak "meledak" saat frame lambat
          Math.min(1, delta * (minSpeed + d * (maxSpeed - minSpeed))),
        );
      });
      curve.points[0].copy(j3.current.translation());
      curve.points[1].copy(j2.current.lerped!);
      curve.points[2].copy(j1.current.lerped!);
      curve.points[3].copy(fixed.current.translation());
      band.current.geometry.setPoints(curve.getPoints(32));
      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());
      card.current.setAngvel(
        { x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z },
        true,
      );
    }
  });

  // Selama kartu ditarik, teks di belakangnya tidak ikut ter-blok.
  useEffect(() => {
    if (!dragged) return;
    const body = document.body.style;
    const prev = body.userSelect;
    body.userSelect = "none";
    body.setProperty("-webkit-user-select", "none");
    window.getSelection()?.removeAllRanges();
    const end = () => drag(false);
    window.addEventListener("pointerup", end);
    window.addEventListener("blur", end);
    return () => {
      body.userSelect = prev;
      body.removeProperty("-webkit-user-select");
      window.removeEventListener("pointerup", end);
      window.removeEventListener("blur", end);
    };
  }, [dragged]);

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    e.nativeEvent.preventDefault(); // cegah mousedown → seleksi teks
    window.getSelection()?.removeAllRanges();
    (e.target as Element).setPointerCapture(e.pointerId);
    drag(
      new THREE.Vector3()
        .copy(e.point)
        .sub(vec.copy(card.current.translation())),
    );
  };
  const onUp = (e: ThreeEvent<PointerEvent>) => {
    (e.target as Element).releasePointerCapture(e.pointerId);
    drag(false);
  };

  return (
    <>
      <group position={[0, 4.2, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[2, 0, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? "kinematicPosition" : "dynamic"}
        >
          <CuboidCollider args={[CARD_W / 2, CARD_H / 2, 0.01]} />
          <group
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerDown={onDown}
            onPointerUp={onUp}
          >
            {/* depan */}
            <mesh position={[0, 0, 0.011]}>
              <planeGeometry args={[CARD_W, CARD_H]} />
              <meshPhysicalMaterial
                map={tex.front}
                transparent
                alphaTest={0.5}
                clearcoat={1}
                clearcoatRoughness={0.15}
                roughness={0.35}
                metalness={0.3}
              />
            </mesh>
            {/* belakang */}
            <mesh position={[0, 0, -0.011]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[CARD_W, CARD_H]} />
              <meshPhysicalMaterial
                map={tex.back}
                transparent
                alphaTest={0.5}
                clearcoat={1}
                clearcoatRoughness={0.15}
                roughness={0.35}
                metalness={0.3}
              />
            </mesh>
            {/* klip logam */}
            <mesh position={[0, CARD_H / 2 + 0.12, 0]}>
              <boxGeometry args={[0.32, 0.22, 0.06]} />
              <meshStandardMaterial
                color="#c7d2fe"
                metalness={1}
                roughness={0.25}
              />
            </mesh>
            <mesh
              position={[0, CARD_H / 2 + 0.28, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[0.07, 0.022, 12, 24]} />
              <meshStandardMaterial
                color="#e0e7ff"
                metalness={1}
                roughness={0.2}
              />
            </mesh>
          </group>
        </RigidBody>
      </group>
      <mesh ref={band} frustumCulled={false}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={[size.width, size.height]}
          useMap
          map={tex.band}
          repeat={[-3, 1]}
          lineWidth={1}
        />
      </mesh>
    </>
  );
}

/** Pasang ulang tali saat lebar kanvas berubah banyak (resize jendela). */
function BandKeyed({ tex }: { tex: Textures }) {
  const w = useThree((s) => Math.round(s.size.width / 80));
  return <Band key={w} tex={tex} />;
}

/** Kanvas selebar hero: geser kamera ke kiri supaya kartu tetap tergantung
 *  di kolom kanan, tapi bisa ditarik bebas sampai ke sisi kiri. */
function ShiftCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 13;
    const worldW = 2 * halfH * (size.width / size.height);
    const cam = camera; // objek Three.js memang dimutasi di luar React
    cam.position.setX(size.width >= 768 ? -worldW / 4 : 0);
    cam.updateMatrixWorld();
  }, [camera, size]);
  return null;
}
