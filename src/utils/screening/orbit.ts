/**
 * Circular-orbit mechanics used by the conjunction screener, the deorbit planner and the clean-up planner.
 * Units: kilometres, seconds, radians (degrees only at the edges, where people type them).
 */

/** Earth's gravitational parameter, km³/s² (WGS-84). */
export const MU = 398600.4418
/** Earth's equatorial radius, km (WGS-84). */
export const R_EARTH = 6378.137

export const DEG = Math.PI / 180

export interface Vec3 {
  x: number
  y: number
  z: number
}

/** One object on a circular orbit. Angles in radians; `u0` is the argument of latitude at t = 0. */
export interface CircularOrbit {
  id: number
  /** Altitude above the equatorial radius, km. */
  alt: number
  inc: number
  raan: number
  u0: number
}

export function radiusOf(alt: number): number {
  return R_EARTH + alt
}

/** Speed on a circular orbit, km/s. */
export function circularSpeed(alt: number): number {
  return Math.sqrt(MU / radiusOf(alt))
}

/** Orbital period, s. */
export function period(alt: number): number {
  const r = radiusOf(alt)
  return 2 * Math.PI * Math.sqrt((r * r * r) / MU)
}

/** Mean motion, rad/s. */
export function meanMotion(alt: number): number {
  const r = radiusOf(alt)
  return Math.sqrt(MU / (r * r * r))
}

/**
 * Position and velocity in the Earth-centred inertial frame at time t (s).
 * Two-body motion only: over a screening window of one or two orbits, J2 and drag move objects by far less than the
 * distances compared here (see the limitations in the research plan).
 */
export function stateAt(o: CircularOrbit, t: number, out: { r: Vec3; v: Vec3 }): void {
  const r = radiusOf(o.alt)
  const n = meanMotion(o.alt)
  const u = o.u0 + n * t
  const cu = Math.cos(u)
  const su = Math.sin(u)
  const cO = Math.cos(o.raan)
  const sO = Math.sin(o.raan)
  const ci = Math.cos(o.inc)
  const si = Math.sin(o.inc)
  out.r.x = r * (cO * cu - sO * su * ci)
  out.r.y = r * (sO * cu + cO * su * ci)
  out.r.z = r * su * si
  const s = r * n
  out.v.x = s * (-cO * su - sO * cu * ci)
  out.v.y = s * (-sO * su + cO * cu * ci)
  out.v.z = s * cu * si
}

/**
 * One object on an elliptical (Keplerian) orbit. `a` is the semi-major axis in km, angles are in radians,
 * `argp` is the argument of perigee and `m0` the mean anomaly at t = 0.
 */
export interface KeplerOrbit {
  id: number
  a: number
  e: number
  inc: number
  raan: number
  argp: number
  m0: number
}

/**
 * An orbit known only as a table of positions and velocities every `step` seconds (experiment 3: real TLEs
 * propagated with SGP4 before screening). The radius range and top speed are those found in the table.
 */
export interface SampledOrbit {
  id: number
  /** x, y, z, vx, vy, vz for each sample (km, km/s). */
  states: Float64Array
  step: number
  rMin: number
  rMax: number
  vMax: number
}

export type Orbit = CircularOrbit | KeplerOrbit | SampledOrbit

export function isSampled(o: Orbit): o is SampledOrbit {
  return 'states' in o
}

export function isKepler(o: Orbit): o is KeplerOrbit {
  return 'e' in o
}

/** Closest distance to Earth's centre, km. */
export function perigeeRadius(o: Orbit): number {
  if (isSampled(o)) return o.rMin
  return isKepler(o) ? o.a * (1 - o.e) : radiusOf(o.alt)
}

/** Farthest distance from Earth's centre, km. */
export function apogeeRadius(o: Orbit): number {
  if (isSampled(o)) return o.rMax
  return isKepler(o) ? o.a * (1 + o.e) : radiusOf(o.alt)
}

/** The fastest the object ever moves, km/s: at perigee, from the vis-viva equation. */
export function maxSpeed(o: Orbit): number {
  if (isSampled(o)) return o.vMax
  return isKepler(o) ? Math.sqrt(MU * (2 / perigeeRadius(o) - 1 / o.a)) : circularSpeed(o.alt)
}

/** Solves Kepler's equation M = E − e·sin E for the eccentric anomaly E with Newton's method (0 ≤ e < 1). */
export function solveKepler(meanAnomaly: number, e: number): number {
  const m = Math.atan2(Math.sin(meanAnomaly), Math.cos(meanAnomaly))
  let E = e < 0.8 ? m : Math.PI * Math.sign(m || 1)
  for (let k = 0; k < 50; k++) {
    const step = (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E))
    E -= step
    if (Math.abs(step) < 1e-12) break
  }
  return E
}

