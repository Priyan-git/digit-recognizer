"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function DigitRecognitionApp() {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 8;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const startDrawing = (e) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let x, y;
    if (e.touches) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let x, y;
    if (e.touches) {
      e.preventDefault();
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setPrediction(null);
    setShowResult(false);
  };
  const predictDigit = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
  
    setIsLoading(true);
  
    try {
      const imageData = canvas.toDataURL("image/png");
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:5000";
      const response = await fetch(`${baseUrl}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: imageData }),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Request failed with ${response.status}`);
      }
      const data = await response.json();
      setPrediction(data.prediction);
      setShowResult(true);
    } catch (error) {
      console.error("Prediction failed:", error);
      setShowResult(true);
      setPrediction(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-100/20 via-transparent to-purple-100/20 backdrop-blur-3xl"></div>
      <div className="absolute top-20 left-20 w-32 h-32 bg-blue-200/30 rounded-full blur-xl"></div>
      <div className="absolute bottom-20 right-20 w-40 h-40 bg-purple-200/30 rounded-full blur-xl"></div>
      <div className="absolute top-1/2 left-10 w-24 h-24 bg-pink-200/30 rounded-full blur-xl"></div>

      <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex flex-col items-center justify-center">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">Digit Recognition</h1>
          <p className="text-lg text-gray-600 max-w-md mx-auto">
            Draw a digit from 0-9 in the canvas below and let AI predict what you've drawn
          </p>
        </div>

        <div className="w-full max-w-md mx-auto space-y-8">
          <Card className="p-8 bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <div className="flex flex-col items-center space-y-6">
              <canvas
                ref={canvasRef}
                width={280}
                height={280}
                className="border-2 border-gray-200 rounded-lg cursor-crosshair touch-none bg-white shadow-inner"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
              <div className="flex space-x-4 w-full">
                <Button
                  onClick={clearCanvas}
                  variant="outline"
                  className="flex-1 h-12 text-gray-700 border-gray-300 hover:bg-gray-50 bg-transparent"
                >
                  Clear
                </Button>
                <Button
                  onClick={predictDigit}
                  disabled={isLoading}
                  className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold"
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Predicting...</span>
                    </div>
                  ) : (
                    "Predict"
                  )}
                </Button>
              </div>
            </div>
          </Card>

          {showResult && prediction !== null && (
            <Card className="p-8 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-xl">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Prediction Result</h3>
                <div className="text-6xl font-bold text-green-600 mb-2 animate-pulse">{prediction}</div>
                <div className="text-sm text-gray-600">
                  I think you drew the digit <span className="font-semibold">{prediction}</span>
                </div>
              </div>
            </Card>
          )}
        </div>

        <div className="mt-12 text-center max-w-lg mx-auto">
          <p className="text-sm text-gray-500 leading-relaxed">
            Use your mouse or finger to draw a single digit. Make sure it is centered and clearly drawn for best results.
          </p>
        </div>
      </div>
    </div>
  );
}
