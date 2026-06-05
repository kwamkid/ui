/**
 * Minimal ambient types for `smartcrop` — the package ships no types and
 * `@types/smartcrop` does not exist on npm. We declare only the surface we use
 * (`smartcrop.crop(image, options)` returning a `topCrop` region).
 */
declare module "smartcrop" {
  export interface Crop {
    x: number;
    y: number;
    width: number;
    height: number;
  }

  export interface CropResult {
    topCrop: Crop;
    crops?: Crop[];
  }

  export interface CropOptions {
    width: number;
    height: number;
    [key: string]: unknown;
  }

  export function crop(
    image: HTMLImageElement | HTMLCanvasElement | ImageData,
    options: CropOptions,
  ): Promise<CropResult>;

  const smartcrop: {
    crop: typeof crop;
  };

  export default smartcrop;
}
