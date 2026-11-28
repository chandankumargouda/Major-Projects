
import { searchTool } from "../config/tavily.js";
import { getModel } from "../config/llmModels.js";
import { getMemory } from "../config/memory.js";

import pptxgen from "pptxgenjs";
import axios from "axios";
import fs from "fs/promises";
import path from "path";
import os from "os";
import { fileURLToPath } from "url";

// ========================================
// CONFIGURATION
// ========================================

const currentDir = path.dirname(fileURLToPath(import.meta.url));

const outputDir = path.resolve(
  currentDir,
  "../../public/generated"
);

const COLORS = {
  background: "101827",
  backgroundLight: "1E293B",
  primary: "38BDF8",
  secondary: "818CF8",
  white: "FFFFFF",
  muted: "CBD5E1",
  subtle: "94A3B8",
  green: "34D399",
  orange: "FB923C",
  border: "334155",
};

// ========================================
// 1. JSON PARSER
// ========================================

const parseJSON = (content) => {
  const cleaned = content
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("Invalid JSON returned by AI.");
  }

  return JSON.parse(cleaned.slice(start, end + 1));
};

// ========================================
// 2. IMAGE SEARCH
// ========================================

const searchSlideImages = async (query) => {
  try {
    if (!query) return [];

    const results = await searchTool.invoke({
      query,
    });

    return (results.images || [])
      .map((image) => {
        if (typeof image === "string") return image;

        return image?.url || image?.image_url;
      })
      .filter(Boolean)
      .slice(0, 3);

  } catch (error) {
    console.error("PPT IMAGE SEARCH ERROR:", error.message);
    return [];
  }
};

// ========================================
// 3. IMAGE DOWNLOAD
// ========================================

const downloadSlideImage = async (imageUrl) => {
  try {
    const parsedUrl = new URL(imageUrl);

    if (parsedUrl.protocol !== "https:") {
      throw new Error("Only HTTPS image URLs are allowed.");
    }

    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
      timeout: 15000,
      maxContentLength: 10 * 1024 * 1024,
      maxBodyLength: 10 * 1024 * 1024,
      maxRedirects: 3,
    });

    const contentType = response.headers["content-type"]
      ?.split(";")[0]
      .toLowerCase();

    const buffer = Buffer.from(response.data);

    let extension;

    if (
      contentType === "image/jpeg" &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8
    ) {
      extension = ".jpg";
    } else if (
      contentType === "image/png" &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      )
    ) {
      extension = ".png";
    } else {
      throw new Error("Unsupported or invalid image format.");
    }

    const fileName = `synaptix-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}${extension}`;

    const imagePath = path.join(os.tmpdir(), fileName);

    await fs.writeFile(imagePath, buffer);

    return imagePath;

  } catch (error) {
    console.error("IMAGE DOWNLOAD ERROR:", error.message);
    return null;
  }
};

// ========================================
// 4. COMMON SLIDE DESIGN
// ========================================

const addSlideBackground = (slide) => {
  slide.background = {
    color: COLORS.background,
  };

  // Decorative accent
  slide.addShape("rect", {
    x: 0,
    y: 0,
    w: 0.09,
    h: 7.5,
    line: { color: COLORS.primary, transparency: 100 },
    fill: { color: COLORS.primary },
  });
};

const addSlideHeader = (slide, title) => {
  slide.addText(title || "Untitled Slide", {
    x: 0.65,
    y: 0.48,
    w: 11.8,
    h: 0.7,
    fontFace: "Aptos Display",
    fontSize: 25,
    bold: true,
    color: COLORS.white,
    breakLine: false,
    fit: "shrink",
    margin: 0,
  });

  slide.addShape("roundRect", {
    x: 0.68,
    y: 1.34,
    w: 1.15,
    h: 0.07,
    rectRadius: 0.03,
    line: { color: COLORS.primary, transparency: 100 },
    fill: { color: COLORS.primary },
  });
};

const addSlideFooter = (slide, pageNumber) => {
  slide.addText(`SYNAPTIX AI  |  ${pageNumber}`, {
    x: 9.5,
    y: 7.12,
    w: 3,
    h: 0.18,
    fontSize: 9,
    color: COLORS.subtle,
    align: "right",
    margin: 0,
  });
};

