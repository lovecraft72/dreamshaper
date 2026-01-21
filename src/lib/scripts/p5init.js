function preload() {
    //   img = loadImage("sample.png");
    // img = loadImage("https://files.catbox.moe/ynpesc.png");
    img = loadImage("https://litter.catbox.moe/a348rnfws18vbnq3.png");
    myShader = loadShader('test.vert', 'test.frag');
}

function setup() {
    createCanvas(img.width, img.height, WEBGL);
    // rectMode(CENTER); 
    noStroke();
}



function draw() {
    background(220);
    shader(myShader);
    myShader.setUniform('uTexture', img);
    myShader.setUniform('uResolution', [img.width, img.height]);
    // image(img, -(img.width/2), -(img.height/2), img.width, img.height);
    // rect(-(img.width/2), -(img.height/2), width, height);
    rect(-img.width / 2, -img.height / 2, img.width, img.height);


}