// esbuild's binary loader turns font imports into byte arrays.
declare module "*.woff" {
  const data: Uint8Array;
  export default data;
}
