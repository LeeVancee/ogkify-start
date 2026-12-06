import ImagePlus from "@lucide/solid/icons/image-plus";
import LinkIcon from "@lucide/solid/icons/link";
import LoaderCircle from "@lucide/solid/icons/loader-circle";
import Trash2 from "@lucide/solid/icons/trash";
import { createMemo, createSignal } from "solid-js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_UPLOAD_PRESET,
  hasCloudinaryConfig,
  loadCloudinaryScript,
} from "@/lib/cloudinary";
import type {
  CloudinaryUploadError,
  CloudinaryUploadResult,
} from "@/lib/cloudinary-types";
import { cn } from "@/lib/utils";

interface CloudinaryImageUploadProps {
  value: string[];
  onChange: (value: string[]) => void;
  maxFiles?: number;
  disabled?: boolean;
  imageAlt?: string;
  showPreview?: boolean;
}

function addImageUrl({
  url,
  isSingle,
  value,
  maxFiles,
  onChange,
}: {
  url: string;
  isSingle: boolean;
  value: string[];
  maxFiles: number;
  onChange: (value: string[]) => void;
}) {
  const trimmed = url.trim();
  if (!trimmed) return;
  if (isSingle) return onChange([trimmed]);
  if (value.length < maxFiles) onChange([...value, trimmed]);
}

function createCloudinaryUploadWidget({
  isSingle,
  maxFiles,
  value,
  onChange,
}: {
  isSingle: boolean;
  maxFiles: number;
  value: string[];
  onChange: (value: string[]) => void;
}) {
  if (!window.cloudinary) {
    throw new Error("Cloudinary upload widget failed to initialize");
  }

  return window.cloudinary.createUploadWidget(
    {
      cloudName: CLOUDINARY_CLOUD_NAME,
      uploadPreset: CLOUDINARY_UPLOAD_PRESET,
      sources: ["local", "url", "camera"],
      multiple: !isSingle,
      maxFiles: isSingle ? 1 : Math.max(maxFiles - value.length, 1),
      maxFileSize: isSingle ? 4000000 : 5000000,
      clientAllowedFormats: ["jpg", "jpeg", "png", "gif", "webp"],
      resourceType: "image",
    },
    (error: CloudinaryUploadError | null, result: CloudinaryUploadResult) => {
      if (error) {
        window.alert(error.message || "Upload failed");
        return;
      }

      if (result.event === "success" && result.info?.secure_url) {
        addImageUrl({
          url: result.info.secure_url,
          isSingle,
          value,
          maxFiles,
          onChange,
        });
      }
    },
  );
}

export function CloudinaryImageUpload(props: CloudinaryImageUploadProps) {
  const [isLoading, setIsLoading] = createSignal(false);
  const [urlInput, setUrlInput] = createSignal("");
  const isSingle = createMemo(() => (props.maxFiles ?? 1) === 1);
  const isConfigured = hasCloudinaryConfig();
  const hasReachedLimit = createMemo(
    () => props.value.length >= (props.maxFiles ?? 1),
  );

  function removeUrl(url: string) {
    props.onChange(props.value.filter((item) => item !== url));
  }

  async function handleUpload() {
    if (props.disabled || !isConfigured || (!isSingle() && hasReachedLimit()))
      return;

    setIsLoading(true);
    await loadCloudinaryScript()
      .then(() => {
        createCloudinaryUploadWidget({
          isSingle: isSingle(),
          maxFiles: props.maxFiles ?? 1,
          value: props.value,
          onChange: props.onChange,
        }).open();
      })
      .catch((error: unknown) => {
        window.alert(
          error instanceof Error
            ? error.message
            : "Failed to initialize Cloudinary",
        );
      });
    setIsLoading(false);
  }

  return (
    <div class="space-y-4">
      {(props.showPreview ?? true) && props.value.length > 0 ? (
        <div
          class={cn(
            "grid gap-3",
            isSingle() ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {props.value.map((url) => (
            <div class="group relative overflow-hidden rounded-md border border-border/70 bg-muted">
              <div class={cn(isSingle() ? "aspect-[21/9]" : "aspect-video")}>
                <img
                  src={url}
                  alt={props.imageAlt ?? "Uploaded image"}
                  class="size-full object-cover"
                />
              </div>
              <Button
                type="button"
                variant="destructive"
                size="icon-sm"
                class="absolute right-2 top-2"
                onClick={() => removeUrl(url)}
                disabled={props.disabled}
              >
                <Trash2 class="size-4" />
              </Button>
            </div>
          ))}
        </div>
      ) : null}

      <div class="dashboard-subpanel grid gap-3 p-3">
        <div class="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            class="gap-2"
            onClick={handleUpload}
            disabled={
              props.disabled ||
              !isConfigured ||
              isLoading() ||
              (!isSingle() && hasReachedLimit())
            }
          >
            {isLoading() ? (
              <LoaderCircle class="size-4 animate-spin" />
            ) : (
              <ImagePlus class="size-4" />
            )}
            Upload
          </Button>

          <div class="flex min-w-0 flex-1 gap-2">
            <div class="relative min-w-0 flex-1">
              <LinkIcon class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="url"
                value={urlInput()}
                onInput={(event) => setUrlInput(event.target.value)}
                placeholder="https://example.com/image.png"
                class="pl-9"
                disabled={props.disabled || (!isSingle() && hasReachedLimit())}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                addImageUrl({
                  url: urlInput(),
                  isSingle: isSingle(),
                  value: props.value,
                  maxFiles: props.maxFiles ?? 1,
                  onChange: props.onChange,
                });
                setUrlInput("");
              }}
              disabled={
                props.disabled ||
                !urlInput().trim() ||
                (!isSingle() && hasReachedLimit())
              }
            >
              Add
            </Button>
          </div>
        </div>

        {!isConfigured ? (
          <p class="text-xs text-muted-foreground">
            Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to
            enable uploads. Manual URLs still work.
          </p>
        ) : null}
      </div>
    </div>
  );
}
