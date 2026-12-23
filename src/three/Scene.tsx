import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Center, Environment, Lightformer, Text3D } from '@react-three/drei'
import * as THREE from 'three'
import { clamp, sceneState } from '../scene-state'

const BRONZE = '#c8955a'
const FONT = '/fonts/optimer.json'
const WORK_Z = -20
const PLAQUE_X = [-4.8, -1.6, 1.6, 4.8]
const NAMES = ['Honey Store', 'Zarea', 'NEXORA', 'Client CV']
const NUMS = ['01', '02', '03', '04']
const ABOUT: [number, number, number] = [1.4, 2.5, -33]
const CONTACT: [number, number, number] = [0, 1.8, -48]

function Rig() {
  const { camera, size } = useThree()
  const pos = useRef(new THREE.Vector3(0, 0.18, 6.3))
  const look = useRef(new THREE.Vector3(0, 0.05, 0))
  const tmpPos = useMemo(() => new THREE.Vector3(), [])
  const tmpLook = useMemo(() => new THREE.Vector3(), [])

  const aspect = size.width / Math.max(size.height, 1)
  const narrow = aspect < 0.95
  const basePull = aspect < 1.4 ? 1.22 : 1
  const lift = narrow ? -1.2 : 0

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08)
    const s = sceneState

    const side = narrow ? 0 : -1.35
    let pull = basePull
    if (s.stage === 'hero') {
      pull = narrow ? 2.05 : basePull
      tmpPos.set(0, 0.12, 7.6 - s.hero * 1.2)
      tmpLook.set(0, 0.62, 0)
    } else if (s.stage === 'work') {
      pull = narrow ? 1.9 : basePull
      const x = THREE.MathUtils.lerp(PLAQUE_X[0], PLAQUE_X[3], clamp(s.work))
      tmpPos.set(x - side * 0.35, 0.3, WORK_Z + 9.4)
      tmpLook.set(x + side, 0.1 + lift, WORK_Z)
    } else if (s.stage === 'about') {
      pull = narrow ? 1.6 : basePull
      tmpPos.set(0.3, 0.9, ABOUT[2] + 7.6)
      tmpLook.set(ABOUT[0] - 0.2, 1.5, ABOUT[2])
    } else {
      pull = narrow ? 1.6 : basePull
      tmpPos.set(0, 0.55, CONTACT[2] + 8.6)
      tmpLook.set(CONTACT[0], 0.55, CONTACT[2])
    }

    // frame the subject on narrow screens by moving the camera back
    tmpPos.sub(tmpLook).multiplyScalar(pull).add(tmpLook)

    if (!s.reduced) {
      tmpPos.x += s.pointerX * 0.24
      tmpPos.y += -s.pointerY * 0.16
      tmpLook.x += s.pointerX * 0.1
      tmpLook.y += -s.pointerY * 0.06
    }

    const lambda = s.reduced ? 60 : 2.5
    pos.current.set(
      THREE.MathUtils.damp(pos.current.x, tmpPos.x, lambda, dt),
      THREE.MathUtils.damp(pos.current.y, tmpPos.y, lambda, dt),
      THREE.MathUtils.damp(pos.current.z, tmpPos.z, lambda, dt),
    )
    look.current.set(
      THREE.MathUtils.damp(look.current.x, tmpLook.x, lambda, dt),
      THREE.MathUtils.damp(look.current.y, tmpLook.y, lambda, dt),
      THREE.MathUtils.damp(look.current.z, tmpLook.z, lambda, dt),
    )

    camera.position.copy(pos.current)
    camera.lookAt(look.current)
  })

  return null
}

