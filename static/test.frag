precision highp float;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float noiseVal;
uniform float blurRadius;
uniform float gammaVal;
uniform float exposureVal;
uniform float saturationVal;
varying vec2 vTexCoord;

float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

vec4 noised(vec4 v, vec2 uv, float noiselvl) {
  vec4 tempV = vec4(0.0, 0.0, 0.0, 1.0);
  tempV.r -= random(uv + vec2(0.4, 0.27)) / 5.0;
  tempV.g -= random(uv + vec2(0.4, 0.27)) / 5.0;
  tempV.b -= random(uv + vec2(0.4, 0.27)) / 5.0;
  
  tempV.r += random(uv + vec2(0.45, 0.86)) / 5.0;
  tempV.g += random(uv + vec2(0.45, 0.86)) / 5.0;
  tempV.b += random(uv + vec2(0.45, 0.86)) / 5.0;
  
  return v + (tempV * noiselvl) ;
}

vec3 saturated(vec3 col, float saturationLvl){
  float luma = dot(col.xyz, vec3(0.299, 0.587, 0.144));
  vec3 gray = vec3(luma);

  return mix(gray, col, saturationLvl);
}

vec4 blurred(sampler2D textureSample, vec2 uv, vec2 resolution, float radius){

  int steps = 0;
  vec4 sum = vec4(0.0, 0.0, 0.0, 0.0);
  for (int x = -30; x <= 10; x++){
    for (int y = -30; y <= 10; y++){
      if (x < -int(radius) || x > int(radius) || y < - int(radius) || y > int(radius)) {
        continue;
      }
      sum += texture2D(textureSample, vec2(uv.x + (float(x) / resolution.x), uv.y + (float(y) / resolution.y)));
      steps += 1;
    }
  }
  
  vec4 currPixel = texture2D(textureSample, uv);
  vec3 luma = vec3(0.2126, 0.7152, 0.0722);
  float brightness = dot(currPixel.xyz, luma);

  // return sum / float(steps);
  return (sum / float(steps)) * (1.0 + brightness * 0.35);

}


void main(){
  
  vec2 uv = vTexCoord;
  uv.y = 1.0 - uv.y;
  
  // vec4 tex = texture2D(uTexture, uv);
  

//   vec4 up = texture2D(uTexture, vec2(uv.x, uv.y + (radius / uResolution.y)));
//   vec4 down = texture2D(uTexture, vec2(uv.x, uv.y - (radius / uResolution.y)));
//   vec4 left = texture2D(uTexture, vec2(uv.x - (radius / uResolution.x), uv.y));
//   vec4 right = texture2D(uTexture, vec2(uv.x + (radius / uResolution.x), uv.y));
  
  vec4 tex = blurred(uTexture, uv, uResolution, blurRadius);
  tex.rgb = saturated(tex.rgb, saturationVal);
  // tex += texture2D(uTexture, vec2(uv.x + (4.0 / uResolution.x), uv.y));
  // tex -= texture2D(uTexture, vec2(uv.x, uv.y + (4.0 / uResolution.y)));

  tex = noised(tex, uv, noiseVal);
  
  tex.rgb = pow(tex.rgb, vec3(1.0 / gammaVal));
  
  tex.rgb *= pow(2.0, exposureVal);
  // tex -= vec4(random(uv)) / 3.0;

  
  // tex.r += texture2D(uTexture, uv + vec2(0.19, 0.19));
  gl_FragColor = tex;
}