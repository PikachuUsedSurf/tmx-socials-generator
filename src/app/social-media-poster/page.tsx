"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { toPng } from "html-to-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Download, Check, Copy, ExternalLink, Send } from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";
import { Segmented } from "@/components/shell/segmented";
import { ColumnHandle } from "@/components/shell/column-handle";
import { useResizableColumns, type ColumnLimits } from "@/hooks/use-resizable-columns";
import { DEFAULT_POSTER_STATE } from "@/lib/constants/poster-defaults";
import { writePosterDraft, DRAFT_EVENT } from "@/lib/poster-draft";
import {
  CropImageSelector,
  DateCircleEditor,
  ImageUpload,
  LogoManager,
  PositionSlider,
  PosterCanvas,
} from "@/components/poster";
import type { PosterZone } from "@/components/poster/PosterCanvas";
import { ContentDisplay } from "@/components/social-media/ContentDisplay";
import type { BackgroundStyle, PosterState, CropName } from "@/lib/types";
import { POSTER_WIDTH, POSTER_HEIGHT } from "@/lib/types";
import {
  CROP_NAMES_EN,
  CROP_TRANSLATIONS_SW,
  CROP_BACKGROUND_IMAGES,
  CROPS,
} from "@/lib/constants/crops";
import { AVAILABLE_LOCATIONS } from "@/lib/constants/locations";
import {
  generatePosterContent,
  mergeContentIntoState,
  generateSocialContent,
} from "@/lib/generators";
import { copyToClipboard } from "@/lib/utils/formatting";

type PanelZone = PosterZone | "captions";

// Side panels of the editor: resizable, saved per browser
const COLUMN_DEFAULTS = { left: 320, right: 340 };
const COLUMN_LIMITS: ColumnLimits = {
  left: { min: 232, max: 560 },
  right: { min: 280, max: 600 },
  middleMin: 360,
  gutter: 14,
};

const TOOLBAR_ZONES: { zone: PanelZone; label: string }[] = [
  { zone: "header", label: "Header" },
  { zone: "heading", label: "Heading" },
  { zone: "paragraph", label: "Paragraph" },
  { zone: "dateCircle", label: "Date badge" },
  { zone: "photo", label: "Photo" },
  { zone: "footer", label: "Logos" },
  { zone: "captions", label: "Captions" },
];

// Meta Business Suite composer: posts to Facebook and Instagram from one screen
const META_COMPOSER_URL = "https://business.facebook.com/latest/composer";