const addBulletPoints = (slide, points, options = {}) => {
  const {
    x = 0.9,
    y = 1.9,
    w = 10.8,
    h = 4.5,
    fontSize = 18,
  } = options;

  if (!Array.isArray(points) || points.length === 0) return;

  const bulletRuns = points.map((point) => ({
    text: String(point),
    options: {
      bullet: { indent: fontSize },
      hanging: 4,
      breakLine: true,
      paraSpaceAfterPt: 14,
    },
  }));

  slide.addText(bulletRuns, {
    x,
    y,
    w,
    h,
    fontFace: "Aptos",
    fontSize,
    color: COLORS.muted,
    valign: "top",
    margin: 0.1,
    breakLine: false,
    fit: "shrink",
    paraSpaceAfterPt: 14,
  });
};

const addTakeaway = (slide, takeaway) => {
  if (!takeaway) return;

  slide.addShape("roundRect", {
    x: 0.75,
    y: 6.35,
    w: 11.8,
    h: 0.55,
    rectRadius: 0.08,
    line: { color: COLORS.primary, transparency: 65 },
    fill: { color: COLORS.backgroundLight },
  });

  slide.addText(`KEY TAKEAWAY  |  ${takeaway}`, {
    x: 0.95,
    y: 6.49,
    w: 11.4,
    h: 0.23,
    fontSize: 11,
    bold: true,
    color: COLORS.primary,
    fit: "shrink",
    margin: 0,
  });
};

// ========================================
// 5. TITLE SLIDE
// ========================================

const createTitleSlide = (pptx, presentation) => {
  const slide = pptx.addSlide();

  slide.background = {
    color: COLORS.background,
  };

  // Decorative shapes
  slide.addShape("ellipse", {
    x: 8.5,
    y: -1.3,
    w: 5,
    h: 5,
    line: { color: COLORS.primary, transparency: 100 },
    fill: { color: "164E63", transparency: 30 },
  });

  slide.addShape("ellipse", {
    x: 10,
    y: 4.5,
    w: 3.5,
    h: 3.5,
    line: { color: COLORS.secondary, transparency: 100 },
    fill: { color: "312E81", transparency: 35 },
  });

  slide.addText("SYNAPTIX AI", {
    x: 0.85,
    y: 0.65,
    w: 4,
    h: 0.4,
    fontSize: 16,
    bold: true,
    charSpacing: 3,
    color: COLORS.primary,
    margin: 0,
  });

  slide.addText(
    presentation.title || "Untitled Presentation",
    {
      x: 0.9,
      y: 2.0,
      w: 10.8,
      h: 1.7,
      fontFace: "Aptos Display",
      fontSize: 38,
      bold: true,
      color: COLORS.white,
      valign: "mid",
      fit: "shrink",
      margin: 0,
    }
  );

  slide.addShape("rect", {
    x: 0.9,
    y: 4.0,
    w: 1.5,
    h: 0.08,
    line: { color: COLORS.primary, transparency: 100 },
    fill: { color: COLORS.primary },
  });

  slide.addText(
    presentation.subtitle || presentation.topic || "",
    {
      x: 0.9,
      y: 4.4,
      w: 9.5,
      h: 0.9,
      fontSize: 19,
      color: COLORS.muted,
      fit: "shrink",
      margin: 0,
    }
  );

  slide.addText("CREATED WITH SYNAPTIX AI", {
    x: 0.9,
    y: 6.7,
    w: 5,
    h: 0.3,
    fontSize: 10,
    bold: true,
    charSpacing: 1.5,
    color: COLORS.primary,
  });

  return slide;
};

// ========================================
// 6. IMAGE SLIDE
// ========================================

const createImageSlide = async (
  pptx,
  item,
  imagePaths
) => {
  const slide = pptx.addSlide();

  addSlideBackground(slide);
  addSlideHeader(slide, item.title);

  const imageQuery = item.visual?.imageQuery;

  const imageUrls = await searchSlideImages(imageQuery);

  let imagePath = null;

  if (imageUrls.length > 0) {
    imagePath = await downloadSlideImage(imageUrls[0]);

    if (imagePath) imagePaths.push(imagePath);
  }

  if (imagePath) {
    addBulletPoints(slide, item.points, {
      x: 0.85,
      y: 1.9,
      w: 5.5,
      h: 4.3,
      fontSize: 16,
    });

    slide.addShape("roundRect", {
      x: 6.7,
      y: 1.9,
      w: 5.3,
      h: 4.1,
      rectRadius: 0.12,
      line: { color: COLORS.border, width: 1 },
      fill: { color: COLORS.backgroundLight },
    });

    slide.addImage({
      path: imagePath,
      x: 6.8,
      y: 2,
      w: 5.1,
      h: 3.9,
    });

  } else {
    addBulletPoints(slide, item.points);
  }

  addTakeaway(slide, item.takeaway);
  addSlideFooter(slide, item.slideNumber);

  return slide;
};

