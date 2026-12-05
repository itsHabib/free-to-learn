# 5 · Follow a light path through glass

Looking straight through the marble shows the tiles. Toward its rim you also see the sky reflected. Draw a line perpendicular to the glass. This is the surface normal. Measure all angles from that line. A ray entering glass from air at 30° bends toward the normal to about 19°. Reverse its trip. Where should the ray go when it reaches air again? Sketch what would go wrong if you applied the entry rule twice.

## Ask your agent

> Work in `agent-track/src/mine/rung-05.mjs`. Design dielectric(incoming, outward, ior) for unit vectors and air surrounding a solid. Return eta (incident index divided by transmitted index), reflected and transmitted directions, and reflectance. Use null for a missing transmitted direction. Trace a ray across each interface and explain the direction of bending before changing code. Inspect sampleCosine and tracePath in agent-track/src/path.mjs. Explain each sampled direction's probability and its contribution. Preserve the existing exports and fixtures.

Air has refractive index 1 and this glass has index 1.5. Snell's law says that the index times the sine of the angle is the same on either side. A ray trying to leave this glass at 50° would need an exit angle whose sine exceeds one. Schlick's approximation estimates the reflected fraction. When the required transmitted angle is impossible, total internal reflection leaves only the reflected ray. The supplied path integrator randomly chooses between the two paths using that fraction.

**Audit the ground beneath the glass.** Rough tiles scatter light into a hemisphere. A cosine-weighted sampler favors directions nearer the tile normal. Its probability density is the cosine divided by pi. The contribution divides by that density to pay back the bias. Predict the returned color of one diffuse bounce off a blue tile under a uniform white sky.

```sh
RAY_IMPLEMENTATION=agent-track/src/mine node --test agent-track/test/rung-05.test.mjs
```

Inspect the unit direction and the reflected fraction for a ray leaving glass just beyond the critical angle. Then check the energy after one diffuse bounce, the diffuse direction distribution and the glass branch weights in the surface-to-sky tests. Return to the [project](../../AGENT-TRACK.md#render-your-result) to render your own marble.

<details><summary>Hint after your prediction</summary>

The stored normal points outward even on an exit. Compare it to the incoming direction, then choose the normal that faces the arriving ray and the indices on its two sides. When refraction is possible, a ray exiting glass bends away from that facing normal.

</details>

**Transfer.** Immerse the marble in water with index 1.33. Keep the glass at 1.5 and replace the air index of 1 with 1.33. Would more or fewer internal directions now transmit? Explain before trying two different indices in the same sketch.
