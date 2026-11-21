import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'

// Low-poly crown, a nod to the doodle in the illustration.
function Model() {
  const g = useRef()
  useFrame((s, d) => {
    g.current.rotation.y += d * 0.8
    g.current.rotation.x += (s.pointer.y * 0.5 - g.current.rotation.x) * 0.05
    g.current.position.y = Math.sin(s.clock.elapsedTime * 1.5) * 0.06
  })
  return (
    <group ref={g}>
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.8, 0.65, 0.5, 5, 1, true]} />
        <meshStandardMaterial color="#D92B2F" flatShading side={2} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.sin(a) * 0.8, 0.2, Math.cos(a) * 0.8]}>
            <coneGeometry args={[0.2, 0.8, 4]} />
            <meshStandardMaterial color="#ECE5D6" flatShading />
          </mesh>
        )
      })}
    </group>
  )
}

export default function Crown() {
  return (
    <Canvas className="crown" dpr={[1, 1.5]} camera={{ position: [0, 0.3, 3.2], fov: 40 }} aria-hidden="true">
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={2.5} />
      <Model />
    </Canvas>
  )
}
