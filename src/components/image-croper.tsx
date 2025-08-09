"use client";

import type React from "react";
import { useRef, useState } from "react";
import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";
import Image from "next/image";

// Inlined cn utility function for conditional class names
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

// Define the type for the cropper ref.
interface CustomCropperRef extends HTMLImageElement {
  cropper: Cropper;
}

// Define the structure for stored crop data
interface CropData {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  croppedImageUrl: string;
  originalImageNaturalWidth: number;
  originalImageNaturalHeight: number;
}

export default function HomePage() {
  const cropperRef = useRef<CustomCropperRef>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null); // Source for the main image
  const [originalImageDimensions, setOriginalImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null); // State for live preview of the current crop
  const [allCroppedAreas, setAllCroppedAreas] = useState<CropData[]>([]); // Array to store all saved crops
  const [selectedCropId, setSelectedCropId] = useState<string | null>(null); // ID of the currently selected crop for display

  const [aspectRatio, setAspectRatio] = useState<number>(16 / 9);
  const [customAspectRatio, setCustomAspectRatio] = useState<string>("16/9");

  // Handle image file selection
  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new window.Image(); // Use window.Image to get natural dimensions [^1]
        img.onload = () => {
          setOriginalImageDimensions({
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
          setImageSrc(event.target?.result as string);
          setAllCroppedAreas([]); // Clear previous crops when a new image is loaded
          setPreviewImage(null);
          setSelectedCropId(null);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle aspect ratio change from dropdown
  const handleAspectRatioSelectChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const value = e.target.value;
    if (value === "custom") {
      setCustomAspectRatio("custom"); // Set state to "custom" to enable input
      setAspectRatio(Number.NaN); // Set cropper to free mode
      if (cropperRef.current?.cropper) {
        cropperRef.current.cropper.setAspectRatio(Number.NaN);
      }
    } else if (value === "free") {
      setCustomAspectRatio("free");
      setAspectRatio(Number.NaN);
      if (cropperRef.current?.cropper) {
        cropperRef.current.cropper.setAspectRatio(Number.NaN);
      }
    } else {
      const [width, height] = value.split("/").map((v) => Number.parseFloat(v));
      if (width && height && !isNaN(width) && !isNaN(height) && height !== 0) {
        const newRatio = width / height;
        setCustomAspectRatio(value); // Store the selected predefined ratio
        setAspectRatio(newRatio);
        if (cropperRef.current?.cropper) {
          cropperRef.current.cropper.setAspectRatio(newRatio);
        }
      } else {
        console.error("Invalid predefined aspect ratio format or zero height.");
      }
    }
  };

  // Handle custom aspect ratio input change
  const handleCustomAspectRatioInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCustomAspectRatio(e.target.value);
  };

  // Handle applying custom aspect ratio from input
  const handleApplyCustomRatio = () => {
    const [width, height] = customAspectRatio
      .split("/")
      .map((v) => Number.parseFloat(v));
    if (width && height && !isNaN(width) && !isNaN(height) && height !== 0) {
      const newRatio = width / height;
      setAspectRatio(newRatio);
      if (cropperRef.current?.cropper) {
        cropperRef.current.cropper.setAspectRatio(newRatio);
      }
    } else {
      console.error("Invalid custom aspect ratio format or zero height.");
    }
  };

  // Handle saving the current crop
  const handleSaveCrop = () => {
    const cropperInstance = cropperRef.current?.cropper;
    if (cropperInstance && originalImageDimensions) {
      const croppedCanvas = cropperInstance.getCroppedCanvas({
        imageSmoothingQuality: "high",
      });
      const cropBoxData = cropperInstance.getCropBoxData(); // Get x, y, width, height of crop box
      const imageData = cropperInstance.getImageData(); // Get naturalWidth, naturalHeight of the image

      const newCrop: CropData = {
        id: `crop-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`, // Unique ID
        x: cropBoxData.left,
        y: cropBoxData.top,
        width: cropBoxData.width,
        height: cropBoxData.height,
        croppedImageUrl: croppedCanvas.toDataURL("image/jpeg", 0.8),
        originalImageNaturalWidth: imageData.naturalWidth,
        originalImageNaturalHeight: imageData.naturalHeight,
      };
      setAllCroppedAreas((prev) => [...prev, newCrop]);
      // Optionally clear the current crop box after saving
      // cropperInstance.clear();
      // setPreviewImage(null);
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
      setPreviewImage(null); // Reset preview as well
      setAllCroppedAreas([]); // Clear all saved crops
      setSelectedCropId(null);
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

  // Handle click on a saved crop area in the E-Paper view
  const handleCropAreaClick = (id: string) => {
    setSelectedCropId(id);
  };

  const selectedCropData = allCroppedAreas.find(
    (crop) => crop.id === selectedCropId
  );

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 lg:p-12 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
      <div className="w-full max-w-4xl">
        <h1 className="text-3xl font-bold mb-6 text-center">
          E-Paper Image Cropper
        </h1>

        {/* Image Upload */}
        <div className="mb-6">
          <label
            htmlFor="image-upload"
            className="block text-sm font-medium mb-2"
          >
            Upload Image:
          </label>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            onChange={onImageChange}
            className="block w-full text-sm text-gray-900 dark:text-white
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
          />
        </div>

        {imageSrc && (
          <>
            {/* Aspect Ratio Controls */}
            <div className="mb-4 flex flex-col sm:flex-row gap-2">
              <select
                onChange={handleAspectRatioSelectChange}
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
                value={customAspectRatio === "custom" ? "" : customAspectRatio}
                onChange={handleCustomAspectRatioInputChange}
                placeholder="e.g., 16/9"
                className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded border border-gray-300 dark:border-gray-700"
                disabled={customAspectRatio !== "custom"}
              />
              <button
                onClick={handleApplyCustomRatio}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                disabled={
                  customAspectRatio !== "custom" ||
                  !customAspectRatio.includes("/")
                }
              >
                Apply Custom Ratio
              </button>
            </div>

            {/* Cropper Component */}
            <div className="mb-4 border border-gray-300 dark:border-gray-700">
              <Cropper
                src={imageSrc}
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
            </div>

            {/* Control Buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={handleSaveCrop}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                Save Current Crop
              </button>
              <button
                onClick={resetCropper}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
              >
                Reset All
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
              <div className="mt-8">
                <h3 className="text-lg font-semibold mb-2">
                  Live Crop Preview:
                </h3>
                <Image
                  src={previewImage || "/placeholder.svg"}
                  height={200}
                  width={300}
                  alt="Live Crop Preview"
                  className="max-w-full h-auto border border-gray-300 dark:border-gray-700"
                />
              </div>
            )}

            {/* E-Paper View: Original Image with clickable overlays */}
            {imageSrc &&
              allCroppedAreas.length > 0 &&
              originalImageDimensions && (
                <div className="mt-8">
                  <h2 className="text-2xl font-bold mb-4">E-Paper Layout</h2>
                  <div className="relative w-full max-w-4xl mx-auto border border-gray-300 dark:border-gray-700">
                    <Image
                      src={imageSrc || "/placeholder.svg"}
                      alt="Original Image with Crops"
                      layout="responsive"
                      width={originalImageDimensions.width}
                      height={originalImageDimensions.height}
                      className="block w-full h-auto"
                    />
                    {allCroppedAreas.map((crop) => (
                      <div
                        key={crop.id}
                        className={cn(
                          "absolute border-2 cursor-pointer transition-colors duration-200",
                          selectedCropId === crop.id
                            ? "border-blue-500 bg-blue-500/30"
                            : "border-green-500 bg-green-500/30 hover:bg-green-500/50"
                        )}
                        style={{
                          left: `${
                            (crop.x / crop.originalImageNaturalWidth) * 100
                          }%`,
                          top: `${
                            (crop.y / crop.originalImageNaturalHeight) * 100
                          }%`,
                          width: `${
                            (crop.width / crop.originalImageNaturalWidth) * 100
                          }%`,
                          height: `${
                            (crop.height / crop.originalImageNaturalHeight) *
                            100
                          }%`,
                        }}
                        onClick={() => handleCropAreaClick(crop.id)}
                        title={`Crop ID: ${crop.id}`}
                      />
                    ))}
                  </div>
                </div>
              )}

            {/* Display Selected Cropped Image */}
            {selectedCropData && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold mb-2">
                  Selected Crop Details (ID: {selectedCropData.id}):
                </h3>
                <Image
                  src={selectedCropData.croppedImageUrl || "/placeholder.svg"}
                  height={400}
                  width={600}
                  alt={`Selected Cropped Image ${selectedCropData.id}`}
                  className="max-w-full h-auto border border-gray-300 dark:border-gray-700"
                />
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