/** Position and velocity on an ellipse at time t (s): perifocal coordinates rotated by Ω, i and ω. */
export function stateAtKepler(o: KeplerOrbit, t: number, out: { r: Vec3; v: Vec3 }): void {
  const n = Math.sqrt(MU / (o.a * o.a * o.a))
  const E = solveKepler(o.m0 + n * t, o.e)
  const cE = Math.cos(E)
  const sE = Math.sin(E)
  const b = Math.sqrt(1 - o.e * o.e)
  const xp = o.a * (cE - o.e)
  const yp = o.a * b * sE
  const rate = (o.a * n) / (1 - o.e * cE)
  const vxp = -rate * sE
  const vyp = rate * b * cE

  const cO = Math.cos(o.raan)
  const sO = Math.sin(o.raan)
  const ci = Math.cos(o.inc)
  const si = Math.sin(o.inc)
  const cw = Math.cos(o.argp)
  const sw = Math.sin(o.argp)
  const px = cO * cw - sO * sw * ci
  const py = sO * cw + cO * sw * ci
  const pz = sw * si
  const qx = -cO * sw - sO * cw * ci
  const qy = -sO * sw + cO * cw * ci
  const qz = cw * si

  out.r.x = xp * px + yp * qx
  out.r.y = xp * py + yp * qy
  out.r.z = xp * pz + yp * qz
  out.v.x = vxp * px + vyp * qx
  out.v.y = vxp * py + vyp * qy
  out.v.z = vxp * pz + vyp * qz
}

/** Reads a tabulated state. Only the sample times exist: there is no interpolation. */
export function stateAtSample(o: SampledOrbit, t: number, out: { r: Vec3; v: Vec3 }): void {
  const index = Math.round(t / o.step)
  const k = index * 6
  if (Math.abs(t - index * o.step) > 1e-9 || k < 0 || k + 5 >= o.states.length) throw new Error(`no sample at t = ${t} s`)
  const a = o.states
  out.r.x = a[k]
  out.r.y = a[k + 1]
  out.r.z = a[k + 2]
  out.v.x = a[k + 3]
  out.v.y = a[k + 4]
  out.v.z = a[k + 5]
}

/** Position and velocity of any orbit at time t (s). */
export function propagate(o: Orbit, t: number, out: { r: Vec3; v: Vec3 }): void {
  if (isSampled(o)) stateAtSample(o, t, out)
  else if (isKepler(o)) stateAtKepler(o, t, out)
  else stateAt(o, t, out)
}

/** Angle between two orbital planes, radians (spherical law of cosines on the orbit normals). */
export function planeAngle(inc1: number, raan1: number, inc2: number, raan2: number): number {
  const c = Math.cos(inc1) * Math.cos(inc2) + Math.sin(inc1) * Math.sin(inc2) * Math.cos(raan1 - raan2)
  return Math.acos(Math.min(1, Math.max(-1, c)))
}

/** Total Δv (km/s) of a two-burn Hohmann transfer between circular orbits. */
export function hohmannDv(alt1: number, alt2: number): number {
  const r1 = radiusOf(alt1)
  const r2 = radiusOf(alt2)
  if (r1 === r2) return 0
  const a = (r1 + r2) / 2
  const dv1 = Math.abs(Math.sqrt(MU * (2 / r1 - 1 / a)) - Math.sqrt(MU / r1))
  const dv2 = Math.abs(Math.sqrt(MU / r2) - Math.sqrt(MU * (2 / r2 - 1 / a)))
  return dv1 + dv2
}

/** Δv (km/s) to turn a circular orbit's plane by `angle` radians at speed v: 2·v·sin(θ/2). */
export function planeChangeDv(alt: number, angle: number): number {
  return 2 * circularSpeed(alt) * Math.sin(angle / 2)
}

/** Single retro burn from a circular orbit that drops the perigee to `perigeeAlt` (km/s). */
export function deorbitBurnDv(alt: number, perigeeAlt: number): number {
  const r1 = radiusOf(alt)
  const rp = radiusOf(perigeeAlt)
  if (rp >= r1) return 0
  const vCirc = Math.sqrt(MU / r1)
  const vApo = Math.sqrt((2 * MU * rp) / (r1 * (r1 + rp)))
  return vCirc - vApo
}

/** Standard gravity, m/s², for the rocket equation. */
export const G0 = 9.80665

/** Propellant mass (kg) needed for a Δv (km/s) by a spacecraft of wet mass m0 (kg) with specific impulse isp (s). */
export function propellantMass(m0: number, dvKms: number, isp: number): number {
  return m0 * (1 - Math.exp((-dvKms * 1000) / (isp * G0)))
}
