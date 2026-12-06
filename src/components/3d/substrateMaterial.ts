import { MeshStandardMaterial, ShaderMaterial } from "three";

export interface SubstrateUniforms {
  scan: { value: number };
  power: { value: number };
  depth: { value: number };
}

const vertex = `
  varying vec3 piecePosition;
  varying vec3 worldPosition;
  varying vec3 surfaceNormal;
  void main() {
    piecePosition = position;
    worldPosition = (modelMatrix * vec4(position, 1.)).xyz;
    vec3 viewNormal = normalMatrix * normal;
    surfaceNormal = vec3(dot(viewMatrix[0].xyz, viewNormal), dot(viewMatrix[1].xyz, viewNormal), dot(viewMatrix[2].xyz, viewNormal));
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPosition, 1.);
  }
`;

const fragment = `
  varying vec3 piecePosition;
  varying vec3 worldPosition;
  varying vec3 surfaceNormal;
  uniform vec3 alloy;
  uniform float finish;
  uniform float brushed;
  uniform float channel;
  uniform float opacity;
  uniform float scan;
  uniform float power;
  uniform float depth;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x*p.y);
  }

  void main() {
    vec3 N = normalize(surfaceNormal);
    vec3 V = normalize(cameraPosition - worldPosition);
    vec3 key = vec3(-.47, .55, .69);
    vec3 fill = vec3(.7, -.52, .49);

    vec2 tool = piecePosition.xy + piecePosition.z * vec2(.39,.57);
    float frequency = length(fwidth(tool));
    float detailMask = (1. - smoothstep(.003, .018, frequency)) * brushed * depth;
    vec2 milling = tool * vec2(5.8, 620.);
    vec2 tooth = floor(milling);
    float toolMark = mix(hash(tooth), hash(tooth + vec2(1.,0.)), smoothstep(0.,1.,fract(milling.x)));
    float stipple = hash(floor(tool * 410.));
    float grain = (toolMark - .5) * detailMask * .26 + (stipple-.5)*detailMask*.08;

    float keyLight = max(0., dot(N, key));
    float fillLight = max(0., dot(N, fill));
    float grazing = 1. - max(0., dot(N, V));
    grazing *= grazing;
    float reflection = dot(N, normalize(key + V));
    float softbox = smoothstep(.56 - finish*.13, .98, reflection + grain * .14);
    float rim = smoothstep(.28,.88,dot(N, normalize(fill + V))) * grazing;
    vec3 base = alloy * (vec3(.15,.22,.27) + vec3(.93,.75,.56)*keyLight + vec3(.22,.34,.45)*fillLight) * (1. + grain);
    vec3 R = reflect(-V,N);
    float panel = smoothstep(.16,.58,R.y) * (1. - smoothstep(.78,.99,R.y));
    float strip = smoothstep(.45,.84, dot(R, normalize(vec3(.6,.22,.82))));
    base += vec3(1.,.89,.72) * softbox * (finish*.21+.015);
    base += (vec3(.41,.39,.32)*panel + vec3(.20,.32,.40)*strip) * finish * (.42 + grain);
    base += vec3(.31,.48,.52) * rim * finish*.28;
    float path = piecePosition.x + .37 * piecePosition.y;
    float lead = max(0., 1. - abs(path - scan)*4.6);
    float tail = (1. - smoothstep(scan - .38, scan, path)) * smoothstep(scan - 2.1, scan - .56, path);
    base += vec3(.17,.68,.47) * channel * power * (lead * lead + .22 * tail + .08 * grazing);
    float ambientOcclusion = 1. - .19 * (1. - smoothstep(-.1, .7, piecePosition.z));
    base *= ambientOcclusion;
    float atmospheric = 1. - exp(-distance(cameraPosition, worldPosition) * .012);
    base = mix(base, vec3(.048, .054, .055), atmospheric);
    gl_FragColor = vec4(base, opacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function finishSurface(material: MeshStandardMaterial, uniforms: SubstrateUniforms, atmospheric: boolean) {
  const channel = !atmospheric && /signal-path|copper-etched/.test(material.name);
  const brushed = !atmospheric && /graphite|ceramic|edge/.test(material.name);
  return new ShaderMaterial({
    name: material.name,
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      alloy: { value: material.color },
      finish: { value: material.metalness },
      brushed: { value: brushed ? 1 : 0 },
      channel: { value: channel ? 1 : 0 },
      opacity: { value: material.opacity },
      ...uniforms,
    },
    transparent: material.transparent,
    depthWrite: !material.transparent,
    side: material.side,
  });
}
