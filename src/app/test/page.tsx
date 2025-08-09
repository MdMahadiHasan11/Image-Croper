"use client";

import { useRef, useState } from "react";
import Cropper from "react-cropper"; // This imports the Cropper class from 'cropperjs'
import "cropperjs/dist/cropper.css";
import Image from "next/image";
// Define the type for the cropper ref.
interface CustomCropperRef extends HTMLImageElement {
  cropper: Cropper;
}

export default function HomePage() {
  const cropperRef = useRef<CustomCropperRef>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null); // New state for live preview
  const [aspectRatio, setAspectRatio] = useState<number>(16 / 9);
  const [customAspectRatio, setCustomAspectRatio] = useState<string>("16/9");

  // Handle aspect ratio change
  const handleAspectRatioChange = (value: string) => {
    let newRatio: number;

    if (value === "free") {
      newRatio = Number.NaN;
      setCustomAspectRatio("free");
    } else if (value === "custom") {
      const [width, height] = customAspectRatio
        .split("/")
        .map((v) => Number.parseFloat(v));
      if (width && height && !isNaN(width) && !isNaN(height) && height !== 0) {
        newRatio = width / height;
      } else {
        console.error("Invalid custom aspect ratio format or zero height.");
        return;
      }
    } else {
      const [width, height] = value.split("/").map((v) => Number.parseFloat(v));
      if (width && height && !isNaN(width) && !isNaN(height) && height !== 0) {
        newRatio = width / height;
        setCustomAspectRatio(value);
      } else {
        console.error("Invalid predefined aspect ratio format or zero height.");
        return;
      }
    }

    setAspectRatio(newRatio);
    if (cropperRef.current && cropperRef.current.cropper) {
      cropperRef.current.cropper.setAspectRatio(newRatio);
    }
  };

  // Handle crop action
  const handleCrop = () => {
    const cropperInstance = cropperRef.current?.cropper;
    if (cropperInstance) {
      const croppedCanvas = cropperInstance.getCroppedCanvas({
        imageSmoothingQuality: "high",
      });
      setCroppedImage(croppedCanvas.toDataURL("image/jpeg", 0.8));
    }
  };

  // Handle live preview on crop box change
  const handleCropMove = () => {
    const cropperInstance = cropperRef.current?.cropper;
    if (cropperInstance) {
      const croppedCanvas = cropperInstance.getCroppedCanvas({
        imageSmoothingQuality: "high",
      });
      setPreviewImage(croppedCanvas.toDataURL("image/jpeg", 0.8));
    }
  };

  // Control functions
  const resetCropper = () => {
    const cropperInstance = cropperRef.current?.cropper;
    if (cropperInstance) {
      cropperInstance.reset();
      setCroppedImage(null);
      setPreviewImage(null); // Reset preview as well
    }
  };
  const rotateImage = (degrees: number) => {
    const cropperInstance = cropperRef.current?.cropper;
    if (cropperInstance) {
      cropperInstance.rotate(degrees);
    }
  };
  const zoomImage = (ratio: number) => {
    const cropperInstance = cropperRef.current?.cropper;
    if (cropperInstance) {
      cropperInstance.zoom(ratio);
    }
  };
  const moveCropBox = (x: number, y: number) => {
    const cropperInstance = cropperRef.current?.cropper;
    if (cropperInstance) {
      cropperInstance.move(x, y);
    }
  };
  const setCropBoxSize = (width: number, height: number) => {
    const cropperInstance = cropperRef.current?.cropper;
    if (cropperInstance) {
      cropperInstance.setCropBoxData({
        width: Math.max(100, width),
        height: Math.max(100, height),
      });
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 lg:p-12 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-4xl">
        {/* Aspect Ratio Controls */}
        <div className="mb-4 flex flex-col sm:flex-row gap-2">
          <select
            onChange={(e) => handleAspectRatioChange(e.target.value)}
            value={customAspectRatio}
            className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded border border-gray-300 dark:border-gray-700"
          >
            <option value="16/9">16:9</option>
            <option value="4/3">4:3</option>
            <option value="1/1">1:1</option>
            <option value="free">Free</option>
            <option value="custom">Custom</option>
          </select>
          <input
            type="text"
            value={customAspectRatio}
            onChange={(e) => setCustomAspectRatio(e.target.value)}
            placeholder="e.g., 16/9"
            className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded border border-gray-300 dark:border-gray-700"
            disabled={customAspectRatio !== "custom"}
          />
          <button
            onClick={() => handleAspectRatioChange(customAspectRatio)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            disabled={customAspectRatio !== "custom"}
          >
            Apply Custom Ratio
          </button>
        </div>
        {/* Cropper Component */}
        <Cropper
          src="https://raw.githubusercontent.com/roadmanfong/react-cropper/master/example/img/child.jpg"
          style={{ height: 400, width: "100%" }}
          initialAspectRatio={aspectRatio}
          aspectRatio={aspectRatio}
          guides={true}
          viewMode={1}
          minCropBoxWidth={100}
          minCropBoxHeight={100}
          background={false}
          responsive={true}
          autoCropArea={0.8}
          checkOrientation={false}
          movable={true}
          rotatable={true}
          scalable={true}
          zoomable={true}
          zoomOnTouch={true}
          zoomOnWheel={true}
          wheelZoomRatio={0.1}
          cropBoxMovable={true}
          cropBoxResizable={true}
          toggleDragModeOnDblclick={true}
          ref={cropperRef}
          crop={handleCropMove} // Added crop event handler for live preview
        />
        {/* Control Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={handleCrop}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Crop Image
          </button>
          <button
            onClick={resetCropper}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
          >
            Reset
          </button>
          <button
            onClick={() => rotateImage(90)}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            Rotate 90°
          </button>
          <button
            onClick={() => zoomImage(0.1)}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
          >
            Zoom In
          </button>
          <button
            onClick={() => zoomImage(-0.1)}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
          >
            Zoom Out
          </button>
          <button
            onClick={() => moveCropBox(10, 0)}
            className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors"
          >
            Move Right
          </button>
          <button
            onClick={() => setCropBoxSize(200, 200)}
            className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors"
          >
            Set Crop Box 200x200
          </button>
        </div>
        {/* Live Crop Preview */}
        {previewImage && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-2">Live Crop Preview:</h3>
            <Image
              src={previewImage || "/placeholder.svg"}
              height={200}
              width={300}
              alt="Live Crop Preview"
              className="max-w-full h-auto"
            />
          </div>
        )}
        {/* Cropped Image Preview */}
        {croppedImage && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-2">
              Cropped Image Preview:
            </h3>
            <Image
              src={croppedImage || "/placeholder.svg"}
              height={400}
              width={600}
              alt="Cropped"
              className="max-w-full h-auto"
            />
          </div>
        )}
      </div>
    </main>
  );
}
