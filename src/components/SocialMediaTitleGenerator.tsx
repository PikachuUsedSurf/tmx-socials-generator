"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Check, Copy } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { AVAILABLE_LOCATIONS } from "@/lib/constants/locations";
import type { CropName } from "@/lib/types";
import { CROPS } from "@/lib/constants/crops";
import {
  generateTitleGeneratorContent,
  type TitleGeneratorContent,
} from "@/lib/generators/title-generator";


export default function SocialMediaTitleGenerator() {
  const [locations, setLocations] = useState<string[]>([]);
  const [crop, setCrop] = useState<CropName | "">("");
  const [date, setDate] = useState("");
  const [generatedContent, setGeneratedContent] =
    useState<TitleGeneratorContent | null>(null);

  useEffect(() => {
    const today = new Date();
    setDate(today.toISOString().split("T")[0]);
  }, []);

  const toggleLocation = (selectedLocation: string) => {
    setLocations((prev) =>
      prev.includes(selectedLocation)
        ? prev.filter((loc) => loc !== selectedLocation)
        : [...prev, selectedLocation],
    );
  };

  const toggleCrop = (selectedCrop: CropName) => {
    setCrop((prev) => (prev === selectedCrop ? "" : selectedCrop));
  };

  const generateContent = () => {
    if (locations.length === 0 || !crop || !date) {
      toast({
        title: "Pick a region, a crop and a date",
        description: "All three go into every title and caption.",
        variant: "destructive",
      });
      return;
    }

    const content = generateTitleGeneratorContent(locations, crop, date);
    if (content) setGeneratedContent(content);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "The generated content has been copied to your clipboard.",
    });
  };

  return (
    <div className="tc-card">
      <div className="flex flex-col gap-4">
        <div data-guide="captions-locations">
          <Label htmlFor="location">Locations</Label>
          <div className="tc-chips">
            {AVAILABLE_LOCATIONS.map((location) => (
              <SelectablePill
                key={location}
                label={location}
                isSelected={locations.includes(location)}
                onClick={() => toggleLocation(location)}
              />
            ))}
          </div>
        </div>

        <div data-guide="captions-crop">
          <Label>Crop</Label>
          <div className="tc-chips">
            {CROPS.map((cropName) => (
              <SelectablePill
                key={cropName}
                label={cropName}
                isSelected={crop === cropName}
                onClick={() => toggleCrop(cropName)}
              />
            ))}
          </div>
        </div>

        <div data-guide="captions-date">
          <Label htmlFor="date">Date</Label>
          <Input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <Button data-guide="captions-generate" onClick={generateContent} className="w-full">
          Generate Content
        </Button>
        {generatedContent && (
          <Tabs defaultValue="youtube" className="w-full mt-4">
            <TabsList>
              <TabsTrigger value="youtube">YouTube</TabsTrigger>
              <TabsTrigger value="facebook">Facebook</TabsTrigger>
              <TabsTrigger value="instagram">Instagram</TabsTrigger>
            </TabsList>
            <TabsContent value="youtube">
              <ContentDisplay
                label="YouTube Title"
                content={generatedContent.youtube}
                onCopy={() => copyToClipboard(generatedContent.youtube)}
                showCharCount
              />
            </TabsContent>
            <TabsContent
              value="facebook"
              className="flex flex-col gap-8 md:flex-row"
            >
              <ContentDisplay
                label="Facebook Message"
                content={generatedContent.facebook}
                onCopy={() => copyToClipboard(generatedContent.facebook)}
              />
              <ContentDisplay
                label="Facebook Results Caption"
                content={generatedContent.facebookResult}
                onCopy={() => copyToClipboard(generatedContent.facebookResult)}
              />
            </TabsContent>
            <TabsContent
              value="instagram"
              className="flex flex-col gap-8 md:flex-row"
            >
              <ContentDisplay
                label="Instagram Message"
                content={generatedContent.instagram}
                onCopy={() => copyToClipboard(generatedContent.instagram)}
              />
              <ContentDisplay
                label="Instagram Results Caption"
                content={generatedContent.instagramResult}
                onCopy={() =>
                  copyToClipboard(generatedContent.instagramResult)
                }
              />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}

function SelectablePill({
  label,
  isSelected,
  onClick,
}: {
  label: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className="tc-chip" aria-pressed={isSelected} onClick={onClick}>
      {isSelected && <Check aria-hidden="true" />}
      {label}
    </button>
  );
}

function ContentDisplay({
  label,
  content,
  onCopy,
  showCharCount = false,
}: {
  label: string;
  content: string;
  onCopy: () => void;
  showCharCount?: boolean;
}) {
  const charCount = content.length;

  return (
    <div className="relative flex-1">
      <Label
        htmlFor={label.toLowerCase().replace(/\s+/g, "-")}
        className="flex justify-between items-center"
      >
        <span>{label}</span>
        {showCharCount && (
          charCount <= 100 ? (
            <span className="tc-num" style={{ color: "var(--faint)", fontSize: "var(--fs-small)" }}>
              {charCount} / 100 characters
            </span>
          ) : (
            <span className="tc-pill" data-tone="negative">Over by {charCount - 100}</span>
          )
        )}
      </Label>
      <Textarea
        id={label.toLowerCase().replace(/\s+/g, "-")}
        value={content}
        readOnly
        className="h-64 pr-10"
      />
      <Button
        size="icon"
        variant="ghost"
        className="absolute right-1 top-7"
        onClick={onCopy}
        aria-label={`Copy the ${label.toLowerCase()}`}
      >
        <Copy className="h-4 w-4" />
      </Button>
    </div>
  );
}