// ========================================
// 7. TABLE SLIDE
// ========================================

const createTableSlide = (pptx, item) => {
  const slide = pptx.addSlide();

  addSlideBackground(slide);
  addSlideHeader(slide, item.title);

  const visual = item.visual || {};

  const headers = Array.isArray(visual.headers)
    ? visual.headers
    : ["Feature", "Details"];

  const rows = Array.isArray(visual.rows)
    ? visual.rows
    : [];

  const tableRows = [
    headers.map((header) => ({
      text: String(header),
      options: {
        bold: true,
        color: COLORS.white,
        fill: COLORS.backgroundLight,
        fontSize: 14,
        align: "center",
        valign: "mid",
      },
    })),

    ...rows.map((row) =>
      (Array.isArray(row) ? row : []).map((cell) => ({
        text: String(cell ?? ""),
        options: {
          color: COLORS.muted,
          fontSize: 12,
          valign: "mid",
        },
      }))
    ),
  ];

  slide.addTable(tableRows, {
    x: 0.8,
    y: 1.9,
    w: 11.7,
    h: 3.9,
    border: {
      type: "solid",
      color: COLORS.border,
      pt: 1,
    },
    fill: COLORS.background,
    color: COLORS.muted,
    fontFace: "Aptos",
    fontSize: 12,
    rowH: 0.55,
    margin: 0.12,
    valign: "mid",
    autoFit: false,
    colW: Array(headers.length).fill(11.7 / headers.length),
  });

  addTakeaway(slide, item.takeaway);
  addSlideFooter(slide, item.slideNumber);

  return slide;
};

// ========================================
// 8. PROCESS / WORKFLOW DIAGRAM
// ========================================

const createProcessSlide = (pptx, item) => {
  const slide = pptx.addSlide();

  addSlideBackground(slide);
  addSlideHeader(slide, item.title);

  const steps = Array.isArray(item.visual?.items)
    ? item.visual.items
    : item.points || [];

  const visibleSteps = steps.slice(0, 5);

  const count = visibleSteps.length;

  if (count === 0) {
    addBulletPoints(slide, item.points);
    addSlideFooter(slide, item.slideNumber);
    return slide;
  }

  const boxWidth = Math.min(2.05, 10.8 / count);
  const gap = count > 1
    ? (10.8 - boxWidth * count) / (count - 1)
    : 0;

  const startX = 1.05;

  visibleSteps.forEach((step, index) => {
    const x = startX + index * (boxWidth + gap);

    slide.addShape("roundRect", {
      x,
      y: 2.8,
      w: boxWidth,
      h: 1.5,
      rectRadius: 0.12,
      line: {
        color: index % 2 === 0
          ? COLORS.primary
          : COLORS.secondary,
        width: 1.5,
      },
      fill: {
        color: COLORS.backgroundLight,
      },
    });

    slide.addText(`${index + 1}`, {
      x: x + 0.12,
      y: 2.92,
      w: 0.35,
      h: 0.3,
      fontSize: 13,
      bold: true,
      color: COLORS.primary,
      margin: 0,
    });

    slide.addText(String(step), {
      x: x + 0.12,
      y: 3.35,
      w: boxWidth - 0.24,
      h: 0.65,
      fontSize: 14,
      bold: true,
      align: "center",
      valign: "mid",
      color: COLORS.white,
      fit: "shrink",
      margin: 0.05,
    });

    // Connector between steps
    if (index < count - 1) {
      const lineX = x + boxWidth;
      const lineW = gap;

      slide.addShape("line", {
        x: lineX,
        y: 3.55,
        w: lineW,
        h: 0,
        line: {
          color: COLORS.primary,
          width: 2,
          endArrowType: "triangle",
        },
      });
    }
  });

  addTakeaway(slide, item.takeaway);
  addSlideFooter(slide, item.slideNumber);

  return slide;
};

// ========================================
// 9. COMPARISON SLIDE
// ========================================

