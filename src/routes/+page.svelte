<script>
  import { onMount } from "svelte";
  let canvasContainer, pageContainer;
  let p5Instance = null;

  let imgHeight = 50;
  let imgWidth = 50;
  let innerWidth = $state(0),
    innerHeight = $state(0);
  let hardCanvasHeight = 560;
  let uploadedFiles = $state([]);
  let uploadBtn;
  let imageURL = null;
  let uniforms = $state({
    noiseVal: 0.9,
    blurRadius: 16,
    gammaVal: 0.44,
    exposureVal: 0.4,
    saturationVal: 1.0,
  });

  let isMountedForFirstTime = false;
  $effect(() => {
    console.log("Effect ran " + isMountedForFirstTime);
    const u = $state.snapshot(uniforms);
    if (uniforms) {
      if (isMountedForFirstTime == false) {
        isMountedForFirstTime = true;
        return;
      }
      p5Instance.redraw();
    }
  });

  $effect(() => {
    if (uploadedFiles && uploadedFiles.length != 0) {
      if (uploadedFiles[0].type.startsWith("image")) {
        // console.log("An image was uploaded.");
        imageURL = URL.createObjectURL(uploadedFiles[0]);

        canvasContainer.innerHTML = "";
        drawP5();
      } else {
        alert("Invalid file format : Not an image.");
        uploadedFiles = null;
      }
    }
  });

  const drawP5 = async () => {
    const p5 = (await import("p5")).default;

    const sketch = (p) => {
      let img;
      let myShader;

      p.preload = () => {
        if (imageURL) img = p.loadImage(imageURL);
        else img = p.loadImage("/sample.png");

        myShader = p.loadShader("/test.vert", "/test.frag");
      };

      p.setup = () => {
        // p.frameRate(1);
        p.noLoop();
        const w_h_ratio = img.width / img.height;
        // const height = innerHeight / 1.5;
        imgHeight = hardCanvasHeight;
        imgWidth = w_h_ratio * imgHeight;

        // p.createCanvas(img.width, img.height, p.WEBGL);
        p.createCanvas(imgWidth, imgHeight, p.WEBGL);
        // rectMode(CENTER);
        p.noStroke();
        resize();
      };

      p.draw = () => {
        p.background(220);
        p.shader(myShader);

        myShader.setUniform("noiseVal", uniforms.noiseVal);
        myShader.setUniform("blurRadius", uniforms.blurRadius);
        myShader.setUniform("gammaVal", uniforms.gammaVal);
        myShader.setUniform("saturationVal", uniforms.saturationVal);
        myShader.setUniform("exposureVal", uniforms.exposureVal);
        myShader.setUniform("uTexture", img);

        myShader.setUniform("uResolution", [img.width, img.height]);
        // image(img, -(img.width/2), -(img.height/2), img.width, img.height);
        // rect(-(img.width/2), -(img.height/2), width, height);
        p.rect(-img.width / 2, -img.height / 2, img.width, img.height);
      };
    };

    p5Instance = new p5(sketch, canvasContainer);
  };

  onMount(() => {
    drawP5();
    resize();
  });

  function resize() {
    let scaleFactor = 1.0;
    if (imgWidth > imgHeight) {
      let currentImageWidth = (imgWidth * hardCanvasHeight) / imgHeight;
      if (innerHeight > innerWidth)
        scaleFactor = (innerWidth / currentImageWidth) * 0.85;
      else scaleFactor = (innerWidth / currentImageWidth) * 0.45;
    } else {
      scaleFactor = (innerHeight / hardCanvasHeight) * 0.65;
      if (innerHeight > innerWidth) scaleFactor *= 0.85;
    }

    canvasContainer.style.transform = `scale(${scaleFactor})`;
  }
</script>

<svelte:window bind:innerWidth bind:innerHeight onresize={resize} />

<div
  id="actions"
  class="absolute top-0 left-0 inset-0 z-100 w-fit h-fit flex flex-col lg:flex-row mt-[2em] ml-2"
>
  <button
    aria-label="upload"
    onclick={() => uploadBtn.click()}
    class="cursor-pointer"
  >
    <img
      src="/upload.png"
      class=" w-[1em] md:h-[2em] md:w-[2em]"
      alt="upload"
    />
  </button>
  <button
    aria-label="download"
    onclick={() => {
      name = Date.now() + "_";
      p5Instance.saveCanvas(name, "png");
    }}
  >
    <img
      src="/download.png"
      class=" w-[1em] md:h-[2em] md:w-[2em]"
      alt="download"
    />
  </button>
</div>
<div
  class="abolute top-0 left-0 w-screen h-screen overflow-hidden bg-pink-700 flex flex-col items-center justify-center text-slate-800"
>
  <div class="fixed inset-0 w-screen h-screen top-0 left-0 bg-blue-400">
    <div
      style={"background-image: url('/bg.avif');"}
      alt="background"
      class="h-full w-full object-cover blur-[1px] blur-md bg-no-repeat"
    ></div>
  </div>

  <div
    id="pageContainer"
    class="flex items-center justify-center flex-col form-group bg-red-400"
    bind:this={pageContainer}
  >
    <div
      id="canvasContainer"
      class="overflow-hidden rounded-2xl drop-shadow-md ring-1 mt-7 flex"
      style="height: {hardCanvasHeight}px;"
      bind:this={canvasContainer}
    ></div>
    <input
      type="file"
      class="scale-0 absolute"
      placeholder="Upload Image"
      accept="image/*"
      bind:files={uploadedFiles}
      bind:this={uploadBtn}
    />

    <div
      class="flex flex-col lg:flex-row lg:gap-5 lg:scale-80 pt-2 z-100 scale-75 -mt-10 lg:mt-20"
    >
      <div
        class="flex gap-4 form-group lg:w-[16vw] lg:flex-col w-[90vw] flex-row"
      >
        <label class="min-w-18">Convolution</label>
        <input
          type="range"
          class="input-block"
          min={0}
          max={25}
          step={1}
          bind:value={uniforms.blurRadius}
        />
      </div>

      <div
        class="flex gap-4 form-group lg:w-[16vw] lg:flex-col w-[90vw] flex-row"
      >
        <label class="min-w-18">Grain</label>
        <input
          type="range"
          class="input-block"
          min={0.0}
          max={3.0}
          step={0.01}
          bind:value={uniforms.noiseVal}
        />
      </div>

      <div
        class="flex gap-4 form-group lg:w-[16vw] lg:flex-col w-[90vw] flex-row"
      >
        <label class="min-w-18">Gamma</label>
        <input
          type="range"
          class="input-block"
          min={0.0}
          max={2.0}
          step={0.01}
          bind:value={uniforms.gammaVal}
        />
      </div>

      <div
        class="flex gap-4 form-group lg:w-[16vw] lg:flex-col w-[90vw] flex-row"
      >
        <label class="min-w-18">Exposure</label>
        <input
          type="range"
          class="input-block"
          min={-2.0}
          max={2.0}
          step={0.01}
          bind:value={uniforms.exposureVal}
        />
      </div>

      <div
        class="flex gap-4 form-group lg:w-[16vw] lg:flex-col w-[90vw] flex-row"
      >
        <label class="min-w-18">Chroma</label>
        <input
          type="range"
          class="input-block"
          min={-2.0}
          max={2.0}
          step={0.01}
          bind:value={uniforms.saturationVal}
        />
      </div>
    </div>
  </div>
  <!-- <canvas class="w-200 h-200 ring-1"></canvas> -->
</div>
