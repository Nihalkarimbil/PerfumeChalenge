"use client";

import {
  DownloadSimple,
  ImageSquare,
  ShareNetwork,
  X,
} from "@phosphor-icons/react";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { AutoComplete, ConfigProvider, Form } from "antd";
import { useGetPublicUnitsQuery } from "@/lib/api";

const WIDTH = 4300;
const HEIGHT = 5100;
const PREVIEW_WIDTH = 860;
const PHOTO = { x: 1137, y: 1430, width: 2721, height: 2308 };

function drawPoster(
  canvas: HTMLCanvasElement,
  frame: HTMLImageElement,
  photo: HTMLImageElement | null,
  name: string,
  unit: string,
  zoom: number,
  horizontal: number,
  vertical: number,
  width: number,
) {
  const scale = width / WIDTH;
  canvas.width = width;
  canvas.height = Math.round(HEIGHT * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable in this browser.");

  context.scale(scale, scale);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, WIDTH, HEIGHT);

  if (photo) {
    const fit =
      Math.max(
        PHOTO.width / photo.naturalWidth,
        PHOTO.height / photo.naturalHeight,
      ) * zoom;
    const imageWidth = photo.naturalWidth * fit;
    const imageHeight = photo.naturalHeight * fit;
    const x =
      PHOTO.x +
      (PHOTO.width - imageWidth) / 2 +
      (horizontal * (imageWidth - PHOTO.width)) / 200;
    const y =
      PHOTO.y +
      (PHOTO.height - imageHeight) / 2 +
      (vertical * (imageHeight - PHOTO.height)) / 200;
    context.drawImage(photo, x, y, imageWidth, imageHeight);
  }

  context.drawImage(frame, 0, 0, WIDTH, HEIGHT);

  if (name.trim()) {
    const label = name.trim();
    const centerX = 2490;
    const maxTextWidth = 2100;
    let fontSize = 112;
    context.font = `600 ${fontSize}px Arial, sans-serif`;
    while (context.measureText(label).width > maxTextWidth && fontSize > 50) {
      fontSize -= 2;
      context.font = `600 ${fontSize}px Arial, sans-serif`;
    }
    context.fillStyle = "#32252b";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(label, centerX, 3900, maxTextWidth);

    if (unit.trim()) {
      const unitLabel = unit.trim();
      let unitFontSize = 82;
      context.font = `500 ${unitFontSize}px Arial, sans-serif`;
      while (
        context.measureText(unitLabel).width > maxTextWidth &&
        unitFontSize > 44
      ) {
        unitFontSize -= 2;
        context.font = `500 ${unitFontSize}px Arial, sans-serif`;
      }
      context.fillText(unitLabel, centerX, 4040, maxTextWidth);
    }
  }
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new window.Image();
  image.src = src;
  await image.decode();
  return image;
}

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not create the image.")),
      "image/png",
    );
  });
}