const createComparisonSlide = (pptx, item) => {
  const slide = pptx.addSlide();

  addSlideBackground(slide);
  addSlideHeader(slide, item.title);

  const visual = item.visual || {};

  const columns = Array.isArray(visual.columns)
    ? visual.columns
    : ["Option A", "Option B"];

  const rows = Array.isArray(visual.rows)
    ? visual.rows
    : [];

  const headers = ["Criteria", ...columns];

  const tableRows = [
    headers.map((header) => ({
      text: String(header),
      options: {
        bold: true,
        color: COLORS.white,
        fill: COLORS.backgroundLight,
        fontSize: 13,
        align: "center",
      },
    })),

    ...rows.map((row) => {
      const values = Array.isArray(row)
        ? row
        : [row.criteria || "", ...(row.values || [])];

      return values.map((value) => ({
        text: String(value ?? ""),
        options: {
          color: COLORS.muted,
          fontSize: 12,
        },
      }));
    }),
  ];

  slide.addTable(tableRows, {
    x: 0.8,
    y: 1.85,
    w: 11.7,
    h: 4.1,
    border: {
      type: "solid",
      color: COLORS.border,
      pt: 1,
    },
    fill: COLORS.background,
    fontFace: "Aptos",
    fontSize: 12,
    rowH: 0.6,
    margin: 0.12,
    valign: "mid",
    autoFit: false,
    colW: Array(headers.length).fill(
      11.7 / headers.length
    ),
  });

  addTakeaway(slide, item.takeaway);
  addSlideFooter(slide, item.slideNumber);

  return slide;
};

// ========================================
// 10. STATISTICS SLIDE
// ========================================

const createStatsSlide = (pptx, item) => {
  const slide = pptx.addSlide();

  addSlideBackground(slide);
  addSlideHeader(slide, item.title);

  const stats = Array.isArray(item.visual?.items)
    ? item.visual.items
    : [];

  const visibleStats = stats.slice(0, 4);

  const count = visibleStats.length;

  const gap = 0.25;
  const cardWidth = (11.5 - gap * (count - 1)) / count;

  visibleStats.forEach((stat, index) => {
    const x = 0.85 + index * (cardWidth + gap);

    slide.addShape("roundRect", {
      x,
      y: 2.35,
      w: cardWidth,
      h: 2.5,
      rectRadius: 0.14,
      line: {
        color: index % 2 === 0
          ? COLORS.primary
          : COLORS.secondary,
        transparency: 40,
      },
      fill: {
        color: COLORS.backgroundLight,
      },
    });

    slide.addText(String(stat.value ?? "N/A"), {
      x: x + 0.15,
      y: 2.85,
      w: cardWidth - 0.3,
      h: 0.75,
      fontSize: 27,
      bold: true,
      color: COLORS.primary,
      align: "center",
      fit: "shrink",
      margin: 0,
    });

    slide.addText(String(stat.label || ""), {
      x: x + 0.15,
      y: 3.8,
      w: cardWidth - 0.3,
      h: 0.55,
      fontSize: 14,
      bold: true,
      color: COLORS.white,
      align: "center",
      fit: "shrink",
      margin: 0,
    });

    if (stat.description) {
      slide.addText(String(stat.description), {
        x: x + 0.15,
        y: 4.45,
        w: cardWidth - 0.3,
        h: 0.3,
        fontSize: 9,
        color: COLORS.subtle,
        align: "center",
        fit: "shrink",
        margin: 0,
      });
    }
  });

  addTakeaway(slide, item.takeaway);
  addSlideFooter(slide, item.slideNumber);

  return slide;
};

// ========================================
// 11. CONTENT SLIDE
// ========================================

const createContentSlide = (pptx, item) => {
  const slide = pptx.addSlide();

  addSlideBackground(slide);
  addSlideHeader(slide, item.title);

  addBulletPoints(slide, item.points);

  addTakeaway(slide, item.takeaway);
  addSlideFooter(slide, item.slideNumber);

  return slide;
};

// ========================================
// 12. PRESENTATION GENERATOR
// ========================================

