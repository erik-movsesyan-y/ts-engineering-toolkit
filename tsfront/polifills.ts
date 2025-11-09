"use client";

function createImageBitmapPolyfill() 
{
    if ('createImageBitmap' in window)
        return;
    if (typeof global.window === "undefined")
        return;

    global.window.createImageBitmap = async function (data) {
        return new Promise<ImageBitmap>((resolve, reject) => {
            let dataURL: string;
            if (data instanceof Blob) {
                dataURL = URL.createObjectURL(data);
            } else if (data instanceof ImageData) {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx)
                    reject(new Error("Cannot create canvas context"));
                canvas.width = data.width;
                canvas.height = data.height;
                ctx!.putImageData(data, 0, 0);
                dataURL = canvas.toDataURL();
            } else {
                throw new Error('createImageBitmap does not handle the provided image source type');
            }

            const img = document.createElement('img');
            img.src = dataURL;

            img.addEventListener('load', function (this: HTMLImageElement) {
                URL.revokeObjectURL(dataURL);
                resolve(this as unknown as ImageBitmap);
            });
        });
    };
}

var fixed_ = false;
export function fix() {
    if (fixed_)
        return;


    createImageBitmapPolyfill();
    fixed_ = true;
}