function Monogram({
  position,
  size = 2.4,
  depth = 0.34,
  scale = 1,
}: {
  position: [number, number, number]
  size?: number
  depth?: number
  scale?: number
}) {
  const group = useRef<THREE.Group>(null!)

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    const amp = sceneState.reduced ? 0 : 1
    g.rotation.y = -0.26 + Math.sin(t * 0.17) * 0.07 * amp + sceneState.pointerX * 0.14 * amp
    g.rotation.x = 0.05 + Math.sin(t * 0.23) * 0.035 * amp - sceneState.pointerY * 0.06 * amp
    g.position.y = position[1] + Math.sin(t * 0.45) * 0.045 * amp
  })

  return (
    <group ref={group} position={position} scale={scale}>
      <Center>
        <Text3D
          font={FONT}
          size={size}
          height={depth}
          curveSegments={10}
          bevelEnabled
          bevelThickness={0.035}
          bevelSize={0.026}
          bevelSegments={5}
          letterSpacing={0.045}
        >
          MZ
          <meshPhysicalMaterial
            color={BRONZE}
            metalness={1}
            roughness={0.23}
            clearcoat={0.5}
            clearcoatRoughness={0.3}
            envMapIntensity={1.55}
            emissive="#2a1a0b"
            emissiveIntensity={0.18}
          />
        </Text3D>
      </Center>
      <mesh position={[0, -size * 0.62, 0]}>
        <boxGeometry args={[size * 1.42, 0.008, 0.008]} />
        <meshBasicMaterial color="#8a6238" />
      </mesh>
    </group>
  )
}

function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    const grd = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    grd.addColorStop(0, 'rgba(214, 164, 106, 0.5)')
    grd.addColorStop(0.4, 'rgba(200, 149, 90, 0.13)')
    grd.addColorStop(1, 'rgba(200, 149, 90, 0)')
    ctx.fillStyle = grd
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
}

function Plaque({ i, glow }: { i: number; glow: THREE.Texture }) {
  const group = useRef<THREE.Group>(null!)
  const rim = useRef<THREE.MeshStandardMaterial>(null!)
  const face = useRef<THREE.MeshStandardMaterial>(null!)

  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    const dt = Math.min(delta, 0.08)
    const camX = THREE.MathUtils.lerp(0, 3, clamp(sceneState.work))
    const weight = Math.max(0, 1 - Math.abs(camX - i))
    const k = Math.min(1, dt * 5)
    g.position.z += (WORK_Z + weight * 0.32 - g.position.z) * k
    g.rotation.y += ((i - camX) * -0.07 - g.rotation.y) * k
    if (rim.current) rim.current.emissiveIntensity = 0.02 + weight * 0.34
    if (face.current) face.current.emissiveIntensity = 0.06 + weight * 0.6
  })

  return (
    <group ref={group} position={[PLAQUE_X[i], 0, WORK_Z]}>
      <mesh>
        <boxGeometry args={[2.2, 2.9, 0.12]} />
        <meshStandardMaterial
          ref={face}
          color="#161a24"
          metalness={0.35}
          roughness={0.8}
          emissive="#3a2a16"
          emissiveIntensity={0.12}
        />
      </mesh>
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[2.3, 3.0, 0.08]} />
        <meshStandardMaterial
          ref={rim}
          color="#6b4d28"
          emissive={BRONZE}
          emissiveIntensity={0.02}
          metalness={1}
          roughness={0.38}
        />
      </mesh>
      <mesh position={[0, 0, -0.22]} scale={[3.3, 4.1, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <Text3D font={FONT} size={0.085} height={0.01} position={[-1.0, 1.18, 0.08]} letterSpacing={0.08}>
        {NUMS[i]}
        <meshStandardMaterial color="#8a6238" metalness={0.9} roughness={0.4} />
      </Text3D>
      <Center position={[0, -0.06, 0.09]} disableZ>
        <Text3D font={FONT} size={0.145} height={0.018} curveSegments={6} letterSpacing={0.015}>
          {NAMES[i]}
          <meshStandardMaterial color="#f0e9db" metalness={0.45} roughness={0.38} envMapIntensity={1.2} emissive="#241a0e" emissiveIntensity={0.35} />
        </Text3D>
      </Center>
      <mesh position={[0, -0.62, 0.09]}>
        <boxGeometry args={[0.52, 0.005, 0.004]} />
        <meshBasicMaterial color={BRONZE} />
      </mesh>
    </group>
  )
}

function Orbits() {
  const group = useRef<THREE.Group>(null!)

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    const amp = sceneState.reduced ? 0 : 1
    g.rotation.y = t * 0.09 * amp + sceneState.pointerX * 0.2
    g.rotation.x = Math.sin(t * 0.13) * 0.18 * amp
  })

  return (
    <group ref={group} position={ABOUT}>
      {[1.0, 1.36, 1.72].map((r, i) => (
        <mesh key={r} rotation={[Math.PI / 2 + i * 0.42, i * 0.65, i * 0.22]}>
          <torusGeometry args={[r, 0.007, 8, 160]} />
          <meshStandardMaterial color={BRONZE} metalness={1} roughness={0.35} envMapIntensity={1.2} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.3, 48, 48]} />
        <meshPhysicalMaterial color={BRONZE} metalness={1} roughness={0.18} envMapIntensity={1.7} />
      </mesh>
    </group>
  )
}