const generatePresentation = async (presentation) => {
  const pptx = new pptxgen();

  pptx.layout = "LAYOUT_WIDE";

  pptx.author = "Synaptix AI";
  pptx.company = "Synaptix AI";
  pptx.title = presentation.title || "AI Presentation";
  pptx.subject = presentation.topic || "Presentation";

  pptx.theme = {
    headFontFace: "Aptos Display",
    bodyFontFace: "Aptos",
    lang: "en-US",
  };

  const imagePaths = [];

  try {
    // Cover slide
    createTitleSlide(pptx, presentation);

    // Content slides
    for (const [index, item] of (
      presentation.slides || []
    ).entries()) {

      item.slideNumber = index + 2;

      const layout = (
        item.layout ||
        item.visual?.type ||
        "content"
      ).toLowerCase();

      switch (layout) {
        case "image":
          await createImageSlide(
            pptx,
            item,
            imagePaths
          );
          break;

        case "table":
          createTableSlide(pptx, item);
          break;

        case "process":
        case "flow":
          createProcessSlide(pptx, item);
          break;

        case "comparison":
          createComparisonSlide(pptx, item);
          break;

        case "stats":
          createStatsSlide(pptx, item);
          break;

        case "content":
        default:
          createContentSlide(pptx, item);
          break;
      }
    }

    await fs.mkdir(outputDir, {
      recursive: true,
    });

    const fileName = `presentation-${Date.now()}.pptx`;

    const filePath = path.join(outputDir, fileName);

    await pptx.writeFile({
      fileName: filePath,
    });

    return fileName;

  } finally {
    // Remove temporary downloaded images
    await Promise.all(
      imagePaths.map((imagePath) =>
        fs.unlink(imagePath).catch(() => {})
      )
    );
  }
};

// ========================================
// 13. PPT AGENT
// ========================================

export const pptAgent = async (state) => {
  try {
    const prompt = state.prompt?.trim();

    if (!prompt) {
      throw new Error("Presentation prompt is required.");
    }

    const llm = getModel("ppt");

    const history =
      (await getMemory(state.conversationId)) || [];

    const historyText = Array.isArray(history)
      ? history
          .slice(-10)
          .map((msg) => `${msg.role}: ${msg.content}`)
          .join("\n")
      : "";

    const systemPrompt = `
You are Synaptix AI, a professional PowerPoint designer.

Create informative, visually rich presentations.

Return ONLY valid JSON without Markdown fences.

JSON STRUCTURE:

{
  "title": "Presentation title",
  "subtitle": "Presentation subtitle",
  "topic": "Presentation topic",
  "slides": [
    {
      "title": "Slide heading",
      "layout": "image",
      "points": [
        "First important point",
        "Second important point",
        "Third important point"
      ],
      "visual": {
        "type": "image",
        "imageQuery": "Relevant image search keywords"
      },
      "takeaway": "Important conclusion"
    }
  ]
}

AVAILABLE LAYOUTS:

1. image
   - Use relevant images.
   - Include visual.imageQuery.
   - Keep points concise.

2. table
   - Include visual.headers.
   - Include visual.rows as arrays.

3. process
   - Include visual.type = "flow".
   - Include visual.items as ordered steps.

4. comparison
   - Include visual.columns.
   - Include visual.rows as arrays.
   - First value of each row should be the criterion.

5. stats
   - Include visual.items.
   - Each item should contain label, value and optional description.
   - Never invent numerical statistics.

6. content
   - Use 3-5 concise points.

DESIGN RULES:

- Create 5-15 content slides unless the user specifies otherwise.
- Select layouts based on the subject.
- Mix layouts throughout the presentation.
- Do not use the same layout repeatedly without reason.
- Prefer visuals over lengthy paragraphs.
- Use tables for meaningful comparisons.
- Use process diagrams for workflows.
- Use images where they add value.
- Use accurate and relevant content.
- Do not invent image URLs.
- Do not invent statistics.
- Keep JSON valid.
- Do not create empty slides.

Previous conversation:
${historyText}

User request:
${prompt}
`;

    const response = await llm.invoke(systemPrompt);

    const content =
      typeof response.content === "string"
        ? response.content
        : JSON.stringify(response.content);

    const presentation = parseJSON(content);

    if (
      !presentation.title ||
      !Array.isArray(presentation.slides) ||
      presentation.slides.length === 0
    ) {
      throw new Error("Invalid presentation structure.");
    }

    if (presentation.slides.length > 15) {
      presentation.slides = presentation.slides.slice(0, 15);
    }

    const fileName = await generatePresentation(
      presentation
    );

    const baseUrl = (
      process.env.AGENT_PUBLIC_URL ||
      "http://localhost:8000"
    ).replace(/\/$/, "");

    const downloadUrl =
      `${baseUrl}/generated/${fileName}`;

    const aiResponse = `
## Your presentation is ready!

**${presentation.title}**

- Content slides: ${presentation.slides.length}
- Total slides: ${presentation.slides.length + 1}
- Format: PowerPoint (.pptx)
- Generated by: Synaptix AI

[Download your PowerPoint presentation](${downloadUrl})
`;

    return {
      ...state,
      aiResponse,
      fileUrl: downloadUrl,
      fileName,
      images: [],
    };

  } catch (error) {
    console.error("PPT AGENT ERROR:", error);
    throw error;
  }
};
