precision mediump float;
attribute vec3 aPosition;
attribute vec2 aTexCoord;
varying vec2 vTexCoord;

void main() {
  // vTexCoord = vec2(0.5 * (aPosition.x + 1.0), 0.5 * (1.0 - aPosition.y));
  vTexCoord = aTexCoord;
  vec4 positionVec4 = vec4((aPosition.x - 0.5) * 2.0, (aPosition.y - 0.5) * 2.0, aPosition.z, 1.0);
  gl_Position = positionVec4;
}