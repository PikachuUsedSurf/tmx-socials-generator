// What the guide says on each page. A step lights up the element whose data-guide attribute matches its target,
// and is left out while that element isn't on screen.

export interface GuideStep {
  target: string;
  title: string;
  text: string;
}

export const GUIDES: Record<string, GuideStep[]> = {
  "/": [
    {
      target: "hub-poster",
      title: "Quick poster",
      text: "The poster for your next auction. Press the crop, locations, date or time to change it. Download PNG saves it in Kiswahili and in English.",
    },
    {
      target: "hub-captions",
      title: "Captions",
      text: "The words to post with that poster. Pick YouTube, Facebook or Instagram, then copy the text.",
    },
    {
      target: "hub-start",
      title: "Full tools",
      text: "New poster opens the full editor, where you can change the photo, logos and wording. Write captions opens the caption tool.",
    },
    {
      target: "data-tools",
      title: "Data tools",
      text: "Shortcuts to prices, region codes, receipts and the dashboard.",
    },
    { target: "whats-new", title: "What's new", text: "The latest changes to this site." },
    { target: "nav", title: "Menu", text: "Opens any tool, from any page." },
    {
      target: "search",
      title: "Find a tool",
      text: "Type a tool's name to go straight to it. On a keyboard, press Ctrl K.",
    },
    {
      target: "guide",
      title: "Guide",
      text: "Every tool has a guide like this one. Open a tool and press this button to see it.",
    },
  ],
  "/social-media-poster": [
    {
      target: "poster-auction",
      title: "Audience & crop",
      text: "Start here. Pick the locations, crop, date and time, and the poster fills itself in.",
    },
    {
      target: "poster-preview",
      title: "Poster preview",
      text: "Click any part of the poster to edit it, or pick a part from the row above it.",
    },
    {
      target: "poster-settings",
      title: "Edit panel",
      text: "Changes the part you picked. Captions has the text to post on YouTube, Facebook and Instagram.",
    },
    { target: "poster-language", title: "Language", text: "Shows the poster in Kiswahili or in English." },
    {
      target: "poster-download",
      title: "Download",
      text: "Saves the English and Kiswahili posters as two pictures. Pick a crop first.",
    },
  ],
  "/social-media-generator": [
    { target: "captions-locations", title: "Locations", text: "Pick every region in the auction." },
    { target: "captions-crop", title: "Crop", text: "Pick the crop being sold." },
    { target: "captions-date", title: "Date", text: "Set the day of the auction." },
    {
      target: "captions-generate",
      title: "Generate Content",
      text: "Writes the YouTube title and the Facebook and Instagram captions. They appear below, ready to copy.",
    },
  ],
  "/screen-display": [
    {
      target: "screen-preview",
      title: "Screen preview",
      text: "What the TV or LED board will show. Add pictures, videos, text or prices, then drag them to move or resize them.",
    },
    {
      target: "screen-order",
      title: "Running order",
      text: "Your slides, in the order they play. Drag one to move it. Anything in Always on stays up over every slide.",
    },
    {
      target: "screen-slide",
      title: "Slide",
      text: "Sets how long the slide stays up and how it appears, and lists what's on it.",
    },
    { target: "screen-item", title: "Item settings", text: "Changes the item you picked on the screen." },
    { target: "screen-playback", title: "Playback", text: "Plays the slides here, so you can check them first." },
    { target: "screen-size", title: "Screen size", text: "Set this to the size of your TV or LED board." },
    {
      target: "screen-open",
      title: "Open display",
      text: "Opens the show in its own window. Drag it onto the TV or second monitor, then click it for full screen.",
    },
  ],
  "/commodity-price": [
    {
      target: "prices-lots",
      title: "Lots",
      text: "One row for each lot in the auction. Edit a lot to set its crop, region, prices and weight.",
    },
    { target: "prices-add", title: "Add lot", text: "Adds another row. The price sheet fits 4 lots." },
    { target: "prices-new", title: "New sheet", text: "Clears every lot so you can start again." },
    { target: "prices-copy", title: "Copy table", text: "Copies the prices, ready to paste into a spreadsheet." },
    { target: "prices-download", title: "Download PNG", text: "Saves the price sheet as a picture, ready to post." },
  ],
  "/region-code": [
    {
      target: "regions",
      title: "Regions",
      text: "Find a region by its name or code. The button at the end of a row copies the code.",
    },
    {
      target: "lot-code",
      title: "Lot code",
      text: "Pick a commodity, a region and a union to get the lot's full code, then copy it.",
    },
  ],
  "/receipts": [
    { target: "receipt-details", title: "Receipt details", text: "Fill these in. The receipt updates as you type." },
    { target: "receipt-preview", title: "Receipt preview", text: "The A4 receipt as it will print." },
    { target: "receipt-save", title: "Download or print", text: "Saves the receipt as a picture, or prints it." },
  ],
  "/dashboard": [
    { target: "dashboard-tools", title: "Tools", text: "Every tool and when it last changed. Open takes you to it." },
    { target: "whats-new", title: "What's new", text: "The latest changes to this site." },
  ],
};