export default function SocialWaveCreator() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const photoUrlRef = useRef<string | null>(null);
  const [frame, setFrame] = useState<HTMLImageElement | null>(null);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");
  const [zoom, setZoom] = useState(1);
  const [horizontal, setHorizontal] = useState(0);
  const [vertical, setVertical] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const {
    data: units = [],
    isLoading: unitsLoading,
    isError: unitsError,
  } = useGetPublicUnitsQuery(undefined, { skip: !isOpen });

  useEffect(() => {
    return () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || frame) return;
    let active = true;
    loadImage("/P012.png")
      .then((image) => {
        if (active) setFrame(image);
      })
      .catch(() => {
        if (active)
          setMessage(
            "The poster could not be loaded. Please refresh the page.",
          );
      });
    return () => {
      active = false;
    };
  }, [isOpen, frame]);

  useEffect(() => {
    if (!frame || !previewRef.current) return;
    try {
      drawPoster(
        previewRef.current,
        frame,
        photo,
        name,
        selectedUnit,
        zoom,
        horizontal,
        vertical,
        PREVIEW_WIDTH,
      );
    } catch {
      setMessage("The preview could not be created in this browser.");
    }
  }, [frame, photo, name, selectedUnit, zoom, horizontal, vertical]);

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Choose a JPG, PNG, or WebP photo.");
      event.target.value = "";
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setMessage("Choose a photo smaller than 15 MB.");
      event.target.value = "";
      return;
    }
    const url = URL.createObjectURL(file);
    try {
      const image = await loadImage(url);
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = url;
      setPhoto(image);
      setZoom(1);
      setHorizontal(0);
      setVertical(0);
    } catch {
      URL.revokeObjectURL(url);
      setMessage(
        "This photo could not be opened. Try another JPG, PNG, or WebP file.",
      );
    } finally {
      event.target.value = "";
    }
  }

  async function makeFile(): Promise<File> {
    if (!frame || !photo || !name.trim())
      throw new Error("Add a photo and name first.");
    const canvas = document.createElement("canvas");
    drawPoster(
      canvas,
      frame,
      photo,
      name,
      selectedUnit,
      zoom,
      horizontal,
      vertical,
      WIDTH,
    );
    const blob = await canvasBlob(canvas);
    return new File([blob], "attar-social-wave.png", { type: "image/png" });
  }

  async function download() {
    setBusy(true);
    setMessage("");
    try {
      const file = await makeFile();
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      setMessage("Your image is ready in your downloads.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not download the image.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    setBusy(true);
    setMessage("");
    try {
      const file = await makeFile();
      if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
        setMessage(
          "Image sharing is unavailable here. Use Download image instead.",
        );
        return;
      }
      await navigator.share({ files: [file], title: "Attar Social Wave" });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage(
        error instanceof Error ? error.message : "Could not share the image.",
      );
    } finally {
      setBusy(false);
    }
  }

  const ready = Boolean(frame && photo && name.trim()) && !busy;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          dialogRef.current?.showModal();
          setIsOpen(true);
        }}
        className="fixed bottom-5 right-5 z-40 flex min-h-14 items-center gap-2 rounded-full bg-[#c92d67] px-5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(105,25,63,0.35)] transition-transform hover:-translate-y-1 hover:bg-[#ae2055] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#c92d67] motion-reduce:transform-none sm:bottom-7 sm:right-7"
        aria-haspopup="dialog"
        aria-controls="social-wave"
      >
        <ImageSquare size={22} weight="duotone" aria-hidden="true" /> Create
        social wave
      </button>
      <dialog
        ref={dialogRef}
        id="social-wave"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        className="m-auto max-h-[96dvh] w-[calc(100%-24px)] max-w-[940px] overflow-y-auto rounded-[28px] border-0 bg-white p-0 text-[#52263a] shadow-2xl backdrop:bg-[#211019]/70"
        aria-labelledby="social-wave-title"
      >
        <section className="p-4 sm:p-7" aria-labelledby="social-wave-title">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold tracking-[0.13em] text-[#d03e71]">
                MAKE IT YOURS
              </span>
              <h2
                id="social-wave-title"
                className="mt-1 text-xl font-bold tracking-[-0.03em]"
              >
                Create your social wave image
              </h2>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-[#fff0f6] text-[#9f2556] hover:bg-[#f9dce9] focus-visible:outline-2 focus-visible:outline-[#9f2556]"
              aria-label="Close social wave popup"
            >
              <X size={20} weight="bold" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 hidden text-sm leading-6 text-[#806875] sm:block">
            Add your photo and name to the campaign frame, then download or
            share it.
          </p>

          <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
            <div className="grid content-start gap-3">
              <div className="mx-auto w-[27dvh] max-w-full overflow-hidden rounded-[20px] bg-[#f8f0f4] shadow-inner md:w-[31dvh] md:max-w-[300px]">
                {frame ? (
                  <canvas
                    ref={previewRef}
                    className="block h-auto w-full"
                    role="img"
                    aria-label="Preview of your campaign image"
                  />
                ) : (
                  <div className="grid aspect-[43/51] place-items-center text-sm text-[#806875]">
                    Loading preview…
                  </div>
                )}
              </div>
              <div>
                <label
                  htmlFor="wave-photo"
                  className="mb-2 block text-sm font-bold"
                >
                  Your photo
                </label>
                <input
                  ref={inputRef}
                  id="wave-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={choosePhoto}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#e7bbce] bg-[#fff5f9] px-4 text-sm font-bold text-[#a3285b] hover:bg-[#ffeaf2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3285b]"
                >
                  <ImageSquare size={20} aria-hidden="true" />{" "}
                  {photo ? "Change photo" : "Upload photo"}
                </button>
                <p className="mt-1 text-xs text-[#806875]">
                  JPG, PNG, or WebP; up to 15 MB.
                </p>
              </div>
              <div className="grid gap-2 rounded-2xl bg-[#fff7fa] p-3">
                <span className="text-sm font-bold">Adjust photo</span>
                <label className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-2 text-xs font-medium text-[#806875]">
                  Zoom{" "}
                  <input
                    type="range"
                    min="1"
                    max="2.5"
                    step="0.01"
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                    disabled={!photo}
                    className="w-full accent-[#d03e71] disabled:opacity-40"
                  />
                </label>
                <label className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-2 text-xs font-medium text-[#806875]">
                  Horizontal{" "}
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    value={horizontal}
                    onChange={(event) =>
                      setHorizontal(Number(event.target.value))
                    }
                    disabled={!photo}
                    className="w-full accent-[#d03e71] disabled:opacity-40"
                  />
                </label>
                <label className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-2 text-xs font-medium text-[#806875]">
                  Vertical{" "}
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    value={vertical}
                    onChange={(event) =>
                      setVertical(Number(event.target.value))
                    }
                    disabled={!photo}
                    className="w-full accent-[#d03e71] disabled:opacity-40"
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-4">
              <div>
                <label
                  htmlFor="wave-name"
                  className="mb-2 block text-sm font-bold"
                >
                  Your name
                </label>
                <input
                  id="wave-name"
                  type="text"
                  maxLength={40}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  className="min-h-12 w-full rounded-2xl border border-[#e7bbce] bg-white px-4 text-sm outline-none focus:border-[#d03e71] focus:ring-2 focus:ring-[#d03e71]/20"
                />
              </div>

              <div>
                <ConfigProvider
                  theme={{
                    token: {
                      colorPrimary: "#c92d67",
                      borderRadius: 14,
                      controlHeightLG: 48,
                    },
                  }}
                >
                  <Form
                    layout="vertical"
                    initialValues={{ place: "" }}
                    onValuesChange={(_, values) =>
                      setSelectedUnit(values.place ?? "")
                    }
                  >
                    <Form.Item
                      name="place"
                      label={
                        <span className="text-sm font-bold text-[#52263a]">
                          Place (optional)
                        </span>
                      }
                      style={{ marginBottom: 0 }}
                    >
                      <AutoComplete
                        size="large"
                        allowClear
                        placeholder="Search or type a place"
                        showSearch={{
                          filterOption: (input, option) =>
                            String(option?.value ?? "")
                              .toLowerCase()
                              .includes(input.toLowerCase()),
                        }}
                        getPopupContainer={(trigger) =>
                          trigger.parentElement ?? document.body
                        }
                        options={units.map((item) => ({
                          value: item.name,
                          label: item.name,
                        }))}
                      />
                    </Form.Item>
                  </Form>
                </ConfigProvider>
                <p className="mt-1 text-xs text-[#806875]">
                  Choose a unit or type any place. Leave blank to omit it.
                </p>
                {unitsLoading && (
                  <p className="mt-1 text-xs text-[#806875]">
                    Loading units...
                  </p>
                )}
                {unitsError && (
                  <p className="mt-1 text-xs text-[#9f2556]">
                    Unit list is unavailable. You can still type a place name.
                  </p>
                )}
              </div>

              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                <button
                  type="button"
                  disabled={!ready}
                  onClick={download}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#c92d67] px-4 text-sm font-bold text-white hover:bg-[#ae2055] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <DownloadSimple size={20} aria-hidden="true" /> Download image
                </button>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={share}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[#d8a4b8] bg-white px-4 text-sm font-bold text-[#9f2556] hover:bg-[#fff1f6] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShareNetwork size={20} aria-hidden="true" /> Share image
                </button>
              </div>
              {/* {message && <p role="status" className="text-sm text-[#9f2556]">{message}</p>} */}
            </div>
          </div>
        </section>
      </dialog>
    </>
  );
}