const App: React.FC = () => {
  // State for generator inputs
  const [locations, setLocations] = useState<string[]>([]);
  const [crop, setCrop] = useState<CropName | "">("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:30");
  const [language, setLanguage] = useState<"sw" | "en">("sw");

  // Which part of the poster the right-hand panel is currently editing
  const [selectedZone, setSelectedZone] = useState<PanelZone | null>(
    "captions",
  );

  // State for poster visual elements
  const [posterState, setPosterState] = useState<PosterState>(() =>
    structuredClone(DEFAULT_POSTER_STATE),
  );

  const [downloadPosterState, setDownloadPosterState] =
    useState<PosterState | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const columns = useResizableColumns("tmx.posterColumns", COLUMN_DEFAULTS, COLUMN_LIMITS);
  const [previewScale, setPreviewScale] = useState(1);

  // State for social media content generation
  const [generatedSocialContent, setGeneratedSocialContent] = useState({
    youtube: "",
    facebook: "",
    instagram: "",
  });

  // Save the auction inputs for the hub's poster proof and caption card
  useEffect(() => {
    // only once the poster has an auction: opening the tool alone keeps the hub's last poster
    if (!date || (!crop && locations.length === 0)) return;
    writePosterDraft({ locations, crop, date, time, language });
    window.dispatchEvent(new Event(DRAFT_EVENT));
  }, [locations, crop, date, time, language]);

  // Auto-generate and apply poster wording whenever locations/crop/date/time/language change
  useEffect(() => {
    if (locations.length === 0 || !crop || !date || !time) return;
    const content = generatePosterContent(locations, crop, date, time, language);
    setPosterState((prev) => mergeContentIntoState(prev, content));
  }, [locations, crop, date, time, language]);

  // Auto-generate social content when inputs change
  useEffect(() => {
    if (locations.length > 0 && crop && date && time) {
      const content = generateSocialContent(locations, crop, date, time);
      if (content) {
        setGeneratedSocialContent(content);
      }
    } else {
      setGeneratedSocialContent({
        youtube: "",
        facebook: "",
        instagram: "",
      });
    }
  }, [locations, crop, date, time]);

  useEffect(() => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localDate = new Date(today.getTime() - offset * 60 * 1000);
    setDate(localDate.toISOString().split("T")[0]);
  }, []);

  const updateScale = useCallback(() => {
    if (previewContainerRef.current) {
      const { width } = previewContainerRef.current.getBoundingClientRect();
      setPreviewScale(width / POSTER_WIDTH);
    }
  }, []);

  // rescale whenever the preview's own column changes width (window resize or a dragged panel)
  useEffect(() => {
    updateScale();
    const el = previewContainerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateScale]);

  const handleStateChange = useCallback(
    <K extends keyof PosterState>(key: K, value: PosterState[K]) => {
      setPosterState((prevState) => ({ ...prevState, [key]: value }));
    },
    [],
  );

  // Auto-apply first local background image when crop changes
  useEffect(() => {
    if (!crop) return;
    const images = CROP_BACKGROUND_IMAGES[crop as CropName];
    if (images && images.length > 0) {
      handleStateChange("backgroundImage", images[0].url);
    }
  }, [crop, handleStateChange]);

  const handleNestedChange = useCallback(
    (path: (string | number)[], value: any) => {
      setPosterState((prevState) => {
        const newState = structuredClone(prevState) as any;
        let current: any = newState;
        for (let i = 0; i < path.length - 1; i++) {
          current = current[path[i]];
        }
        current[path[path.length - 1]] = value;
        return newState;
      });
    },
    [],
  );

  const handleBackgroundStyleChange = useCallback(
    (key: keyof BackgroundStyle, value: string) => {
      handleStateChange("backgroundStyle", {
        ...posterState.backgroundStyle,
        [key]: value,
      });
    },
    [posterState.backgroundStyle, handleStateChange],
  );

  const toggleLocation = (location: string) =>
    setLocations((prev) =>
      prev.includes(location)
        ? prev.filter((loc) => loc !== location)
        : [...prev, location],
    );
  const toggleCrop = (selectedCrop: CropName) =>
    setCrop((prev) => (prev === selectedCrop ? "" : selectedCrop));

  const captureCanvas = async (elementId: string): Promise<string> => {
    const posterElement = document.getElementById(elementId);
    if (!posterElement)
      throw new Error(`Element with id ${elementId} not found.`);

    return toPng(posterElement, {
      width: POSTER_WIDTH,
      height: POSTER_HEIGHT,
      canvasWidth: POSTER_WIDTH,
      canvasHeight: POSTER_HEIGHT,
      pixelRatio: 1,
      skipAutoScale: true,
      cacheBust: true,
      style: {
        width: `${POSTER_WIDTH}px`,
        height: `${POSTER_HEIGHT}px`,
      },
    });
  };

  const triggerDownload = (dataUrl: string, filename: string) => {
    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Renders the poster in the given language into the hidden download canvas and captures it.
  // Excludes auto-generated footerLogos so the user's manual edits are preserved.
  const capturePoster = async (
    posterCrop: CropName,
    lang: "sw" | "en",
  ): Promise<string> => {
    const { footerLogos: _logos, ...content } = generatePosterContent(
      locations,
      posterCrop,
      date,
      time,
      lang,
    );
    setDownloadPosterState(mergeContentIntoState(posterState, content));
    await new Promise((resolve) => setTimeout(resolve, 500)); // Wait for DOM update
    return captureCanvas("download-poster");
  };

  const posterFilename = (posterCrop: CropName, lang: "sw" | "en") => {
    const name =
      lang === "sw" ? CROP_TRANSLATIONS_SW[posterCrop] : CROP_NAMES_EN[posterCrop];
    return `poster_${name.toLowerCase().replace(" ", "_")}_${lang}.png`;
  };

  // Semi-automatic posting: copy the caption, download both posters numbered in
  // posting order (Swahili first), then open the Meta Business Suite composer.
  const handlePreparePost = async (
    platform: "Facebook" | "Instagram",
    caption: string,
  ) => {
    if (!crop) return;
    setIsDownloading(true);
    try {
      // Copy first, while the click's user activation is still fresh.
      await navigator.clipboard.writeText(caption);

      triggerDownload(
        await capturePoster(crop, "sw"),
        `1_${posterFilename(crop, "sw")}`,
      );
      triggerDownload(
        await capturePoster(crop, "en"),
        `2_${posterFilename(crop, "en")}`,
      );

      const composer = window.open(META_COMPOSER_URL, "_blank");
      toast({
        title: `${platform} post ready`,
        description: composer
          ? "Caption copied and posters downloaded. Add 1_ (Swahili) then 2_ (English) in the composer and paste the caption."
          : "Caption copied and posters downloaded, but the composer tab was blocked. Allow pop-ups for this site, or open Meta Business Suite yourself.",
      });
    } catch (err) {
      console.error("Failed to prepare post:", err);
      toast({
        title: "Could not prepare post",
        description: "An error occurred while copying the caption or downloading the posters.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
      setDownloadPosterState(null);
    }
  };

  const handleDownload = async () => {
    if (!crop) {
      toast({
        title: "No crop selected",
        description: "Please select a crop before downloading.",
        variant: "destructive",
      });
      return;
    }
    setIsDownloading(true);
    try {
      triggerDownload(await capturePoster(crop, "en"), posterFilename(crop, "en"));
      triggerDownload(await capturePoster(crop, "sw"), posterFilename(crop, "sw"));

      toast({
        title: "Posters downloaded",
        description: "The English and Swahili posters have been saved to your downloads.",
      });
    } catch (err) {
      console.error("Failed to download poster:", err);
      toast({
        title: "Download failed",
        description: "An error occurred while downloading the poster.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
      setDownloadPosterState(null);
    }
  };

  const posterStatus: { tone: "positive" | "warning"; label: string } = !crop
    ? { tone: "warning", label: "Needs crop" }
    : locations.length === 0
      ? { tone: "warning", label: "Needs region" }
      : !date
        ? { tone: "warning", label: "Needs date" }
        : { tone: "positive", label: "Ready to download" };

  const handleFooterLogoChange = (index: number, value: string | null) => {
    const newLogos = [...posterState.footerLogos];
    if (value === null) {
      newLogos.splice(index, 1);
    } else {
      newLogos[index] = value;
    }
    handleStateChange("footerLogos", newLogos);
  };

  const addFooterLogo = () =>
    handleStateChange("footerLogos", [...posterState.footerLogos, ""]);
  const removeFooterLogo = (index: number) =>
    handleStateChange(
      "footerLogos",
      posterState.footerLogos.filter((_, i) => i !== index),
    );


  return (
    <div className="min-h-screen">
      {/* Hidden canvas for high-resolution downloads */}
      <div style={{ position: "absolute", left: "-9999px", top: 0 }}>
        {downloadPosterState && (
          <PosterCanvas {...downloadPosterState} id="download-poster" />
        )}
      </div>

      <div className="tc-objectbar">
        <Link href="/" className="tc-btn" data-variant="icon" aria-label="Back to tools">
          <ArrowLeft aria-hidden="true" />
        </Link>
        <h1>Social media poster</h1>
        <span className="tc-pill" data-tone={posterStatus.tone}>
          {posterStatus.label}
        </span>
        <span className="tc-spacer" />
        <div data-guide="poster-language" style={{ display: "flex" }}>
          <Segmented
            label="Poster language"
            options={[
              { value: "sw", label: "Kiswahili" },
              { value: "en", label: "English" },
            ]}
            value={language}
            onChange={setLanguage}
          />
        </div>
        <span className="tc-divider tc-hide-compact" />
        <Button
          data-guide="poster-download"
          onClick={handleDownload}
          disabled={isDownloading || !crop}
          title={crop ? undefined : "Pick a crop first"}
        >
          <Download aria-hidden="true" />
          {isDownloading ? "Saving…" : "Download EN & SW"}
        </Button>
      </div>

      <div>
        <div
          className="tc-workspace"
          data-resizable=""
          ref={columns.containerRef}
          style={
            {
              "--col-left": `${columns.sizes.left}px`,
              "--col-right": `${columns.sizes.right}px`,
            } as React.CSSProperties
          }
        >
          {/* Details panel: locations & crop, always shown — every option visible, nothing to scroll */}
          <Card data-guide="poster-auction">
            <CardHeader>
              <CardTitle className="text-lg">Audience &amp; crop</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-medium">Locations</Label>
                  <span className="text-sm text-muted-foreground">
                    {locations.length} selected
                  </span>
                </div>
                <div className="tc-chips" role="group" aria-label="Locations">
                  {AVAILABLE_LOCATIONS.map((location) => {
                    const isSelected = locations.includes(location);
                    return (
                      <button
                        type="button"
                        key={location}
                        className="tc-chip"
                        aria-pressed={isSelected}
                        onClick={() => toggleLocation(location)}
                      >
                        {isSelected && <Check aria-hidden="true" />}
                        {location}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">Crop</Label>
                <div className="tc-chips" role="group" aria-label="Crop">
                  {CROPS.map((cropName) => {
                    const isSelected = crop === cropName;
                    return (
                      <button
                        type="button"
                        key={cropName}
                        className="tc-chip"
                        aria-pressed={isSelected}
                        onClick={() => toggleCrop(cropName)}
                      >
                        {isSelected && <Check aria-hidden="true" />}
                        {CROP_NAMES_EN[cropName]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Auction date &amp; time
                </Label>
                <div className="flex gap-2">
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <ColumnHandle
            label="Resize the audience and crop panel"
            value={columns.sizes.left}
            min={COLUMN_LIMITS.left.min}
            max={COLUMN_LIMITS.left.max}
            direction={1}
            onResize={(w) => columns.resize("left", w)}
            onReset={() => columns.reset("left")}
          />

          {/* Preview well: the zone switcher above a click-to-edit poster, flat on the raised step */}
          <div className="tc-stage" data-guide="poster-preview">
            <div style={{ marginBottom: 16, maxWidth: "100%", overflowX: "auto" }}>
              <Segmented
                label="Part of the poster to edit"
                options={TOOLBAR_ZONES.map(({ zone, label }) => ({ value: zone, label }))}
                value={selectedZone ?? ("" as PanelZone)}
                onChange={(zone) => setSelectedZone(zone)}
              />
            </div>

            <div
              ref={previewContainerRef}
              className="relative z-10 w-full min-h-0 max-w-[760px] mx-auto"
              style={{ aspectRatio: "1 / 1" }}
            >
              <div className="w-full h-full flex justify-center items-center overflow-hidden">
                <div
                  style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: "center center",
                  }}
                >
                  <PosterCanvas
                    {...posterState}
                    id="visible-poster"
                    selectedZone={
                      selectedZone === "captions" ? null : selectedZone
                    }
                    onSelectZone={(zone) => setSelectedZone(zone)}
                  />
                </div>
              </div>
            </div>

            <div className="tc-stage-overlay tc-num">
              {POSTER_WIDTH} × {POSTER_HEIGHT} px · {Math.round(previewScale * 100)}%
            </div>
          </div>

          <ColumnHandle
            label="Resize the properties and captions panel"
            value={columns.sizes.right}
            min={COLUMN_LIMITS.right.min}
            max={COLUMN_LIMITS.right.max}
            direction={-1}
            onResize={(w) => columns.resize("right", w)}
            onReset={() => columns.reset("right")}
          />

          {/* Properties panel, bound to the selected part of the poster */}
          <div className="flex flex-col gap-3 min-w-0">
            {/* Properties panel: bound to whatever is selected */}
            <Card data-guide="poster-settings">
              <CardContent className="pt-6">
              {selectedZone === null && (
                <div className="text-sm text-muted-foreground leading-relaxed">
                  Nothing selected yet. Click any element on the poster, or
                  pick a section from the toolbar above the canvas, to edit
                  it here.
                </div>
              )}

              {selectedZone === "header" && (
                <div className="flex flex-col gap-5">
                  <div>
                    <Label htmlFor="topText">Top Center Text</Label>
                    <Textarea
                      id="topText"
                      value={posterState.topText}
                      onChange={(e) =>
                        handleStateChange("topText", e.target.value)
                      }
                      rows={3}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="headerColor">
                      Header/Footer Background
                    </Label>
                    <Input
                      id="headerColor"
                      type="color"
                      value={posterState.headerFooterBackgroundColor.slice(
                        0,
                        7,
                      )}
                      onChange={(e) =>
                        handleStateChange(
                          "headerFooterBackgroundColor",
                          e.target.value,
                        )
                      }
                      className="mt-1 h-10"
                    />
                  </div>
                  <Separator />
                  <ImageUpload
                    label="Top Left Logo"
                    onUpload={(url) => handleStateChange("topLeftLogo", url)}
                    currentImage={posterState.topLeftLogo}
                  />
                  <ImageUpload
                    label="Top Right Logo"
                    onUpload={(url) => handleStateChange("topRightLogo", url)}
                    currentImage={posterState.topRightLogo}
                  />
                </div>
              )}

              {selectedZone === "heading" && (
                <div className="flex flex-col gap-4">
                  <div>
                    <Label htmlFor="heading">Content</Label>
                    <Input
                      id="heading"
                      value={posterState.heading.content}
                      onChange={(e) =>
                        handleNestedChange(
                          ["heading", "content"],
                          e.target.value,
                        )
                      }
                      className="mt-1"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <PositionSlider
                      label="X"
                      value={posterState.heading.position.x}
                      onChange={(v) =>
                        handleNestedChange(["heading", "position", "x"], v)
                      }
                    />
                    <PositionSlider
                      label="Y"
                      value={posterState.heading.position.y}
                      onChange={(v) =>
                        handleNestedChange(["heading", "position", "y"], v)
                      }
                    />
                  </div>
                </div>
              )}

              {selectedZone === "paragraph" && (
                <div className="flex flex-col gap-4">
                  <div>
                    <Label htmlFor="paragraph">Content</Label>
                    <Textarea
                      id="paragraph"
                      value={posterState.paragraph.content}
                      onChange={(e) =>
                        handleNestedChange(
                          ["paragraph", "content"],
                          e.target.value,
                        )
                      }
                      rows={8}
                      className="mt-1"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <PositionSlider
                      label="X"
                      value={posterState.paragraph.position.x}
                      onChange={(v) =>
                        handleNestedChange(["paragraph", "position", "x"], v)
                      }
                    />
                    <PositionSlider
                      label="Y"
                      value={posterState.paragraph.position.y}
                      onChange={(v) =>
                        handleNestedChange(["paragraph", "position", "y"], v)
                      }
                    />
                  </div>
                </div>
              )}

              {selectedZone === "dateCircle" && (
                <DateCircleEditor
                  dateCircle={posterState.dateCircle}
                  onChange={(v) => handleStateChange("dateCircle", v)}
                />
              )}

              {selectedZone === "photo" && (
                <div className="flex flex-col gap-4">
                  <ImageUpload
                    label="Upload Custom Background"
                    onUpload={(url) =>
                      handleStateChange("backgroundImage", url)
                    }
                    currentImage={posterState.backgroundImage}
                  />
                  <Separator />
                  <CropImageSelector
                    selectedCrop={crop}
                    onImageSelect={(imageUrl) =>
                      handleStateChange("backgroundImage", imageUrl)
                    }
                    currentImage={posterState.backgroundImage}
                  />
                  <Separator />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Fit</Label>
                      <Select
                        value={posterState.backgroundStyle.objectFit}
                        onValueChange={(v) =>
                          handleBackgroundStyleChange("objectFit", v)
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cover">Cover</SelectItem>
                          <SelectItem value="contain">Contain</SelectItem>
                          <SelectItem value="fill">Fill</SelectItem>
                          <SelectItem value="none">None</SelectItem>
                          <SelectItem value="scale-down">
                            Scale Down
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Position</Label>
                      <Select
                        value={posterState.backgroundStyle.objectPosition}
                        onValueChange={(v) =>
                          handleBackgroundStyleChange("objectPosition", v)
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="center">Center</SelectItem>
                          <SelectItem value="top">Top</SelectItem>
                          <SelectItem value="bottom">Bottom</SelectItem>
                          <SelectItem value="left">Left</SelectItem>
                          <SelectItem value="right">Right</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {selectedZone === "footer" && (
                <LogoManager
                  footerLogos={posterState.footerLogos}
                  onLogoChange={handleFooterLogoChange}
                  onAddLogo={addFooterLogo}
                  onRemoveLogo={removeFooterLogo}
                />
              )}

              {selectedZone === "captions" && (
                <div className="flex flex-col gap-4">
                  {generatedSocialContent.youtube ? (
                    <Tabs defaultValue="youtube" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="youtube">YouTube</TabsTrigger>
                        <TabsTrigger value="facebook">Facebook</TabsTrigger>
                        <TabsTrigger value="instagram">
                          Instagram
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent value="youtube">
                        <ContentDisplay
                          label="YouTube Title"
                          content={generatedSocialContent.youtube}
                          onCopy={() =>
                            copyToClipboard(
                              generatedSocialContent.youtube,
                              toast,
                            )
                          }
                          showCharCount
                        />
                        <Button
                          variant="outline"
                          className="mt-3 w-full"
                          onClick={() =>
                            window.open(
                              "https://www.youtube.com/livestreaming",
                              "_blank",
                              "noopener,noreferrer",
                            )
                          }
                        >
                          <ExternalLink className="h-4 w-4" />
                          Open YouTube Studio Live
                        </Button>
                      </TabsContent>
                      <TabsContent value="facebook">
                        <ContentDisplay
                          label="Facebook Post"
                          content={generatedSocialContent.facebook}
                          onCopy={() =>
                            copyToClipboard(
                              generatedSocialContent.facebook,
                              toast,
                            )
                          }
                        />
                        <Button
                          variant="outline"
                          className="mt-3 w-full"
                          disabled={isDownloading}
                          onClick={() =>
                            handlePreparePost(
                              "Facebook",
                              generatedSocialContent.facebook,
                            )
                          }
                        >
                          <Send className="h-4 w-4" />
                          {isDownloading
                            ? "Preparing..."
                            : "Prepare Facebook post"}
                        </Button>
                      </TabsContent>
                      <TabsContent value="instagram">
                        <ContentDisplay
                          label="Instagram Caption"
                          content={generatedSocialContent.instagram}
                          onCopy={() =>
                            copyToClipboard(
                              generatedSocialContent.instagram,
                              toast,
                            )
                          }
                        />
                        <Button
                          variant="outline"
                          className="mt-3 w-full"
                          disabled={isDownloading}
                          onClick={() =>
                            handlePreparePost(
                              "Instagram",
                              generatedSocialContent.instagram,
                            )
                          }
                        >
                          <Send className="h-4 w-4" />
                          {isDownloading
                            ? "Preparing..."
                            : "Prepare Instagram post"}
                        </Button>
                      </TabsContent>
                    </Tabs>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Copy className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>
                        Select locations, crop, date, and time to generate
                        social media content
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