function Dust() {
  const { size } = useThree()
  const count = size.width < 768 ? 220 : 650
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 26
      arr[i * 3 + 1] = Math.random() * 5 - 1.4
      arr[i * 3 + 2] = 6 - Math.random() * 38
    }
    return arr
  }, [count])

  const ref = useRef<THREE.Points>(null!)
  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.05) * 0.05
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#d8c39a"
        size={0.016}
        sizeAttenuation
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function Walls() {
  const zs = [-10, -24, -37]
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const order = { hero: 0, work: 1, about: 2, contact: 3 }

  useFrame(() => {
    const current = order[sceneState.stage]
    refs.current.forEach((mesh, i) => {
      if (mesh) mesh.visible = current <= i
    })
  })

  return (
    <>
      {zs.map((z, i) => (
        <mesh
          key={z}
          ref={(m) => {
            refs.current[i] = m
          }}
          position={[0, 6, z]}
        >
          <planeGeometry args={[160, 120]} />
          <meshBasicMaterial color="#08090c" />
        </mesh>
      ))}
    </>
  )
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.28} />
      <directionalLight position={[4, 6, 5]} intensity={0.75} color="#fff3e0" />
      <directionalLight position={[-5, 3, -9]} intensity={0.5} color="#ffe4c2" />
      <directionalLight position={[6, 1, -24]} intensity={0.42} color="#ffd9a8" />
      <pointLight position={[0, 1.6, 2.4]} intensity={22} distance={14} color="#ffd9a8" />
      <pointLight position={[-4.8, 1.2, WORK_Z + 1.6]} intensity={16} distance={12} color="#ffd2a0" />
      <pointLight position={[4.8, 1.2, WORK_Z + 1.6]} intensity={16} distance={12} color="#ffd2a0" />
      <pointLight position={[ABOUT[0], 1.2, ABOUT[2] + 2]} intensity={18} distance={12} color="#ffe0b8" />
      <pointLight position={[0, 1.4, CONTACT[2] + 2.2]} intensity={24} distance={14} color="#ffd9a8" />
    </>
  )
}

export default function Scene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ fov: 38, near: 0.1, far: 90, position: [0, 0.18, 6.3] }}
      onCreated={({ gl }) => gl.setClearColor('#08090c')}
    >
      <fog attach="fog" args={['#08090c', 14, 46]} />
      <Suspense fallback={null}>
        <Lights />
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={2.2} form="rect" scale={[10, 6, 1]} position={[0, 5, 4]} target={[0, 0, 0]} color="#fff1dd" />
          <Lightformer intensity={1.4} form="rect" scale={[6, 8, 1]} position={[-6, 1, 2]} target={[0, 0, 0]} color="#c8955a" />
          <Lightformer intensity={1.1} form="rect" scale={[6, 8, 1]} position={[6, 0, 1]} target={[0, 0, 0]} color="#7f8ea3" />
          <Lightformer intensity={0.8} form="ring" scale={[4, 4, 1]} position={[0, -2, -6]} target={[0, 0, 0]} color="#ffce93" />
        </Environment>
        <Monogram position={[0, 1.35, 0]} size={1.45} depth={0.26} />
        <Walls />
        {PLAQUE_X.map((_, i) => (
          <PlaqueWithGlow key={i} i={i} />
        ))}
        <Orbits />
        <ClosingMonogram />
        <Dust />
      </Suspense>
      <Rig />
    </Canvas>
  )
}

function ClosingMonogram() {
  const { size } = useThree()
  if (size.width / size.height < 0.95) return null
  return <Monogram position={[CONTACT[0], CONTACT[1], CONTACT[2]]} size={0.72} depth={0.18} />
}

function PlaqueWithGlow({ i }: { i: number }) {
  const glow = useGlowTexture()
  return <Plaque i={i} glow={glow} />
}
