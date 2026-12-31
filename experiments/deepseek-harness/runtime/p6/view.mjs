import { rolldown } from "rolldown";
// Extend only the observer bundle. Keep the shared renderer on disk untouched.
export async function buildView() {
  const bundle = await rolldown({
    input: "app.ts",
    platform: "browser",
    plugins: [
      {
        name: "observer-camera",
        transform(code, id) {
          // Zod's code generation probe conflicts with the observer's strict CSP.
          if (id.endsWith("/bricklab/packages/protocol/index.ts"))
            return (
              'import {config as configureZod} from "zod"; configureZod({jitless:true});\n' +
              code
            );
          if (!id.endsWith("/bricklab/apps/web/world.ts")) return;
          const hook = "    renderer.render(scene, camera);";
          const entry = "    home,";
          if (!code.includes(hook) || !code.includes(entry))
            throw Error("请核对共享渲染器接口");
          return code
            .replace(
              hook,
              hook +
                `
    const post = blocks.find(b=>b.x===24 && b.y===10 && b.type==="1x1" && b.color==="tan" && (b.z===11||b.z===12))
    const point=new T.Vector3(8.5,12.7,(post?.z??12)-15.5).project(camera)
    canvas.dispatchEvent(new CustomEvent('anchor',{detail:[point.x,point.y,post?.z]}))
   `,
            )
            .replace(
              entry,
              entry +
                `
    focus(){
      autoFrame=false
      controls.target.set(6.5,12,-6)
      camera.position.copy(controls.target).add(new T.Vector3(51,18,39))
      camera.zoom=Math.min(3.5,canvas.clientHeight/canvas.clientWidth*5.3)
      controls.update()
      resize()
    },`,
            );
        },
      },
    ],
  });
  const { output } = await bundle.generate({
    format: "esm",
    minify: true,
    codeSplitting: false,
  });
  await bundle.close();
  return output[0].code;
}
