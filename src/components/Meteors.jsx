import { useState } from 'react'

const METEOR_COUNT = 15

function createMeteors() {
  return Array.from({ length: METEOR_COUNT }, () => ({
    top: `${(Math.random() * 42 - 14).toFixed(1)}%`,
    left: `${(Math.random() * 64 - 10).toFixed(1)}%`,
    duration: `${(8 + Math.random() * 5).toFixed(1)}s`,
    delay: `-${(Math.random() * 12).toFixed(1)}s`,
  }))
}

export default function Meteors() {
  const [meteors] = useState(createMeteors)

  return (
    <div aria-hidden="true" className="meteor-background">
      {meteors.map((meteor, index) => (
        <span
          key={index}
          className="meteor"
          style={{
            '--meteor-top': meteor.top,
            '--meteor-left': meteor.left,
            '--meteor-duration': meteor.duration,
            '--meteor-delay': meteor.delay,
          }}
        />
      ))}
    </div>
  )
}
